// Strict build and compatibility artifact parity for existing rental and reminder math.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../supabase/functions/',import.meta.url));
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'rental-reminder-ts-'));
try{
 const paths=['rp-remind/apt','_shared/rent'];
 execFileSync('tsc',['--strict','--target','es2022','--module','esnext','--moduleResolution','bundler','--skipLibCheck','--outDir',tmp,...paths.map(p=>path.join(root,p+'.ts'))]);
 for(const p of paths)assert.equal(fs.readFileSync(path.join(tmp,p+'.js'),'utf8'),fs.readFileSync(path.join(root,p+'.js'),'utf8'),p);
 console.log('Two strict TypeScript rental/reminder sources match generated JS.');
}finally{fs.rmSync(tmp,{recursive:true,force:true})}
