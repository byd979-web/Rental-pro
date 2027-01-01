import { Plate } from './plate';

// «📅 Машиналар календари» машина қаторлари. A8: бутун экран React; катак ранги, сана ва ҳайдовчи исми эски ҳисобдан тайёр келади (ganttData).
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

// A8: month navigation, counts, legend and date row. Used by the full page below.
type Head={title:string;prev:string;next:string;cnt:{rent:number;free:number;fix:number}};
const LEG=[['gx-ok','тўланган'],['gx-due','тўланмаган'],['gx-part','қисман'],['gx-off','дам олиш'],['gx-fix','таъмир'],['gx-up','келгуси кун'],['gx-no','бўш']];
export function GanttHead(props:Record<string,unknown>){const d=props.d as Head|undefined;if(!d)return null;return <>
 <h1>📅 Машиналар календари</h1><div className="gx-mo"><button type="button" data-gm={d.prev}>‹</button><b>{d.title}</b><button type="button" data-gm={d.next}>›</button></div>
 <div className="gx-sum"><div><b>{d.cnt.rent}</b><small>ижарада</small></div><div><b>{d.cnt.free}</b><small>бўш</small></div><div><b>{d.cnt.fix}</b><small>пассив / таъмир</small></div></div>
 <div className="gx-leg">{LEG.map(([k,t])=><span key={k}><i className={k}/>{t}</span>)}</div>
 </>}
export function GanttDays(props:Record<string,unknown>){const d=props.d as {n:number;days:{key:string;num:number;today:boolean}[]}|undefined;if(!d)return null;return <div className="gx-r gx-h"><span className="gx-car">Машина</span><div className="gx-cells" style={{gridTemplateColumns:'repeat('+d.n+',26px)'}}>{d.days.map(x=><span className={x.today?'gx-tdh':''} key={x.key}>{x.num}</span>)}</div></div>}

// Entire page keeps the banner directly beside the scrolling grid in .bn-box.
type Banner={kind:string;label:string;amount:string;word:string;why:string;progress:number|null;foot:string[];source:string[];more:{amount:string;tail:string}|null;title:string;driver:string;nm:string;selected:string};
type Whole={head:Head;days:{n:number;days:{key:string;num:number;today:boolean}[]};grid:GanttD;banner:Banner|null};
function DayBanner({b}:{b:Banner}){return <div className={'bn '+b.kind} role="status"><div className="bn-h"><span>{b.title}</span><button type="button" data-gday={b.selected} aria-label="Ёпиш">✕</button></div>{b.label?<><div className="bn-s">{b.label}</div><div className="bn-n">{b.amount+' '}<small>сўм</small></div></>:<><div className="bn-n bn-t">{b.word}</div>{b.why?<div className="bn-w">{b.why}</div>:null}</>}{b.progress!==null?<div className="bn-b"><i style={{width:b.progress+'%'}}/></div>:null}{b.foot.length?<div className="bn-f">{b.foot.map((t,i)=><span key={i}>{t}</span>)}</div>:null}{b.source.map((t,i)=><div className="bn-w" key={i}>{t}</div>)}{b.more?<div className="bn-w">💵 Шу куни тушди: <b>{b.more.amount}</b>{'. '+b.more.tail}</div>:null}{b.driver?<button type="button" className="bn-by" data-dopen={b.driver}>{'👤 '+b.nm+' ›'}</button>:b.nm?<div className="bn-w">{'👤 '+b.nm}</div>:null}</div>}
export function GanttPage(props:Record<string,unknown>){const d=props.d as Whole|undefined;if(!d)return null;return <><GanttHead d={d.head}/><div className="bn-box"><div className="gx-wrap"><GanttDays d={d.days}/><Gantt d={d.grid}/></div>{d.banner?<DayBanner b={d.banner}/>:null}</div><p className="gx-tip">💡 Катакни боссангиз: шу куни ким минган, қанча тўлаган</p></>}
