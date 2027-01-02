// Monthly report: typed source for the original calculation, with no rule changes.
type MonthRow={date:string;amount:number;void?:boolean;type:string;kind?:string;what?:string;capex?:boolean|number;payer?:string};
type MonthCar={v:string;inc:number;out:number;cap:number;own:number;ex:MonthRow[]};
declare const today:string;
declare function ops():MonthRow[];
declare function list(k:'payouts'):MonthRow[];
declare function list(k:'vehicles'):{id:string;void?:boolean;buyDate?:string}[];
declare function sum(o:MonthRow[]):number;
declare function opInv(o:MonthRow):boolean;
declare function cashVid(o:MonthRow):string;
declare function cashKind(o:MonthRow):string;
const monShift=(m:string,k:number)=>new Date(Date.UTC(+m.slice(0,4),+m.slice(5,7)-1+k,1)).toISOString().slice(0,7);
function monCalc(m:string){
 const ok=(o:MonthRow)=>+o.amount>0&&o.date<=today&&String(o.date).slice(0,7)===m,O=ops().filter(o=>o.type!=='Депозит'&&ok(o)),pay=list('payouts').filter(p=>!p.void&&ok(p));
 const inc=O.filter(o=>o.kind==='in'),out=O.filter(o=>o.kind==='out'&&!opInv(o)),own=O.filter(opInv);
 const by=(L:MonthRow[],f:(o:MonthRow)=>string|undefined)=>{const g:Record<string,number>={};for(const o of L){const k=f(o)||'Бошқа';g[k]=(g[k]||0)+ +o.amount}return Object.entries(g).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))};
 const C:Record<string,MonthCar>={};for(const o of O){const v=cashVid(o);if(!v)continue;const c=C[v]||(C[v]={v,inc:0,out:0,cap:0,own:0,ex:[]});if(o.kind==='in')c.inc+=+o.amount;else{if(o.capex)c.cap+=+o.amount;else{c.out+=+o.amount;c.ex.push(o)}if(o.payer==='investor')c.own+=+o.amount}}
 for(const v of list('vehicles'))if(!v.void&&!C[v.id]&&(!v.buyDate||v.buyDate.slice(0,7)<=m))C[v.id]={v:v.id,inc:0,out:0,cap:0,own:0,ex:[]};
 const cars=Object.values(C).map(c=>({...c,net:c.inc-c.out,ex:by(c.ex,o=>o.type)})).sort((a,b)=>b.net-a.net||String(a.v).localeCompare(String(b.v)));
 return{m,inc:sum(inc),out:sum(out),own:sum(own),pay:sum(pay),left:sum(inc)-sum(out)-sum(pay),incBy:by(inc,o=>(({car:'Машина ижараси',apt:'Квартира ижараси'}) as Record<string,string>)[cashKind(o)]||o.type),outBy:by(out,o=>o.type),ownBy:by(own,o=>o.type),payBy:by(pay,p=>p.what||'Инвесторга пул'),cars}
}
