// Run from the repository root with Node 24. No credentials or network.
import assert from 'node:assert/strict'
import {stripTypeScriptTypes} from 'node:module'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import {AsyncLocalStorage} from 'node:async_hooks'
const root = 'supabase/functions/'
const {answer} = await import('data:text/javascript;base64,' + readFileSync(root+'rp-hook2/qa.js').toString('base64'))
function build(name) {
  const code = readFileSync(root+name+'/index.ts','utf8').replace(/^import .*$/gm,'')
  const ctx = vm.createContext({Deno:{env:{get:()=>''},serve(){}},createClient:()=>({from(){}}),Intl,
    TextEncoder,TextDecoder,URL,URLSearchParams,AsyncLocalStorage,console,Response,Request,Blob,FormData})
  vm.runInContext(stripTypeScriptTypes(code,{mode:'transform'}),ctx)
  return src => vm.runInContext(src,ctx)
}
const bot = build('rp-bot'), hook = build('rp-hook2')
const today = '2026-01-02', yesterday = '2026-01-01'
const rental = {id:'x',daily:400000,vehicle:'b',from:yesterday,offDays:0,tenant:'A & B',driver:'d'}
const pay = {date:today,rental:'x',amount:100000,kind:'in'}
const data = {vehicles:[{id:'a',plate:'111',status:'Ижарада'},{id:'b',plate:'222'},{id:'c',plate:'333',status:'Таъмирда'}],
  rentals:[rental],ops:[pay],contracts:[],tasks:[],settings:{},all:[],properties:[],drivers:[],fines:[]}
bot("Date.now=()=>Date.parse('2026-01-01T20:00:00Z');role=async()=>'owner';userIdByTg=async()=>'demo'")
async function command(text, patch={}) {
  bot('loadUser=async()=>('+JSON.stringify({...data,...patch})+');globalThis.sent=[];tg=async(m,p)=>sent.push(p.text)')
  await bot('onMessage('+JSON.stringify({text,from:{id:1},chat:{id:1,type:'private'}})+')')
  const pages=bot('sent')
  assert.ok(pages.every(p=>p.length<=3900 && p.split('<b>').length===p.split('</b>').length))
  return pages.join('\n')
}
for (const cmd of ['/qarz','⚠️ Қарздорлар','/bugun','📋 Бугунги ҳисобот']) {
  const s=await command(cmd)
  assert.match(s,/700 000 сўм/)
  assert.match(s,/A &amp; B/)
}
const daily=await command('/bugun',{ops:[pay,pay,{...pay,date:yesterday},{...pay,kind:'out'},{...pay,type:'Депозит'},{...pay,void:true}]})
assert.match(daily,/бугун · 1 та машина · 200 000/)
assert.match(daily,/кеча · 1 та машина · 100 000/)
assert.match(daily,/500 000 сўм/)
assert.match(await command('/qarz',{ops:[{...pay,amount:800000}]}),/Қарздор йўқ/)
const mixed=await command('/qarz',{rentals:[{...rental,end:today}],contracts:[{id:'z',tenant:'Test',start:yesterday,day:1,rent:45}]})
assert.match(mixed,/300 000 сўм · ижара тугаган/)
assert.match(mixed,/\$ 45/)
assert.match(await command('/qarz',{rentals:Array.from({length:150},(_,i)=>({...rental,id:String(i),tenant:'Test '+i}))}),/Test 149/)
const calc=hook('({rtotal,rentPayment,rdailyNow})')
const ask=(q,patch={})=>answer(q,{...data,calc,rentals:[{...rental,...patch}]},today).replace(/\u00a0/g,' ')
for (const q of ['Бўш машиналар нечта?', 'Қайси машиналар бўш?', 'Bo‘sh mashinalar nechta?']) {
  assert.match(ask(q),/1 та\n• 111$/)
}
const who='222 ким миняпти?'
for (const patch of [{end:today},{driver:'',tenant:''},{void:true},{from:'2026-01-03'}]) assert.match(ask(who,patch),/Бўш/)
const pause={pauses:[{from:today,to:''}]}
assert.match(ask(who,pause),/Пассив/)
assert.match(ask('Бугунги ҳисобот',pause),/Ижарада: 0\/3/)
assert.match(ask(who,{daily2:350000,daily2From:today}),/350 000 сўм\/кун/)
assert.match(ask(who,{daily2:350000,daily2From:'2026-01-03'}),/400 000 сўм\/кун/)
console.log('Bot command, report and availability checks passed')
const staffButtons=bot('staffReplyKb.keyboard.flat().map(b=>b.text)')
assert.equal(staffButtons.length,new Set(staffButtons).size)
assert.equal(staffButtons.slice(0,2).join('|'),'📋 Бугунги ҳисобот|⚠️ Қарздорлар')
await command('✖️ Ёпиш')
assert.equal(bot('sent.at(-1).includes("/help")'),true)
bot('tg=async(m,p)=>p')
const close=await bot('onMessage({text:"✖️ Ёпиш",from:{id:1},chat:{id:1,type:"private"}})')
assert.equal(close.reply_markup.remove_keyboard,true)
