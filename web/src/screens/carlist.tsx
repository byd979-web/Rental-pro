// «Автомобиллар» рўйхати (8-босқич 10-қадам, 30.12). Саҳифа сарлавҳаси ва қидириш қутиси ҳам React'да, маълумот ва navigation эски bridge орқали.
// Ҳолат, ҳайдовчи, пробег ва муддат эски коддан тайёр келади (carlistData), эски carlistCard() билан бир хил синфлар ва матн.
// Қатор (data-vopen2) ва пробег (data-lkm) эски умумий босиш ишловчиси орқали ишлайди.

type Av = { src?: string; stk?: boolean; zoom?: string; ini?: string } | null;
type R = {
  id: string;
  name: string;
  owner: string;
  busy: boolean;
  lbl: string;
  dr: string;
  av: Av;
  from: string;
  km: string;
  ex: { c: string; t: string } | null;
};
export type CarlistD = { n: number; rows: R[] };

function Pic({ a }: { a: Av }) {
  if (!a) return null;
  if (a.src)
    return (
      <img
        className={'cl-dav' + (a.stk ? ' stk' : '')}
        src={a.src}
        alt=""
        data-zoom={a.zoom ? a.zoom : undefined}
      />
    );
  return <span className="cl-dav drv-ini">{a.ini}</span>;
}

export function Carlist(props: Record<string, unknown>) {
  const d = props.d as CarlistD | undefined;
  if (!d) return null;
  return (
    <>
    {props.page===true ? <><h1>Автомобиллар</h1><input id="q" placeholder="Қидириш" defaultValue={String(props.query??'')} style={{width:'100%',margin:'12px 0'}}/></> : null}
    <section className="c">
      <h2>{'Рўйхат (' + d.n + ')'}</h2>
      {d.rows.length ? (
        d.rows.map((r) => (
          <button type="button" className="rowb" data-vopen2={r.id} key={r.id}>
            <div className="row">
              <div>
                <b>{r.name}</b>
                <br />
                <small>
                  {r.owner ? r.owner : null}
                  <b className={r.busy ? 'y' : 'g'}>{r.lbl}</b>
                  {r.busy && r.dr ? (
                    <>
                      {' · '}
                      <Pic a={r.av} />
                      <b className="cl-dn">{r.dr}</b>
                    </>
                  ) : null}
                  {r.busy && r.from ? (
                    <>
                      {' · '}
                      <b>{r.from + ' дан'}</b>
                    </>
                  ) : null}
                </small>
              </div>
              <div>
                {r.km ? <span data-lkm={r.id}>{r.km + ' км'}</span> : '—'}
                <br />
                <small>{r.ex ? <span className={r.ex.c}>{r.ex.t}</span> : null}</small>
                {' ›'}
              </div>
            </div>
          </button>
        ))
      ) : (
        <p className="m">Ҳали автомобиль йўқ.</p>
      )}
    </section>
    </>
  );
}
