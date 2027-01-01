// «🔔 Эслатмалар» рўйхати (8-босқич 17-қадам, 31.12). Саҳифа сарлавҳаси React'да.
// Сана, ном ва тур эски ҳисобдан тайёр келади (remData). «Бажарилди» тугмаси (data-t, data-void) эски умумий босиш
// ишловчиси орқали ишлайди: биринчи босишда «Тасдиқлайсизми?», иккинчисида белгилайди. Бу ер ҳеч нарса сақламайди.

type Row = { d: string; n: string; t: string; c: string; id: string; arm: boolean };
export type RemlistD = { rows: Row[] };

export function Remlist(props: Record<string, unknown>) {
  const d = props.d as RemlistD | undefined;
  if (!d) return null;
  return (
    <>
    {props.page===true ? <h1>🔔 Эслатмалар</h1> : null}
    <section className="c">
      <h2>Эслатмалар</h2>
      {d.rows.length ? (
        d.rows.map((r, i) => (
          <div className="row" key={i}>
            <div>
              {r.n}
              <br />
              <small>{r.t}</small>
            </div>
            <div>
              <span className={r.c}>{r.d}</span>
              <br />
              <small>
                {r.id ? (
                  <button data-t="tasks" data-void={r.id}>
                    {r.arm ? 'Тасдиқлайсизми?' : 'Бажарилди'}
                  </button>
                ) : null}
              </small>
            </div>
          </div>
        ))
      ) : (
        <p className="m">Яқин муддатлар йўқ.</p>
      )}
    </section>
    </>
  );
}
