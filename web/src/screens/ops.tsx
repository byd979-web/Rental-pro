// «🧾 Охирги операциялар» саҳифаси (8-босқич 7-қадам, 30.12).
// Суммалар ва матн эски коддан тайёр келади (opsData: homeData, money, aptAmt), бу ер фақат чизади.
// Эски hsPage('ops') билан бир хил синфлар ва матн. «Чек» тугмаси эски умумий босиш ишловчиси (data-doc) орқали ишлайди.

type R = { id: string; type: string; info: string; inc: boolean; amt: string; sub: string };
export type OpsD = { rows: R[] };

export function Ops(props: Record<string, unknown>) {
  const d = props.d as OpsD | undefined;
  if (!d) return null;
  return (
    <>
      <h1>🧾 Охирги операциялар</h1>
      <section className="c">
        <h2>Охирги операциялар</h2>
        {d.rows.length ? (
          d.rows.map((r) => (
            <div className="row" key={r.id}>
              <div>
                {r.type}
                <br />
                <small>{r.info}</small>
              </div>
              <div>
                <span className={r.inc ? 'g' : 'r'}>
                  {r.amt}
                  {r.sub ? <small className="usd">{r.sub}</small> : null}
                </span>
                <br />
                <small>
                  {r.inc ? (
                    <>
                      <button type="button" data-doc={'r:' + r.id}>
                        Чек
                      </button>{' '}
                    </>
                  ) : null}
                </small>
              </div>
            </div>
          ))
        ) : (
          <p className="m">Ҳали операция йўқ.</p>
        )}
      </section>
    </>
  );
}
