// Ҳайдовчи карточкасидаги «📝 Бизнинг изоҳлар» қаторлари (сана, изоҳ, ✏️ ва 🗑).
// Таҳрирлаш формаси очиқ бўлмаганда ишлатилади; форма эски кодда қолади. Тугмалар эскисидек data-dnedit / data-dndel билан.
type N = { id: string; date: string; text: string; armed: boolean };

export function DnRows(props: Record<string, unknown>) {
  const did = String(props.did || '');
  const rows = (props.rows as N[]) || [];
  return (
    <>
      {rows.map((n) => (
        <div className="row" key={n.id}>
          <div>
            <b>{n.date}</b>
            <br />
            <small>{n.text}</small>
          </div>
          <div>
            <button type="button" data-dnedit={n.id}>
              ✏️
            </button>{' '}
            <button type="button" data-dndel={did + '|' + n.id}>
              {n.armed ? 'Тасдиқлайсизми?' : '🗑'}
            </button>
            <br />
            <small></small>
          </div>
        </div>
      ))}
    </>
  );
}
