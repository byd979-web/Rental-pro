import { Plate } from './plate';

// A8: whole cash route including receipt detail in typed JSX; existing calculations and delegated actions unchanged.
// Тугмалар (data-vopen, data-dopen, data-cash-open, data-hopen, data-p) эски умумий босиш ишловчиси орқали ишлайди.

type Pic = { src?: string; stk?: boolean; zoom?: string; ini?: string } | null;
type Who = { id: string; name: string; pic: Pic };
type Detail = {amount:string;usd:string;note:string;receipt:string;id:string};
type Chip = {key:string;label:string;on:boolean;amount?:string};
type CarRow = {
  t: 'car';
  key: string;
  vid: string;
  img: Pic;
  name: string;
  plate: string;
  open: boolean;
  sum: string;
  n: number;
  who: Who[];
  meta: string;
  dc: string;
  dt: string;
  ops: Detail[];
};
type OpRow = {
  t: 'op';
  key: string;
  go: [string, string];
  img: Pic;
  ph: string;
  title: string;
  sub: string;
  open: boolean;
  amt: string;
  time: string;
  ops: Detail[];
};
export type CashlistD = { rows: (CarRow | OpRow)[]; msg: string; classic:boolean; theme:string;dateLabel:string;maxDate:string;periods:Chip[];dates:{label:string;key:string;value:string}[];cap:string;sum:string;subtitle:string;groups:Chip[];views:Chip[];more:number;due:{label:string;amount:string;cls:string}[] };

function CarImg({ p }: { p: Pic }) {
  if (p && p.src)
    return <img className={'cs-img' + (p.stk ? ' stk' : '')} src={p.src} alt="" data-zoom={p.zoom} />;
  return <span className="cs-img vimg-ph">🚗</span>;
}

function DrvImg({ p }: { p: Pic }) {
  if (p && p.src)
    return <img className={'cs-dimg' + (p.stk ? ' stk' : '')} src={p.src} alt="" data-zoom={p.zoom ? p.zoom : undefined} />;
  return <span className="cs-dimg drv-ini">{p ? p.ini : ''}</span>;
}

function Ops({ h }: { h: Detail[] }) {
  return h.length ? <div className="cs-ops">{h.map(o=><div className="cs-op" key={o.id}><div><b className="g">{o.amount}{o.usd && <> <small className="usd">{o.usd}</small></>}</b><small>{o.note}</small></div><span>{o.receipt && <button type="button" data-rcpt={o.receipt}>Асл чек</button>}<button type="button" data-doc={'r:'+o.id}>Чек</button></span></div>)}</div> : null;
}

function Car({ r }: { r: CarRow }) {
  const car = (
    <>
      <CarImg p={r.img} />
      <span>
        <b>{r.name}</b>
        <Plate p={r.plate} />
      </span>
    </>
  );
  return (
    <div className="cs-row">
      <div className="cs-top">
        {r.vid ? (
          <button type="button" className="cs-car" data-vopen={r.vid}>
            {car}
          </button>
        ) : (
          <div className="cs-car">{car}</div>
        )}
        <button type="button" className="cs-sum" data-cash-open={'v:' + r.key} aria-expanded={r.open ? 'true' : 'false'}>
          <b>{r.sum}</b>
          <small>{r.n + ' та тўлов ' + (r.open ? '▴' : '▾')}</small>
        </button>
      </div>
      {r.who.map((w, i) =>
        w.id ? (
          <button type="button" className="cs-drv" data-dopen={w.id} key={i}>
            <DrvImg p={w.pic} />
            <span>{w.name}</span>
          </button>
        ) : (
          <div className="cs-drv" key={i}>
            <span>{'👤 ' + w.name}</span>
          </div>
        ),
      )}
      <div className="cs-meta">
        <span>{r.meta}</span>
        <span>
          {'Қарзи: '}
          <b className={r.dc}>{r.dt}</b>
        </span>
      </div>
      <Ops h={r.ops} />
    </div>
  );
}

function Op({ r }: { r: OpRow }) {
  const go = { [r.go[0]]: r.go[1] };
  return (
    <div className="cs-row">
      <div className="cs-top">
        <button type="button" className="cs-car" {...go}>
          {r.ph ? <span className="cs-img vimg-ph">{r.ph}</span> : <CarImg p={r.img} />}
          <span>
            <b>{r.title}</b>
            <small>{r.sub}</small>
          </span>
        </button>
        <button type="button" className="cs-sum" data-cash-open={'o:' + r.key} aria-expanded={r.open ? 'true' : 'false'}>
          <b>{r.amt}</b>
          <small>{r.time + ' ' + (r.open ? '▴' : '▾')}</small>
        </button>
      </div>
      <Ops h={r.ops} />
    </div>
  );
}

function Rows({d}:{d:CashlistD}) {
  if (!d.rows.length) return <p className="m">{d.msg}</p>;
  return <>{d.rows.map((r) => (r.t === 'car' ? <Car r={r} key={'v' + r.key} /> : <Op r={r} key={'o' + r.key} />))}</>;
}

function Chips({items,kind}:{items:Chip[];kind:string}){return <>{items.map(t=><button type="button" {...{['data-'+kind]:t.key}} aria-pressed={t.on} key={t.key}>{t.label}{t.amount!==undefined&&<b>{t.amount}</b>}</button>)}</>}
export function Cashlist(props:Record<string,unknown>){
 const d=props.d as CashlistD|undefined;if(!d)return null;
 return <div className="ow cs">
 {d.classic?<h1>Тушум</h1>:<><div className="rp-brand">Rental Pro<button data-thm="1" aria-label="Режимни алмаштириш">{d.theme}</button></div><div className="ow-title"><h1>Тушум</h1><button type="button" className="ow-btn " data-p="calendar">{d.dateLabel}</button></div></>}
 <div className="cs-chips"><Chips items={d.periods} kind="cashp"/></div>
 {d.dates.length>0&&<div className="cs-dates">{d.dates.map(t=><label key={t.key}>{t.label}<input type="date" data-f={t.key} max={d.maxDate} defaultValue={t.value}/></label>)}</div>}
 <section className="cs-hero"><small>{d.cap}</small><b data-rp-number="">{d.sum}</b><small>{d.subtitle}</small></section>
 <div className="cs-groups"><Chips items={d.groups} kind="cashg"/></div>
 {d.views.length>0&&<div className="cs-chips cs-two"><Chips items={d.views} kind="cashv"/></div>}
 <Rows d={d}/>
 {d.more>0&&<button type="button" className="pay-more" data-paymore="1">{'Яна кўрсатиш ('+d.more+' та)'}</button>}
 {d.due.length>0&&<section className="cs-info"><h2>Ижара ҳақи қандай қопланган</h2><p>Бу тушум эмас: олдинроқ тўланган пул ҳам бугунги кунни ёпади.</p><div className="cs-kv">{d.due.map(t=><span key={t.label}>{t.label}<b className={t.cls||undefined}>{t.amount}</b></span>)}</div></section>}
 </div>
}
