// Машина карточкасидаги «🔧 Техник хизмат режаси» қаторлари (колодка, шина, фильтр…).
// Маълумот эски коддан келади (partsData), бу ер фақат чизади. Кўриниши эски partsCard қаторлари билан бир хил.
type P = { id: string; name: string; sub: string; lvl: string; km: string; dd: string; armed: boolean };

export function Parts(props: Record<string, unknown>) {
  const rows = (Array.isArray(props.rows) ? props.rows : []) as P[];
  if (!rows.length) return <p className="m">Ҳали қисм қўшилмаган.</p>;
  return (
    <>
      {rows.map((x) => (
        <div className="row" key={x.id}>
          <div>
            <b>{x.name}</b>
            <br />
            <small>{x.sub}</small>
          </div>
          <div>
            <b className={x.lvl}>
              {x.km}
              {x.km && x.dd ? <br /> : null}
              {x.dd}
            </b>
            <br />
            <small>
              <button type="button" data-partdone={x.id}>
                ✓ Бугун алмаштирилди
              </button>{' '}
              <button type="button" data-partdel={x.id}>
                {x.armed ? 'Тасдиқлайсизми?' : 'Ўчириш'}
              </button>
            </small>
          </div>
        </div>
      ))}
    </>
  );
}
