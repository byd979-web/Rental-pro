// Ҳайдовчи карточкасида расм ёнидаги қисм (25-иш, 30.12): рейтинг, ишончнома ва жавобгарликнинг ярим ой ёйи,
// жарималар сони ва энг яқин муддати, босилганда очиладиган жарима баннери.
// Ҳисоб эски кодда (dhData) тайёр бўлиб келади, бу ер фақат чизади. Босишлар эски умумий ишловчи орқали ишлайди.

type Moon = { c: string; a: string; l: string; b: string; u: boolean; ar: string };
type Row = { k: string; on: boolean; chk: boolean; own: string; form: string; pay: string; pct: string; end: number; left: string; w: number; s: string };
export type DrvSideD = {
  id: string;
  open: boolean;
  rate: { st: string; b: string; c: string; t: string } | null;
  moons: Moon[];
  fine: { t: string; sum: string; end: number; left: string } | null;
  rows: Row[];
};

const ARC = 'M8 40a32 32 0 0 1 64 0';

// Қолган вақт: сонини эски код ҳар дақиқада янгилаб туради (data-fend)
function Left({ end, left }: { end: number; left: string }) {
  if (!end) return <em>чегирма ўтган</em>;
  return (
    <em>
      {'⏱ '}
      <span data-fs="1" data-fend={end} key={end}>
        {left}
      </span>
    </em>
  );
}

// «Ким тўлади?»: машина карточкасидаги билан бир хил тугмалар. Сумма ёки санани аниқлаш керак бўлса,
// эски кодда ҳамма жой учун битта турган тасдиқ формаси (form) чиқади.
function Pay({ r }: { r: Row }) {
  if (r.form) return <div className="dh-pay" dangerouslySetInnerHTML={{ __html: r.form }} />;
  if (!r.on) return null;
  return (
    <div className="dh-pay">
      <b>Ким тўлади?</b>
      {r.chk ? (
        <button type="button" className="dh-pb" data-p="fines">
          Аввал ҳайдовчини тасдиқланг ›
        </button>
      ) : (
        <>
          <button type="button" className="dh-pb p" data-fone={'owner|' + r.k}>
            💳 Муҳаммадали тўлади
          </button>
          <button type="button" className="dh-pb" data-fone={'driver|' + r.k}>
            👤 Ҳайдовчи ўзи тўлади
          </button>
          <small>{r.own}</small>
        </>
      )}
    </div>
  );
}

export function DrvSide(props: Record<string, unknown>) {
  const d = props.d as DrvSideD | undefined;
  if (!d) return null;
  return (
    <>
      {d.rate ? (
        <button type="button" className="dh-box dh-rt" data-drate="1">
          <span className="stars" aria-hidden="true">
            {d.rate.st}
          </span>
          <b>{d.rate.b}</b>
          <small className={d.rate.c}>{d.rate.t}</small>
        </button>
      ) : (
        <div className="dh-box dh-rt">
          <b>⭐ Рейтинг</b>
          <small>ҳали ижара олмаган</small>
        </div>
      )}
      {d.moons.length ? (
        <div className="dh-ms">
          {d.moons.map((m) => (
            <button type="button" className={'dh-box dh-mn ' + m.c} data-scroll="pm-driver" aria-label={m.a} key={m.l}>
              <svg viewBox="0 0 80 44" aria-hidden="true">
                <path d={ARC} className="dh-tr" />
                {m.ar ? <path d={ARC} className="dh-ar" strokeDasharray={m.ar} /> : null}
              </svg>
              <b>{m.b}</b>
              {m.u ? <i>кун</i> : null}
              <small>{m.l}</small>
            </button>
          ))}
        </div>
      ) : null}
      {d.fine ? (
        <button type="button" className="dh-box r dh-fine" data-dhb={d.id} aria-expanded={d.open}>
          <b>{d.fine.t}</b>
          <Left end={d.fine.end} left={d.fine.left} />
        </button>
      ) : (
        <div className="dh-box g dh-ok">
          <b>✅ Жарима йўқ</b>
        </div>
      )}
      {d.open && d.fine ? (
        <div className="dh-bn" role="dialog" aria-label="Жарималар">
          <div className="bn-h">
            <span>{d.fine.t + d.fine.sum}</span>
            <button type="button" data-dhbx="1" aria-label="Ёпиш">
              ✕
            </button>
          </div>
          <div className="dh-bl">
            {d.rows.map((r) => (
              <div className="dh-br" key={r.k}>
                <button type="button" className="dh-bt" data-dhq={r.k} aria-expanded={r.on || !!r.form}>
                  <span className="dh-b1">
                    <strong>{r.pay}</strong>
                    <span className="dh-pc">{r.pct}</span>
                    <Left end={r.end} left={r.left} />
                  </span>
                  {r.end ? (
                    <span className="bn-b">
                      <i style={{ width: r.w + '%' }}></i>
                    </span>
                  ) : null}
                  <small>
                    {r.s}
                    <u>{r.on || r.form ? 'ёпиш' : 'тўланди ›'}</u>
                  </small>
                </button>
                <Pay r={r} />
              </div>
            ))}
          </div>
          <button type="button" className="dh-go" data-p="fines">
            Жарималар бўлими ›
          </button>
        </div>
      ) : null}
    </>
  );
}
