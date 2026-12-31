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

// A8: month navigation, counts, legend and date row. Legacy day banner still shares its existing DOM parent.
type Head={title:string;prev:string;next:string;cnt:{rent:number;free:number;fix:number}};
const LEG=[['gx-ok','тўланган'],['gx-due','тўланмаган'],['gx-part','қисман'],['gx-off','дам олиш'],['gx-fix','таъмир'],['gx-up','келгуси кун'],['gx-no','бўш']];
export function GanttHead(props:Record<string,unknown>){const d=props.d as Head|undefined;if(!d)return null;return <>
 <h1>📅 Машиналар календари</h1><div className="gx-mo"><button type="button" data-gm={d.prev}>‹</button><b>{d.title}</b><button type="button" data-gm={d.next}>›</button></div>
 <div className="gx-sum"><div><b>{d.cnt.rent}</b><small>ижарада</small></div><div><b>{d.cnt.free}</b><small>бўш</small></div><div><b>{d.cnt.fix}</b><small>пассив / таъмир</small></div></div>
 <div className="gx-leg">{LEG.map(([k,t])=><span key={k}><i className={k}/>{t}</span>)}</div>
 </>}
export function GanttDays(props:Record<string,unknown>){const d=props.d as {n:number;days:{key:string;num:number;today:boolean}[]}|undefined;if(!d)return null;return <div className="gx-r gx-h"><span className="gx-car">Машина</span><div className="gx-cells" style={{gridTemplateColumns:'repeat('+d.n+',26px)'}}>{d.days.map(x=><span className={x.today?'gx-tdh':''} key={x.key}>{x.num}</span>)}</div></div>}
