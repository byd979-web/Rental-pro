// «🕓 Ким ўзгартирди» саҳифаси (8-босқич 8-қадам, 30.12).
// Рўйхат, саралаш ва матн эски коддан тайёр келади (auditData: AUD, audLoad, audLines), бу ер фақат чизади.
// Эски auditPage() билан бир хил синфлар ва матн. Тугмалар (data-audf, data-audw, data-audgo, data-audmore,
// data-vopen, data-dopen) эски умумий босиш ишловчиси орқали ишлайди.

type Line = { t: 'add' | 'old' | 'edit'; f: string; o: string; n: string };
type Row = {
  act: string;
  hm: string;
  by: string;
  via: string;
  icon: string;
  nm: string;
  tgt: string;
  go: { k: 'v' | 'd'; v: string } | null;
  verb: string;
  lines: Line[];
};
export type AuditD = {
  forTxt: string;
  state: 'loading' | 'err' | 'empty' | 'ok';
  err: string;
  f: string;
  w: string;
  who: string[];
  empty: string;
  days: { h: string; rows: Row[] }[];
  more: number;
};

const CHIPS: [string, string][] = [
  ['all', 'Ҳаммаси'],
  ['today', 'Бугун'],
  ['pay', '💵 Тўловлар'],
  ['car', '🚗 Машиналар'],
  ['drv', '👤 Ҳайдовчилар'],
  ['doc', '📁 Ҳужжатлар'],
];

function Ln({ l }: { l: Line }) {
  if (l.t === 'add')
    return (
      <i>
        {l.f + ': '}
        <b>{l.n}</b>
      </i>
    );
  if (l.t === 'old')
    return (
      <i>
        {l.f + ': аввал '}
        <b>{l.o}</b>
        {' эди'}
      </i>
    );
  return (
    <i>
      {l.f + ': ' + l.o + ' → '}
      <b>{l.n}</b>
    </i>
  );
}

function AuRow({ r }: { r: Row }) {
  const rest = r.lines.slice(3);
  return (
    <div className={'au-row au-' + r.act}>
      <div className="au-top">
        <b>{r.hm}</b>
        <span className="au-who">
          {r.by}
          <small>{r.via}</small>
        </span>
      </div>
      <div className="au-what">
        {r.icon + ' '}
        <b>{r.nm}</b>
        {r.tgt && r.go ? (
          <>
            {' · '}
            {r.go.k === 'd' ? (
              <button type="button" className="au-go" data-dopen={r.go.v}>
                {r.tgt + ' ›'}
              </button>
            ) : (
              <button type="button" className="au-go" data-vopen={r.go.v}>
                {r.tgt + ' ›'}
              </button>
            )}
            {' '}
          </>
        ) : (
          (r.tgt ? ' · ' + r.tgt : '') + ' '
        )}
        <em>{r.verb}</em>
      </div>
      {r.lines.length ? (
        <span className="au-ch">
          {r.lines.slice(0, 3).map((l, i) => (
            <Ln l={l} key={i} />
          ))}
        </span>
      ) : null}
      {rest.length ? (
        <details className="au-more">
          <summary>{'яна ' + rest.length + ' та ўзгариш'}</summary>
          <span>
            {rest.map((l, i) => (
              <Ln l={l} key={i} />
            ))}
          </span>
        </details>
      ) : null}
    </div>
  );
}

export function Audit(props: Record<string, unknown>) {
  const d = props.d as AuditD | undefined;
  if (!d) return null;
  const head = (
    <>
      <h1>🕓 Ким ўзгартирди</h1>
      {d.forTxt ? (
        <p className="au-for">
          {d.forTxt}
          <button type="button" data-audgo="">
            ✕ Ҳаммаси
          </button>
        </p>
      ) : (
        <p className="muted">Ким, қачон ва нимани қўшди, ўзгартирди ёки ўчирди. Машина ёки исмни босинг, карточкаси очилади.</p>
      )}
    </>
  );
  if (d.state === 'loading')
    return (
      <>
        {head}
        <p className="muted">⏳ Юкланмоқда…</p>
      </>
    );
  if (d.state === 'err')
    return (
      <>
        {head}
        <p className="muted">{d.err}</p>
      </>
    );
  const bar = (
    <>
      <div className="pay-chips au-chips">
        {CHIPS.map(([k, l]) => (
          <button type="button" className={'pay-chip' + (d.f === k ? ' on' : '')} data-audf={k} key={k}>
            {l}
          </button>
        ))}
      </div>
      {d.who.length > 1 ? (
        <div className="pay-chips au-chips">
          {[['', 'Ҳамма одам'], ...d.who.map((w) => [w, w])].map(([k, l]) => (
            <button type="button" className={'pay-chip' + (d.w === k ? ' on' : '')} data-audw={k} key={'w' + k}>
              {l}
            </button>
          ))}
        </div>
      ) : null}
    </>
  );
  if (d.state === 'empty')
    return (
      <>
        {head}
        {bar}
        <p className="m">{d.empty}</p>
      </>
    );
  return (
    <>
      {head}
      {bar}
      <div className="au-list">
        {d.days.map((g, i) => (
          <DayBlock g={g} key={i} />
        ))}
      </div>
      {d.more ? (
        <p>
          <button type="button" data-audmore="1">
            {'Яна кўрсатиш (' + d.more + ')'}
          </button>
        </p>
      ) : null}
    </>
  );
}

function DayBlock({ g }: { g: { h: string; rows: Row[] } }) {
  return (
    <>
      <h2 className="au-day">{g.h}</h2>
      {g.rows.map((r, i) => (
        <AuRow r={r} key={i} />
      ))}
    </>
  );
}
