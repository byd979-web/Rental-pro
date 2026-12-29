// «Қарздорлик» саҳифаси (8-босқич 4-қадам, 29.12). Қарзлар эски коддан тайёр келади (debtsData: state, rdebt),
// бу ер фақат чизади. Эски debts() билан бир хил синфлар ва матн. Тугмалар эски илова каби data-open / data-dopen / data-vopen орқали.
// Матн бўлаклари эскисидагидек битта матн тугунида (чизиқ нуқталари бир хил чиқиши учун).
// SMS тугмаси ҳеч нарса юбормайди: телефондаги SMS дастурини матни билан очади.

type Av = { src?: string; stk?: boolean; zoom?: string; ini?: string } | null;
type Con = { id: string; tenant: string; info: string; debt: string; sms: string };
type Rent = { did: string; av: Av; tenant: string; vid: string; vname: string; from: string; som: string; usd: string; sms: string };
export type DebtsD = { cons: Con[]; rents: Rent[] };

function Sms({ href }: { href: string }) {
  if (!href) return null;
  return (
    <a className="btn" href={href}>
      SMS
    </a>
  );
}

function Pic({ a }: { a: Av }) {
  if (!a) return null;
  if (a.src)
    return (
      <img
        className={'lst-dav' + (a.stk ? ' stk' : '')}
        src={a.src}
        alt=""
        data-zoom={a.zoom ? a.zoom : undefined}
      />
    );
  return <span className="lst-dav drv-ini">{a.ini}</span>;
}

function Row({ a, b, c, d }: { a: React.ReactNode; b: React.ReactNode; c: React.ReactNode; d?: React.ReactNode }) {
  return (
    <div className="row">
      <div>
        {a}
        <br />
        <small>{b}</small>
      </div>
      <div>
        {c}
        <br />
        <small>{d}</small>
      </div>
    </div>
  );
}

export function Debts(props: Record<string, unknown>) {
  const d = props.d as DebtsD | undefined;
  if (!d) return null;
  return (
    <>
      <h1>Қарздорлик</h1>
      <div className="two">
        <section className="c">
          <h2>Ижарачилар</h2>
          {d.cons.length ? (
            d.cons.map((x) => (
              <Row
                key={x.id}
                a={
                  <button type="button" className="lnk-d" data-open={x.id}>
                    {x.tenant}
                  </button>
                }
                b={x.info}
                c={<span className="r">{x.debt}</span>}
                d={
                  <>
                    <button type="button" data-open={x.id}>
                      Очиш
                    </button>{' '}
                    <Sms href={x.sms} />
                  </>
                }
              />
            ))
          ) : (
            <p className="m">Қарздор ижарачи йўқ.</p>
          )}
        </section>
        <section className="c">
          <h2>Автомобиль ижараси</h2>
          {d.rents.length ? (
            d.rents.map((r, i) => (
              <Row
                key={i}
                a={
                  r.did ? (
                    <button type="button" className="lnk-d" data-dopen={r.did}>
                      <Pic a={r.av} />
                      {r.tenant}
                    </button>
                  ) : (
                    r.tenant
                  )
                }
                b={
                  <>
                    <button type="button" className="lnk-v" data-vopen={r.vid}>
                      {'🚗 ' + r.vname}
                    </button>
                    {', ' + r.from + ' дан'}
                  </>
                }
                c={
                  <span className="r">
                    {r.som}
                    {r.usd ? (
                      <>
                        {' '}
                        <small className="usd">{r.usd}</small>
                      </>
                    ) : null}
                  </span>
                }
                d={<Sms href={r.sms} />}
              />
            ))
          ) : (
            <p className="m">Қарз йўқ.</p>
          )}
        </section>
      </div>
    </>
  );
}
