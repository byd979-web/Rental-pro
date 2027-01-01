// Cash-in-hand display; old holdCalc and delegated handlers remain authoritative.
type Q={a:string;s:string;b:string;c:string};
type Fold={head:Q;rows:Q[]|null};
type D={holder:string;ro:boolean;date:string;time:string;summary:{amount:string;last:string;neg:boolean;when:string;ask:{key:string;row:Q}[];items:Fold[];buy:boolean}|null;deposit:Q;payouts:{date:string;note:string;said:string;noReason:boolean;receipt:string;amount:string}[];counts:Q[]};
function Row({q}:{q:Q}){return <div className="q"><span>{q.a}{q.s&&<small>{q.s}</small>}</span><b className={q.c}>{q.b}</b></div>}
function FoldRow({f}:{f:Fold}){return f.rows?<details><summary><Row q={f.head}/></summary>{f.rows.map((r,i)=><Row key={i} q={r}/>)}</details>:<Row q={f.head}/>}
function AskButtons({id,ro}:{id:string;ro:boolean}){return ro?null:<div className="kp-a"><button type="button" data-hin={'in:'+id}>Ҳа, ичида эди</button><button type="button" data-hin={'no:'+id}>Йўқ, кейин</button></div>}
export function Hold(props:Record<string,unknown>){const d=props.d as D|undefined;if(!d)return null;const h=d.summary;
 return <div className="ow bh bh-d kpp">
 <button type="button" className="ow-btn " data-p="home">‹ Бош саҳифа</button><h1>{d.holder+'даги пул'}</h1>
 {h?<><div className="big"><small>Ҳозир картасида ва қўлида</small><b>{h.amount}</b><small>{'Охирги санаш: '+h.last}</small></div>
 {h.neg&&<p className="r">Минус чиқди: кирим ёзилмаган ёки санаш нотўғри. Текширинг.</p>}
 {h.ask.length>0&&<><h2>Бу пул санашда бормиди?</h2><div className="bx"><p><small>{h.when+' да санаганингиздан кейин киритилган, вақти ёзилмаган. Санашдан олдин бўлган бўлса, «Ҳа»ни босинг, акс ҳолда икки марта саналади.'}</small></p>
 {h.ask.map(x=><AskRow key={x.key} q={x.row} id={x.key} ro={d.ro}/>)}
 {h.ask.length>1&&<><p><b>Ҳаммаси бирданига</b></p><AskButtons id="all" ro={d.ro}/></>}
 </div></>}
 <div className="bx">{h.items.map((f,i)=><FoldRow key={i} f={f}/>)}{h.buy&&<p><small>Машина сотиб олиш пули бу ердан айрилмайди: уни инвестор ўзи тўлайди.</small></p>}</div>
 </>:<div className="big"><small>Ҳозир картасида ва қўлида</small><b>Ҳали киритилмаган</b><small>Сверкадан кейин суммани пастда ёзинг. Шундан бошлаб ҳисоб ўзи юради.</small></div>}
 <div className="bx"><Row q={d.deposit}/><button type="button" className="kp-m" data-p="zalog">Кимники, рўйхати ›</button></div>
 <button type="button" className="kp-m" data-p="hs_month">📅 Ойлик ҳисобот: инвестор ва машиналар фойдаси ›</button>
 <h2 className="kpf-h">{h?'Пулни қайта санаш':'Санаб чиқилган пул'}</h2><form data-k="cashcount" className="bx kpf"><label>Карта ва нақдда жами (сўм)<input name="amount" type="number" inputMode="numeric" min="0" step="1" required/></label><div className="kp2"><label>Сана<input name="date" type="date" required max={d.date} defaultValue={d.date}/></label><label>Соат<input name="time" type="time" required defaultValue={d.time}/></label></div><small>Шу вақтгача бўлган кирим ва харажат сумманинг ичида деб ҳисобланади. Залог бу ерга кирмайди.</small><button className="p">Сақлаш</button></form>
 <h2>Инвесторга берилган пуллар</h2>{d.payouts.length?<div className="bx">{d.payouts.map((p,i)=><div className="q" key={i}><span>{p.date}<small>{p.note}</small>{p.said?<span className="say">{'«'+p.said+'»'}</span>:p.noReason?<small>Сабаби айтилмаган</small>:null}{p.receipt&&<button type="button" data-rcpt={p.receipt}>Чекни очиш</button>}</span><b className="r">{p.amount}</b></div>)}</div>:<p className="bh-no">Ҳали берилган пул ёзилмаган</p>}
 <p><small>Чекни ботга юборинг: бот нима учунлигини чекдан ўзи ўқийди, тасдиқлангандан кейин бу ерга ёзилади.</small></p>
 {d.counts.length>0&&<details className="bx"><summary><Row q={{a:'Аввалги санашлар',s:'',b:d.counts.length+' ›',c:''}}/></summary>{d.counts.map((q,i)=><Row key={i} q={q}/>)}</details>}
 </div>
}
function AskRow({q,id,ro}:{q:Q;id:string;ro:boolean}){return <><div className="q"><span>{q.a}<small>{q.s}</small></span><b className={q.c}>{q.b}</b></div><AskButtons id={id} ro={ro}/></>}
