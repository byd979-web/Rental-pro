// Бош саҳифадаги «🛞 Ҳайдовчилар ва машиналар» карточкалари ва «📋 Ҳужжат муддатлари» плиткаси.
// Маълумот эски коддан келади (hmDrvData), бу ер фақат чизади. Кўриниши эски hmDrv билан бир хил.
import { Mini, type MiniD } from './mini';
import { Plate } from './plate';

type Chip = { cls: string; l: string; t: string };
type Card = { did: string; vid: string; w: string; av: MiniD; name: string; vname: string; plate: string; chips: Chip[] };
type H = { cards: Card[]; rem: { n: string; red: boolean } };

export function HomeDrv(props: Record<string, unknown>) {
  const h = props.d as H;
  if (!h) return null;
  return (
    <>
      <section className="hdc-box">
        <div className="hdc-bar">
          <b>🛞 Ҳайдовчилар ва машиналар</b>
          <button type="button" data-p="drivers">
            Барчаси →
          </button>
        </div>
        {h.cards.length ? (
          <div className="hdc-grid">
            {h.cards.map((c, i) => (
              <button key={i} type="button" className="hdc" data-dopen={c.did || undefined} data-vopen={c.did ? undefined : c.vid}>
                {c.w ? <span className={'hdc-w ' + c.w}>!</span> : null}
                <span className="hdc-r1">
                  <Mini m={c.av} cls="hdc-av" />
                  <span className="hdc-t">
                    <b>{c.name}</b>
                    <small>
                      <i className="hdc-st" title="Актив">
                        ●
                      </i>
                      {' ' + c.vname}
                    </small>
                  </span>
                </span>
                <span className="hdc-plw">
                  <Plate p={c.plate} cls="pin hdc-pl" />
                </span>
                {c.chips.length ? (
                  <span className="hdc-rm">
                    {c.chips.map((x, j) => (
                      <span key={j} className={'rm-chip ' + x.cls}>
                        {x.l + ' · ' + x.t}
                      </span>
                    ))}
                  </span>
                ) : null}
              </button>
            ))}
          </div>
        ) : (
          <p className="m">Ҳозир машина минаётган ҳайдовчи йўқ.</p>
        )}
      </section>
      <div className="hm-secs hrm-tile">
        <button type="button" className={'hm-s ' + (h.rem.red ? 'hm-red' : '')} data-p="remind">
          <span className="hm-si">📋</span>
          <b>Ҳужжат муддатлари</b>
          <i>{h.rem.n}</i>
          <em>›</em>
        </button>
      </div>
    </>
  );
}
