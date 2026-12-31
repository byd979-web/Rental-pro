// GPS watcher view only; role and status come from the existing application.
// Existing data-gw start/stop handler remains the sole action implementation.
type LogRow={car:string;kmh:string;time:string;street:string;result:string};
export type GpsWatchD={owner:boolean;head:string;on?:boolean;status?:string;error?:string;logs?:LogRow[]};
export function GpsWatch(props:Record<string,unknown>){
 const d=props.d as GpsWatchD|undefined;
 if(!d)return null;
 return <>
  <h1>📡 GPS кузатувчи</h1><p className="muted">{d.head}</p>
  {!d.owner?<p className="m">Кузатувчини фақат бош админ ёқа олади.</p>:<>
   <section className="c"><h2>{d.on?'🟢 Кузатувчи ишлаяпти':'⚪ Кузатувчи ўчиқ'}</h2><small className="gw-sm">{d.status}</small></section>
   {d.error?<p className="gw-err">{'⚠️ '+d.error}</p>:null}
   <p>{d.on?<button type="button" data-gw="stop">⏹ Тўхтатиш</button>:<button type="button" className="p" data-gw="start">▶️ Бошлаш</button>}</p>
   <details className="c gw-how"><summary>📱 Қандай телефонда ва қандай қилиб?</summary><ol><li>Телефонни зарядга улаб, Wi-Fi'га уланг.</li><li>Chrome'да Rental Pro'ни очиб, шу саҳифада «▶️ Бошлаш»ни босинг.</li><li>Телефон созламаларида Chrome учун «батареяни тежаш»ни ўчиринг.</li><li>Бошқа илова очманг ва Chrome'ни ёпманг: экран ўзи ўчмайди.</li></ol><p className="muted">Кузатувчи 10 дақиқа жим қолса, сизга Telegram'да «📡 жим турибди» деб хабар келади.</p></details>
   {d.logs?.length?<section className="c"><h2>Охирги огоҳлантиришлар</h2>{d.logs.map((l,i)=><div className="gw-row" key={i}><b>{l.car}</b>{' · '+l.kmh+' км/с'}<small>{l.time+(l.street?' · '+l.street:'')+' · '+l.result}</small></div>)}</section>:null}
  </>}
 </>;
}
