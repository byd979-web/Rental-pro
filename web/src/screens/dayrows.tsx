// Тўлов календарида танланган кун ойнасидаги пул, харажат ва штрафлар рўйхати.
// Маълумот эски коддан келади (dayRowsData), бу ер фақат чизади. Кўриниши эски dayPanel қисми билан бир хил.
import type { ReactNode } from 'react';

type P = { a: string; b: string; amt: string };
type F = { b: string; paid: boolean; amt: string };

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

export function DayRows(props: Record<string, unknown>) {
  const pays = (Array.isArray(props.pays) ? props.pays : []) as P[];
  const exs = (Array.isArray(props.exs) ? props.exs : []) as P[];
  const fis = (Array.isArray(props.fis) ? props.fis : []) as F[];
  return (
    <>
      {pays.length ? (
        <>
          <h3>💵 Берган пули</h3>
          {pays.map((o, i) => (
            <Row key={'p' + i} a={o.a} b={o.b} c={<b className="g">{'+' + o.amt}</b>} />
          ))}
        </>
      ) : (
        <p>
          <small>💵 Бу куни пул тушмаган</small>
        </p>
      )}
      {exs.length ? (
        <>
          <h3>🧾 Харажатлар</h3>
          {exs.map((o, i) => (
            <Row key={'e' + i} a={<b>{o.a}</b>} b={o.b} c={<b className="r">{'−' + o.amt}</b>} />
          ))}
        </>
      ) : null}
      {fis.length ? (
        <>
          <h3>🚓 Штрафлар</h3>
          {fis.map((f, i) => (
            <Row key={'f' + i} a="🚓 Штраф" b={f.b} c={<b className={f.paid ? 'g' : 'r'}>{f.amt}</b>} />
          ))}
        </>
      ) : null}
    </>
  );
}
