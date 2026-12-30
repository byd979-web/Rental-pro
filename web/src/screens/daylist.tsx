import { Plate } from './plate';

// «Кунлик рўйхат» машина қаторлари (8-босқич 11-қадам, 30.12). Сарлавҳа, турлар, йиғинди ва квартиралар эски кодда қолади.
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
export type DaylistD = { rows: Row[]; msg: string };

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

export function Daylist(props: Record<string, unknown>) {
  const d = props.d as DaylistD | undefined;
  if (!d) return null;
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
