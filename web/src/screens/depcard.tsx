import { Mini, type MiniD } from './mini';
// Машина карточкасидаги «💵 Депозит ҳисоби» (жорий ижара).
// Маълумот эски коддан келади (depData), бу ер фақат чизади. Кўриниши эски depCard билан бир хил.
import type { ReactNode } from 'react';

type M = { s: string; u: string };
type D = { sub: string; dep: M; debt: string; fiN: number; fu: string; dmg: string; early: { days: number; amt: string } | null; pos: boolean; ret: string; note: string };

function Row({ a, b, c }: { a: string; b: string; c: ReactNode }) {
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

const Minus = ({ v }: { v: string }) => (v ? <span className="r">{'− ' + v}</span> : <>йўқ</>);

export function DepCard(props: Record<string, unknown>) {
  const d = props.d as D;
  if (!d) return null;
  return (
    <section className="c">
      <h2>
        <Mini m={props.mini as MiniD} />
        💵 Депозит ҳисоби</h2>
      <Row
        a="Депозит (бизда турибди)"
        b={d.sub}
        c={
          <>
            {d.dep.s}
            {d.dep.u ? (
              <>
                {' '}
                <small className="usd">{'$ ' + d.dep.u}</small>
              </>
            ) : null}
          </>
        }
      />
      <Row a="Ижара қарзи" b="бугунгача ҳисобланган" c={<Minus v={d.debt} />} />
      <Row a="Тўланмаган штрафлар" b={d.fiN + ' та, ижара даврида'} c={<Minus v={d.fu} />} />
      <Row a="Шикаст учун ушлаб қолинади" b="қайтариб олиш актидан" c={<Minus v={d.dmg} />} />
      {d.early ? <Row a="1 ойдан олдин қайтарилди" b={d.early.days + ' кун ишлади, 3 кунлик ижара'} c={<span className="r">{'− ' + d.early.amt}</span>} /> : null}
      <div className={'balbig ' + (d.pos ? 'g' : 'r')}>{(d.pos ? 'Ҳайдовчига қайтарилади: ' : 'Ҳайдовчи яна тўлаши керак: ') + d.ret + ' сўм'}</div>
      <small>{d.note}</small>
    </section>
  );
}
