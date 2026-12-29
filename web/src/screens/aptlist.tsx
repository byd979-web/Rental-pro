// Квартиранинг «Кечиккан тўловлар» ва «Яқин тўловлар» рўйхатлари (8-босқич 6-қадам, 29.12).
// Қарз ва саналар эски коддан тайёр келади (aptData: homeData), бу ер фақат чизади. Эски hsPage('late'/'soon') билан бир хил синфлар ва матн.

type R = { a: string; b: string; c: string; red: boolean; d: string };
export type AptD = { title: string; h1: string; empty: string; rows: R[] };

export function AptList(props: Record<string, unknown>) {
  const d = props.d as AptD | undefined;
  if (!d) return null;
  return (
    <>
      <h1>{d.h1}</h1>
      <section className="c">
        <h2>{d.title}</h2>
        {d.rows.length ? (
          d.rows.map((r, i) => (
            <div className="row" key={i}>
              <div>
                {r.a}
                <br />
                <small>{r.b}</small>
              </div>
              <div>
                {r.red ? <span className="r">{r.c}</span> : r.c}
                <br />
                <small>{r.d}</small>
              </div>
            </div>
          ))
        ) : (
          <p className="m">{d.empty}</p>
        )}
      </section>
    </>
  );
}
