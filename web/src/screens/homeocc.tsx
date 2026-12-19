// Бош саҳифадаги машина расми, «Фаол ижаралар» ва «Бандлик».
// Рақамлар ва расм эски коддан келади (hmOccData), бу ер фақат чизади. Кўриниши эскиси билан бир хил.
type O = { src: string; stk?: boolean; svg: string; act: string; actS: string; occ: string; occS: string };

export function HomeOcc(props: Record<string, unknown>) {
  const d = (props.d || {}) as O;
  return (
    <section className="c hm-occ">
      <button type="button" className="hm-carbtn" data-p="carlist" aria-label="Ҳамма машиналар">
        {d.src ? (
          <img src={d.src} alt="BYD Song Plus" className={d.stk ? 'hm-car stk' : 'hm-car'} />
        ) : (
          <span className="hm-car hm-carsvg" dangerouslySetInnerHTML={{ __html: d.svg }}></span>
        )}
      </button>
      <div><small>Фаол ижаралар</small><b>{d.act}</b><small>{d.actS}</small></div>
      <div><small>Бандлик</small><b>{d.occ}</b><small>{d.occS}</small></div>
    </section>
  );
}
