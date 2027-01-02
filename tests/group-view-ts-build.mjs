// Strict helper source and emitted compatibility module must match byte-for-byte.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const source=fileURLToPath(new URL('../supabase/functions/rp-group/view.ts',import.meta.url));
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'rental-group-ts-'));
try{execFileSync('tsc',['--strict','--target','es2022','--module','esnext','--skipLibCheck','--outDir',tmp,source]);assert.equal(fs.readFileSync(path.join(tmp,'rp-group/view.js'),'utf8'),fs.readFileSync(source.replace(/\.ts$/,'.js'),'utf8'));console.log('Strict group source and generated JS match.')}finally{fs.rmSync(tmp,{recursive:true,force:true})}
