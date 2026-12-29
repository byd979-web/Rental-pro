// «Залог баланси» саҳифаси (8-босқич 5-қадам, 29.12). Суммалар эски коддан тайёр келади (zalogData: homeData, depLbl),
// бу ер фақат чизади. Эски zalogPage() билан бир хил синфлар ва матн.

type Z = { name: string; dep: string };
export type ZalogD = { title: string; rows: Z[] };

export function Zalog(props: Record<string, unknown>) {
  const d = props.d as ZalogD | undefined;
  if (!d) return null;
  return (
    <>
      <h1>🔒 Залог баланси</h1>
      <section className="c">
        <h2>{d.title}</h2>
        {d.rows.length ? (
          d.rows.map((r, i) => (
            <div className="row" key={i}>
              <div>
                {r.name}
                <br />
                <small></small>
              </div>
              <div>
                <b>{r.dep}</b>
                <br />
                <small></small>
              </div>
            </div>
          ))
        ) : (
          <p className="m">Ижарадаги машиналарда залог йўқ.</p>
        )}
      </section>
    </>
  );
}
