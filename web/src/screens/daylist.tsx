import { Plate } from './plate';

// «Кунлик рўйхат» машина қаторлари (8-босқич 11-қадам, 30.12). Сарлавҳа, турлар, йиғинди ва квартиралар ҳам typed JSX.
// Сумма, ёзув ва тугма тури эски коддан тайёр келади (dayListData), эски dayRowsH() билан бир хил синфлар ва матн.
// Тугмалар (data-vopen, data-dopen, data-goform, data-nc-receipts) эски умумий босиш ишловчиси орқали ишлайди.

type Pic = { src?: string; stk?: boolean; ini?: string } | null;
type Row = {
  vid: string;
  name: string;
  plate: string;
  car: { src: string; stk: boolean } | null;
  amt: string;
  cls: string;
  lbl: string;
  who: { id: string; name: string; pic: Pic };
  btn: string;
  rid: string;
};
type Total = { label: string; sum: string };
type Apt = { id: string; name: string; tenant: string; status: string; label: string; amount: string; pay: boolean };
export type DaylistD = { rows: Row[]; msg: string; title: string; tabs: {key: string; label: string; on: boolean}[]; total: Total|null; aptTotal: Total|null; apts: Apt[]; partial: string };

function Face({ w }: { w: Row['who'] }) {
  if (!w.id || !w.pic) return null;
  const p = w.pic;
  return (
    <button type="button" className="bh-fc" data-dopen={w.id} aria-label={'Ҳайдовчи: ' + w.name}>
      {p.src ? (
        <img className={'bh-fi' + (p.stk ? ' stk' : '')} src={p.src} alt="" />
      ) : (
        <span className="bh-fi drv-ini">{p.ini}</span>
      )}
    </button>
  );
}

function Rows({d}:{d:DaylistD}) {
  if (!d.rows.length) return d.msg ? <p className="bh-no">{d.msg}</p> : null;
  return (
    <>
      {d.rows.map((r) => (
        <div className="bh-r" key={r.rid}>
          <button type="button" className="cr" data-vopen={r.vid}>
            {r.car ? (
              <img className={'nh-car' + (r.car.stk ? ' stk' : '')} src={r.car.src} alt="" />
            ) : (
              <span className="nh-car vimg-ph">🚗</span>
            )}
            <span>
              <b>{r.name}</b>
              <Plate p={r.plate} />
            </span>
          </button>
          <span className="mn">
            <b className={r.cls}>{r.amt}</b>
            <small>{r.lbl}</small>
          </span>
          <div className="dr">
            <Face w={r.who} />
            {r.who.id ? (
              <button type="button" className="bh-nm" data-dopen={r.who.id}>
                {r.who.name}
              </button>
            ) : (
              <span className="bh-nm">{r.who.name}</span>
            )}
            {r.btn === 'rc' ? (
              <button type="button" className="py c" data-nc-receipts="1">
                Чекни кўриш
              </button>
            ) : r.btn === 'pay' ? (
              <button type="button" className="py" data-goform={'vehicles:carpay:' + r.rid}>
                Пул олиш
              </button>
            ) : null}
          </div>
        </div>
      ))}
    </>
  );
}

function TotalLine({t}:{t:Total}) { return <p className="tt"><span>{t.label}</span><b>{t.sum}</b></p> }
export function Daylist(props: Record<string, unknown>) {
  const d = props.d as DaylistD | undefined;
  if (!d) return null;
  return <div className="ow bh bh-d">
    <button type="button" className="ow-btn " data-p="home">‹ Бош саҳифа</button>
    <h1>{d.title}</h1>
    <div className="bh-sg">{d.tabs.map(t=><button type="button" data-bh={'tab:'+t.key} aria-pressed={t.on} key={t.key}>{t.label}</button>)}</div>
    {d.total && <TotalLine t={d.total}/>}
    {d.aptTotal && <><TotalLine t={d.aptTotal}/><div className="hd-box">{d.apts.map(a=><div className="hd-ap" key={a.id}>
      <button type="button" className="hd-i" data-hopen={a.id}><span className="nh-car nh-hico">🏢</span><span className="hd-n"><strong>{a.name}</strong><small>{a.tenant}</small></span><span className="hd-r"><b className={a.status}>{a.label}</b><small>{a.amount}</small></span></button>
      {a.pay && <button type="button" className="apt-ok " data-aptpay={a.id}>✅ Тўланди</button>}
    </div>)}</div></>}
    {d.partial && <p className="tt"><small>{d.partial}</small></p>}
    <Rows d={d}/>
  </div>
}
