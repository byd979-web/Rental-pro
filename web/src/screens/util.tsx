import { Fragment, type ReactNode } from 'react';
type Line={label:string;state:string;green:boolean;tail:string};
export type UtilD={homes:{title:string;lines:Line[]}[];summary:{count:string;amount:string}|null;rows:{title:string;note:string;amount:string}[];empty:string};
function Row({a,b,c}:{a:ReactNode;b:ReactNode;c:ReactNode}){return <div className="row"><div>{a}<br/><small>{b}</small></div><div>{c}<br/><small></small></div></div>}
export function UtilCard({d}:{d:UtilD}){
 return <section className="c"><h2>💡 Коммунал тўловлар</h2>
 {d.homes.map((h,i)=><Row key={i} a={h.title} b={h.lines.map((l,j)=><Fragment key={j}>{j>0&&<br/>}{l.label}{l.state&&<b className={l.green?'g':undefined}>{l.state}</b>}{l.tail}</Fragment>)} c=""/>)}
 {d.summary?<><Row a="Шу ой" b={d.summary.count} c={<b className="r">{d.summary.amount}</b>}/>{d.rows.map((r,i)=><Row key={i} a={r.title} b={r.note} c={r.amount}/>)}</>:<p className="m">{d.empty}</p>}
 </section>
}
export function Util(props:Record<string,unknown>){const d=props.d as UtilD|undefined;return d?<><h1>Коммунал тўловлар</h1><UtilCard d={d}/></>:null}
