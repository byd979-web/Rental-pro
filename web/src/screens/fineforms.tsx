type DateField = {value:string;name:string;min?:string;max:string;auto?:string;fineId?:string};
const displayDate=(d:string)=>d?d.split("-").reverse().join("."):"Санани танланг";
function DateControls({value,name,min,max,auto,fineId}:DateField){
 return <div className="rp-fine-date-field"><button type="button" data-fstep="-1" aria-label="Олдинги кун">‹</button><input type="date" name={name} min={min||undefined} max={max} defaultValue={value} data-fpd={fineId} data-auto={auto}/><button type="button" data-fstep="1" aria-label="Кейинги кун">›</button><small data-fdate-label="1">{displayDate(value)}</small></div>
}
export type FinePayData={id:string;mode:string;title:string;who:string;vehicle:string;amount:string;date:string;min:string;max:string;auto:string;methods:string[];method:string;exp:boolean;note:string;old:string};
export function FinePayment({d}:{d:FinePayData}) {
 const choose=d.mode==='sel',owner=d.mode==='owner',back=d.mode==='back';
 return <div className="qp-ask fn-box rp-fine-form" data-fbox={d.id} data-fmode={d.mode}>
 <b>{d.title}</b><span>{d.who} · {d.vehicle}</span>
 <label>{back?'Қайтарган суммаси':'Тўланган сумма'} (сўм)<input type="number" name="amount" min="1" step="1" inputMode="numeric" defaultValue={d.amount}/></label>
 <label>Тўлов қилинган сана<DateControls name="date" value={d.date} min={d.min} max={d.max} auto={back?undefined:d.auto} fineId={back?undefined:d.id}/></label>
 {choose?<><b>Ким тўлади?</b><span className="fn-b"><button type="button" data-fpay={'driver|'+d.id}>👤 Ҳайдовчи</button><button type="button" data-fpay={'owner|'+d.id}>💳 Мен</button></span></>:null}
 {back||owner?<label>Усули<select name="method" defaultValue={d.method}>{d.methods.map(m=><option key={m}>{m}</option>)}</select></label>:null}
 {owner?<><label className="fn-ck"><input type="checkbox" name="exp" defaultChecked={d.exp}/> Харажатга ҳам ёзилсин</label>{d.old?<span className="y">{d.old}</span>:null}</>:null}
 {d.note?<span className={choose?'m':owner?'r':'g'}>{d.note}</span>:null}
 <span className="fn-b">{choose?null:<button type="button" className="p" data-fpok="1">✅ Тасдиқлаш</button>}<button type="button" data-fpno="1">Йўқ</button></span>
 </div>
}
export type FineIncidentData={id:string;eventDate:string;decision:string;paid:string;editable:boolean;editing:boolean;max:string;note:string};
export function FineIncident({d}:{d:FineIncidentData}) {
 return <div className="rp-fine-incident" data-fi-id={d.id}>
 <div className="rp-fi-dates"><span>Қоидабузарлик куни: <b>{d.eventDate?displayDate(d.eventDate):'Киритилмаган'}</b></span><span>Қарор санаси: <b>{d.decision?displayDate(d.decision):'Киритилмаган'}</b></span>{d.paid?<span>Тўлов санаси: <b>{displayDate(d.paid)}</b></span>:null}</div>
 {d.editable&&!d.editing?<button type="button" className="fn-s" data-fincident={d.id}>✏️ Қоидабузарлик кунини таҳрирлаш</button>:null}
 {d.editable&&d.editing?<div className="qp-ask fn-box" data-fi-box={d.id}><label>Қоидабузарлик бўлган сана<DateControls name="vdate" value={d.eventDate} max={d.max}/></label><small>{d.note}</small><span className="fn-b"><button type="button" className="p" data-fi-save={d.id}>✅ Санани сақлаш</button><button type="button" data-fi-cancel="1">Йўқ</button></span></div>:null}
 </div>
}
export function FinePayScreen(p:Record<string,unknown>){return <FinePayment d={p.d as FinePayData}/> }
export function FineIncidentScreen(p:Record<string,unknown>){return <FineIncident d={p.d as FineIncidentData}/> }
