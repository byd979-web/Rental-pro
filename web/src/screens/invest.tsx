// «📈 Инвестор панели» (8-босқич 9-қадам, 30.12). Инвестор ҳисоби саҳифасининг юқори қисми.
// Фоиз ва суммалар эски коддан тайёр келади (investData: carEcon, ops, num), бу ер фақат чизади.
// Эски investPage() билан бир хил синфлар ва матн. Машина қатори (data-vopen) эски умумий босиш ишловчиси орқали карточкани очади.

type K = { l: string; v: string; c: string };
type R = { id: string; name: string; pct: number | null; pc: string; w: number; info: string };
type B = { lbl: string; w: number; neg: boolean; amt: string };
export type InvestD = { date: string; kpis: K[]; rows: R[]; bars: B[] };

export function Invest(props: Record<string, unknown>) {
  const d = props.d as InvestD | undefined;
  if (!d) return null;
  return (
    <>
      <h1>📈 Инвестор панели</h1>
      <small>{'Машиналар бўйича умумий ҳолат. Пул сўмда, ' + d.date + ' ҳолатига.'}</small>
      <div className="ikpis">
        {d.kpis.map((k, i) => (
          <div className="ikpi" key={i}>
            <small>{k.l}</small>
            <b className={k.c}>{k.v}</b>
          </div>
        ))}
      </div>
      <div className="two">
        <section className="c">
          <h2>🚗 Ҳар бир машина ўзини оқлаши</h2>
          {d.rows.length ? (
            d.rows.map((r) => (
              <button type="button" className="rowb" data-vopen={r.id} key={r.id}>
                <div className="invr">
                  <b>{r.name}</b>
                  <span>{r.pct == null ? <small>нархи йўқ</small> : <b className={r.pc}>{r.pct + '%'}</b>}</span>
                </div>
                {r.pct != null ? (
                  <div className="ibt">
                    <div className="ibf" style={{ width: r.w + '%' }}></div>
                  </div>
                ) : null}
                <small>{r.info}</small>
              </button>
            ))
          ) : (
            <p className="m">Машина йўқ.</p>
          )}
        </section>
        <section className="c">
          <h2>📊 Ойлик соф фойда (авто)</h2>
          {d.bars.map((x, i) => (
            <div className="ibar" key={i}>
              <small>{x.lbl}</small>
              <div className="ibt">
                <div className={'ibf ' + (x.neg ? 'r' : '')} style={{ width: x.w + '%' }}></div>
              </div>
              <b className={x.neg ? 'r' : 'g'}>{x.amt}</b>
            </div>
          ))}
          <small>Тушган ижара пули минус ишлаш харажатлари (таннархга қўшилганлар ҳисобга кирмайди).</small>
        </section>
      </div>
    </>
  );
}
