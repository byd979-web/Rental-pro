import assert from 'node:assert/strict';
import * as typed from '../web/src/identity-document.ts';
import * as legacy from '../mrz.js';
const number='AA0000001',birth='900101',exp='340101';
const a='P<UZBTEST<<SAMPLE'.padEnd(44,'<'),b=(number+typed.check(number)+'UZB'+birth+typed.check(birth)+'M'+exp+typed.check(exp)).padEnd(44,'<');
const td3=a+'\n'+b,invalid=a+'\n'+b.slice(0,9)+(b[9]==='0'?'1':'0')+b.slice(10);
const td1=('I<UZB'+number+typed.check(number)).padEnd(30,'<')+'\n'+(birth+typed.check(birth)+'M'+exp+typed.check(exp)+'UZB').padEnd(30,'<')+'\n'+'TEST<<SAMPLE'.padEnd(30,'<');
const front='Surname\nTEST\nGiven name\nSAMPLE\nBirth\n01.01.1990\nExpiry\n01.01.2034\nAA 0000001';
let n=0;const ok=(a,b,msg)=>{assert.deepEqual(a,b,msg);n++};
delete globalThis.window;
for(const f of ['','UNKNOWN',td3,td1,invalid,front,'01.01.1990 AA0000001','SURNAME TEST\nSAMPLE','L'.repeat(44),'A'.repeat(45)])for(const t of ['', '\nUNKNOWN','\n'+td3,'\r\n'+front]){
 ok(typed.parseMRZ(f+t),legacy.parseMRZ(f+t),'legacy MRZ same fields');
 ok(typed.parseFront(f+t),legacy.parseFront(f+t),'legacy front same fields');
}
ok(typed.parseMRZ(td3).valid,true,'synthetic passport checks valid');ok(typed.parseMRZ(td3).number,'AA 0000001','preserve document number leading zeroes');ok(typed.parseMRZ(td3).birth,'1990-01-01','birth date preserved');ok(typed.parseMRZ(invalid).valid,false,'bad check digits flagged');ok(typed.parseMRZ(td1).type,'id','three-line ID recognized');
let calls=0;globalThis.window={RPR:{off:false,identityDocument:{...typed,parseMRZ(t){calls++;return typed.parseMRZ(t)}}}};
ok(legacy.parseMRZ(td3),typed.parseMRZ(td3),'modern parser used');ok(calls,1,'modern wrapper called');
window.RPR.off=true;ok(legacy.parseMRZ(td3),typed.parseMRZ(td3),'fallback identical when React off');ok(calls,1,'fallback does not call typed');
console.log(n+' passport and ID TypeScript parity checks passed');
