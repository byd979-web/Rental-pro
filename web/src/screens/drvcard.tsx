// Ҳайдовчи карточкаси: баланс бўлими ва «📅 Ҳужжат муддатлари» қаторлари.
// Маълумот эски коддан келади (drvTopData, drvDueData), бу ер фақат чизади.

type Top = {
  neg: boolean;
  amt: string;
  days?: string;
  acc: string;
  paid: string;
  fu: string;
  cur: { car: string; from: string; daily: string } | null;
  last: { car: string; from: string; to: string } | null;
};

export function DrvTop(props: Record<string, unknown>) {
  const x = props as unknown as Top;
  let line;
  if (x.cur) {
    line = (
      <>
        {'🚗 Ҳозир: '}
        <b>{x.cur.car}</b>
        {' · ' + x.cur.from + ' дан' + (x.cur.daily ? ' · кунига ' + x.cur.daily : '')}
      </>
    );
  } else if (x.last) {
    line = <>{'🚗 Ҳозир машина минмаяпти · охирги: ' + x.last.car + ', ' + x.last.from + ' → ' + x.last.to}</>;
  } else {
    line = <>{'🚗 Ҳали ижара олмаган'}</>;
  }
  return (
    <section className="c dtop">
      <div className={'balbig ' + (x.neg ? 'r' : 'g')}>{(x.neg ? 'Қарзи ' : 'Ортиқча ') + x.amt + ' сўм'}</div>
      {x.days ? <div className="dday r">{x.days + ' кунлик қарз'}</div> : null}
      <small>
        {'Ижара ' + x.acc + ' · Тўлади ' + x.paid}
        {x.fu ? (
          <>
            {' · Штраф '}
            <b className="r">{x.fu}</b>
          </>
        ) : null}
      </small>
      <p>{line}</p>
    </section>
  );
}

type Due = { l: string; date: string; cls: string; tag: string };

// эски row(a,b,c,d) билан бир хил тузилма
export function DrvDue(props: Record<string, unknown>) {
  const rows = (Array.isArray(props.rows) ? props.rows : []) as Due[];
  return (
    <>
      {rows.map((r) => (
        <div className="row" key={r.l}>
          <div>
            {r.l}
            <br />
            <small>{r.date || 'киритилмаган'}</small>
          </div>
          <div>
            {r.date ? <b className={r.cls}>{r.tag}</b> : null}
            <br />
            <small></small>
          </div>
        </div>
      ))}
    </>
  );
}
