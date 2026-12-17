// Бош саҳифадаги «🔒 Залог баланси» тугмаси ва ижара тушуми чизиғи.
// Рақамлар эски коддан келади (hmMoneyData), бу ер фақат чизади. Кўриниши эскиси билан бир хил.
type M = { n: number; dep: string; got: string; plan: string; w: number; rate: string };

export function HomeMoney(props: Record<string, unknown>) {
  const d = (props.d || {}) as M;
  return (
    <>
      <button type="button" className="hm-dep" data-p="zalog">
        <span>🔒 Залог баланси <small>{d.n} та машина · даромад эмас</small></span>
        <b>{d.dep} ›</b>
      </button>
      <div className="hm-trk">
        <small>Ижара тушуми: {d.got} / {d.plan} сўм</small>
        <div className="track"><i style={{ width: d.w + '%' }}></i></div>
        <small className="hm-rate">💵 1 $ = {d.rate} сўм</small>
      </div>
    </>
  );
}
