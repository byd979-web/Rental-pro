// «Тўловлар ва касса» саҳифасидаги тўловлар рўйхати қаторлари (Барчаси / Кирим / Чиқим).
// Маълумот эски коддан келади (payOpData), бу ер фақат чизади. Тугмалар эскисидек data-doc / data-fix / data-void билан.
import { Mini, type MiniD } from './mini';

type M = { s: string; u: string };
export type R = { id: string; txt: string; av: MiniD; ini: string; in: boolean; t: string; sub: string; sh: string; amt: M; dep: boolean; armed: boolean; rc?: string };

export function PayRows(props: Record<string, unknown>) {
  const rows = (props.rows as R[]) || [];
  return (
    <>
      {rows.map((o) => (
        <OpRow o={o} key={o.id} />
      ))}
    </>
  );
}

export function OpRow({ o }: { o: R }) {
        const sg = o.in ? '+' : '−';
        return (
          <details className="pay-row" data-txt={o.txt}>
            <summary className="pay-sum">
              <span className="pay-av">
                {o.av ? <Mini m={o.av} cls="pay-dimg" /> : o.ini}
                <i className={o.in ? 'gr' : 're'}>{sg}</i>
              </span>
              <span className="pay-m">
                <b>{o.t}</b>
                <small>{o.sh || o.sub}</small>
              </span>
              <span className="pay-r">
                <b className={o.in ? 'g' : 'r'}>
                  {sg + o.amt.s}
                  {o.amt.u ? (
                    <>
                      {' '}
                      <small className="usd">{'$ ' + o.amt.u}</small>
                    </>
                  ) : null}
                </b>
                <i className="pay-ch">›</i>
              </span>
            </summary>
            <div className="pay-det">
              {o.dep ? <em className="pay-bd go">Залог</em> : o.in ? <em className="pay-bd gr">Кассага кирим</em> : <em className="pay-bd re">Чиқим</em>}
              <small>{o.sub}</small>
              <span className="pay-btns">
                {o.rc ? (
                  <>
                    <button type="button" data-rcpt={o.rc}>
                      Чекни кўриш
                    </button>{' '}
                  </>
                ) : null}
                {o.in ? (
                  <>
                    <button type="button" data-doc={'r:' + o.id}>
                      Чек
                    </button>{' '}
                  </>
                ) : null}
                <button type="button" data-fix={o.id}>
                  Таҳрирлаш
                </button>{' '}
                <button data-void={o.id}>{o.armed ? 'Тасдиқлайсизми?' : 'Бекор қилиш'}</button>
              </span>
            </div>
          </details>
        );
}
