import { Plate } from './plate';

// «Тушум» тўловлар рўйхати (8-босқич 13-қадам, 30.12). Сарлавҳа, давр ва гуруҳ тугмалари, сана танлаш, жами сумма,
// «Яна кўрсатиш» ва «Ижара ҳақи қандай қопланган» эски кодда қолади. Сумма ва ёзувлар эски ҳисобдан тайёр келади (cashListData).
// Очилган тўлов тафсилоти (Асл чек, Чек тугмалари) ҳали эски коддан тайёр HTML бўлиб келади.
// Тугмалар (data-vopen, data-dopen, data-cash-open, data-hopen, data-p) эски умумий босиш ишловчиси орқали ишлайди.

type Pic = { src?: string; stk?: boolean; zoom?: string; ini?: string } | null;
type Who = { id: string; name: string; pic: Pic };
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
  ops: string;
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
  ops: string;
};
export type CashlistD = { rows: (CarRow | OpRow)[]; msg: string };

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

function Ops({ h }: { h: string }) {
  return h ? <div className="cs-ops" dangerouslySetInnerHTML={{ __html: h }} /> : null;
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

export function Cashlist(props: Record<string, unknown>) {
  const d = props.d as CashlistD | undefined;
  if (!d) return null;
  if (!d.rows.length) return <p className="m">{d.msg}</p>;
  return <>{d.rows.map((r) => (r.t === 'car' ? <Car r={r} key={'v' + r.key} /> : <Op r={r} key={'o' + r.key} />))}</>;
}
