import { CarLine, type CarLineD } from './carline';
// «Тафсилотлар» саҳифаси: Кирим, Харажатлар, Соф пул оқими, Муддатлар ва «Бугун кутилаётган авто тўлови» (8-босқич 16-қадам, 30.12).
// Ҳамма сумма ва матн эски ҳисобдан тайёр келади (rpDetData). Тугмалар (data-p, data-doc, data-vopen, data-hopen) эски умумий
// босиш ишловчиси орқали ишлайди. Фаол, Пассив, Ижарада ва Бўш машиналар қаторлари ҳам typed JSX.

export type Op = { id: string; type: string; info: string; inc: boolean; amt: string; sub: string };
export type Due = { at: string; id: string; c: string; u: string; dash: string; b: string; label: string; sm: string };
type Exp = { id: string; t: string; b: string };
export type RpdetD = { t: string; kind: 'ops' | 'dates' | 'exp' | 'cars'; ops: Op[]; dates: Due[]; exp: Exp[]; cars:CarLineD[] };

export function OpRow({ r }: { r: Op }) {
  return (
    <div className="row">
      <div>
        {r.type}
        <br />
        <small>{r.info}</small>
      </div>
      <div>
        <span className={r.inc ? 'g' : 'r'}>
          {r.amt}
          {r.sub ? <small className="usd">{r.sub}</small> : null}
        </span>
        <br />
        <small>
          {r.inc ? (
            <>
              <button type="button" data-doc={'r:' + r.id}>
                Чек
              </button>{' '}
            </>
          ) : null}
        </small>
      </div>
    </div>
  );
}

export function Ring({ x }: { x: Due }) {
  const at = x.at === 'hopen' ? { 'data-hopen': x.id } : { 'data-vopen': x.id };
  return (
    <button type="button" className="rp-due" {...at}>
      <span className={'rp-wheel ' + x.c} data-urgency={x.u}>
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <circle cx="24" cy="24" r="20" />
          <circle cx="24" cy="24" r="20" pathLength={100} strokeDasharray={x.dash} />
        </svg>
        <b>{x.b}</b>
      </span>
      <strong>{x.label}</strong>
      <small>{x.sm}</small>
    </button>
  );
}

export function Rpdet(props: Record<string, unknown>) {
  const d = props.d as RpdetD | undefined;
  if (!d) return null;
  const body =
    d.kind === 'ops' ? (
      d.ops.length ? (
        d.ops.map((r) => <OpRow r={r} key={r.id} />)
      ) : null
    ) : d.kind === 'dates' ? (
      d.dates.length ? (
        <div className="rp-all-dates">
          {d.dates.map((x, i) => (
            <Ring x={x} key={i} />
          ))}
        </div>
      ) : null
    ) : d.kind==='cars' ? (d.cars.length?d.cars.map(r=><CarLine d={r} key={r.id}/>):null) : d.exp.length ? (
      d.exp.map((x, i) => (
        <button className="rowb" data-vopen={x.id} key={i}>
          {x.t}
          <br />
          <b>{x.b}</b>
        </button>
      ))
    ) : null;
  return (
    <>
      <button type="button" data-p="home">
        ‹ Бош саҳифа
      </button>
      <section className="c">
        <h2>{d.t}</h2>
        {body ?? <p className="m">Ёзув йўқ</p>}
      </section>
    </>
  );
}
