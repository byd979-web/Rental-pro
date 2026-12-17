// «📋 Ҳужжат муддатлари» экрани. Маълумот эски коддан келади (remData), бу ер фақат чизади.
// Тугмалар эски илова каби data-p / data-vopen / data-dopen орқали ишлайди.
import { Plate } from './plate';

export type Pic = { src: string; stk?: number; zoom?: string } | null;
export type RemRow = {
  kind: 'v' | 'd';
  id: string;
  l: string;
  cls: string;
  t: string;
  name: string;
  plate: string;
  pic: Pic;
  ini: string;
};

function RowPic({ x }: { x: RemRow }) {
  const p = x.pic;
  if (x.kind === 'v') {
    return p ? <img className="hrm-pic" src={p.src} alt="" /> : <span className="hrm-pic vimg-ph">🚗</span>;
  }
  const cls = 'hrm-pic hrm-av';
  if (p && p.stk) return <img className={cls + ' stk'} src={p.src} alt="" data-zoom={p.zoom} />;
  return p ? <img className={cls} src={p.src} alt="" /> : <span className={cls + ' drv-ini'}>{x.ini}</span>;
}

function Row({ x }: { x: RemRow }) {
  const open = x.kind === 'v' ? { 'data-vopen': x.id } : { 'data-dopen': x.id };
  return (
    <button type="button" className="hrm" {...open}>
      <RowPic x={x} />
      <span className="hrm-t">
        <b>{x.name}</b>
        {x.kind === 'v' ? <Plate p={x.plate} cls="pin" /> : null}
        <small>{x.l}</small>
      </span>
      <span className={'rm-chip ' + x.cls}>{x.t}</span>
    </button>
  );
}

export function Remind(props: Record<string, unknown>) {
  const rows = (Array.isArray(props.rows) ? props.rows : []) as RemRow[];
  return (
    <>
      <p>
        <button type="button" data-p="home">
          ‹ Орқага
        </button>
      </p>
      <h1>📋 Ҳужжат муддатлари</h1>
      <section className="c hrm-box">
        {rows.length ? rows.map((x) => <Row key={x.kind + ':' + x.id + ':' + x.l} x={x} />) : <p>✅ Ҳамма муддатлар жойида.</p>}
      </section>
    </>
  );
}
