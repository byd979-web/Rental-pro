// Identity document parser moved from the existing OCR module; no data write.
export interface IdentityDocument {type:string;country:string;surname:string;given:string;number:string;birth:string;sex?:string;expiry:string;pinfl:string;valid?:boolean}
const W=[7,3,1];
const val=(c:string)=>c==='<'?0:/[0-9]/.test(c)?+c:c.charCodeAt(0)-55;
export const check=(s:string)=>[...s].reduce((a,c,i)=>a+val(c)*W[i%3],0)%10;
const fixDigits=(s:string)=>s.replace(/O/g,'0').replace(/[IL]/g,'1').replace(/Z/g,'2').replace(/S/g,'5').replace(/B/g,'8').replace(/G/g,'6').replace(/Q/g,'0');
const fixAlpha=(s:string)=>s.replace(/0/g,'O').replace(/1/g,'I').replace(/5/g,'S').replace(/8/g,'B').replace(/2/g,'Z');
const okChk=(s:string,d:string)=>String(check(fixDigits(s)))===fixDigits(d);
function ymd(s:string,kind:'birth'|'exp'){s=fixDigits(s);if(!/^\d{6}$/.test(s))return'';const yy=+s.slice(0,2),mm=s.slice(2,4),dd=s.slice(4,6);
  if(+mm<1||+mm>12||+dd<1||+dd>31)return'';const cur=new Date().getFullYear()%100;
  const y=kind==='exp'?2000+yy:(yy>cur?1900+yy:2000+yy);return `${y}-${mm}-${dd}`}
function names(f:string){const [sur,...rest]=f.replace(/<+$/,'').split('<<');return{surname:(sur||'').replace(/</g,' ').trim(),given:rest.join(' ').replace(/</g,' ').trim()}}
function docNo(s:string){const n=s.replace(/</g,'');const m=n.match(/^([A-Z]{2})(\d{7})$/);return m?m[1]+' '+m[2]:n}
const pinfl=(...ss:string[])=>{for(const s of ss){const m=fixDigits(s.replace(/</g,'')).match(/\d{14}/);if(m)return m[0]}return''};

// Матндан MRZ қаторларини топиш: узун, фақат A-Z 0-9 < белгили қаторлар
export function parseMRZ(text:string):IdentityDocument|null{
  const lines=String(text||'').toUpperCase().split(/\r?\n/).map(l=>l.replace(/[^A-Z0-9<]/g,'').replace(/([LKCSI])\1{3,}/g,m=>'<'.repeat(m.length))).filter(l=>l.length>=26);
  // TD3 (паспорт): 2 қатор x 44
  for(let i=0;i+1<lines.length;i++){
    const a=lines[i],b=lines[i+1];
    if(a.length>=40&&b.length>=40&&/^[P][A-Z<]/.test(a)){
      const A=a.slice(0,44).padEnd(44,'<'),B=b.slice(0,44).padEnd(44,'<');
      const nm=names(A.slice(5));
      const r:IdentityDocument={type:'passport',country:A.slice(2,5),...nm,number:docNo(B.slice(0,9).replace(/</g,'')),
        birth:ymd(B.slice(13,19),'birth'),sex:B[20],expiry:ymd(B.slice(21,27),'exp'),pinfl:pinfl(B.slice(28,42),B)};
      r.valid=okChk(B.slice(0,9),B[9])&&okChk(B.slice(13,19),B[19])&&okChk(B.slice(21,27),B[27]);
      if(r.number||r.surname)return r;
    }
  }
  // TD1 (ID карта): 3 қатор x 30
  for(let i=0;i+2<lines.length;i++){
    const a=lines[i],b=lines[i+1],c=lines[i+2];
    if(a.length>=28&&b.length>=28&&c.length>=20&&/^[IAC][A-Z<]/.test(a)){
      const A=a.slice(0,30).padEnd(30,'<'),B=b.slice(0,30).padEnd(30,'<'),C=c.slice(0,30).padEnd(30,'<');
      const nm=names(C);
      const r:IdentityDocument={type:'id',country:A.slice(2,5),...nm,number:docNo(A.slice(5,14).replace(/</g,'')),
        birth:ymd(B.slice(0,6),'birth'),sex:B[7],expiry:ymd(B.slice(8,14),'exp'),pinfl:pinfl(A.slice(15),B.slice(18),A+B)};
      r.valid=okChk(A.slice(5,14),A[14])&&okChk(B.slice(0,6),B[6])&&okChk(B.slice(8,14),B[14]);
      if(r.number||r.surname)return r;
    }
  }
  return null;
}

// ID карта ОЛД томони (MRZ йўқ): Familiyasi/Surname, Ismi/Given name, Tug'ilgan sanasi, Karta raqami
export function parseFront(text:string):IdentityDocument|null{
  const T=String(text||'').replace(/\r/g,''),lines=T.split('\n').map(l=>l.trim()).filter(Boolean);
  const up=(l:string)=>/^[A-Z'ʻ‘`-]{2,}(\s[A-Z'ʻ‘`-]{2,})*$/.test(l.replace(/[.,]/g,''));
  const after=(re:RegExp)=>{const i=lines.findIndex(l=>re.test(l));if(i<0)return'';
    const same=lines[i].replace(/^.*?(surname|given name\(?s?\)?|name\(s\))[\s\/):]*/i,'').trim();
    if(same&&up(same))return same;
    for(let j=i+1;j<Math.min(i+3,lines.length);j++)if(up(lines[j])&&!/(SURNAME|GIVEN|PATRONYMIC|BIRTH|ISSUE|EXPIRY|SEX|CITIZEN)/.test(lines[j]))return lines[j];return''};
  const surname=after(/familiya|surname/i),given=after(/ismi|given\s*name/i);
  const nm=T.toUpperCase().match(/\b([A-Z]{2})\s?(\d{7})\b/);
  const dates=[...T.matchAll(/(\d{2})[.,](\d{2})[.,](\d{4})/g)].map(m=>({i:m.index!,v:`${m[3]}-${m[2]}-${m[1]}`}));
  const bi=T.search(/birth|tug.?ilgan/i);
  const birth=(bi>=0?dates.find(d=>d.i>bi):null)?.v||(dates[0]?.v||'');
  const ei=T.search(/expiry|amal\s*qilish/i);
  const expiry=(ei>=0?dates.find(d=>d.i>ei):null)?.v||'';
  if(!(nm||surname))return null;
  if(!surname&&!nm)return null;
  return{type:'front',country:'UZB',surname,given,number:nm?nm[1]+' '+nm[2]:'',birth,expiry,pinfl:'',valid:false};
}
const cap=(s:string)=>s.toLowerCase().replace(/(^|[\s-])(\p{L})/gu,(m,a,b)=>a+b.toUpperCase());
export const fullName=(r:Pick<IdentityDocument,'surname'|'given'>)=>cap([r.surname,r.given].filter(Boolean).join(' '));
