// Display-only road-fine dictionary, verified against LexUZ on 2026-12-31.
// No penalty amounts, accounting, responsibility, or record changes.
// https://lex.uz/docs/-97664 (Chapter XI, arts. 123–149; dates/parts may change).
const LABEL: Record<string,string> = {
 '123':'Транспортдан ахлат ташлаш','124':'Транспортда ёнғин хавфсизлиги',
 '125':'Транспортдан фойдаланиш қоидаси','125.1':'Юк ташиш / шатакка олиш','125.2':'Чет элда рўйхатдан ўтган транспортдан фойдаланиш','125.3':'Газли транспорт хавфсизлиги','125.4':'Мунтазам йўналишда йўловчи ташиш',
 '126':'Тонировка / кўришни чеклаш','127':'Овоз ва ёритиш қурилмалари','128':'Йўл белгилари, чизиқлари ёки бошқа қоида',
 '128.1':'Рулда телефон ишлатиш','128.2':'Рулда видеони томоша қилиш','128.3':'Тезликни ошириш','128.4':'Светофор ёки тўхташ чизиғи (қисмини текширинг)',
 '128.5':'Ҳаракатга халақит / қарама-қарши йўналиш','128.6':'Тўхташ / парковка қоидаси','128.7':'Ажратилган транспорт тасмаси','128.8':'Одам ташиш қоидаси','128.9':'Қувиб ўтиш қоидаси','128.10':'Йўл безорилиги',
 '129':'Хавфли гуруҳли ҳаракат','130':'Темир йўл кесишмасидан ўтиш','131':'Маст ҳолда бошқариш','133':'ЙТҲ — жароҳат ёки анча зарар','134':'ЙТҲ — транспорт ёки мулк шикасти','135':'Ҳайдаш ҳужжатлари','135.1':'Мажбурий суғурта қоидаси','136':'Мастлик текширувидан бўйин товлаш','137':'ЙТҲ жойидан кетиш','138':'Пиёда ва бошқа иштирокчилар қоидаси','139':'Носоз транспортни йўлга чиқариш','140':'Маст шахсга бошқарувни топшириш','142':'Хавфли юк ташиш','146':'Юк сақланиши қоидаси','146.1':'Ташувчининг мажбурий суғуртаси','147':'Йўл ва инфратузилма қоидаси','148':'Йўл муҳофазаси','149':'Йўл иншоотлари муҳофазаси'
};
const SUP: Record<string,string> = {'⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9'};
const supers = (s:string) => s.replace(/([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g,(_,v:string)=>'.'+Array.from(v,c=>SUP[c]).join(''));
const norm=(s:string)=>supers(s).replace(/[‐‑‒–—−]/g,'-');
const marker = '(?:модд[а-яқҳўғ]*|modd[a-z]*|стать[а-я]*)';
const PART = '(?:қисм[а-яқҳўғ]*|кисм[а-я]*|qism[a-z]*|част[а-я]*)';
const articleRe = new RegExp('(?:^|[^\\d])((?:\\d{2,3})(?:[.\\-^ ]\\s*\\d{1,2})?|\\d{4,5})\\s*[- ]?\\s*'+marker+'(?:\\s*(\\d{1,2})\\s*[- ]?\\s*'+PART+')?','giu');
const normalizeCode = (v:string) => {const s=v.trim().replace(/\s*[.\-^ ]\s*/g,'.');return /^1\d{3,4}$/.test(s)?s.slice(0,3)+'.'+s.slice(3):s};
export type FineLaw = {label:string;ref:string;known:boolean};
type RecordLike={place?:unknown;reason?:unknown;violation?:unknown;note?:unknown;vtype?:unknown;vdate?:unknown;date?:unknown};
export function fineLaw(f:RecordLike):FineLaw|null {
 const src=[f.place,f.reason,f.violation,f.note].map(v=>norm(String(v??'')));
 const found: {code:string;part:string}[]=[];
 for(const v of src){articleRe.lastIndex=0;let m:RegExpExecArray|null;while((m=articleRe.exec(v))!==null)found.push({code:normalizeCode(m[1]),part:m[2]||''});}
 if(!found.length)return null;
 const distinct=Array.from(new Set(found.map(m=>m.code+':'+m.part)));
 if(distinct.length!==1)return {label:'Модда ва қисмини текширинг',ref:'Бир нечта модда',known:false};
 const {code,part}=found[0],ref='МЖтК '+code.replace(/\.(\d+)/,(_,n:string)=>Array.from(n,c=>Object.keys(SUP).find(k=>SUP[k]===c)||c).join(''))+'-модда'+(part?', '+part+'-қисм':'');
 let label=Object.prototype.hasOwnProperty.call(LABEL,code)?LABEL[code]:'';
 if(!label)return {label:'Модда турини текширинг',ref,known:false};
 // Specific part labels are used only when the revision and part are supported.
 // When older or missing dates could change the meaning, keep the article-level label.
 const date=String(f.vdate||f.date||'');
 const current=/^\d{4}-\d\d-\d\d$/.test(date)&&date>='2025-02-21';
 if(code==='128.4'&&current&&part&&!['1','2'].includes(part))return {label:'Модда қисмини текширинг',ref,known:false};
 if(code==='128.4'&&current&&part==='1')label='Тўхташ чизиғини босиш';
 if(code==='128.4'&&current&&part==='2')label='Қизил чироқ / тақиқловчи сигнал';
 if(code==='125'&&part==='1')label='Хавфсизлик камари / мотошлем';
 if(code==='125'&&current){
   if(part==='2')label='Рўйхат, техкўрик ёки техник ҳолат';
   if(part==='3')label='Тормоз, рул ёки рухсатсиз қайта жиҳозлаш';
   if(part==='4')label='Тахограф / меҳнат ва дам олиш тартиби';
   if(part==='5')label='Тақиқланган транспорт ёки ечилган давлат рақами';
   if(part==='6')label='Бошқа транспортнинг давлат рақами';
   if(part==='7')label='Корхона транспортини сақлаш тартиби';
   if(part==='8'&&date>='2026-05-10')label='Юк ёки йўл варақаси тартиби';
 }
 if(code==='128.5'&&current&&part==='1')label='Тезкор хизмат транспортига халақит';
 if(code==='128.5'&&current&&part==='2')label='Қарама-қарши йўналиш ёки авария ҳолати';
 if(code==='135'&&current&&part==='1')label='Ҳайдаш ҳужжатлари тартиби';
 if(code==='135'&&current&&part==='2')label='Ҳайдаш ҳуқуқи ёки рухсат ҳужжати йўқ';
 if(code==='135'&&current&&part==='3')label='Ҳайдаш ҳуқуқидан маҳрум бўлган шахс';

 if(code==='128.3'&&current&&['1','2','3','4'].includes(part)){
   label+=' · '+({'1':'20 км/соатгача','2':'20 дан ортиқ, 40 гача','3':'40 дан ортиқ, 60 гача','4':'60 км/соатдан ортиқ'} as Record<string,string>)[part];
 }
 return {label,ref,known:true};
}
