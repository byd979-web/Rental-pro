// Ensure the strict TypeScript helper sources reproduce the runtime compatibility files.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../supabase/functions/',import.meta.url));
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'rental-parse-pdf-'));
try{
 const paths=['rp-hook2/parse','_shared/pdf'];
 execFileSync('tsc',['--strict','--target','es2022','--module','esnext','--skipLibCheck','--outDir',tmp,...paths.map(p=>path.join(root,p+'.ts'))]);
 for(const p of paths)assert.equal(fs.readFileSync(path.join(tmp,p+'.js'),'utf8'),fs.readFileSync(path.join(root,p+'.js'),'utf8'),p);
 console.log('Two strict TypeScript document helpers match generated runtime compatibility artifacts.');
}finally{fs.rmSync(tmp,{recursive:true,force:true})}
