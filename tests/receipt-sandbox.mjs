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
   create role anon;create role authenticated;create role service_role bypassrls;
   create schema auth;create schema storage;
   create function auth.uid() returns uuid language sql as 'select null::uuid';
   create function auth.role() returns text language sql as 'select null::text';
   create table storage.buckets(id text primary key,public boolean);
   create table rp_docs(user_id uuid,coll text,id text,data jsonb,primary key(user_id,coll,id));
   alter table rp_docs enable row level security;
   create table rp_receipts(id uuid primary key,user_id uuid,contract_id text,amount numeric,status text,decided_at timestamptz);
   grant select,insert,update on rp_docs,rp_receipts to service_role;
  `);
  const migration=readFileSync('supabase/review/graphite.sql','utf8');
  query(migration);query(migration);
  query(`
   set role service_role;
   do $$
   declare
    u uuid:=gen_random_uuid(); r uuid:=gen_random_uuid(); p uuid:=gen_random_uuid(); b jsonb;
   begin
    if has_function_privilege('authenticated','public.rp_post_receipt_v273(text,text,jsonb,jsonb)','EXECUTE') then raise exception 'Unexpected grant'; end if;
    insert into rp_receipts values(r,u,'r:car',300000,'pending',null),(p,u,'payout:inv',80000,'pending',null);
    b:=jsonb_build_object('amount',300000,'receipt',r,'rental','car','kind','in');
    if rp_post_receipt_v273(gen_random_uuid()::text,r::text,b) then raise exception 'Wrong workspace';end if;
    begin
     perform rp_post_receipt_v273(u::text,r::text,b||'{"amount":123}'::jsonb);
     raise exception 'Amount accepted';
    exception when raise_exception then
     if sqlerrm <> 'Receipt does not match ledger entry' then raise; end if;
    end;
    if (select status from rp_receipts where id=r)<>'pending' then raise exception 'Unexpected status';end if;
    if not rp_post_receipt_v273(u::text,r::text,b) then raise exception 'Not posted';end if;
    if rp_post_receipt_v273(u::text,r::text,b) then raise exception 'Duplicate';end if;
    if not rp_post_receipt_v273(u::text,p::text,jsonb_build_object('amount',80000,'receipt',p,'investor','inv')) then raise exception 'Payout failed';end if;
    if (select count(*) from rp_docs)<>2 then raise exception 'Unexpected ledger';end if;
   end $$;
   reset role;
   update rp_docs set data=data||'{"void":true}'::jsonb where coll='ops';
   delete from rp_docs where coll='ops';
   do $$ begin if (select count(*) from rp_private.financial_audit)<>4 then raise exception 'Missing audit record';end if;end $$;
  `);
  console.log('PostgreSQL isolated receipt checks passed');
 }finally{
  if(up)run('pg_ctl',['-D',data,'-m','fast','-w','stop']);
  rmSync(root,{recursive:true,force:true});
 }
}
