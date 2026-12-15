// Ҳужжат муддати ранглари (dueTag) ва номер рамкаси (plateH) тести. Ишга тушириш: node tests/due.js
const src=require('fs').readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');
const pick=re=>{const m=src.match(re);if(!m)throw new Error('топилмади: '+re);return m[0]};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today='2026-12-15',dleft=d=>Math.round((new Date(d)-new Date(today))/864e5);
eval(pick(/const dueCls=.*;/)+pick(/const dueTag=.*?\};/)+pick(/const plateH=.*?\};/)+';globalThis.dueTag=dueTag;globalThis.plateH=plateH');
const ok=(c,m)=>{console.log((c?'ok ':'FAIL ')+m);if(!c)process.exitCode=1};
const add=n=>new Date(Date.parse(today)+n*864e5).toISOString().slice(0,10);
for(const [n,c] of [[60,'g'],[31,'g'],[30,'y'],[15,'y'],[14,'due-o'],[7,'due-o'],[6,'due-rb'],[0,'due-rb'],[-1,'r']])ok(dueTag(add(n)).includes(`class="${c}"`),n+' кун → '+c);
ok(dueTag(add(-3)).includes('Муддати ўтган (3 кун)'),'ўтган ёзуви');
for(const [p,r,b] of [['01 B 509 GD','01','B 509 GD'],['01B509GD','01','B 509 GD'],['01 777 AAA','01','777 AAA']]){const h=plateH(p);ok(h.includes(`preg">${r}<`)&&h.includes(`pnum">${b}<`),'номер '+p)}
ok(plateH('')==='','бўш номер');ok(!plateH('<x>').includes('<x>'),'номер escape');
