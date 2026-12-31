import { Fragment } from 'react';
// Машина карточкасидаги «🚨 ЙҲХХ ва жарималар» бўлими ва мой алмаштириш чизиғи.
// Маълумот эски коддан келади (cvFinesData, oilBarData), бу ер фақат чизади. Кўриниши эскиси билан бир хил.
type Fn = { date: string; chk: boolean; who: string; base: string; pay: string; pct: number; left: number; lcls: string; lt: string; last: string; owe: string; btns: string; kind?:string };
type CF = { fs: string; rows: Fn[] };

export function CvFines(props: Record<string, unknown>) {
  const x = props as unknown as CF;
  return (
    <section className="c cv-sec" id="cvfines">
      <h2>
        {'🚨 ЙҲХХ ва жарималар '}
        <span className={'cv-badge ' + (x.fs ? 'r' : 'g')}>{x.fs ? 'Жарима: ' + x.fs + ' сўм' : 'Жарима: 0 сўм (Тоза)'}</span>
      </h2>
      {x.rows.length ? (
        x.rows.map((f, i) => (
          <Fragment key={i}>
          <div className="row">
            <div>
              {f.kind?<><b>{f.kind}</b><br/></>:null}
              {f.chk ? (
                <>
                  {f.date + ' · '}
                  <b className="r">⚠️ Текшириш керак</b>
                </>
              ) : (
                f.date + ' · ' + f.who
              )}
              <br />
              <small>
                {f.owe ? (
                  <b className="r">{f.owe}</b>
                ) : (
                  <>
                    {f.base + ' → ҳозир '}
                    <b>{f.pay + ' сўм'}</b>
                    {' (' + f.pct + '%)'}
                    {f.left ? (
                      <>
                        {' · '}
                        <b className={f.lcls}>{f.pct + '% га ' + f.lt}</b>
                        {' (' + f.last + ' гача)'}
                      </>
                    ) : (
                      <>
                        {' · '}
                        <b className="r">чегирма муддати ўтган</b>
                      </>
                    )}
                  </>
                )}
              </small>
            </div>
            <div>
              <br />
              <small></small>
            </div>
          </div>
          <div dangerouslySetInnerHTML={{ __html: f.btns }} />
          </Fragment>
        ))
      ) : (
        <p>
          <small>Тўланмаган жарима йўқ.</small>
        </p>
      )}
      <p>
        <button type="button" data-p="fines">
          Жарималар бўлими ›
        </button>
      </p>
    </section>
  );
}

type OB = { km: string; pct: number; over: string; left: string; date: string } | null;

export function OilBar(props: Record<string, unknown>) {
  const x = (props as { d: OB }).d;
  if (!x) return null;
  return (
    <div className="cv-oil">
      <b>{'Кейинги мой алмаштириш: ' + x.km + ' км да'}</b>
      <div className="track">
        <i style={{ width: x.pct + '%' }}></i>
      </div>
      <small>
        {x.over ? <b className="r">{x.over + ' км ошиб кетди'}</b> : x.left + ' км қолди'}
        {(x.date ? ' · Тавсия: ' + x.date + ' гача' : '') + ' · ' + x.pct + '%'}
      </small>
    </div>
  );
}
