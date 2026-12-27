// Local fixture only. All non-local requests are blocked.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium}=require('playwright'),data=require('./fixture.js')
const root=path.resolve(__dirname,'..')
;(async()=>{
 const browser=await chromium.launch()
 try {
 for(const width of [320,390,430]){
  const p=await browser.newPage({viewport:{width,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(4000)
  await p.route('**/*',r=>{
   const u=new URL(r.request().url()),f=path.resolve(root,'.'+decodeURIComponent(u.pathname))
   if(u.origin!=='http://rental.test'||!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return r.abort()
   return r.fulfill({path:f})
  })
  await p.goto('http://rental.test/index.html')
  await p.evaluate(data=>{
   for(const k in D)D[k]={}
   Object.assign(D,data)
   document.documentElement.classList.add('authed')
   PROF={me:'1',owner:true,list:[{name:'Demo',tg_id:'1',role:'owner',buttons:{}}]}
   document.querySelector('#msg').textContent=''
   ready=true;page='home';render()
  },data)
  const go=pg=>p.evaluate(pg=>{page=pg;vsel=dsel=sel=doc='';render()},pg)
  for(const old of [false,true]){
   await p.evaluate(old=>{classic=old},old)
   await go('menu')
   const list=await p.locator('[data-menu-key]').evaluateAll(bs=>bs.map(b=>b.dataset.p))
   assert.ok(list.includes('drivers')&&list.includes('files'))
   assert.equal(new Set(list).size,list.length)
   assert.deepEqual(await p.locator('[data-menu-key]').evaluateAll(bs=>bs.filter(b=>b.offsetHeight<44||b.getBoundingClientRect().right>innerWidth+1||b.scrollWidth>b.clientWidth+2).map(b=>b.dataset.p)),[])
   for(const [q,key] of [['haydovchi','drivers'],['суғурта','remind'],['excel','backup'],['штраф','fines']]){
    await p.fill('#menu-filter',q)
    assert.ok(await p.isVisible('[data-menu-key][data-p="'+key+'"]'),q)
   }
   await p.fill('#menu-filter','xyzxyz')
   assert.ok(await p.isVisible('#menu-empty'))
   await p.fill('#menu-filter','')
   assert.equal(await p.locator('[data-menu-key]:visible').count(),list.length)
   await p.click('[data-menu-key][data-p="drivers"]')
   assert.equal(await p.evaluate(()=>page),'drivers')
  }
  await p.evaluate(()=>{classic=false})
  for(const key of ['drivers','vehicles','rentals','carpay','tasks','out']){
   await go('hs_add')
   await p.click('#app [data-goform$=":'+key+'"]')
   assert.ok(await p.isVisible('form[data-k="'+key+'"]'),key)
  }
  await go('vehicles')
  const more=p.locator('[data-vehicle-tool="more"]')
  await more.click()
  assert.ok(await p.isVisible('#ow-more [data-gps]'))
  assert.equal(await p.locator('#app [data-openf="vehicles"]').count(),1)
  await more.click()
  assert.equal(await more.getAttribute('aria-expanded'),'false')
  assert.deepEqual(errors,[])
  console.log('PASS',width,'menu search, destinations, quick forms and vehicle tools')
  await p.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
