// Бош саҳифадаги тез тугмалар қатори («🔑 Ижарага бериш» … ва «🚗 Авто» …).
// Тугмалар рўйхати эски коддан келади (hmBtnsData), бу ер фақат чизади. Кўриниши эскиси билан бир хил.
type Bt = { cls: string; k: 'goform' | 'p'; v: string; t: string };

export function HomeBtns(props: Record<string, unknown>) {
  const items = (Array.isArray(props.items) ? props.items : []) as Bt[];
  return (
    <div className={String(props.cls || '')}>
      {items.map((b, n) =>
        b.k === 'goform' ? (
          <button key={n} type="button" className={b.cls} data-goform={b.v}>{b.t}</button>
        ) : (
          <button key={n} type="button" className={b.cls} data-p={b.v}>{b.t}</button>
        ),
      )}
    </div>
  );
}
