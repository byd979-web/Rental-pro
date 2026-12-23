import { Mini, type MiniD } from './mini';
// Ҳайдовчи карточкасидаги «💰 Баланс» ва «⭐ Ҳайдовчи рейтинги».
// Маълумот эски коддан келади (balData, scoreData), бу ер фақат чизади. Кўриниши эски balCard ва scoreCard билан бир хил.
import type { ReactNode } from 'react';

type M = { s: string; u: string };
type Fi = { a: string; b: string; paid: boolean; st: string; amt: string };
type Bal = { neg: boolean; abs: string; days?: string; acc: M; paid: M; fiN: number; fu: string; fo: string; dep: string; fis: Fi[] };
type Sc = { sc: number; stars: number; cls: string; payB: string; pPay: number; fineB: string; pFine: number; dmgB: string; pDmg: number; days: number };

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

function Row({ a, b, c, d = '' }: { a: ReactNode; b: string; c: ReactNode; d?: string }) {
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
        <small>{d}</small>
      </div>
    </div>
  );
}

export function DrvBal(props: Record<string, unknown>) {
  const b = props.d as Bal;
  if (!b) return null;
  return (
    <section className="c balc">
      <h2>
        <Mini m={props.mini as MiniD} />
        💰 Баланс</h2>
      <Row a="Ижара ҳисобланди" b="" c={<Money m={b.acc} />} />
      <Row a="Тўлади" b="" c={<Money m={b.paid} />} />
      <Row a="Тўланмаган штрафлар" b={b.fiN + ' та штраф'} c={b.fu ? <span className="r">{b.fu + ' сўм'}</span> : 'йўқ'} />
      {b.fo ? <Row a="Жарима учун қарзи" b="биз тўлаб берганмиз, ижара қарзидан алоҳида" c={<span className="r">{b.fo + ' сўм'}</span>} /> : null}
      <Row a="Депозит (бизда турибди)" b="қайтарилади ёки қарзга ўтказилади" c={b.dep ? b.dep : 'йўқ'} />
      {b.fis.length ? (
        <details className="morea">
          <summary>Штрафлар рўйхати</summary>
          {b.fis.map((x, i) => (
            <Row key={i} a={x.a} b={x.b} c={<span className={x.paid ? 'g' : 'r'}>{x.amt}</span>} d={x.st} />
          ))}
          <p>
            <button type="button" data-p="fines">
              Жарималар бўлими ›
            </button>
          </p>
        </details>
      ) : null}
    </section>
  );
}

const Pen = ({ p }: { p: number }) => (p ? <span className="r">{'−' + p}</span> : <span className="g">0</span>);

export function DrvScore(props: Record<string, unknown>) {
  const x = props.d as Sc | null;
  if (!x) return null;
  return (
    <section className="c">
      <h2>
        <Mini m={props.mini as MiniD} />
        ⭐ Ҳайдовчи рейтинги</h2>
      <div className="balbig">
        <span className="stars" title={x.sc + ' балл'}>
          {'★'.repeat(x.stars) + '☆'.repeat(5 - x.stars)}
        </span>{' '}
        <b className={x.cls}>{x.sc}</b>
      </div>
      <Row a="Тўлов интизоми" b={x.payB} c={<Pen p={x.pPay} />} />
      <Row a="Штрафлар" b={x.fineB} c={<Pen p={x.pFine} />} />
      <Row a="Шикастлар" b={x.dmgB} c={<Pen p={x.pDmg} />} />
      <Row a="Ижарада" b="" c={x.days + ' кун'} />
      <small>100 балл: ҳар бир кунлик тўлов қарзи −5, ҳар штраф −4 (тўланмаса яна −3), ҳар шикаст −10.</small>
    </section>
  );
}
