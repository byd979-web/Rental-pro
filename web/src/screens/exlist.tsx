// Машина карточкасидаги «💼 Расмийлаштириш ва харажатлар» рўйхати (бўлим сарлавҳаси эски кодда қолади).
// Маълумот эски коддан келади (exData), бу ер фақат чизади. Кўриниши эски exCard ичи билан бир хил.
type E = { id: string; type: string; date: string; sub: string; amt: string; capex: boolean; usd: { v: string; r: string } | null; armed: boolean };

export function ExList(props: Record<string, unknown>) {
  const sum = String(props.sum ?? '');
  const rows = (Array.isArray(props.rows) ? props.rows : []) as E[];
  return (
    <>
      {sum ? <small>{sum}</small> : null}
      {rows.length ? (
        rows.map((x) => (
          <div className="row" key={x.id}>
            <div>
              <b>{x.type}</b>
              {' · ' + x.date}
              <br />
              <small>{x.sub ? x.sub : <span className="r">изоҳсиз</span>}</small>
            </div>
            <div>
              <b className="r">{'−' + x.amt + ' сўм'}</b>
              <br />
              <small>
                {x.capex ? (
                  <>
                    <span className="usdb">🏷 таннархга қўшилган</span>{' '}
                  </>
                ) : null}
                {x.usd ? (
                  <>
                    <span className="usdb">
                      <i>$</i>
                      {x.usd.v}
                    </span>{' '}
                    <small>{'курс ' + x.usd.r}</small>
                  </>
                ) : null}{' '}
                <button type="button" data-fix={x.id}>
                  ✏️ Ўзгартириш
                </button>{' '}
                <button type="button" data-t="ops" data-void={x.id}>
                  {x.armed ? 'Тасдиқлайсизми?' : 'Бекор қилиш'}
                </button>
              </small>
            </div>
          </div>
        ))
      ) : (
        <p className="m">Ҳали харажат йўқ.</p>
      )}
    </>
  );
}
