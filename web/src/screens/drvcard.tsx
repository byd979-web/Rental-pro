// Ҳайдовчи карточкаси: «📅 Ҳужжат муддатлари» қаторлари.
// Маълумот эски коддан келади (drvDueData), бу ер фақат чизади.

type Due = { l: string; date: string; cls: string; tag: string };

// эски row(a,b,c,d) билан бир хил тузилма
export function DrvDue(props: Record<string, unknown>) {
  const rows = (Array.isArray(props.rows) ? props.rows : []) as Due[];
  return (
    <>
      {rows.map((r) => (
        <div className="row" key={r.l}>
          <div>
            {r.l}
            <br />
            <small>{r.date || 'киритилмаган'}</small>
          </div>
          <div>
            {r.date ? <b className={r.cls}>{r.tag}</b> : null}
            <br />
            <small></small>
          </div>
        </div>
      ))}
    </>
  );
}
