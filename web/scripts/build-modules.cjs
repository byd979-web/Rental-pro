// Compile lazy native ES modules separately, with their original browser imports.
const {execFileSync}=require('node:child_process'),path=require('node:path');
const tsc=require.resolve('typescript/bin/tsc');
for(const module of ['mrz','vdoc','lock','pdf','xl']){
 const args=['--strict','--target','ES2020','--lib','ES2020,DOM,DOM.Iterable','--module','ES2020','--skipLibCheck','--noEmitOnError','--rootDir','modules','--outDir','..','modules/'+module+'.ts','modules/versioned-imports.d.ts'];
 if(process.argv.includes('--check'))args.push('--noEmit');
 execFileSync(process.execPath,[tsc,...args],{stdio:'inherit',cwd:path.resolve(__dirname,'..')});
}
