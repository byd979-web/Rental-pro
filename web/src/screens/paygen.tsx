// «Тўловлар ва касса»даги «🔒 Залоглар» ва «⚠️ Қарздорлар» рўйхатлари.
// Маълумот эски коддан келади (payGen), бу ер фақат чизади. Тугмалар эскисидек data-* билан ишлайди.
import { Fragment } from 'react';
import { Mini, type MiniD } from './mini';
import { OpRow, type R } from './payrows';

type B = { pre: string; a: Record<string, string>; t: string };
type G = {
  av: { ini?: string; m?: MiniD; go?: string };
  sg: string;
  t: string;
  sub: string;
  amt: { s: string; u: string } | null;
  amtB: string;
  cls: string;
  bd: { c: string; t: string };
  btns: B[];
  txt: string;
};
type It = { op?: R; g?: G };

function Gen({ g }: { g: G }) {
  const sc = g.sg === '+' ? 'gr' : g.sg === '−' ? 're' : 'go';
  return (
    <details className="pay-row" data-txt={g.txt}>
      <summary className="pay-sum">
        <span className="pay-av">
          {g.av.go ? (
            <button type="button" className="av-go" data-dopen={g.av.go}>
              <Mini m={g.av.m} cls="pay-dimg" />
            </button>
          ) : (
            g.av.ini
          )}
          <i className={sc}>{g.sg}</i>
        </span>
        <span className="pay-m">
          <b>{g.t}</b>
          <small>{g.sub}</small>
        </span>
        <span className="pay-r">
          <b className={g.cls}>
            {g.amt ? (
              <>
                {g.amt.s}
                {g.amt.u ? (
                  <>
                    {' '}
                    <small className="usd">{'$ ' + g.amt.u}</small>
                  </>
                ) : null}
              </>
            ) : (
              <b>{g.amtB}</b>
            )}
          </b>
          <i className="pay-ch">›</i>
        </span>
      </summary>
      <div className="pay-det">
        <em className={'pay-bd ' + g.bd.c}>{g.bd.t}</em>
        <small>{g.sub}</small>
        {g.btns.length ? (
          <span className="pay-btns">
            {g.btns.map((b, i) => (
              <Fragment key={i}>
                {b.pre}
                <button {...b.a}>{b.t}</button>
              </Fragment>
            ))}
          </span>
        ) : null}
      </div>
    </details>
  );
}

export function PayGen(props: Record<string, unknown>) {
  const items = (props.items as It[]) || [];
  return (
    <>
      {items.map((x, i) => (x.op ? <OpRow o={x.op} key={'o' + i} /> : x.g ? <Gen g={x.g} key={'g' + i} /> : null))}
    </>
  );
}
