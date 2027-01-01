// Read-only workbook view helpers. Same calculations, ordering and data shapes.
interface ExcelRow {
 id:string;void?:unknown;amount?:number|string;usdRate?:number|string;date?:string;kind?:string;type?:string;
 rental?:string;contract?:string;tenant?:string;vehicle?:string;from?:string;to?:string;end?:string;daily?:unknown;
 buyPrice?:number|string;capex?:unknown;[key:string]:unknown;
}
type ExcelData=Record<string,Record<string,Partial<ExcelRow>>>;
export function createExcelReportHelpers(D:ExcelData,today:string,rate:(date?:string)=>number){
 const live=(t:string):ExcelRow[]=>Object.entries(D[t]||{}).filter(([,v])=>!v.void).map(([id,v])=>({id,...v}));
 const sum=(a:ExcelRow[])=>a.reduce((s,o)=>s+(Number(o.amount)||0),0);
 const isIn=(o:ExcelRow)=>o.kind==='in'&&o.type!=='Депозит';
 const O=live('ops').sort((a,b)=>String(b.date).localeCompare(String(a.date)));
 const usdOf=(o:ExcelRow)=>{const r=Number(o.usdRate)||rate(o.date);return r?Math.round(Number(o.amount)/r*100)/100:null};
 const who=(o:ExcelRow)=>D.contracts[String(o.contract)]?.tenant||D.rentals[String(o.rental)]?.tenant||'';
 const rentals=live('rentals');
 const assigned=(r:ExcelRow,v:ExcelRow)=>r.vehicle===v.id&&(r.from as string)<=today&&(r.daily?!r.end:(r.to||'9')>=today);
 const busy=(v:ExcelRow)=>rentals.some(r=>assigned(r,v));
 const driverOf=(v:ExcelRow)=>{const r=rentals.filter(r=>assigned(r,v))[0];return r?r.tenant:''};
 const pk=(v:ExcelRow,k:string)=>(k==='proxyUntil'||k==='liabilityUntil')&&!busy(v)?'':v[k];
 const stat=(v:ExcelRow)=>{const o=O.filter(o=>o.vehicle===v.id),inc=sum(o.filter(isIn)),capx=sum(o.filter(o=>o.kind==='out'&&o.capex)),out=sum(o.filter(o=>o.kind==='out'&&!o.capex)),buy=Number(v.buyPrice)||0,cost=buy+capx;return{o,inc,capx,out,buy,cost,net:inc-out,roi:cost?(inc-out)/cost:null}};
 return {live,sum,isIn,O,usdOf,who,busy,driverOf,pk,stat};
}
