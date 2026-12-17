// Ҳужжатлар картасидаги юкланган файллар рўйхати (ҳайдовчи, машина, ижарачи).
// Маълумот эски коддан келади (filesData), бу ер фақат чизади. Кўриниши эски docsCard қаторлари билан бир хил.
type F = { id: string; href: string; img: boolean; kind: string; sub: string; armed: boolean };

export function Files(props: Record<string, unknown>) {
  const rows = (Array.isArray(props.rows) ? props.rows : []) as F[];
  if (!rows.length) return <p className="m">Ҳали файл юкланмаган.</p>;
  return (
    <>
      {rows.map((d) => (
        <div className="row" key={d.id}>
          <div>
            <a href={d.href} target="_blank" rel="noopener">
              {d.img ? <img src={d.href} alt="" className="th" /> : <span className="th pdf">PDF</span>}
            </a>
            {d.kind}
            <br />
            <small>{d.sub}</small>
          </div>
          <div>
            <a href={d.href} target="_blank" rel="noopener">
              Очиш
            </a>
            <br />
            <small>
              <button data-t="documents" data-void={d.id}>
                {d.armed ? 'Тасдиқлайсизми?' : 'Ўчириш'}
              </button>
            </small>
          </div>
        </div>
      ))}
    </>
  );
}
