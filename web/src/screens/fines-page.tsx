import { FinePayment, FineIncident, type FineIncidentData, type FinePayData } from './fineforms';
type Avatar={ini:string;src?:string;stk?:boolean;zoom?:string};
type Check={id:string;options:{id:string;text:string}[]};
type Discount={base:string;pay:string;pct:number;left:number;last:string};
type Paid={cls:string;status:string;date:string;amount:string;back:string};
type Action={id:string;check:boolean;pay:FinePayData|null;paid:boolean;payer:boolean;owed:string;undo:string;armed:boolean};
type Fine={id:string;avatar:Avatar|null;name:string;date:string;info:string;check:Check|null;discount:Discount|null;amount:string;red:boolean;paid:Paid|null;incident:FineIncidentData;actions:Action};
type List={title:string;owe:string;rows:Fine[]};
function AvatarView({d}:{d:Avatar}){return d.src?<img className={'lst-dav'+(d.stk?' stk':'')} src={d.src} alt="" data-zoom={d.zoom||undefined}/>:<span className="lst-dav drv-ini">{d.ini}</span>}
function CheckDriver({d}:{d:Check}){return <><b className="r">⚠️ Текшириш керак</b>{' '}<select data-fdrv={d.id}><option value="">— ҳайдовчини танланг —</option>{d.options.map(o=><option key={o.id} value={o.id}>{o.text}</option>)}</select>{' '}<button type="button" data-fchk={d.id}>✅ Тасдиқлаш</button></>}
function DiscountView({d}:{d:Discount}){return <>{d.base} → ҳозир <b>{d.pay} сўм</b> ({d.pct}%){' · '}{d.left?<><b className={d.left<=3?'due-o':'y'}>{d.pct}% га {d.left===1?'бугун охирги кун':d.left+' кун қолди'}</b> ({d.last} гача)</>:<b className="r">чегирма муддати ўтган</b>}</>}
function PaidView({d}:{d:Paid}){return <><b className={d.cls}>{d.status}</b>{d.date?<><br/>{d.date}</>:null}{d.amount}{d.back?<><br/>қайтарди: {d.back} сўм</>:null}</>}
function Actions({d}:{d:Action}){
 const del=<button type="button" className={d.check?undefined:'fn-s'} data-t="fines" data-void={d.id}>{d.armed?'Тасдиқлайсизми?':'Ўчириш'}</button>;
 if(d.check)return <div className="fn-b"><small>Аввал юқорида ҳайдовчини тасдиқланг.</small>{' '}{del}</div>;
 if(d.pay)return <FinePayment d={d.pay}/>;
 if(!d.paid||!d.payer)return <div className="fn-b">{d.paid?<small className="y">Ким тўлаган?</small>:null}<button type="button" className="" data-fone={'driver|'+d.id}>👤 Ҳайдовчи тўлади</button><button type="button" className="" data-fone={'owner|'+d.id}>💳 Мен тўладим</button>{!d.paid?<><button type="button" className="fn-s" data-fpay={'sel|'+d.id}>✏️ Бошқа сумма ёки сана</button>{del}</>:null}</div>;
 return <div className="fn-b">{d.owed?<><button type="button" className="p" data-fone={'back|'+d.id}>✅ Қарз тўланди · {d.owed}</button><button type="button" className="fn-s" data-fpay={'back|'+d.id}>✏️ Қисман тўлади</button></>:null}<button type="button" className="fn-s" data-fundo={d.id}>{d.undo}</button></div>
}
export function FineListHead(){return <h1>🚨 Жарималар</h1>}
export function FineList(props:Record<string,unknown>){const d=props.d as List|undefined;if(!d)return null;return <section className="c"><h2>{d.title}</h2>{d.owe?<p>Биз тўлаб берган жарималар учун ҳайдовчилар қарзи: <b className="r">{d.owe} сўм</b></p>:null}{d.rows.length?d.rows.map(r=><FineRow r={r} key={r.id}/>):!d.owe?<p className="m">Штраф йўқ.</p>:null}</section>}
function FineRow({r}:{r:Fine}){return <><div className="row"><div>{r.avatar?<AvatarView d={r.avatar}/>:null}{r.name} · {r.date}<br/><small>{r.check?<><CheckDriver d={r.check}/><br/></>:null}{r.info}{r.discount?<><br/><DiscountView d={r.discount}/></>:null}</small></div><div><span className={r.red?'r':'g'}>{r.amount} сўм</span><br/><small>{r.paid?<PaidView d={r.paid}/>:null}</small></div></div><FineIncident d={r.incident}/><Actions d={r.actions}/></>}
