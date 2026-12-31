// Машина карточкасидаги «💼 Нархи ва расмийлаштириш» бўлими.
import type { ReactNode } from 'react';
// Маълумот эски коддан келади (cvCostData), бу ер фақат чизади. Кўриниши эски cvCost билан бир хил.
type M = { s: string; u: string };
type X = { a: string; b: string; m: M };
type D = { vid: string; open: boolean; head: string; buySub: string; buy: M | null; xs: X[]; capx: M | null; total: M | null; totalSub: string; hasBuy: boolean; compact?:boolean; buyUsd?:string; saved?:string };

function Money({ m }: { m: M }) {
  return (
    <>
      {m.s}
      {m.u ? (
        <>
          {' '}
          <small className="usd">{'$ ' + m.u}</small>
        </>
      ) : null}
    </>
  );
}

function Row({ a, b, c }: { a: ReactNode; b: string; c: ReactNode }) {
  return (
    <div className="row">
      <div>
        {a}
        <br />
        <small>{b}</small>
      </div>
      <div>
        {c}
        <br />
        <small></small>
      </div>
    </div>
  );
}

export function CvCost(props: Record<string, unknown>) {
  const d = props.d as D;
  if (!d) return null;
  if(d.compact)return <details className="cv-cost" data-keep="cost" open={d.open}>
    <summary><span>💼 Жами таннарх</span><b>{d.head}</b><i className="pay-ch">›</i></summary>
    <div className="cv-cost-b">
      <button type="button" className="rp-cv-costline row" data-cv-open="buy"><span><b>Сотиб олинган нарх</b><small>{d.buySub||'Харид санаси киритилмаган'}</small></span><span data-cv-purchase-amount>{d.buyUsd?<><strong>{'$ '+d.buyUsd}</strong><small>{d.saved}</small></>:d.buy?<Money m={d.buy}/>:<small>Киритилмаган</small>}</span><i>›</i></button>
      <details className="rp-cv-capex" data-keep="cvcapex"><summary className="rp-cv-costline row"><span><b>Жами расмийлаштириш</b><small>{d.xs.length} та ёзув · тафсилот</small></span><strong>{d.capx?<Money m={d.capx}/>: '0 сўм'}</strong><i>›</i></summary>
      {d.xs.length?d.xs.map((x,i)=><Row key={i} a={x.a} b={x.b} c={<b><Money m={x.m}/></b>}/>):<p><small>Ҳали расмийлаштириш харажати киритилмаган.</small></p>}</details>
      <Row a={<b>Жами таннарх</b>} b={d.totalSub} c={<b>{d.total?<Money m={d.total}/>: '—'}</b>}/>
      <p><button type="button" data-edit={'vehicles:'+d.vid}>{d.hasBuy?'✏️ Нархни ўзгартириш':'✏️ Нархни киритиш'}</button></p>
    </div>
  </details>;
  return (
    <details className="cv-cost" data-keep="cost" open={d.open}>
      <summary>
        <span>💼 Нархи ва расмийлаштириш</span>
        <b>{d.head}</b>
        <i className="pay-ch">›</i>
      </summary>
      <div className="cv-cost-b">
        <Row a="🚗 Сотиб олинган нарх" b={d.buySub} c={d.buy ? <Money m={d.buy} /> : <small>киритилмаган</small>} />
        <h3>{'📑 Расмийлаштириш харажатлари (' + d.xs.length + ')'}</h3>
        {d.xs.length ? (
          d.xs.map((x, i) => (
            <Row
              key={i}
              a={x.a}
              b={x.b}
              c={
                <b>
                  <Money m={x.m} />
                </b>
              }
            />
          ))
        ) : (
          <p>
            <small>Ҳали расмийлаштириш харажати киритилмаган.</small>
          </p>
        )}
        {d.capx ? (
          <Row
            a="Жами расмийлаштириш"
            b=""
            c={
              <b>
                <Money m={d.capx} />
              </b>
            }
          />
        ) : null}
        <Row a={<b>Жами таннарх</b>} b={d.totalSub} c={<b>{d.total ? <Money m={d.total} /> : '—'}</b>} />
        <p>
          <button type="button" data-edit={'vehicles:' + d.vid}>
            {d.hasBuy ? '✏️ Нархни ўзгартириш' : '✏️ Нархни киритиш'}
          </button>
        </p>
      </div>
    </details>
  );
}
