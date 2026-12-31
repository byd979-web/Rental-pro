// Local document-face view only. Original scanner, rotation and save handlers remain unchanged.
type D={ran:boolean;busy:boolean;total:number;done:number;progress:number;on:number;rows:{id:string;name:string;on:boolean;had:boolean;url:string;old:string;from:string}[];none:string;nodoc:string;saved:number};
export function Faces(props:Record<string,unknown>){const d=props.d as D|undefined;if(!d)return null;return <>
 <h1>👤 Ҳужжатдан юз расми</h1><p className="muted">Ҳар бир ҳайдовчининг гувоҳнома ва паспорт расмидан юзни топиб, энг тиниғини кесиб оламан. Рақамлар ва ёзувлар кирмайди. Ҳаммаси телефонингизнинг ўзида бўлади, ҳужжатлар ўзгармайди.</p>
 {!d.ran?<p><button type="button" className="p" data-fcgo="1">🔍 Юзларни топиш</button></p>:<>
 {d.busy&&d.total>0&&<><div className="fc-bar"><i style={{width:d.progress+'%'}}/></div><p className="muted">{d.done+' / '+d.total+' ҳайдовчи кўриб чиқилди…'}</p></>}
 {!d.busy&&(d.rows.length?<p className="fc-act"><button type="button" className="p" data-fcsave="1" disabled={!d.on}>{'💾 Сақлаш ('+d.on+')'}</button> <button type="button" data-fcall="1">{d.on===d.rows.length?'✕ Ҳеч бирини':'✓ Ҳаммасини танлаш'}</button> <button type="button" data-fcgo="1">🔄 Қайта топиш</button></p>:<p><button type="button" data-fcgo="1">🔄 Қайта топиш</button></p>)}
 {d.rows.length>0&&<div className="fc-grid">{d.rows.map(r=><div className={'fc-c'+(r.on?' on':'')} key={r.id}><button type="button" className="fc-tg" data-fcon={r.id} aria-pressed={r.on}><span className="fc-im"><img src={r.url} alt=""/>{r.old&&<img className="fc-old" src={r.old} alt=""/>}</span><b>{r.name}</b><small>{r.from+(r.had?' · эскиси бор':'')}</small><span className="fc-ck">{r.on?'✓ Қўйилади':r.had?'Алмаштириш':'Қўйилмайди'}</span></button><button type="button" className="fc-rot" data-fcrot={r.id}>↻ Айлантириш</button></div>)}</div>}
 {d.none&&<p className="muted">{'Юз топилмади: '+d.none+'.'}</p>}{d.nodoc&&<p className="muted">{'Ҳужжат расми йўқ: '+d.nodoc+'.'}</p>}{d.saved>0&&<p className="g">{'✅ '+d.saved+' та ҳайдовчига расм қўйилди.'}</p>}
 </>}
 </>}
