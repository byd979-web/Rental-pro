// «⚠️ Тўлдирилмаган» саҳифаси (8-босқич 2-қадам, 29.12). Маълумот эски коддан келади (gapsData), бу ер фақат чизади.
// Эски gapsPage билан бир хил синфлар ва матн. Ном босилса карточка (data-vopen / data-dopen), ✏️ белгиси босилса
// шу майдоннинг шакли очилади (data-edit + data-rp-focus, 9 ва 15-иш).
import { Plate } from './plate';

type Chip = { l: string; k: number };
type Miss = { t: string; f: string };
type Car = { id: string; plate: string; name: string; rent: boolean; drv: string; miss: Miss[] };
type Drv = { id: string; name: string; act: boolean; miss: Miss[] };
export type GapsD = { empty: boolean; sumC: Chip[]; sumD: Chip[]; cars: Car[]; drv: Drv[] };

function Sum({ items }: { items: Chip[] }) {
  return (
    <div className="gp-sum">
      {items.map((x) => (
        <span key={x.l}>
          {x.l} <b>{x.k}</b>
        </span>
      ))}
    </div>
  );
}

function Chips({ miss, k, id }: { miss: Miss[]; k: 'vehicles' | 'drivers'; id: string }) {
  const open = k === 'vehicles' ? { 'data-vopen': id } : { 'data-dopen': id };
  return (
    <span>
      {miss.map((m) =>
        m.f ? (
          <button type="button" key={m.t} className="gp-f" data-edit={k + ':' + id} data-rp-focus={m.f}>
            {m.t + ' ✏️'}
          </button>
        ) : (
          <button type="button" key={m.t} {...open}>
            {m.t}
          </button>
        ),
      )}
    </span>
  );
}

export function Gaps(props: Record<string, unknown>) {
  const d = (props.d || { empty: true, sumC: [], sumD: [], cars: [], drv: [] }) as GapsD;
  const head = (
    <>
      <h1>⚠️ Тўлдирилмаган</h1>
      <p className="muted">
        Йўқ ёки муддати ўтган маълумот ва ҳужжатлар. Ҳозир ишлаётганлар тепада. ✏️ белгилисини босинг, шу жойни ёзасиз.
        Қолганини босинг, карточкаси очилади.
      </p>
    </>
  );
  if (d.empty)
    return (
      <>
        {head}
        <p className="m">Ҳамма ҳайдовчи ва машинанинг маълумоти тўлиқ ✅</p>
      </>
    );
  return (
    <>
      {head}
      {d.cars.length ? (
        <>
          <h2 className="gp-h">🚗 Машиналар · {d.cars.length}</h2>
          <Sum items={d.sumC} />
          <div className="gp-list">
            {d.cars.map((x) => (
              <div key={x.id} className={'gp-row' + (x.rent ? ' gp-act' : '')}>
                <button type="button" className="gp-o" data-vopen={x.id}>
                <b>
                  {x.plate ? <Plate p={x.plate} /> : null} {x.name}
                </b>
                {x.rent ? <small className="gp-now">🚗 ижарада{x.drv ? ' · ' + x.drv : ''}</small> : null}
                </button>
                <Chips miss={x.miss} k="vehicles" id={x.id} />
              </div>
            ))}
          </div>
        </>
      ) : null}
      {d.drv.length ? (
        <>
          <h2 className="gp-h">👤 Ҳайдовчилар · {d.drv.length}</h2>
          <Sum items={d.sumD} />
          <div className="gp-list">
            {d.drv.map((x) => (
              <div key={x.id} className={'gp-row' + (x.act ? ' gp-act' : '')}>
                <button type="button" className="gp-o" data-dopen={x.id}>
                <b>{x.name}</b>
                {x.act ? <small className="gp-now">🚗 ҳозир машинада</small> : null}
                </button>
                <Chips miss={x.miss} k="drivers" id={x.id} />
              </div>
            ))}
          </div>
        </>
      ) : null}
    </>
  );
}
