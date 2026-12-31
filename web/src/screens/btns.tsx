// Button editor presentation only. The old btnEd, btnsOf, NAVOK and delegated handlers
// own allowed options, ordering, selection and save/reset.
import {Fragment} from 'react';
type Item={id:string;label:string};
export type BtnsD={loading:boolean;people:Item[];selected:string;nav:Item[];home:Item[];navFree:Item[];homeFree:Item[];homeTotal:number};
function Rows({items,kind,empty}:{items:Item[];kind:'nav'|'home';empty:string}){
 return items.length?<>{items.map((r,i)=><div className="bt-row" key={r.id}><b>{r.label}</b>
 <button type="button" data-bt="up" data-bl={kind} data-bi={i} disabled={i===0} aria-label="Юқорига">↑</button>
 <button type="button" data-bt="dn" data-bl={kind} data-bi={i} disabled={i===items.length-1} aria-label="Пастга">↓</button>
 <button type="button" data-bt="del" data-bl={kind} data-bi={i} aria-label="Яшириш">✕</button></div>)}</>:<p className="m">{empty}</p>;
}
function Adds({items,kind,full}:{items:Item[];kind:'nav'|'home';full:boolean}){
 return items.length?<p className="bt-add"><small>Қўшиш:</small>{' '}{items.map((r,i)=><Fragment key={r.id}>{i?' ':null}<button type="button" data-bt="add" data-bl={kind} data-bk={r.id} disabled={full}>{'+ '+r.label}</button></Fragment>)}</p>:null;
}
export function Btns(props:Record<string,unknown>){
 const d=props.d as BtnsD|undefined;if(!d)return null;
 return <><h1>🧩 Тугмаларим</h1>{d.loading?<p className="m">Юкланмоқда… Интернет борлигини текширинг.</p>:<>
 <p className="m">Ўзгартиринг ва «Сақлаш»ни босинг. Яширилган бўлим «Яна» ичида қолади.</p>
 {d.people.length?<label className="pf-f">Кимнинг тугмалари<select data-btntg="" defaultValue={d.selected}>{d.people.map(r=><option value={r.id} key={r.id}>{r.label}</option>)}</select></label>:null}
 <section className="c"><h2>{'Пастки қатор ('+d.nav.length+'/3)'}</h2><p className="m"><small>«Бош саҳифа» ва «Яна» доим туради. Ўртада 3 тагача бўлим.</small></p><Rows items={d.nav} kind="nav" empty="Ўртада бўлим йўқ."/><Adds items={d.navFree} kind="nav" full={d.nav.length>=3}/></section>
 <section className="c"><h2>{'Бош саҳифа тугмалари ('+d.home.length+'/'+d.homeTotal+')'}</h2><Rows items={d.home} kind="home" empty="Ҳамма тугма яширилган."/><Adds items={d.homeFree} kind="home" full={false}/></section>
 <p><button type="button" className="p" data-bt="save">Сақлаш</button>{' '}<button type="button" data-bt="reset">Асл ҳолга қайтариш</button></p>
 </>}</>;
}
