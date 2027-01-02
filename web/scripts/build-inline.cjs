// Strict classic fragments embedded in their original position in the main script.
// Keep each boundary unique; the browser receives ordinary JS generated from TS.
const {execFileSync}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const root=path.resolve(__dirname,'../..'),cwd=path.join(root,'web'),file=path.join(root,'index.html');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'rp-inline-'));
let html=fs.readFileSync(file,'utf8');
try{
 for(const name of ['finance-core','rent-calendar','cash-core']){
  const output=path.join(tmp,name+'.js');
  const args=['--strict','--alwaysStrict','false','--target','ES2020','--lib','ES2020,DOM,DOM.Iterable','--module','none','--skipLibCheck','--noEmitOnError','--outFile',output,'classic/'+name+'.ts'];
  execFileSync(process.execPath,[require.resolve('typescript/bin/tsc'),...args],{stdio:'inherit',cwd});
  const start='// BEGIN GENERATED '+name+'\n',end='// END GENERATED '+name;
  const a=html.indexOf(start),b=html.indexOf(end,a+start.length);
  if(a<0||b<0||html.indexOf(start,a+1)>=0||html.indexOf(end,b+1)>=0)throw Error('Invalid inline markers: '+name);
  const generated=fs.readFileSync(output,'utf8');if(/<\/script/i.test(generated))throw Error('Unsafe script closing tag: '+name);
  const next=html.slice(0,a+start.length)+generated+html.slice(b);
  if(process.argv.includes('--check')&&next!==html)throw Error('Stale generated inline fragment: '+name);
  html=next;
 }
 if(!process.argv.includes('--check'))fs.writeFileSync(file,html);
}finally{fs.rmSync(tmp,{recursive:true,force:true})}
