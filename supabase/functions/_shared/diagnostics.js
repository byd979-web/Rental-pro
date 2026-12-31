// 49C read-only diagnostics classifiers. Status describes only the measured evidence.
const out=(status,code,detail={})=>({status,code,...detail});
const unknown=code=>out('unknown',code);
const age=(at,now)=>typeof at==='string'&&Number.isFinite(Date.parse(at))&&Date.parse(at)<=now?now-Date.parse(at):null;
const int=n=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=0;
const hour=3600000;
export function backupHealth(s,now=Date.now()){
 const a=age(s?.at,now);
 if(a===null||!int(s?.failed))return unknown('backup_unknown');
 if(s.failed>0)return out('fault','backup_incomplete');
 if(!int(s?.pending)||!Number.isInteger(s?.rows)||!int(s?.docs)||typeof s?.json!=='boolean'||typeof s?.excel!=='boolean')return unknown('backup_unknown');
 if(s.failed>0||s.pending>0||!s.json||!s.excel||s.rows<0||s.docs<=0)return out('fault','backup_incomplete');
 if(a>30*hour)return out('fault','backup_stale');
 return out('healthy','backup_reported_complete',{at:s.at});
}
export function sheetHealth({log,targetCount,ownerMatch,current,stored,key},now=Date.now()){
 if(ownerMatch!==true||targetCount!==2)return unknown('sheet_config_unknown');
 const a=age(log?.at,now);
 if(a===null||!int(log?.sent)||!int(log?.of)||log.of!==2||log.sent>log.of||typeof current!=='string'||typeof stored!=='string')return unknown('sheet_log_unknown');
 if(typeof key!=='string'||log.targetKey!==key||typeof log.sig!=='string')return unknown('sheet_log_unknown');
 if(log.sent<2)return out('fault','sheet_partial',{sent:log.sent});
 if(current===stored&&log.sig===stored&&/^\d+\|/.test(current))return out('healthy','sheet_push_confirmed',{at:log.at});
 const last=age(current.split('|')[1],now);
 if(last===null)return unknown('sheet_signature_unknown');
 if(last<5*60000)return unknown('sheet_waiting');
 return out('fault','sheet_outdated');
}
export function quotaHealth(v){
 if(!v||v.verified!==true||!['org','project'].includes(v.scope)||!int(v.used)||!int(v.limit)||v.limit<=0)return unknown('quota_unknown');
 const pct=Math.floor(100*v.used/v.limit);
 return v.used>=v.limit*.8?out('fault','quota_high',{pct}):out('healthy','quota_ok',{pct});
}
export function queueHealth(overdue,errors){
 if((int(overdue)&&overdue>0)||(int(errors)&&errors>0))return out('fault','queue_attention',{overdue:int(overdue)?overdue:null,errors:int(errors)?errors:null});
 if(!int(overdue)||!int(errors))return unknown('queue_unknown');
 return out('healthy','queue_ok');
}
export function siteHealth(r){
 if(!r)return unknown('site_unknown');
 return r.ok===true&&r.url==='https://byd979-web.github.io/Rental-pro/'?out('healthy','site_http_ok'):out('fault','site_http_error');
}
export function botHealth(r){
 if(!r)return unknown('bot_unknown');
 return r.ok===true&&r.result?.is_bot===true&&String(r.result.username||'').toLowerCase()==='manzul_rentbot'?out('healthy','bot_api_ok'):out('fault','bot_api_error');
}
export function gpsHealth(rows,now=Date.now()){
 if(!Array.isArray(rows)||!rows.length)return unknown('gps_unknown');
 let fresh=0,stale=0,missing=0;
 for(const r of rows){const a=age(r?.gpsTime,now);if(a===null)missing++;else if(a>2*hour)stale++;else fresh++;}
 if(stale)return out('fault','gps_data_stale',{stale,missing});
 return missing?unknown('gps_unknown'):out('healthy','gps_data_recent',{fresh});
}
