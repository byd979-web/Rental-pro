// «📊 Харажатлар ва графиклар» саҳифаси (8-босқич 15-қадам, 30.12). Саҳифа сарлавҳаси React'да.
// Ҳамма сумма, фоиз ва ранглар эски ҳисобдан тайёр келади (expData). Тугмалар (data-p) эски умумий босиш ишловчиси орқали ишлайди.

type Row = { n: string; c: string; v: string; pct: number };
type Card = { t: string; e: Row[] | null; em?: string; g?: string; tot?: string };
type Amt = { s: string; u: string };
type Tile = { p: string; a: string; b: Amt; k: string };
type Split = { t: string; a: number; b: number; la: string; lb: string };
type Mon = { ti: string; ih: string; oh: string; m: string; c: string; p: string };
export type ExpgD = { cards: Card[]; grid: Tile[]; splits: Split[]; months: Mon[] };

function ExpCard({ c }: { c: Card }) {
  return (
    <section className="c">
      <h2>{c.t}</h2>
      {c.e ? (
        <>
          <div style={{ display: 'flex', gap: '14px', alignItems: 'center', flexWrap: 'wrap' }}>
            <div
              style={{
                width: '120px',
                height: '120px',
                borderRadius: '50%',
                background: 'conic-gradient(' + c.g + ')',
                flex: 'none',
                position: 'relative',
              }}
            >
              <div style={{ position: 'absolute', inset: '26px', borderRadius: '50%', background: 'var(--card)' }}></div>
            </div>
            <div style={{ flex: 1, minWidth: '180px' }}>
              {c.e.map((x, i) => (
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', margin: '4px 0' }} key={i}>
                  <span>
                    <i
                      style={{
                        display: 'inline-block',
                        width: '12px',
                        height: '12px',
                        borderRadius: '3px',
                        background: x.c,
                        marginRight: '6px',
                      }}
                    ></i>
                    {x.n}
                  </span>
                  <b>
                    {x.v + ' '}
                    <small>{'(' + x.pct + '%)'}</small>
                  </b>
                </div>
              ))}
            </div>
          </div>
          <p>
            <b>{'Жами: ' + c.tot + ' сўм'}</b>
          </p>
        </>
      ) : (
        <p className="m">{c.em}</p>
      )}
    </section>
  );
}

export function Expg(props: Record<string, unknown>) {
  const d = props.d as ExpgD | undefined;
  if (!d) return null;
  return (
    <>
      {props.page===true ? <h1>📊 Харажатлар ва графиклар</h1> : null}
      <div className="two">
        {d.cards.map((c, i) => (
          <ExpCard c={c} key={i} />
        ))}
      </div>
      {'\n '}
      <div className="grid">
        {d.grid.map((g, i) => (
          <button className="c" data-p={g.p} key={i}>
            <small>{g.a}</small>
            <b className={'n ' + g.k}>
              {g.b.s}
              {g.b.u ? ' ' : null}
              {g.b.u ? <small className="usd">{'$ ' + g.b.u}</small> : null}
            </b>
          </button>
        ))}
      </div>
      {'\n '}
      <details>
        <summary>Графиклар</summary>
        <div className="two">
          {d.splits.map((x, i) => (
            <section className="c" key={i}>
              <h2>{x.t}</h2>
              <div style={{ display: 'flex', height: '14px', borderRadius: '8px', overflow: 'hidden', background: 'var(--line)' }}>
                <i style={{ flex: x.a, background: 'var(--g)' }}></i>
                <i style={{ flex: x.b, background: 'var(--r)' }}></i>
              </div>
              <p>
                {x.la + ': '}
                <b>{x.a}</b>
                {', ' + x.lb + ': '}
                <b>{x.b}</b>
              </p>
            </section>
          ))}
          <section className="c">
            <h2>Даромад ва харажат</h2>
            <div className="bars">
              {d.months.map((x, i) => (
                <div title={x.ti} key={i}>
                  <i style={{ height: x.ih }}></i>
                  <i style={{ height: x.oh }}></i>
                </div>
              ))}
            </div>
            <div className="lbl">
              {d.months.map((x, i) => (
                <span key={i}>
                  {x.m}
                  <br />
                  <b className={x.c}>{x.p}</b>
                </span>
              ))}
            </div>
            <small>Кўк: даромад, сариқ: харажат. Пастда фойда (минг сўм).</small>
          </section>
          {'\n '}
        </div>
      </details>
    </>
  );
}
