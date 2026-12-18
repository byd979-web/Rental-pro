// v235: бош саҳифадаги ёнга суриладиган рангли плиткалар қатори («🛞 Ҳайдовчилар», «📋 Ҳужжат муддатлари» ва бошқалар).
// Маълумот эски коддан келади (hmRowData), бу ер фақат чизади. Кўриниши эски hmRowH билан бир хил.
// Нуқталарни эски коддаги битта scroll тинглагичи ёқади (hm-sw суриланда).
type T = { p: string; cls: string; sm: string; b: string; i: string };

export function HomeRow(props: Record<string, unknown>) {
  const items = (Array.isArray(props.items) ? props.items : []) as T[];
  if (!items.length) return null;
  const pages: T[][] = [];
  for (let n = 0; n < items.length; n += 2) pages.push(items.slice(n, n + 2));
  return (
    <div className="hm-rw">
      <div className="hm-sw">
        {pages.map((p, n) => (
          <div key={n} className="hm-swp">
            <div className="hm-tiles">
              {p.map((t, j) => (
                <button key={j} type="button" className={'hm-t ' + t.cls} data-p={t.p}>
                  <small>{t.sm}</small>
                  <b>{t.b}</b>
                  <i>{t.i}</i>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      {pages.length > 1 ? (
        <div className="hm-dots">
          {pages.map((_, n) => (
            <i key={n} className={n ? '' : 'on'}></i>
          ))}
        </div>
      ) : null}
    </div>
  );
}
