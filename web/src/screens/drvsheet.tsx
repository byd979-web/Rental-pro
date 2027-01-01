// Ҳайдовчи карточкасининг пастдан чиқадиган ойнаси (28-иш, 30.12): қарзи нимадан йиғилгани, рейтинг, ишончнома ва жавобгарлик.
// Жарималар ойнаси билан бир хил қобиқ (finesheet.tsx). Ҳисоб эски кодда (drsData), бу ер фақат чизади.
// Босишлар (data-fsh, data-fsx, data-goform, data-void) эски умумий ишловчи орқали ишлайди.
import { DrvBal, DrvScore } from './drvbal';
import { Permits } from './permits';

type Day = { t: string; a: string };
type Rent = { id: string; car: string; per: string; sum: string; cls: string; tot: string; days: Day[] };
type Debt = { pct: number; pay: string; rents: Rent[]; fine: { n: string; a: string; go: string } | null; more: string; bal: unknown; pays: Day[] };
export type DrvSheetD = {
  k: 'b' | 's' | 'p' | 'x' | 'z';
  // 29-иш: карточка бўлими. Мазмуни (data-slot) эски кодда тайёр турган қисмдан кўчиб келади (drsFill), React бу жойга тегмайди
  bag?: string;
  t: string;
  s: string;
  debt?: Debt;
  score?: unknown;
  rows?: unknown[];
  form?: string;
  permitRows?: unknown[];
  uploadData?: {link:string;kind:string};
  deadlineData?: {driver:string;kind:string;vehicle:string;vehicleName:string;until:string}|null;
  permitData?: {driver:string;kinds:[string,string][];vehicles:[string,string][]};
  docRows?: { id: string; href: string; img: boolean; kind: string; sub: string }[];
  docStatus?: string; docClass?: string; docDate?: string; docAddress?: string; docVehicle?: string; docMissing?: boolean; upload?: string; edit?: string;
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
      <form data-k="permits">{d.permitData?<><input type="hidden" name="driver" value={d.permitData.driver}/><label>Ҳужжат<select name="kind">{d.permitData.kinds.map(([v,t])=><option key={v} value={v}>{t}</option>)}</select></label><label>Машина<select name="vehicle">{d.permitData.vehicles.map(([v,t])=><option key={v} value={v}>{t}</option>)}</select></label><label>Қачонгача<input name="until" type="date" required/></label><button className="p">Сақлаш</button></>:null}</form>
    </>
  );
}

function DocSlot({ d }: { d: DrvSheetD }) {
  return <>
    <div className={'ds-r fs-r drv-doc-status ' + (d.docClass || 'k1n')}><b>{d.docStatus}</b>{d.docDate ? <small>{d.docDate + ' гача'}</small> : null}{d.docVehicle ? <small>{d.docVehicle}</small> : null}{d.docAddress ? <p>{d.docAddress}</p> : null}{d.docMissing ? <small>Асл файл аниқ боғланмаган. Текшириш керак.</small> : null}</div>
    {d.permitRows?.length ? <Permits rows={d.permitRows} /> : null}
    <h3>Ҳужжат файллари</h3>
    {d.docRows?.length ? d.docRows.map(f => <div className="ds-d drv-doc-file" key={f.id}><span><b>{f.kind}</b><small>{f.sub}</small></span><a href={f.href} target="_blank" rel="noopener">Очиш</a></div>) : <p className="ds-m">Ҳали файл юкланмаган.</p>}
    <div>{d.uploadData?<div className="carbtn"><label className="up">PDF / расм юклаш<input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" data-up={d.uploadData.link} data-kind={d.uploadData.kind} hidden/></label><button type="button" className="up" data-cam="" data-up={d.uploadData.link} data-kind={d.uploadData.kind}>📷 Камера</button></div>:null}</div>
    {d.deadlineData ? <><h3>Муддатни янгилаш</h3><form data-k="permits"><input type="hidden" name="driver" value={d.deadlineData.driver}/><input type="hidden" name="kind" value={d.deadlineData.kind}/><input type="hidden" name="vehicle" value={d.deadlineData.vehicle}/><p>{d.deadlineData.vehicleName}</p><label>Қачонгача<input name="until" type="date" required defaultValue={d.deadlineData.until}/></label><button className="p">Сақлаш</button></form></> : null}
    <p><button type="button" data-edit={'drivers:' + d.edit}>✏️ Ҳайдовчи маълумотларини таҳрирлаш</button></p>
  </>;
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
          {d.k === 'z' ? <DocSlot d={d} /> : null}
        </div>
      </div>
    </>
  );
}
