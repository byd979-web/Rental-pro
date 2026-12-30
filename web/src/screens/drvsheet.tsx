// Ҳайдовчи карточкасининг пастдан чиқадиган ойнаси (28-иш, 30.12): қарзи нимадан йиғилгани, рейтинг, ишончнома ва жавобгарлик.
// Жарималар ойнаси билан бир хил қобиқ (finesheet.tsx). Ҳисоб эски кодда (drsData), бу ер фақат чизади.
// Босишлар (data-fsh, data-fsx, data-goform, data-void) эски умумий ишловчи орқали ишлайди.
import { DrvBal, DrvScore } from './drvbal';
import { Permits } from './permits';

type Day = { t: string; a: string };
type Rent = { id: string; car: string; per: string; sum: string; cls: string; tot: string; days: Day[] };
type Debt = { pct: number; pay: string; rents: Rent[]; fine: { n: string; a: string; go: string } | null; more: string; bal: unknown; pays: Day[] };
export type DrvSheetD = {
  k: 'b' | 's' | 'p' | 'x';
  // 29-иш: карточка бўлими. Мазмуни (data-slot) эски кодда тайёр турган қисмдан кўчиб келади (drsFill), React бу жойга тегмайди
  bag?: string;
  t: string;
  s: string;
  debt?: Debt;
  score?: unknown;
  rows?: unknown[];
  form?: string;
};

function Line({ x }: { x: Day }) {
  return (
    <div className="ds-d">
      <span>{x.t}</span>
      <b>{x.a}</b>
    </div>
  );
}

function DebtBox({ d }: { d: Debt }) {
  return (
    <>
      {d.pay ? (
        <button type="button" className="fs-go ds-pay" data-goform={'vehicles:carpay:' + d.pay}>
          💵 Пул олиш
        </button>
      ) : null}
      {d.rents.length || d.fine ? <h3>Нимадан йиғилган</h3> : null}
      {d.rents.map((r) => (
        <div className="fs-r ds-r" key={r.id}>
          <div className="ds-1">
            <b>{r.car}</b>
            <strong className={r.cls}>{r.sum}</strong>
          </div>
          <small>{r.per}</small>
          <small>{r.tot}</small>
          {r.days.map((x) => (
            <Line x={x} key={x.t} />
          ))}
        </div>
      ))}
      {d.fine ? (
        <button type="button" className="fs-r ds-r ds-f" data-fsh={d.fine.go}>
          <span className="ds-1">
            <b>{'🚓 ' + d.fine.n}</b>
            <strong className="r">{d.fine.a}</strong>
          </span>
          <small>Бугунги чегирма билан · кўриш ›</small>
        </button>
      ) : null}
      {d.more ? <small className="ds-m">{d.more}</small> : null}
      {d.rents.length ? (
        <div className="ds-pc">
          <small>{'Ижара пулининг ' + d.pct + '% тўланган'}</small>
          <span className="fs-w">
            <i style={{ width: Math.min(100, d.pct) + '%' }}></i>
          </span>
        </div>
      ) : null}
      <DrvBal d={d.bal} />
      {d.pays.length ? <h3>Охирги тўловлари</h3> : null}
      {d.pays.map((x, i) => (
        <Line x={x} key={i} />
      ))}
    </>
  );
}

function PermitBox({ d }: { d: DrvSheetD }) {
  return (
    <>
      {d.rows?.length ? <Permits rows={d.rows} /> : <p className="ds-m">Ҳали киритилмаган.</p>}
      <h3>Янгисини қўшиш ёки муддатини янгилаш</h3>
      <form data-k="permits" dangerouslySetInnerHTML={{ __html: d.form || '' }} />
    </>
  );
}

export function DrvSheet(props: Record<string, unknown>) {
  const d = props.d as DrvSheetD | undefined;
  if (!d) return null;
  return (
    <>
      <button type="button" className="cxs-bg" data-fsx="1" aria-label="Ёпиш"></button>
      <div className="cxs-p" role="dialog" aria-label={d.t}>
        <div className="cxs-t">
          <b>
            {d.t}
            {d.s ? <small>{d.s}</small> : null}
          </b>
          <button type="button" data-fsx="1" aria-label="Ёпиш">
            ✕
          </button>
        </div>
        <div className="cxs-b">
          {d.k === 'x' ? <div className="ds-x" data-slot={d.bag}></div> : null}
          {d.k === 'b' && d.debt ? <DebtBox d={d.debt} /> : null}
          {d.k === 's' ? <DrvScore d={d.score} /> : null}
          {d.k === 'p' ? <PermitBox d={d} /> : null}
        </div>
      </div>
    </>
  );
}
