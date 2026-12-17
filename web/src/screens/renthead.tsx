// Машина карточкасидаги «Жорий ижара» боши: ҳайдовчи, телефон ва қаторлар (муддат, кунлик, қарз, залог).
// Маълумот эски коддан келади (rhData), бу ер фақат чизади.
import { Rows, type RowData } from './rows';

type RH = { ini: string; name: string; drv: string; ph: string; rows: RowData[] };

export function RentHead(props: Record<string, unknown>) {
  const x = props as unknown as RH;
  return (
    <>
      <div className="cv-rh">
        <span className="hm-av">{x.ini}</span>
        <div className="cv-rn">
          <small>Жорий ижара (Фаол)</small>
          {x.drv ? (
            <button type="button" className="rowb" data-dopen={x.drv}>
              <b>{(x.name || '—') + ' ›'}</b>
            </button>
          ) : (
            <b>{x.name || '—'}</b>
          )}
        </div>
        {x.ph ? (
          <span className="cv-tel">
            <a className="tel" href={'tel:' + x.ph.replace(/[^\d+]/g, '')}>
              {x.ph}
            </a>
          </span>
        ) : null}
      </div>
      <div className="cv-rows">
        <Rows rows={x.rows} />
      </div>
    </>
  );
}
