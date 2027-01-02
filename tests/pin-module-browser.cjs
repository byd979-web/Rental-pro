// Local synthetic PIN module only. Never use real app PIN, accounts or data.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(process.env.RP_PIN_ROOT||path.join(__dirname,'..'));
const source=fs.readFileSync(path.join(root,'lock.js'),'utf8');
const server=http.createServer((q,s)=>{
 if(q.url.startsWith('/lock.js')){s.setHeader('Content-Type','application/javascript');return s.end(source)}
 s.setHeader('Content-Type','text/html');s.end('<!doctype html><html class="authed"><button data-pin="set">Set</button><button data-pin="off">Off</button><script type="module">import * as p from "/lock.js";window.pinModule=p;</script></html>');
});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const b=await chromium.launch();let n=0;const ok=(a,b,label)=>{assert.deepEqual(a,b,label);n++};try{
 const p=await b.newPage();await p.goto('http://127.0.0.1:'+server.address().port);await p.waitForFunction(()=>!!window.pinModule);
 const status=()=>p.evaluate(()=>({locked:document.documentElement.classList.contains('locked'),pin:pinModule.pinOn(),tries:localStorage.getItem('rp-pin-tries-n'),until:localStorage.getItem('rp-pin-tries'),stored:localStorage.getItem('rp-pin')}));
 const enter=async digits=>{for(const d of digits)await p.locator('#lock button[data-k="'+d+'"]').click();await p.waitForTimeout(190)};
 ok((await status()).pin,false,'no default PIN');
 await p.locator('[data-pin=set]').click();await enter('1234');
 ok(await p.locator('.lk-title').textContent(),'PINни такрорланг','confirm');
 await enter('4321');ok(await p.locator('.lk-msg').textContent(),'Бир хил эмас, қайта киритинг','mismatch');
 await enter('1234');await enter('1234');await p.waitForFunction(()=>pinModule.pinOn()&&!document.documentElement.classList.contains('locked'));
 let a=await status();ok(a.pin,true,'set');ok(a.locked,false,'closed');ok(/^[0-9a-f]{64}$/.test(a.stored),true,'hash only');ok(a.stored==='1234',false,'not plaintext');
 await p.reload();await p.waitForFunction(()=>pinModule.pinOn()&&document.documentElement.classList.contains('locked'));ok((await status()).locked,true,'reload locks');
 for(let i=1;i<=5;i++){await enter('0000');await p.waitForFunction(i=>localStorage.getItem('rp-pin-tries-n')===String(i),i);ok((await status()).tries,String(i),'failed attempt '+i)}
 a=await status();ok(+a.until>Date.now(),true,'lockout active');
 await enter('1234');ok((await status()).locked,true,'correct entry blocked during timeout');ok((await p.locator('.lk-msg').textContent()).startsWith('Кутинг:'),true,'timeout displayed');
 await p.evaluate(()=>{const t=Date.now.bind(Date);Date.now=()=>t()+31000});
 await enter('1234');await p.waitForFunction(()=>!document.documentElement.classList.contains('locked'));a=await status();ok(a.locked,false,'correct after timeout');ok(a.tries,null,'tries cleared');ok(a.until,null,'timeout cleared');
 await p.locator('[data-pin=set]').click();await p.locator('.lk-cancel').click();ok((await status()).pin,true,'cancel preserves existing PIN');ok((await status()).locked,false,'cancel closes');
 p.once('dialog',d=>d.dismiss());await p.locator('[data-pin=off]').click();ok((await status()).pin,true,'decline removal');
 p.once('dialog',d=>d.accept());await p.locator('[data-pin=off]').click();ok((await status()).pin,false,'explicit removal');
 console.log(n+' local synthetic PIN lifecycle checks passed');
}finally{await b.close();server.close()}})().catch(e=>{console.error(e);server.close();process.exit(1)});
