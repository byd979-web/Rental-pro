// Ҳайдовчи карточкасидаги «💵 Берган кунлари» ва «🧾 Харажатлар» рўйхатлари.
// Маълумот эски коддан келади (drvOpsData), бу ер фақат чизади. Кўриниши эски card(...) билан бир хил.
import { Mini, type MiniD } from './mini';

type R = { t?: string; a: string; b: string; amt: string };
type P = { kind: 'p' | 'x'; title: string; rows: R[] };

export function DrvOps(props: Record<string, unknown>) {
  const d = props.d as P;
  if (!d) return null;
  const pay = d.kind === 'p';
  return (
    <section className="c">
      <h2>
        <Mini m={props.mini as MiniD} />
        {d.title}
      </h2>
      {d.rows.length ? (
        d.rows.map((x, i) => (
          <div className="row" key={i}>
            <div>
              {x.t != null ? (
                <>
                  <b>{x.t}</b>
                  {' · ' + x.a}
                </>
              ) : (
                x.a
              )}
              <br />
              <small>{x.b}</small>
            </div>
            <div>
              <b className={pay ? 'g' : 'r'}>{(pay ? '+' : '−') + x.amt}</b>
              <br />
              <small></small>
            </div>
          </div>
        ))
      ) : (
        <p className="m">{pay ? 'Тўлов йўқ.' : 'Харажат йўқ.'}</p>
      )}
    </section>
  );
}
