import { Plate } from './plate';

// «📅 Машиналар календари» машина қаторлари (8-босқич 12-қадам, 30.12). Сарлавҳа, ой, сонлар, изоҳ, кунлар қатори ва
// катак ойнаси эски кодда қолади. Катак ранги, сана ва ҳайдовчи исми эски ҳисобдан тайёр келади (ganttData).
// Тугмалар (data-vopen, data-gday) эски умумий босиш ишловчиси орқали ишлайди.

type Cell = { d: string; k: string; t: string };
type Row = { vid: string; name: string; plate: string; cn: string; cells: Cell[] };
export type GanttD = { n: number; rows: Row[] };

export function Gantt(props: Record<string, unknown>) {
  const d = props.d as GanttD | undefined;
  if (!d) return null;
  if (!d.rows.length) return <p className="m">Машина йўқ.</p>;
  return (
    <>
      {d.rows.map((r) => (
        <div className="gx-r" key={r.vid}>
          <button type="button" className="gx-car" data-vopen={r.vid}>
            <b>{r.name}</b>
            <Plate p={r.plate} />
            {r.cn ? <small>{'👤 ' + r.cn}</small> : null}
          </button>
          <div className="gx-cells" style={{ gridTemplateColumns: 'repeat(' + d.n + ',26px)' }}>
            {r.cells.map((c) => (
              <button type="button" className={c.k} data-gday={r.vid + '|' + c.d} title={c.t} key={c.d}></button>
            ))}
          </div>
        </div>
      ))}
    </>
  );
}
