type ReportPause={from:string;to?:string};
type ReportRent={id:string;vehicle:string;from:string;end?:string;to:string;daily:number;driver?:string;tenant?:string;phone?:string;void?:boolean;contractUntil?:string;pauses?:ReportPause[]};
type ReportVehicle={id:string;name?:string;plate?:string;void?:boolean;buyDate?:string;diagnosticUntil?:string;passiveUntil?:string};
type ReportDriver={id:string;name:string;phone?:string;passport?:string;license?:string;void?:boolean};
type ReportContract={id:string;property:string;tenant?:string;phone?:string;start?:string;end?:string;rent:number;day:number;void?:boolean};
type ReportProperty={id:string;name?:string;address?:string;void?:boolean};
type ReportOp={id:string;date:string;kind:string;type?:string;amount:number;vehicle?:string;rental:string;property?:string;contract:string;method?:string;note?:string;usdRate?:number|string};
type ReportEcon={paid:number;out:number;idle:number;occ:number;debt:number;cost:number;left:number;pct:number|null;eta:number|null};
type ReportDue={label:string;date:string;name:string;attr:string;n:number};
type ReportFleetRow={v:ReportVehicle;r?:ReportRent;pause?:ReportPause;passive:boolean;free:boolean};
type ReportSearchRow={kind:string;id:string;title:string;info:string;inc?:boolean;amt?:string;sub?:string};
type ReportSearchTable={contracts:ReportContract;properties:ReportProperty;vehicles:ReportVehicle;drivers:ReportDriver};
type ReportSearchArgs={contracts:()=>ReportContract[];properties:()=>ReportProperty[];vehicles:()=>ReportVehicle[];drivers:()=>ReportDriver[];operations:()=>ReportOp[];propertyName:(id:string)=>string;tenant:(id:string)=>string|undefined;investor:(o:ReportOp)=>string;formatAmount:(o:ReportOp)=>string};

