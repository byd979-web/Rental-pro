// «⚠️ Тўлдирилмаган» саҳифаси (8-босқич 2-қадам, 29.12). Маълумот эски коддан келади (gapsData), бу ер фақат чизади.
// Эски gapsPage билан бир хил синфлар ва матн. Қаторни босиш эски илова каби data-vopen / data-dopen орқали.
import { Plate } from './plate';

type Chip = { l: string; k: number };
type Car = { id: string; plate: string; name: string; rent: boolean; drv: string; miss: string[] };
type Drv = { id: string; name: string; act: boolean; miss: string[] };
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

export function Gaps(props: Record<string, unknown>) {
  const d = (props.d || { empty: true, sumC: [], sumD: [], cars: [], drv: [] }) as GapsD;
  const head = (
    <>
      <h1>⚠️ Тўлдирилмаган</h1>
      <p className="muted">
        Фақат йўқ ёки муддати ўтган ҳужжатлар кўринади. Ҳозир ишлаётганлар тепада. Машина ёки исмни босинг, карточкаси
        очилади.
      </p>
    </>
  );
  if (d.empty)
    return (
      <>
        {head}
        <p className="m">Ҳамма ҳайдовчи ва машинанинг ҳужжати тўлиқ ✅</p>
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
              <button type="button" key={x.id} className={'gp-row' + (x.rent ? ' gp-act' : '')} data-vopen={x.id}>
                <b>
                  {x.plate ? <Plate p={x.plate} /> : null} {x.name}
                </b>
                {x.rent ? <small className="gp-now">🚗 ижарада{x.drv ? ' · ' + x.drv : ''}</small> : null}
                <span>
                  {x.miss.map((m) => (
                    <i key={m}>{m}</i>
                  ))}
                </span>
              </button>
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
              <button type="button" key={x.id} className={'gp-row' + (x.act ? ' gp-act' : '')} data-dopen={x.id}>
                <b>{x.name}</b>
                {x.act ? <small className="gp-now">🚗 ҳозир машинада</small> : null}
                <span>
                  {x.miss.map((m) => (
                    <i key={m}>{m}</i>
                  ))}
                </span>
              </button>
            ))}
          </div>
        </>
      ) : null}
    </>
  );
}
