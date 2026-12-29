// Машина карточкасидаги «Жорий ижара» боши: ҳайдовчи, телефон ва қаторлар (муддат, кунлик, қарз, залог).
// Маълумот эски коддан келади (rhData), бу ер фақат чизади.
import { Rows, type RowData } from './rows';
// v333 (эга, 29.12): рақам +998 билан бутун, ёнида ✈️ Telegram'да ёзиш (index.html даги tel() билан бир хил)
const telD = (p: string) => { let d = String(p || '').replace(/\D/g, ''); if (d.length === 9) d = '998' + d; return d.length >= 11 && d.length <= 15 ? d : ''; };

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
            <a className="tel" href={telD(x.ph) ? 'tel:+' + telD(x.ph) : 'tel:' + x.ph.replace(/[^\d+]/g, '')}>
              {x.ph}
            </a>
            {telD(x.ph) ? (
              <>
                {' '}
                <a className="tel-tg" href={'https://t.me/+' + telD(x.ph)} target="_blank" rel="noopener" aria-label="Telegram'да ёзиш">
                  ✈️
                </a>
              </>
            ) : null}
          </span>
        ) : null}
      </div>
      <div className="cv-rows">
        <Rows rows={x.rows} />
      </div>
    </>
  );
}
