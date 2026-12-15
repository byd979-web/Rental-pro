// Эски нусхада бор, янгисида йўқ (ёки яширин) тугмаларни кўрсатади. Бор бўлса, хато билан тугайди.
const fs=require('fs');const A=JSON.parse(fs.readFileSync(process.argv[2])),B=JSON.parse(fs.readFileSync(process.argv[3]));
const strip=s=>s.replace(/^\((ичида|ЯШИРИН)\) /,'');
const all=o=>{const m=new Map();for(const[k,L]of Object.entries(o.pages))for(const s of L){const key=strip(s);if(!m.has(key)||!/^\(/.test(s))m.set(key,{s,k})}return m};
const a=all(A),b=all(B);let bad=0;
for(const[key,{s,k}]of a){const n=b.get(key);
 if(!n){console.log('ЙЎҚОЛГАН: ['+k+'] '+s);bad++;continue}
 if(!/^\(/.test(s)&&/^\(ЯШИРИН\)/.test(n.s)){console.log('ЯШИРИНИБ ҚОЛГАН: ['+k+'] '+s);bad++}}
for(const[k,L]of Object.entries(B.pages))for(const s of L)if(s.startsWith('ХАТО'))console.log('САҲИФА ХАТОСИ: ['+k+'] '+s),bad++;
console.log('Эски нусха: '+a.size+' та тугма, янги: '+b.size+' та.');
if(bad){console.log(bad+' та муаммо');process.exit(1)}console.log('Эски тугмаларнинг ҳаммаси жойида');
