const fs=require('node:fs'),ts=require('../web/node_modules/typescript'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const html=fs.readFileSync(process.argv[2]||path.join(__dirname,'..','index.html'),'utf8'),c='const $='+html.split('<script>\nconst $=')[1].split('</script>')[0];
const ast=ts.createSourceFile('classic.js',c,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS);assert.equal(ast.parseDiagnostics.length,0);
const names=['quickPay','payId','saveNew','save'];let code='';
for(const name of names){let xs=ast.statements.filter(s=>ts.isFunctionDeclaration(s)&&s.name?.text===name);assert.equal(xs.length,1);code+=xs[0].getText(ast)+'\n'}
const D={rentals:{r:{id:'r',vehicle:'v',driver:'d',from:'2026-12-01',daily:500000}},vehicles:{v:{id:'v',proxyUntil:'2027-02-01',liabilityUntil:'2027-03-01'}},permits:{},ops:{o:{id:'o',kind:'in',rental:'r',amount:100000,date:'2027-01-03',type:'Ижара',method:'naqd'}}};
const writes=[];let fail=false;const ctx={D,today:'2027-01-03',base:'synthetic/',db:{collection:k=>({doc:id=>({create:async v=>{if(fail)throw Error('fixture failure');writes.push(['create',k,id,v])},set:async v=>{if(fail)throw Error('fixture failure');writes.push(['set',k,id,v])}})}),setMany:async batch=>{if(fail)throw Error('fixture failure');writes.push(['batch',batch])}},list:k=>Object.values(D[k]),rdebt:()=>500000,rdaily:()=>500000,sum:a=>a.reduce((x,y)=>x+Number(y.amount),0),assignedNow:r=>!r.end,syncedVehicle:v=>v,myName:()=> 'synthetic',PF:['proxyUntil','liabilityUntil'],PKF:{proxy:'proxyUntil',liab:'liabilityUntil'}};
vm.createContext(ctx);vm.runInContext(code,ctx);
(async()=>{const a={rental:'r',date:ctx.today,amount:500000,note:' Test '};const id=ctx.payId(a);assert.equal(ctx.payId({...a,note:'test'}),id);D.ops[id]={void:true};assert.notEqual(ctx.payId(a),id);delete D.ops[id];
const q=ctx.quickPay('r');assert.equal(q.amount,500000);assert.equal(q.had,100000);assert.equal(q.oid,'qp_r_2027-01-03_1');
await ctx.saveNew('ops','n',a);await assert.rejects(()=>ctx.saveNew('ops','n',a),/exists/);assert.equal(writes.filter(x=>x[0]==='create').length,1);
fail=true;await assert.rejects(()=>ctx.saveNew('ops','f',a),/fixture failure/);assert.equal(D.ops.f,undefined);
const before=JSON.stringify(D);await assert.rejects(()=>ctx.save('rentals','r',{...D.rentals.r,end:ctx.today}),/fixture failure/);assert.equal(JSON.stringify(D),before);
fail=false;await ctx.save('rentals','r',{...D.rentals.r,end:ctx.today});assert.equal(D.rentals.r.permitsWas.proxyUntil,'2027-02-01');assert.equal(D.vehicles.v.proxyUntil,'');assert.equal(D.permits.pm_r_proxy.until,'2027-02-01');assert.equal(D.permits.pm_r_liab.until,'2027-03-01');
await ctx.save('rentals','r',{...D.rentals.r,end:''});assert.equal(D.vehicles.v.proxyUntil,'2027-02-01');assert.equal(D.vehicles.v.liabilityUntil,'2027-03-01');
await ctx.save('ops','o',{...D.ops.o,void:true});assert.equal(D.ops.o.history[0].amount,100000);assert.equal(D.ops.o.history[0].cancel,true);
console.log('17 persistence checks passed, no network/database writes; mock sink only')})().catch(e=>{console.error(e);process.exitCode=1});
