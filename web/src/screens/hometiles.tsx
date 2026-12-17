// 4 та катта плитка: бош саҳифада (Объектлар, Ойлик даромад, Харажатлар, Соф фойда) ва «Тўловлар» саҳифасида (кирим, чиқим, тушум, залог).
// Рақамлар эски коддан келади (hmTilesData, payTilesData), бу ер фақат чизади. Кўриниши эски плиткалар билан бир хил.
// k: 'p' — бўлим очади (data-p), 'payf' — тўловлар рўйхатини сузади (data-payf).
type T = { p: string; k?: 'p' | 'payf'; cls: string; sm: string; b: string; i: string };

export function HomeTiles(props: Record<string, unknown>) {
  const items = (Array.isArray(props.items) ? props.items : []) as T[];
  return (
    <div className="hm-tiles">
      {items.map((t, n) => {
        const a = t.k === 'payf' ? { 'data-payf': t.p } : { 'data-p': t.p };
        return (
          <button key={n} type="button" className={'hm-t ' + t.cls} {...a}>
            <small>{t.sm}</small>
            <b>{t.b}</b>
            <i>{t.i}</i>
          </button>
        );
      })}
    </div>
  );
}
