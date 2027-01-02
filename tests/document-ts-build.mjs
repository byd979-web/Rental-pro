// Strict typecheck plus deterministic compatibility JavaScript. Fixture vectors were
// generated from the V62 source using synthetic data only (no user records).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {execFileSync} from 'node:child_process';
import * as name from '../supabase/functions/_shared/docname.js';
import * as type from '../supabase/functions/_shared/doctype.js';
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'documents-ts-'));
try {
 for(const mod of ['docname','doctype']){
  execFileSync('tsc',['--strict','--target','es2022','--module','esnext','--skipLibCheck','--outDir',dir,new URL('../supabase/functions/_shared/'+mod+'.ts',import.meta.url).pathname]);
  assert.equal(fs.readFileSync(path.join(dir,mod+'.js'),'utf8'),fs.readFileSync(new URL('../supabase/functions/_shared/'+mod+'.js',import.meta.url),'utf8'));
 }
 const fixture=JSON.parse(fs.readFileSync(new URL('./document-ts-fixture.json',import.meta.url),'utf8'));
 for(const [module,fn,args,expected] of fixture)assert.deepEqual((module==='name'?name:type)[fn](...args),expected,fn+' '+JSON.stringify(args));
 console.log(fixture.length+' exact V62 document naming/classification/source comparisons; both strict generated modules identical');
}finally{fs.rmSync(dir,{recursive:true,force:true})}
