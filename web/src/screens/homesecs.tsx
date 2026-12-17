// Бош саҳифадаги бўлим тугмалари (Ижарадаги объектлар, Бугунги тўловлар ва бошқалар).
// Маълумот эски коддан келади (home ичидаги HSB), бу ер фақат чизади. Кўриниши эски тугмалар билан бир хил.
type S = { k: string; ic: string; t: string; n: string | number; cl: string };

export function HomeSecs(props: Record<string, unknown>) {
  const items = (Array.isArray(props.items) ? props.items : []) as S[];
  return (
    <div className="hm-secs">
      {items.map((s) => (
        <button key={s.k} type="button" className={'hm-s ' + (s.cl || '')} data-p={s.k}>
          <span className="hm-si">{s.ic}</span>
          <b>{s.t}</b>
          {s.n === '' ? null : <i>{s.n}</i>}
          <em>›</em>
        </button>
      ))}
    </div>
  );
}