declare const today:string,rf:string,rt:string,scope:string,q:string,classic:boolean,HM_EMB:string,pending:unknown[]|null;
declare const D:{vehicles:Record<string,ReportVehicle>;rentals:Record<string,ReportRent>;drivers:Record<string,ReportDriver>;contracts:Record<string,ReportContract>;properties:Record<string,ReportProperty>};
declare const RPR:{has(name:string):boolean};interface Window{RPR?:typeof RPR}
declare const CHN:Record<string,{d:unknown}>;
declare function list<K extends keyof ReportSearchTable>(t:K):ReportSearchTable[K][];
declare function list(t:'rentals'):ReportRent[];
declare function repHeroState():{O:ReportOp[];inc:number;out:number;pr:number;key:string;pct:number|null;marg:number;NM:Record<string,string>;S:{l:string;i:number;o:number}[];mx:number;W:number;H:number;L:number;R:number;T:number;ch:number;xs:(j:number)=>number;ys:(v:number)=>number;fmt:(v:number)=>string;cs:number;as:number;tot:number;tc:[string,number]|undefined;ta:[string,number]|undefined;nV:number;nP:number;h:{occ:number;tot:number;oR:ReportRent[];busy:number};avgD:number;avgM:number};
declare function num(v:number):string;declare function usdT(v:number):string;declare function money(v:number):string;
declare function esc(v:unknown):string;declare function vname(id:string):string;declare function pname(id:string):string;
declare function empty(s:string):string;declare function card(t:string,h:string):string;declare function row(t:string,s:string,h:string,extra?:string):string;declare function act(kind:string,id:string,label:string):string;
declare function carEcon(v:ReportVehicle):ReportEcon;
declare function repOps():ReportOp[];declare function ops():ReportOp[];
declare function sum(o:ReportOp[]):number;declare function isIn(o:ReportOp):boolean;
declare function repExGroups(o:ReportOp[]):[string,number][];declare function repCarProfit(o:ReportOp[]):{v:string;i:number;o:number;p:number}[];
declare function repDrvPay(o:ReportOp[]):{name?:string;n:number;s:number;debt:number}[];declare function homeData():{debt:number};
declare function reportDetailData():Record<string,unknown>;declare function reportChartsData():unknown;
declare function ownerRank():string;declare function ncReport():string;declare function repCharts():string;
declare function state(c:ReportContract):{debt:number;days:number;since?:string;next?:string};
declare function rDue(r:ReportRent):boolean;declare function rdebt(r:ReportRent):number;declare function lstAv(d:ReportDriver):string;declare function sms(p:string|undefined,t:string):string;
declare function hit(t:string):boolean;declare function opRows(o:ReportOp[]):string;declare function search():string;
// BEGIN PART fallback-report-hero
function repHero(){
 const {O,inc,out,pr,key,pct,marg,NM,S,mx,W,H,L,R,T,ch,xs,ys,fmt,cs,as,tot,tc,ta,nV,nP,h,avgD,avgM}=repHeroState();
 const line=(k:"i"|"o",c:string)=>`<polyline fill="none" stroke="${c}" stroke-width="3" stroke-linejoin="round" points="${S.map((z,j)=>xs(j).toFixed(1)+','+ys(z[k]).toFixed(1)).join(' ')}"/>`+S.map((z,j)=>`<circle cx="${xs(j).toFixed(1)}" cy="${ys(z[k]).toFixed(1)}" r="4" fill="${c}"/>`).join('');
 const step=Math.max(1,Math.ceil(S.length/6));
 const svg=`<svg class="rep-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Даромад ва харажат">${[0,.5,1].map(f=>`<line x1="${L}" x2="${W-R}" y1="${(T+ch-f*ch).toFixed(1)}" y2="${(T+ch-f*ch).toFixed(1)}" stroke="currentColor" stroke-opacity=".15"/><text x="${L-6}" y="${(T+ch-f*ch+4).toFixed(1)}" text-anchor="end" font-size="11" fill="currentColor" fill-opacity=".7">${fmt(mx*f)}</text>`).join('')}${line('i','#3b82f6')}${line('o','#ef4444')}${S.map((z,j)=>j%step?'':`<text x="${xs(j).toFixed(1)}" y="${H-8}" text-anchor="middle" font-size="11" fill="currentColor" fill-opacity=".75">${esc(z.l)}</text>`).join('')}</svg>`;
 const chip=(k:string,t:string)=>`<button type="button" class="pay-chip${key===k?' on':''}" data-r="${k}">${t}</button>`;
 const bar=(t:string,v:number,c:string,sub:string)=>`<div class="rep-obj"><div class="rep-ot"><b>${t}</b><b>${num(v)} сўм <small>(${Math.round(v/tot*100)}%)</small></b></div><div class="track"><i style="width:${Math.round(v/tot*100)}%;background:${c}"></i></div><small>${sub}</small></div>`;
 return `<section class="hm-head pay-head"><div class="hm-row"><div class="hm-logo">${HM_EMB}<div class="hm-lt"><h1 class="pay-h1">Молиявий ҳисоботлар</h1><small class="rep-sub">Таҳлил ва самарадорлик</small></div></div></div>
 <div class="pay-chips rep-chips">${chip('0','Бугун')}${chip('6','Бу ҳафта')}${chip('m','Шу ой')}${chip('q','Чорак')}${chip('y','Йиллик')}${chip('a','Ҳаммаси')}<button type="button" class="pay-chip${key==='c'?' on':''}" data-scroll="repcal">📅 Календар</button></div>
 <div class="rep-profit"><small>${NM[key]} соф фойда</small><b class="${pr<0?'r':''}">${pr<0?'−':''}${num(Math.abs(pr))} сўм</b>${pct===null?'':`<i class="${pct<0?'r':'g'}">${pct>0?'+':''}${pct}% ўтган даврга нисбатан</i>`}<div class="track"><i style="width:${marg}%"></i></div><small>Тушумнинг ${marg}% и фойда</small></div>
 <div class="rep-two"><button type="button" class="rep-k" data-payf="in" data-payd="rep" data-p="money"><small>Жами тушум</small><b class="g">${num(inc)} сўм</b><i>${nV} авто ва ${nP} уй</i></button><button type="button" class="rep-k" data-payf="out" data-payd="rep" data-p="money"><small>Жами харажат</small><b class="r">${num(out)} сўм</b><i>Сервис, суғурта ва бошқа</i></button></div></section>
 <section class="c"><h2>📈 Даромад ва харажатлар динамикаси</h2>${O.length?svg+`<div class="rep-lg"><span><i style="background:#3b82f6"></i>Кирим (${fmt(inc)})</span><span><i style="background:#ef4444"></i>Харажат (${fmt(out)})</span></div>`:empty('Бу даврда операция йўқ.')}</section>
 <section class="c"><h2>🏢 Объектлар бўйича даромад</h2>${bar(`🚗 Автомобиллар ижараси (${nV} та)`,cs,'#3b82f6',tc?'Энг сердаромад: '+esc(vname(tc[0]))+' ('+num(tc[1])+' сўм)':'Бу даврда тушум йўқ')}${bar(`🏠 Квартиралар ижараси (${nP} та)`,as,'#8b5cf6',ta?'Энг сердаромад: '+esc(pname(ta[0]))+' ('+num(ta[1])+' сўм)':'Бу даврда тушум йўқ')}</section>
 <section class="c"><h2>📊 Ижара фаоллиги</h2><div class="rep-two"><button type="button" class="rep-k" data-p="calendar"><small>Бандлик даражаси</small><b>${h.occ}%</b><i>${h.tot} та объектдан ${h.oR.length+h.busy} таси банд</i></button><button type="button" class="rep-k" data-p="vehicles"><small>Ўртача нарх</small><b>${num(avgD)} сўм/кун</b><i>Квартира: ${usdT(avgM)}/ой</i></button></div></section>
 <div class="pay-acts rep-ex"><button type="button" class="pay-in" data-x="xlsx">📊 Excel (.xlsx) юклаб олиш</button><button type="button" class="rep-pdf" data-pdf="1">📄 PDF ҳисобот чиқариш</button></div>
 <h2 class="cv-h">📋 Батафсил ҳисобот</h2>`;
}
// END PART fallback-report-hero
// BEGIN PART fallback-report-detail
function reportFiltersH(){
 const opts=[['','Ҳаммаси'],...list('properties').map(p=>['p:'+p.id,'Объект: '+p.name]),...list('contracts').map(c=>['c:'+c.id,'Ижарачи: '+c.tenant]),...list('vehicles').map(v=>['v:'+v.id,'Авто: '+vname(v.id)])];
 return `<div class="np rep-quick"><button type="button" class="p" data-rep="d">🧾 Кунлик ҳисобот</button><button type="button" class="p" data-rep="w">🧾 Ҳафталик ҳисобот</button><button type="button" class="p" data-rep="m">🧾 1 ойлик ҳисобот</button><button type="button" data-rep="c">Танланган давр</button></div>${card('🚗 Машиналар самарадорлиги',list('vehicles').filter(v=>!v.void).map(v=>{const e=carEcon(v);return row(`<b>${esc(vname(v.id))}</b>`,'бандлик '+e.occ+'% · бўш '+e.idle+' кун'+(e.debt?' · қарз '+num(e.debt):''),e.cost?(e.left<=0?'<b class="g">✅ оқлади</b>':`<b>${e.pct}%</b><br><small>${e.eta?'~'+e.eta+' кун':'—'}</small>`):'<small>нарх йўқ</small>')}).join('')||empty('Автомобиль йўқ.'))}<small>Тугмани босинг: тўлиқ экранда чек (печат билан) очилади, у ердан чоп этасиз. Давр: ${esc(rf||'бошидан')} / ${esc(rt||today)}.</small><div class="grid np" id="repcal"><label>Дан<input type="date" data-f="rf" value="${esc(rf)}"></label><label>Гача<input type="date" data-f="rt" value="${esc(rt)}"></label><label>Фильтр<select data-f="scope">${opts.map(([v,n])=>`<option value="${esc(v)}" ${v===scope?'selected':''}>${esc(n)}</option>`).join('')}</select></label></div>`;
}
function reportRowsH(){
 const O=repOps(),i=sum(O.filter(isIn)),x=sum(O.filter(o=>o.kind==='out'));
 const EG=repExGroups(O),exT=EG.reduce((a,[,v])=>a+v,0),CP=repCarProfit(O),DP=repDrvPay(O),hd=homeData();
 return `${card('📊 Натижа',row('Тушум','',money(i))+row('Харажат','',money(x))+row('Соф фойда','',`<b class="${i-x<0?'r':'g'}">${money(i-x)}</b>`)+row('Умумий қарз','бугунги ҳолат, даврга боғлиқ эмас',`<b class="r">${money(hd.debt)}</b>`))}${card('🧾 Харажат турлари',EG.map(([g,v])=>row(esc(g),exT?Math.round(v/exT*100)+'%':'',money(v))).join('')||empty('Бу даврда харажат йўқ.'))}${card('🚗 Машиналар фойдаси (шу давр)',CP.map(x=>row(`<b>${esc(vname(x.v))}</b>`,'тушум '+num(x.i)+' · харажат '+num(x.o),`<b class="${x.p<0?'r':'g'}">${num(x.p)}</b>`)).join('')||empty('Бу даврда машина бўйича ёзув йўқ.'))}${card('👥 Ҳайдовчилар тўлови (шу давр)',DP.map(x=>row(esc(x.name),x.n+' та тўлов'+(x.debt?' · қарзи '+num(x.debt):''),money(x.s))).join('')||empty('Бу даврда ҳайдовчи тўлови йўқ.'))}`;
}
function reportExportsH(){return `<p>${act('x','csv','CSV юклаб олиш')} ${act('x','json','Захира нусха (JSON)')}</p><label class="np">Захирадан тиклаш<input type="file" accept=".json" data-f="file"></label>${pending?`<p>${pending.length} та йўқ ёзув қўшилади, мавжудлари ўзгармайди. ${act('restore','1','Тасдиқлаш')}</p>`:''}`}
function reports(){
 if(window.RPR&&RPR.has('reportHero')&&RPR.has('reportOwner')&&RPR.has('reportFilters')&&RPR.has('reportRows')&&RPR.has('reportExports')){
  const pre='<div data-rpr="reportHero" style="display:contents"></div>'+(classic?'':'<div data-rpr="reportOwner" style="display:contents"></div>');
  CHN.reportDetail={d:{...reportDetailData(),chart:reportChartsData()}};
  return pre+'<div data-rpr="reportFilters" style="display:contents"></div><div class="two"><div data-rpr="reportRows" style="display:contents"></div></div><div data-rpr="reportExports" style="display:contents"></div>';
 }
 return repHero()+(classic?'':ownerRank()+ncReport())+reportFiltersH()+'<div class="two">'+reportRowsH()+repCharts()+'</div>'+reportExportsH();
}
// END PART fallback-report-detail
// BEGIN PART fallback-debt-view
function debtsScreen(){return window.RPR&&RPR.has('debts')?'<div data-rpr="debts" style="display:contents"></div>':debts()}
function debts(){
 const a=list('contracts').map(c=>({c,...state(c)})).filter(x=>x.debt).sort((a,b)=>b.days-a.days);
 const r=list('rentals').filter(r=>rDue(r)&&rdebt(r));
 return `<h1>Қарздорлик</h1><div class="two">${card('Ижарачилар',a.map(x=>{const last=ops().filter(o=>o.contract===x.c.id&&o.type==='Ижара').map(o=>o.date).sort().pop();return row(`<button type="button" class="lnk-d" data-open="${esc(x.c.id)}">${esc(x.c.tenant)}</button>`,esc(`${x.c.phone}, қарз санаси ${x.since}, ${x.days} кун, охирги тўлов ${last||'йўқ'}, кейинги ${x.next||'йўқ'}`),`<span class="r">${usdT(x.debt)}</span>`,act('open',x.c.id,'Очиш')+' '+sms(x.c.phone,`Ассалому алайкум, ${x.c.tenant}. ${pname(x.c.property)} ижараси бўйича қарзингиз ${usdT(x.debt)}. Илтимос, тўловни амалга оширинг.`))}).join('')||empty('Қарздор ижарачи йўқ.'))}${card('Автомобиль ижараси',r.map(r=>{const dv=r.driver&&D.drivers[r.driver]?{...D.drivers[r.driver],id:r.driver}:null;return row(dv?`<button type="button" class="lnk-d" data-dopen="${esc(dv.id)}">${lstAv(dv)}${esc(r.tenant)}</button>`:esc(r.tenant),`<button type="button" class="lnk-v" data-vopen="${esc(r.vehicle)}">🚗 ${esc(vname(r.vehicle))}</button>, ${esc(r.from)} дан`,`<span class="r">${money(rdebt(r))}</span>`,sms(r.phone,`Ассалому алайкум, ${r.tenant}. ${vname(r.vehicle)} автомобиль ижараси бўйича қарзингиз ${num(rdebt(r))} сўм. Илтимос, тўловни амалга оширинг.`))}).join('')||empty('Қарз йўқ.'))}</div>`;
}
// END PART fallback-debt-view
// BEGIN PART fallback-search-view
function find(){return window.RPR&&RPR.has('find')?'<div data-rpr="find" style="display:contents"></div>':findH()}
function findH(){
 const m=<K extends keyof ReportSearchTable>(t:K,f:(x:ReportSearchTable[K])=>unknown[],line:(x:ReportSearchTable[K])=>string)=>list(t).filter(x=>!x.void&&hit(f(x).join(' '))).map(line).join('');
 const h=q?m('contracts',c=>[c.tenant,c.phone,pname(c.property)],c=>row(esc(c.tenant),esc(c.phone),act('open',c.id,'Очиш')))+m('properties',p=>[p.name,p.address],p=>row(esc(p.name),esc(p.address),act('edit','properties:'+p.id,'Объект')))+m('vehicles',v=>[v.name,v.plate],v=>row(esc(v.name),esc(v.plate),act('vopen',v.id,'Очиш')))+m('drivers',d=>[d.name,d.phone,d.passport,d.license],d=>row(esc(d.name),esc([d.phone,d.passport].filter(Boolean).join(', ')),'<span class="drow-go">›</span>').replace('<div class="row">','<div class="row" data-drow="'+esc(d.id)+'" role="button" tabindex="0">'))+opRows(ops().filter(o=>hit([o.type,o.date,o.amount,o.note,D.contracts[o.contract]?.tenant].join(' ')))):'';
 return `<h1>Қидирув</h1>${search()}${card('Натижалар',h||empty(q?'Ҳеч нарса топилмади.':'Исм, телефон, манзил, давлат рақами ёки сумма ёзинг.'))}`;
}
// END PART fallback-search-view