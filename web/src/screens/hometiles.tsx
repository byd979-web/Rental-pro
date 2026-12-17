// Бош саҳифанинг юқорисидаги 4 та плитка (Объектлар, Ойлик даромад, Харажатлар, Соф фойда).
// Рақамлар эски коддан келади (hmTilesData), бу ер фақат чизади. Кўриниши эски плиткалар билан бир хил.
type T = { p: string; cls: string; sm: string; b: string; i: string };

export function HomeTiles(props: Record<string, unknown>) {
  const items = (Array.isArray(props.items) ? props.items : []) as T[];
  return (
    <div className="hm-tiles">
      {items.map((t, n) => (
        <button key={n} type="button" className={'hm-t ' + t.cls} data-p={t.p}>
          <small>{t.sm}</small>
          <b>{t.b}</b>
          <i>{t.i}</i>
        </button>
      ))}
    </div>
  );
}
