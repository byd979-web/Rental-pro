// Умумий қаторлар: эски row(a,b,c) билан бир хил тузилма. Маълумот эски коддан келади.
export type Cell = { tag: 'b' | 'small' | 'text'; cls?: string; text: string } | null;
export type RowData = { a: string; b: string; c: Cell };

function C({ c }: { c: Cell }) {
  if (!c) return null;
  if (c.tag === 'small') return <small>{c.text}</small>;
  if (c.tag === 'text') return <>{c.text}</>;
  return <b className={c.cls || undefined}>{c.text}</b>;
}

export function Rows(props: Record<string, unknown>) {
  const rows = (Array.isArray(props.rows) ? props.rows : []) as RowData[];
  return (
    <>
      {rows.map((r, i) => (
        <div className="row" key={i + ':' + r.a}>
          <div>
            {r.a}
            <br />
            <small>{r.b}</small>
          </div>
          <div>
            <C c={r.c} />
            <br />
            <small></small>
          </div>
        </div>
      ))}
    </>
  );
}
