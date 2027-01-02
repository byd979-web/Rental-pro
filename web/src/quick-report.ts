// Typed quick-report aggregation, shared by printed receipts, A4 and screen charts.
// Keep the original source's formulas, ordering and operation selection unchanged.
export interface ReportOp { date:string;kind:string;type:string;amount:number;property?:string;contract?:string;vehicle?:string;rental?:string; }
interface Contract { property?:string;tenant?:string; }
interface ContractState { debt:number;next:string;left:number; }
interface ContractRecord { c:Contract;s:ContractState; }
interface ReportContext {
 D:{contracts:Record<string,Contract>;properties:Record<string,{name:string}>;rentals:Record<string,{vehicle?:string}>;vehicles:Record<string,unknown>};
 today:string;
 ops:()=>ReportOp[];isIn:(o:ReportOp)=>boolean;sum:(a:ReportOp[])=>number;
 homeLbl:(p:string)=>string;vname:(v:string)=>string;roomsOf:(p:string)=>{id:string}[];
 list:(t:'contracts')=>Contract[];state:(c:Contract)=>ContractState;
}
type Group=[string,number,number];
interface Asset { g:'car'|'home'|'other';k:string;n:string; }
interface AssetTotals extends Asset { inc:number;out:number;exp:ReportOp[]; }
interface SeriesPoint { k:string;label:string;in:number;out:number; }
const addD=(d:string,n:number)=>{const t=new Date(d+'T00:00:00Z');t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10)};
const dmy=(d:string)=>d?d.slice(8,10)+'.'+d.slice(5,7)+'.'+d.slice(0,4):'';
const periodText=(a:string,b:string)=>a===b?dmy(a):dmy(a)+' — '+dmy(b);
export function repRange(k:string,today:string,rf:string,rt:string,ops:()=>ReportOp[]){
 if(k==='d')return[today,today,'Кунлик ҳисобот'];
 if(k==='w')return[addD(today,-6),today,'Ҳафталик ҳисобот'];
 if(k==='m')return[today.slice(0,8)+'01',today,'1 ойлик ҳисобот'];
 const all=ops().map(o=>o.date).sort();return[rf||all[0]||today,rt||today,'Давр бўйича ҳисобот'];
}
export function repData(from:string,to:string,context:ReportContext){
 const {D,today,ops,isIn,sum,homeLbl,vname,roomsOf,list,state}=context;
 const O=ops().filter(o=>o.date>=from&&o.date<=to);
 const inc=O.filter(isIn),dep=O.filter(o=>o.kind==='in'&&o.type==='Депозит'),out=O.filter(o=>o.kind==='out');
 const grp=(a:ReportOp[],f:(o:ReportOp)=>string|undefined):Group[]=>Object.entries(a.reduce<Record<string,{v:number;n:number}>>((m,o)=>{const k=f(o)||'—';const e=m[k]||(m[k]={v:0,n:0});e.v+=+o.amount||0;e.n++;return m},{})).map(([k,e]):Group=>[k,e.v,e.n]).sort((a,b)=>b[1]-a[1]);
 const where=(o:ReportOp)=>{const p=o.property||D.contracts[o.contract!]?.property;if(p&&D.properties[p])return o.type==='Коммунал'?homeLbl(p):D.properties[p].name;
  const v=o.vehicle||D.rentals[o.rental!]?.vehicle;return v&&D.vehicles[v]?vname(v):''};
 const assetOf=(o:ReportOp):Asset=>{const v=o.vehicle||D.rentals[o.rental!]?.vehicle;if(v&&D.vehicles[v])return{g:'car',k:v,n:vname(v)};const p=o.property||D.contracts[o.contract!]?.property;if(p&&D.properties[p])return o.type==='Коммунал'?{g:'home',k:'h'+roomsOf(p)[0].id,n:homeLbl(p)+' (коммунал)'}:{g:'home',k:p,n:D.properties[p].name};return{g:'other',k:'-',n:'Умумий (машина/уйга боғланмаган)'}};
 const assets:Record<string,AssetTotals>={};for(const o of O){if(o.kind==='in'&&o.type==='Депозит')continue;const a=assetOf(o),key=a.g+':'+a.k,e=assets[key]||(assets[key]={...a,inc:0,out:0,exp:[]});if(o.kind==='in')e.inc+=+o.amount||0;else{e.out+=+o.amount||0;e.exp.push(o)}}
 const byAsset=Object.values(assets).sort((a,b)=>(b.inc+b.out)-(a.inc+a.out));
 const debtors:ContractRecord[]=[];for(const c of list('contracts')){try{const s=state(c);if(s.debt>0)debtors.push({c,s})}catch{}}
 debtors.sort((a,b)=>b.s.debt-a.s.debt);
 // давр бўйича қатор: ≤62 кун бўлса кунлик, акс ҳолда ойлик
 const days=Math.round((Date.parse(to)-Date.parse(from))/864e5)+1,series:SeriesPoint[]=[];
 if(days<=62){for(let i=0;i<days;i++){const d=addD(from,i);series.push({k:d,label:d.slice(8,10)+'.'+d.slice(5,7),in:0,out:0})}}
 else{let m=from.slice(0,7);while(m<=to.slice(0,7)){series.push({k:m,label:m.slice(5,7)+'.'+m.slice(2,4),in:0,out:0});const[y,mo]=m.split('-').map(Number);m=mo===12?(y+1)+'-01':y+'-'+String(mo+1).padStart(2,'0')}}
 const idx=new Map(series.map((s,i)=>[s.k,i]));
 for(const o of O){const s=series[idx.get(days<=62?o.date:o.date.slice(0,7))!];if(!s)continue;if(isIn(o))s.in+=+o.amount||0;else if(o.kind==='out')s.out+=+o.amount||0}
 const pf=addD(from,-days),pt=addD(from,-1),prevOut=sum(ops().filter(o=>o.kind==='out'&&o.date>=pf&&o.date<=pt));
 const soon:ContractRecord[]=[];for(const c of list('contracts')){try{const st=state(c);if(st.next&&st.next>=today&&st.next<=addD(today,7)&&st.left>0)soon.push({c,s:st})}catch{}}
 soon.sort((a,b)=>a.s.next.localeCompare(b.s.next));
 const biggest=out.slice().sort((a,b)=>b.amount-a.amount)[0]||null;
 return{O,inc,dep,out,tin:sum(inc),tout:sum(out),tdep:sum(dep),byIn:grp(inc,o=>o.type),byOut:grp(out,o=>o.type),byWhere:grp(inc,where),byAsset,debtors,series,days,prevOut,soon,biggest};
}
const short=(n:number)=>n>=1e6?(n/1e6).toFixed(n>=1e7?0:1).replace('.0','')+'M':n>=1e3?Math.round(n/1e3)+'k':String(Math.round(n));
const PAL=['#2f9be0','#d9ad58','#42c78f','#8a6cff','#ff7a8a','#5fe0e0','#9aa6bd'];
export function chartsData(from:string,to:string,d:ReturnType<typeof repData>,num:(v:number)=>string){
 if(!d.O.length)return null;
 const series=d.series,w=640,h=190,L=34,T=10,B=26,max=Math.max(1,...series.flatMap(s=>[s.in,s.out])),n=series.length,gw=(w-L-6)/n,bw=Math.max(2.5,Math.min(16,gw/2.5)),ch=h-T-B,every=Math.ceil(n/9);
 const grid=Array.from({length:4},(_,i)=>{const y=T+ch-ch*i/3;return {y,ty:y+3,label:short(max*i/3)}});
 const bars=series.map((s,i)=>{const x=L+i*gw+gw/2,hi=ch*s.in/max,ho=ch*s.out/max;return {ix:x-bw-.5,iy:T+ch-hi,ih:hi,ox:x+.5,oy:T+ch-ho,oh:ho,x,label:i%every===0?s.label:null}});
 const donut=(items:Group[])=>{let top:[string,number,number?][]=items.slice(0,6);const rest=items.slice(6).reduce((s,x)=>s+x[1],0);if(rest)top.push(['Бошқа',rest]);const tot=top.reduce((s,x)=>s+x[1],0)||1,C=2*Math.PI*38;let off=0;return top.map(([k,v],i)=>{const len=C*v/tot,seg={label:k,amount:num(v),pct:Math.round(100*v/tot),color:PAL[i%PAL.length],dash:len+' '+(C-len),offset:-off};off+=len;return seg})};
 return {title:'График ('+periodText(from,to)+')',bar:d.days>1?{w,h,l:L,bw,grid,bars}:null,incoming:donut(d.byIn),outgoing:donut(d.byOut)};
}
