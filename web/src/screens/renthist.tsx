// Ҳайдовчи карточкасидаги «Ижара тарихи»: ҳар ижара, жами нархи, қарзи, ✏️ Ўзгартириш ва 🗑 тугмалари.
// Маълумот эски коддан келади (rhistData), бу ер фақат чизади. Тугмалар эскисидек data-edit / data-void билан ишлайди.
import { Mini, type MiniD } from './mini';

type M = { s: string; u: string };
type Rw = { id: string; veh: string; per: string; tot: M; debt: string; armed: boolean };

export function RentHist(props: Record<string, unknown>) {
  const rows = (props.rows as Rw[]) || [];
  return (
    <section className="c">
      <h2>
        <Mini m={props.mini as MiniD} />
        Ижара тарихи
      </h2>
      {rows.length ? (
        rows.map((r) => (
          <div className="row" key={r.id}>
            <div>
              {r.veh}
              <br />
              <small>{r.per}</small>
            </div>
            <div>
              {r.tot.s}
              {r.tot.u ? (
                <>
                  {' '}
                  <small className="usd">{'$ ' + r.tot.u}</small>
                </>
              ) : null}
              <br />
              <small>
                {r.debt ? <span className="r">{'Қарз ' + r.debt}</span> : 'Тўланган'}{' '}
                <button type="button" data-edit={'rentals:' + r.id}>
                  ✏️ Ўзгартириш
                </button>{' '}
                <button type="button" data-t="rentals" data-void={r.id}>
                  {r.armed ? 'Тасдиқлайсизми?' : '🗑'}
                </button>
              </small>
            </div>
          </div>
        ))
      ) : (
        <p className="m">Ҳали ижара олмаган.</p>
      )}
    </section>
  );
}
