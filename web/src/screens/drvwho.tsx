// Ҳайдовчи карточкасидаги «Кимлиги»: шахсий маълумот қаторлари, ҳужжат муддатлари, Таҳрирлаш ва 🗑 тугмаси.
// Маълумот эски коддан келади (whoData), бу ер фақат чизади. Тугмалар эскисидек data-edit / data-void билан ишлайди.
import { Mini, type MiniD } from './mini';

type I = { a: string; v: string };
type Du = { a: string; sub: string; tag: { cls: string; t: string } | null };
type W = { id: string; info: I[]; due: Du[]; armed: boolean };

export function DrvWho(props: Record<string, unknown>) {
  const w = props.d as W;
  if (!w) return null;
  return (
    <section className="c">
      <h2>
        <Mini m={props.mini as MiniD} />
        Кимлиги
      </h2>
      {w.info.map((x, i) => (
        <div className="row" key={'i' + i}>
          <div>
            {x.a}
            <br />
            <small></small>
          </div>
          <div>
            {x.v ? x.v : <small>киритилмаган</small>}
            <br />
            <small></small>
          </div>
        </div>
      ))}
      {w.due.map((x, i) => (
        <div className="row" key={'d' + i}>
          <div>
            {x.a}
            <br />
            <small>{x.sub}</small>
          </div>
          <div>
            {x.tag ? <b className={x.tag.cls}>{x.tag.t}</b> : null}
            <br />
            <small></small>
          </div>
        </div>
      ))}
      <button type="button" data-edit={'drivers:' + w.id}>
        Таҳрирлаш
      </button>{' '}
      <button type="button" data-t="drivers" data-void={w.id}>
        {w.armed ? 'Тасдиқлайсизми?' : '🗑 Ҳайдовчини ўчириш'}
      </button>
    </section>
  );
}
