// Strict original daily rental rules; generated in the existing classic script positions.
type RentalNumeric=number|string;
type RentalPrice={from:string;daily:RentalNumeric;by?:string;ts?:number;old?:number};
type RentalPause={from:string;to?:string;why?:string};
type RentalTerms={id:string;from:string;to?:string;end?:string;daily?:RentalNumeric;total?:RentalNumeric;daily2?:RentalNumeric;daily2From?:string;prices?:RentalPrice[];pauses?:RentalPause[];offDays?:RentalNumeric;offAllow?:RentalNumeric;offDates?:string[];bonusDates?:string[]};
type RentalPayment={amount:number;void?:boolean;kind?:string;type?:string};
type RentalRate={from:string;daily:number;by?:string;old?:number;ts?:number};
interface RentalRateAPI {offD(r:RentalTerms):number;offSet(r:RentalTerms):Set<string>|null;offA(r:RentalTerms):number;monAdd(d:string):string;d2From(r:RentalTerms):string;plist(r:RentalTerms):RentalRate[];rdaily(r:RentalTerms,d:string):number;rtotal(r:RentalTerms):number;ropen(r:RentalTerms):boolean}
interface Window {RPR?:{off?:boolean;rentalRates?:(today:string)=>RentalRateAPI}}
declare const RPR:NonNullable<Window['RPR']>,today:string;
declare function rpRelated(key:string,id:string):RentalPayment[];
declare function sum(a:RentalPayment[]):number;
declare function calAdd(d:string,n:number):string;
// BEGIN PART rent-pay-core
const rentPayment=(o:RentalPayment)=>!o.void&&o.type!=='Депозит'&&o.kind!=='out';
const rentalPayments=(id:string)=>rpRelated('rental',id).filter(rentPayment);
// Қарзи жамига кирадиган ижара: кунлик, ёки жами суммага берилган ва тугаган (тугаши «to» ёки «end» да ёзилган).
const rDue=(r:RentalTerms)=>!!r.daily||(r.to||r.end||'9')<today;
const rdebt=(r:RentalTerms)=>Math.max(0,rtotal(r)-sum(rentalPayments(r.id)));
// END PART rent-pay-core
// BEGIN PART off-core
function typedRates(){return window.RPR&&!RPR.off&&RPR.rentalRates?.(today)}
const offD=(r:RentalTerms)=>{const api=typedRates();return api?api.offD(r):(r.offDays===''||r.offDays==null)?2:+r.offDays||0};
const offSet=(r:RentalTerms)=>{const api=typedRates();return api?api.offSet(r):Array.isArray(r.offDates)&&r.offDates.length?new Set(r.offDates):null};
const offA=(r:RentalTerms)=>{const api=typedRates();return api?api.offA(r):(r.offAllow!=null&&r.offAllow!=='')?+r.offAllow||0:offD(r)};
// END PART off-core
// BEGIN PART bonus-core
const bonSet=(r:RentalTerms)=>new Set(Array.isArray(r.bonusDates)?r.bonusDates:[]);
// END PART bonus-core
// BEGIN PART tariff-core
const monAdd=(d:string)=>{const api=typedRates();if(api)return api.monAdd(d);const[y,m,dd]=String(d).slice(0,10).split('-').map(Number);const last=new Date(Date.UTC(y,m+1,0)).getUTCDate();return new Date(Date.UTC(y,m,Math.min(dd,last))).toISOString().slice(0,10)};
const d2From=(r:RentalTerms)=>{const api=typedRates();return api?api.d2From(r):+r.daily2!>0&&r.from?(/^\d{4}-\d\d-\d\d$/.test(r.daily2From||'')?r.daily2From!:monAdd(r.from)):''};
// v333: кунлик нарх рўйхати (r.prices: [{from,daily,by,ts}]) — ходим «шу кундан шунча» деб киритади. Рўйхат бўлмаса эски daily2 қоидаси ўқилади.
const plist=(r:RentalTerms):RentalRate[]=>{const api=typedRates();if(api)return api.plist(r);const P=(Array.isArray(r.prices)?r.prices:[]).filter(p=>p&&/^\d{4}-\d\d-\d\d$/.test(p.from||'')&&+p.daily>0).map(p=>({...p,from:String(p.from),daily:+p.daily})).sort((a,b)=>a.from.localeCompare(b.from));if(P.length)return P;const s=d2From(r);return s?[{from:s,daily:+r.daily2!,old:1}]:[]};
const rdaily=(r:RentalTerms,d=today)=>{const api=typedRates();if(api)return api.rdaily(r,d);let v=+r.daily!||0;for(const p of plist(r)){if(p.from>d)break;v=p.daily}return v};
// v266: тўхтатилган кунлар (r.pauses: [{from,to,why}], to бўш = «Давом эттириш» босилгунча) ҳайдовчига ҳисобланмайди. Дам олиш куни билан устма-уст келса икки марта айрилмайди.
const pauseMap=(r:RentalTerms,upto:string)=>{const M=new Map<string,string>();for(const p of Array.isArray(r.pauses)?r.pauses:[]){if(!p||!p.from)continue;const e=p.to||upto||today;let d=p.from<r.from?r.from:p.from;for(let k=0;d<=e&&k<3000;k++,d=calAdd(d,1))if(!M.has(d))M.set(d,p.why||'Бошқа')}return M};
// END PART tariff-core
// BEGIN PART total-core
const pauseOpen=(r:RentalTerms)=>(Array.isArray(r.pauses)?r.pauses:[]).find(p=>p&&p.from&&!p.to);
const pauseCost=(r:RentalTerms,last:string,L:Set<string>|null)=>{const M=pauseMap(r,last),oD=offD(r);let c=0;for(const d of M.keys()){if(d<r.from||d>last)continue;const i=Math.round((Date.parse(d)-Date.parse(r.from))/864e5);if(L?L.has(d):(oD&&i%30>=30-oD))continue;c+=rdaily(r,d)}return c};
const rtotal=(r:RentalTerms)=>{const api=typedRates();if(api)return api.rtotal(r);const t=rtotal0(r);if(!r.daily||r.from>today||!Array.isArray(r.pauses)||!r.pauses.length)return t;return Math.max(0,t-pauseCost(r,r.end?calAdd(r.end,-1):today,offSet(r)))};
// Дам олиш ҳар 30 кунлик давр охирида. Тўлиқ бўлмаган даврни ҳам календарь каби ҳисоблаймиз.
const autoOff=(n:number,days:number)=>{
 const k=Math.min(30,Math.max(0,Math.floor(days)));
 return Math.floor(n/30)*k+Math.max(0,n%30-(30-k))
};
const rtotal0=(r:RentalTerms)=>{if(!r.daily)return +r.total!||0;if(r.from>today)return 0;const n=Math.round(((new Date(r.end||today) as unknown as number)-(new Date(r.from) as unknown as number))/864e5)+(r.end?0:1);const L=offSet(r),last=r.end?calAdd(r.end,-1):today,off=L?[...L].filter(d=>d>=r.from&&d<=last).length:autoOff(n,offD(r));let t=Math.max(0,n-off)*(r.daily as number),prev=+r.daily!||0;
 for(const p of plist(r)){if(p.from>last)break;const s2=p.from<r.from?r.from:p.from,n2=Math.round(((new Date(r.end||today) as unknown as number)-(new Date(s2) as unknown as number))/864e5)+(r.end?0:1),off2=L?[...L].filter(d=>d>=s2&&d<=last).length:off-autoOff(n-n2,offD(r));t+=Math.max(0,n2-off2)*(p.daily-prev);prev=p.daily}return t};
const ropen=(r:RentalTerms)=>{const api=typedRates();return api?api.ropen(r):r.daily?!r.end:r.to!>=today};
// END PART total-core
