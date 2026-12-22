// Run only in a fresh temporary PostgreSQL cluster. No Supabase credentials or remote connections.
import {execFileSync} from 'node:child_process';
import {mkdtempSync,readFileSync,rmSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
let bin='';
try{bin=execFileSync('pg_config',['--bindir'],{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim()}catch{}
if(!bin||!existsSync(join(bin,'initdb'))||process.getuid?.()===0){
 console.log('PostgreSQL sandbox unavailable. Install PostgreSQL server tools and run as a regular user.');
 if(process.env.GITHUB_ACTIONS==='true')process.exitCode=1;
}else{
 const root=mkdtempSync(join(tmpdir(),'rp-sql-')),data=join(root,'cluster');
 const run=(tool,args,input)=>execFileSync(join(bin,tool),args,{input,encoding:'utf8',env:{PATH:process.env.PATH,HOME:root,LC_ALL:'C'},timeout:30000});
 let up=false;
 try{
  run('initdb',['-D',data,'-U','rp_test','--encoding=UTF8','--auth-local=trust','--auth-host=reject']);
  run('pg_ctl',['-D',data,'-o',"-c listen_addresses='' -k "+root,'-l',join(root,'pg.log'),'-w','start']);up=true;
  const query=sql=>run('psql',['-X','-w','-h',root,'-U','rp_test','-d','postgres','-v','ON_ERROR_STOP=1'],sql);
  query(`
   create role anon; create role authenticated; create schema storage;
   create table storage.buckets(id text primary key,public boolean);
   create table storage.objects(id text primary key);
   create table rp_docs(user_id uuid,coll text,id text,data jsonb,primary key(user_id,coll,id));
   alter table rp_docs enable row level security;
   create function rp_sample() returns integer language sql as 'select 1';
   insert into storage.buckets values ('rp-files',false),('rp-backups',false);
  `);
  const report=query(readFileSync('supabase/review/backup-readiness.sql','utf8'));
  if(!['rp_docs','rp_sample','rp-backups','ROLLBACK'].every(s=>report.includes(s)))throw Error('Incomplete read-only report');
  console.log('Read-only catalog inspection tested in PostgreSQL');
 }finally{
  if(up)run('pg_ctl',['-D',data,'-m','fast','-w','stop']);
  rmSync(root,{recursive:true,force:true});
 }
}
