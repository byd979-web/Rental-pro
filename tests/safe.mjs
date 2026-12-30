// Бот калити журналга тушмаслигини текширади (supabase/functions/_shared/safe.ts).
import { execFileSync } from 'child_process';
execFileSync(process.env.ESB||'web/node_modules/.bin/esbuild',['supabase/functions/_shared/safe.ts','--bundle','--format=esm','--outfile=/tmp/rp-safe.mjs','--log-level=error']);
const out=[];let handler;
globalThis.Deno={serve:(...a)=>{handler=a.find(x=>typeof x==='function')||a[0]?.handler;return{}}};
const realErr=console.error,realLog=console.log;console.error=(...a)=>out.push(a.join(' '));console.log=(...a)=>out.push(a.join(' '));
const {hideTok,errText}=await import('/tmp/rp-safe.mjs');
const TOKEN='1234567890:AAH'+'x'.repeat(32);
console.error(new TypeError(`error sending request for url (https://api.telegram.org/bot${TOKEN}/sendDocument): connection reset`));
console.log('plain',`https://api.telegram.org/bot${TOKEN}/x`,{u:`bot${TOKEN}`});
Deno.serve(async()=>{throw new Error('boom '+TOKEN)});
const r=await handler(new Request('http://x'),{});
const okRes=r.status===500 && !(await r.text()).includes(TOKEN);
let ok2; Deno.serve({port:1},async()=>new Response('fine')); ok2=(await (await handler(new Request('http://x'),{})).text())==='fine';
console.error=realErr;console.log=realLog;
const objOk=errText({message:'db timeout',code:'57014',t:TOKEN}).includes('db timeout')&&!errText({t:TOKEN}).includes(TOKEN)&&errText('x')==='x';
const leak=out.some(s=>s.includes(TOKEN)), hidden=out.filter(s=>s.includes('***')).length;
console.log(JSON.stringify({leak,hidden,lines:out.length,okRes,ok2,objOk,hideNormal:hideTok('tel 998901234567 ok')==='tel 998901234567 ok'}));
if(leak||!okRes||!ok2||!objOk){console.log('FAIL safe');process.exit(1)}else console.log('✅ safe: бот калити журналда *** бўлиб чиқади');
