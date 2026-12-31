// A8: search screen presentation only. Query, calculations, navigation and access rules
// are owned by the existing application. Keep the classic markup for rollback.
type LinkRow = { kind: 'contract' | 'property' | 'vehicle' | 'driver'; id: string; title: string; info: string };
type OperationRow = { kind: 'operation'; id: string; title: string; info: string; inc: boolean; amt: string; sub: string };
type Result = LinkRow | OperationRow;
export type FindD = { query: string; rows: Result[] };

export function Find(props: Record<string, unknown>) {
  const d = props.d as FindD | undefined;
  if (!d) return null;
  return <>
    <h1>Қидирув</h1>
    <input id="q" placeholder="Қидириш" defaultValue={d.query} style={{width: '100%', margin: '12px 0'}} />
    <section className="c">
      <h2>Натижалар</h2>
      {d.rows.length ? d.rows.map(r => (
        <div className="row" key={r.kind + ':' + r.id}
          {...(r.kind === 'driver' ? {'data-drow': r.id, role: 'button', tabIndex: 0} : {})}>
          <div>{r.title}<br/><small>{r.info}</small></div>
          <div>
            {r.kind === 'contract' ? <button type="button" data-open={r.id}>Очиш</button> :
             r.kind === 'property' ? <button type="button" data-edit={'properties:' + r.id}>Объект</button> :
             r.kind === 'vehicle' ? <button type="button" data-vopen={r.id}>Очиш</button> :
             r.kind === 'driver' ? <span className="drow-go">›</span> :
             r.kind === 'operation' ? <span className={r.inc ? 'g' : 'r'}>{r.amt}{r.sub ? <small className="usd">{r.sub}</small> : null}</span> : null}
            <br/><small>{r.kind === 'operation' && r.inc ? <><button type="button" data-doc={'r:' + r.id}>Чек</button>{' '}</> : null}</small>
          </div>
        </div>
      )) : <p className="m">{d.query ? 'Ҳеч нарса топилмади.' : 'Исм, телефон, манзил, давлат рақами ёки сумма ёзинг.'}</p>}
    </section>
  </>;
}
