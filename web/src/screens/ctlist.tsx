import { Fragment } from 'react';

// «Шартномалар» рўйхати (8-босқич 18-қадам, 31.12). Сарлавҳа, қидирув ва «Янги шартнома» формаси эски кодда қолади.
// Ижарачи, телефон, объект, тўлов ва қарз эски ҳисобдан тайёр келади (ctListD). «✅ Тўланди» (data-aptpay), «Очиш»
// (data-open) ва «🗑» (data-t, data-void) тугмалари эски умумий босиш ишловчиси орқали ишлайди. Бу ер ҳеч нарса сақламайди.

type Row = { id: string; tenant: string; info: string; rent: string; debt: string; apt: boolean; arm: boolean };
export type CtlistD = { rows: Row[] };

export function Ctlist(props: Record<string, unknown>) {
  const d = props.d as CtlistD | undefined;
  if (!d) return null;
  return (
    <section className="c">
      <h2>Рўйхат</h2>
      {d.rows.length ? (
        d.rows.map((r) => (
          <Fragment key={r.id}>
            <div className="row">
              <div>
                {r.tenant}
                <br />
                <small>{r.info}</small>
              </div>
              <div>
                {r.rent}
                <br />
                <small>
                  {r.debt ? (
                    <>
                      <span className="r">{'Қарз ' + r.debt}</span>
                      {' '}
                      {r.apt ? (
                        <button type="button" className="apt-ok " data-aptpay={r.id}>
                          ✅ Тўланди
                        </button>
                      ) : null}
                      {' '}
                      <button type="button" data-open={r.id}>
                        Очиш
                      </button>
                    </>
                  ) : (
                    <>
                      {'Қарз йўқ '}
                      <button type="button" data-open={r.id}>
                        Очиш
                      </button>
                    </>
                  )}
                </small>
              </div>
            </div>
            {' '}
            <button type="button" data-t="contracts" data-void={r.id}>
              {r.arm ? 'Тасдиқлайсизми?' : '🗑'}
            </button>
          </Fragment>
        ))
      ) : (
        <p className="m">Шартнома топилмади.</p>
      )}
    </section>
  );
}
