// Тўлов календаридаги кунлар тўри (ҳафта кунлари, бўш жойлар ва кун тугмалари).
// Маълумот эски коддан келади (calView ичидаги cells), бу ер фақат чизади. Кўриниши эски тўр билан бир хил.
type C = { k: number; day: string; cls: string; title: string; sm: string; cash: boolean; amt?: string; nt?: string; ex: boolean; fn?: boolean };
const WD = ['Ду', 'Се', 'Чо', 'Па', 'Жу', 'Ша', 'Як'];

export function CalGrid(props: Record<string, unknown>) {
  const w0 = Number(props.w0) || 0;
  const cells = (Array.isArray(props.cells) ? props.cells : []) as C[];
  return (
    <>
      {WD.map((d) => (
        <b key={d}>{d}</b>
      ))}
      {Array.from({ length: w0 }, (_, i) => (
        <i key={'p' + i} className="nr"></i>
      ))}
      {cells.map((c) => (
        <button key={c.day} type="button" className={c.cls} data-calday={c.day} title={c.title}>
          {c.k}
          <small>{c.sm}</small>
          {c.amt ? <span className="cash amt">{c.amt}</span> : c.cash ? <span className="cash">💵</span> : null}
          {c.nt ? <span className="cnt">{c.nt}</span> : null}
          {c.ex ? <span className="exm">🧾</span> : null}
          {c.fn ? <span className="exm">🚓</span> : null}
        </button>
      ))}
    </>
  );
}
