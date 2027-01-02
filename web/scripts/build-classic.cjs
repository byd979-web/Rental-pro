// Compile the classic script bridges separately: lexical globals remain in index.html.
// alwaysStrict=false preserves existing non-strict wrapper behavior; strict typing is enabled.
const {execFileSync}=require('node:child_process'),path=require('node:path');
const tsc=require.resolve('typescript/bin/tsc');
for(const [source,output] of [['navigation','nav'],['payment-status','paystatus'],['cardbar','cardbar'],['camera','camera'],['notification','notif'],['config','config'],['celebration','paycf'],['report','report'],['backend','backend']]){
 const args=['--strict','--alwaysStrict','false','--target','ES2020','--lib','ES2020,DOM,DOM.Iterable','--module','none','--skipLibCheck','--noEmitOnError','--outFile','../'+output+'.js','classic/'+source+'.ts'];
 if(process.argv.includes('--check'))args.push('--noEmit');
 execFileSync(process.execPath,[tsc,...args],{stdio:'inherit',cwd:path.resolve(__dirname,'..')});
}
