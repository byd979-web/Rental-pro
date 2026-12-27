// Local fixture only. All non-local requests are blocked.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium}=require('playwright'),data=require('./fixture.js')
const root=path.resolve(__dirname,'..')
;(async()=>{
 const browser=await chromium.launch()
 try {
 for(const width of [390,1280]){
  const p=await browser.newPage({viewport:{width,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(4000)
  await p.route('**/*',r=>{
   const u=new URL(r.request().url()),f=path.resolve(root,'.'+decodeURIComponent(u.pathname))
   if(u.origin!=='http://rental.test'||!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return r.abort()
   return r.fulfill({path:f})
  })
  await p.goto('http://rental.test/'+(width===390?'index':'legacy')+'.html')
  await p.evaluate(data=>{
   for(const k in D)D[k]={}
   Object.assign(D,data)
   document.documentElement.classList.add('authed')
   PROF={me:'1',owner:true,list:[{name:'Demo',tg_id:'1',role:'owner',buttons:{}}]}
   document.querySelector('#msg').textContent=''
   ready=true;page='home';render()
  },data)
  await p.evaluate(()=>{
   classic=true
   D.rentals={r:{vehicle:'a',driver:'d2',from:'2025-01-01',daily:100,tenant:'Demo'}}
   D.vehicles.a.liabilityUntil=''
   D.drivers.d1.name='AAA'
   D.permits={proxy:{kind:'proxy',vehicle:'a',driver:'d2',until:'2030-01-01'}}
   page='drivers';dsel='d2';render()
  })
  const open=async side=>{
   await p.locator('.k1c').filter({hasText:'Жавобгарлик'}).first().evaluate(el=>el.click())
   const f=p.locator('#pm-'+side+' form')
   for(const [k,v] of Object.entries({kind:'liab',vehicle:'a',driver:'d2'}))assert.equal(await f.locator('[name='+k+']').inputValue(),v)
   assert.ok(await f.isVisible())
   return f
  }
  const submit=async(f,date)=>{
   await f.locator('[name=until]').fill(date)
   await f.evaluate(el=>el.requestSubmit())
   await p.waitForFunction(date=>list('permits').some(x=>x.kind==='liab'&&x.driver==='d2'&&x.vehicle==='a'&&x.until===date),date)
   assert.ok(await f.isVisible())
   assert.ok((await p.locator('details[id^=pm-] summary').innerText()).includes(await p.evaluate(date=>fdt(date),date)))
  }
  await submit(await open('driver'),'2031-02-01')
  await p.evaluate(()=>{
   D.permits.other={kind:'liab',driver:'d1',vehicle:'a',until:'2029-02-01'}
   page='vehicles';dsel='';vsel='a';render()
  })
  const car=await open('vehicle')
  assert.equal(await car.locator('[name=until]').inputValue(),'2031-02-01')
  await submit(car,'2032-03-04')
  assert.deepEqual(await p.evaluate(()=>{
   const v={...D.vehicles.a,id:'a'}
   return [list('permits').length,D.permits.other.until,D.permits.proxy.until,k1term(v,'liabilityUntil'),carDueData(v,'a').find(x=>x.a==='Жавобгарлик').b===fdt('2032-03-04')]
  }),[3,'2029-02-01','2030-01-01','2032-03-04',true])
  await p.evaluate(()=>{vsel='';edit={k:'vehicles',id:'a'};render()})
  const vf=p.locator('form[data-k=vehicles]').first()
  assert.equal(await vf.locator('[name=liabilityUntil]').inputValue(),'2032-03-04')
  await vf.evaluate(f=>{f.elements.liabilityUntil.value='2033-04-05';f.requestSubmit()})
  await p.waitForFunction(()=>pmRecord('a','d2','liab').until==='2033-04-05')
  assert.equal(await p.evaluate(()=>{D.rentals.r.end=today;return vdv(D.vehicles.a,'liabilityUntil','a')}),'')
  assert.deepEqual(errors,[])
  console.log('OK',width)
  await p.close()
 }
 } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
