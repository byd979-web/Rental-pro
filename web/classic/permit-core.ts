// Existing document deadline selection and history; no records are modified.
type PermitScope='vehicle'|'driver';
type PermitRow={id:string;vehicle?:string;driver?:string;kind?:string;until?:string;set?:string;lastAt?:number|string;ts?:number|string;void?:boolean;history?:{at?:string;changed?:string}[]};
type PermitRental={vehicle?:string;driver?:string;end?:string;to?:string;void?:boolean};
type PermitVehicle={id?:string;[key:string]:string|undefined};
type PermitAPI={vehicleDeadline(x:string|null|undefined,k:string,id:string|undefined,a:()=>PermitRental[],p:()=>PermitRow[]):string;currentPermits(p:PermitRow[],r:PermitRental[],o:(r:PermitRental)=>boolean):PermitRow[];permitsFor(f:PermitScope,id:string,all:boolean,p:PermitRow[],a:()=>PermitRental[]):PermitRow[]};
declare const RPR:{off:boolean;documentPermits:PermitAPI};
interface Window{RPR?:typeof RPR}
declare function list(k:'rentals',all?:boolean):PermitRental[];
declare function list(k:'permits'):PermitRow[];
declare function assignedNow(r:PermitRental):boolean;
declare function ropen(r:PermitRental):boolean;
const PKV=['proxyUntil','liabilityUntil'];
const typedDocumentPermits=()=>typeof window!=='undefined'&&window.RPR&&!RPR.off&&RPR.documentPermits;
const activePermitRentals=()=>list('rentals').filter(assignedNow);
const vdv=(v:PermitVehicle|undefined|null,k:string,id?:string)=>{const x=v&&v[k],api=typedDocumentPermits();if(api)return api.vehicleDeadline(x,k,id||v?.id,activePermitRentals,currentPermitRows);if(!PKV.includes(k))return x||'';const vid=id||v?.id;if(!vid)return'';const R=list('rentals').filter(r=>r.vehicle===vid&&assignedNow(r));if(R.length!==1)return'';const pk=k==='proxyUntil'?'proxy':'liab',d=R[0].driver;
 const P=currentPermitRows().filter(p=>p.vehicle===vid&&p.kind===pk);const exact=P.find(p=>p.driver===d&&p.until);if(exact)return exact.until;
 return P.length?'':x||''};
const pmGone=(p:PermitRow)=>{const R=list('rentals',true).filter(r=>!r.void&&r.driver===p.driver&&r.vehicle===p.vehicle);return R.length>0&&R.every(r=>!ropen(r))&&!(p.set!>R.map(r=>r.end||r.to||'').sort().pop()!)};
// Canonical view only: never delete historical/duplicate records. A later update for the same exact pair wins.
function permitStamp(p:PermitRow){return (Array.isArray(p.history)?p.history:[]).reduce((a,h)=>Math.max(a,Date.parse(h.at||h.changed||'')||0),Math.max(Date.parse(p.set||'')||0,+p.lastAt!||0,+p.ts!||0))}
function currentPermitRows(){const api=typedDocumentPermits();if(api)return api.currentPermits(list('permits'),list('rentals',true),ropen);const map=new Map<string,PermitRow>();for(const p of list('permits').filter(p=>!p.void&&!pmGone(p))){const k=p.vehicle&&p.driver&&p.kind?[p.vehicle,p.driver,p.kind].join('|'):'id:'+p.id,old=map.get(k);if(!old||permitStamp(p)>permitStamp(old)||(permitStamp(p)===permitStamp(old)&&String(p.until||'')>String(old.until||'')))map.set(k,p)}return [...map.values()]}
const permitsOf=(f:PermitScope,id:string,all?:boolean)=>{const api=typedDocumentPermits();if(api)return api.permitsFor(f,id,!!all,all?list('permits'):currentPermitRows(),activePermitRentals);let P=(all?list('permits').filter(p=>!p.void):currentPermitRows()).filter(p=>p[f]===id);if(!all&&f==='vehicle'){const R=list('rentals').filter(r=>r.vehicle===id&&assignedNow(r));if(R.length===1&&R[0].driver)P=P.filter(p=>p.driver===R[0].driver)}return P.sort((a,b)=>String(a.until||'').localeCompare(String(b.until||'')))};
