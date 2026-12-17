// «Тўловлар» саҳифасидаги сузгич тугмалари: Барчаси, Кирим, Чиқим, Залоглар, Қарздорлар.
// Сонлар эски коддан келади (payChipsData), бу ер фақат чизади. Кўриниши эскиси билан бир хил.
type C = { k: string; on: boolean; dot: string; t: string };

export function PayChips(props: Record<string, unknown>) {
  const items = (Array.isArray(props.items) ? props.items : []) as C[];
  return (
    <div className="pay-chips">
      {items.map((c) => (
        <button key={c.k} type="button" className={'pay-chip' + (c.on ? ' on' : '')} data-payf={c.k}>
          {c.dot ? <i className={'dot ' + c.dot}></i> : null}
          {c.t}
        </button>
      ))}
    </div>
  );
}
