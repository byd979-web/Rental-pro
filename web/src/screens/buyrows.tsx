// Машина карточкасидаги «Нарх, сотиб олиш ва иқтисод» қаторлари (buyCard ва econRows).
// Маълумот эски коддан келади (buyData), бу ер фақат чизади. Кўриниши эски buyCard билан бир хил.
import type { ReactNode } from 'react';

type M = { s: string; u: string };
type E = { days: number; idleSub: string; occ: string; occCls: string; paidSub: string; earned: M; hasCost: boolean; coverSub: string; pct: string; etaSub: string; eta: { kind: 'ok' | 'eta' | 'none'; n: string; date: string } };
type B = { vid: string; buy: M | null; buyUsd: string; seller: string; sellerPhone: string; buyDate: string; vin: string; techpass: string; km: string; inc: M; capx: M | null; hasBuy: boolean; cost: M | null; out: M; net: M; netSub: string; e: E };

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

const Ln = ({ a, v }: { a: string; v: string }) => <Row a={a} b="" c={v ? v : <small>киритилмаган</small>} />;

export function BuyRows(props: Record<string, unknown>) {
  const d = props.d as B;
  if (!d) return null;
  const e = d.e;
  return (
    <>
      <Row a="Нарх" b="" c={d.buy ? <Money m={d.buy} /> : <small>киритилмаган</small>} />
      {d.buyUsd ? <Row a="Долларда" b="" c={'$ ' + d.buyUsd} /> : null}
      <Ln a="Кимдан" v={d.seller} />
      <Ln a="Сотувчи телефони" v={d.sellerPhone} />
      <Ln a="Сана" v={d.buyDate} />
      <Row a="Пробег" b="" c={d.km} />
      <Ln a="VIN / кузов" v={d.vin} />
      <Ln a="Техпаспорт" v={d.techpass} />
      <Row
        a="Ижара даромади"
        b=""
        c={
          <span className="g">
            <Money m={d.inc} />
          </span>
        }
      />
      {d.capx ? (
        d.hasBuy ? (
          <>
            <Row
              a="Сотиб олиш нархига қўшилган харажат"
              b="расмийлаштириш, нотариус ва ҳ.к."
              c={
                <b>
                  <Money m={d.capx} />
                </b>
              }
            />
            <Row
              a="Жами таннарх (нарх + қўшилган харажат)"
              b=""
              c={<b>{d.cost ? <Money m={d.cost} /> : null}</b>}
            />
          </>
        ) : (
          <Row
            a="Таннарх (расмийлаштириш, нотариус ва ҳ.к.)"
            b="машина нархи киритилмаган: «Нарх» ни киритсангиз, жами таннарх ҳисобланади"
            c={
              <b>
                <Money m={d.capx} />
              </b>
            }
          />
        )
      ) : null}
      <Row
        a="Ишлаш харажатлари"
        b="нима учун — босиб кўринг"
        c={
          <button type="button" className="p" data-scroll="exlist">
            <span>
              <Money m={d.out} />
            </span>
            {' ›'}
          </button>
        }
      />
      <Row a="Соф фойда (тўланган пул бўйича)" b={d.netSub} c={<Money m={d.net} />} />
      <Row a={'Бандлик (сўнгги ' + e.days + ' кун)'} b={e.idleSub} c={<b className={e.occCls}>{e.occ + '%'}</b>} />
      <Row a="Ҳисобланган даромад" b={e.paidSub} c={<Money m={e.earned} />} />
      {e.hasCost ? (
        <>
          <Row a="Таннархни қоплаш" b={e.coverSub} c={<b>{e.pct + '%'}</b>} />
          <Row
            a="Ўзини оқлаш прогнози"
            b={e.etaSub}
            c={
              e.eta.kind === 'ok' ? (
                <b className="g">✅ оқлади</b>
              ) : e.eta.kind === 'eta' ? (
                <>
                  <b>{'~' + e.eta.n + ' кун'}</b>
                  <br />
                  <small>{e.eta.date}</small>
                </>
              ) : (
                <b className="r">—</b>
              )
            }
          />
        </>
      ) : (
        <Row a="Ўзини оқлаш прогнози" b="машина нархи киритилмаган" c="—" />
      )}
      <button type="button" data-edit={'vehicles:' + d.vid}>
        ✏️ Таҳрирлаш
      </button>
    </>
  );
}
