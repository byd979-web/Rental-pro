import { Fragment } from "react";
// View only: backup, CSV, import and restore actions still use the old delegated handlers.
// No file is read, exported or restored by this component.
export type BackupPageD={server:boolean;total:number;csv:{id:string;label:string}[];pending:{added:number;changed:number;all:number}|null};
export function BackupPage(props:Record<string,unknown>){
 const d=props.d as BackupPageD|undefined;if(!d)return null;
 return <>
  <h1>Захира ва экспорт</h1>
  {d.server?<section className="c"><h2>Сервер захираси</h2><button type="button" className="ow-btn " data-nc-backup="1">Охирги ҳолатни текшириш</button><p id="nc-backup" style={{whiteSpace:'pre-line'}} role="status">Ҳали текширилмаган</p></section>:null}
  <div className="two">
   <section className="c"><h2>💾 Захира олиш</h2><p><small>{'Ҳозирги барча маълумот ('+d.total+' та ёзув) битта Excel ёки JSON файлга сақланади. Файлни телефонда ёки Telegram\'да сақлаб қўйинг.'}</small></p><p><button type="button" className="p" data-x="xlsx">📊 Excel (.xlsx) — ҳаммаси бир файлда</button></p><p><button type="button" data-x="json">💾 Захира (JSON)</button></p><p><small>Автоматик захира ҳам бор: ҳар куни тунда сервердаги нусхага ва ботда /zaxira буйруғи билан олинади. Суратлар ҳам шунга қўшилади.</small></p></section>
   <section className="c"><h2>📤 Экспорт (CSV)</h2><p><small>Алоҳида жадвални Excel'да очиш учун:</small></p><p>{d.csv.map((r,i)=><Fragment key={r.id}>{i?' ':null}<button type="button" data-x={'csv:'+r.id}>{r.label}</button></Fragment>)}</p></section>
   <section className="c"><h2>📥 Импорт / тиклаш</h2><p><small>Excel (.xlsx, шу иловадан олинган) ёки JSON захира файлини танланг. Сервер захираси ҳам қабул қилинади.</small></p><label className="up">📂 Файл танлаш<input type="file" accept=".json,.xlsx" data-f="bkfile" hidden/></label>
   {d.pending?<><p>Файлда: <b>{d.pending.added}</b>{' та янги ёзув, '}<b>{d.pending.changed}</b>{' та ўзгарган.'}</p><p><button type="button" data-restore="1">➕ Фақат йўқларини қўшиш</button></p><p><button type="button" data-restore2="1">{'♻ Ҳаммасини файлдагидай алмаштириш ('+d.pending.all+')'}</button></p><small>Алмаштиришдан олдин ҳозирги ҳолатнинг захирасини олиб қўйинг. Ўчирилганлар қайта тикланмайди, бошқа ёзувлар сақланади.</small></>:null}
   </section>
  </div>
 </>;
}
