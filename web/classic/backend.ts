// Canonical strict TypeScript for the existing Supabase/Telegram browser bridge.
// Interfaces model the exact operations this classic script already uses.
type RPDoc=Record<string,unknown>;
type RPRow={coll:string;id:string;data:RPDoc};
type RPWrite=RPRow&{user_id:string|null;updated_at:string};
type RPError={message?:string;code?:string};
type RPResult<T>={data:T;error?:RPError|null};
type RPAuthSession={user:{id:string;user_metadata?:{tg_id?:string|number}};access_token?:string};
type RPPageResult=RPResult<RPRow[]>&{count:number|null};
type RPWriteResult={error?:RPError|null};
interface RPQuery {
 select(cols:string,options?:{count:'exact'}):RPQuery;
 in(col:string,values:string[]):RPQuery;
 order(col:string):RPQuery;
 range(from:number,to:number):Promise<RPPageResult>;
 upsert(rows:RPWrite|RPWrite[],options:{onConflict:string}):Promise<RPWriteResult>;
 insert(row:RPWrite):Promise<RPWriteResult>;
}
interface RPChannel {on(event:string,filter:{event:string;schema:string;table:string;filter:string},cb:(p:{new?:RPRow|null})=>void):RPChannel;subscribe(cb:(state:string)=>void):RPChannel}
interface RPStorage {upload(path:string,blob:Blob,opts:{contentType:string;upsert:boolean}):Promise<RPWriteResult>;download(path:string):Promise<RPResult<Blob|null>>;createSignedUrls(paths:string[],seconds:number):Promise<RPResult<{path?:string;signedUrl?:string;error?:unknown}[]|null>>;createSignedUrl(path:string,seconds:number,opts:{download:string}):Promise<RPResult<{signedUrl:string}>>}
interface RPClient {rpc(name:'rp_ws'):Promise<RPResult<string|null>>;rpc(name:'rp_ro'):Promise<RPResult<boolean|null>>;auth:{verifyOtp(p:{token_hash:string;type:'magiclink'}):Promise<RPResult<{session:RPAuthSession|null}>>;getSession():Promise<RPResult<{session:RPAuthSession|null}>>;signOut():Promise<unknown>};from(table:'rp_docs'):RPQuery;channel(name:string):RPChannel;storage:{from(bucket:'rp-files'):RPStorage}}
interface RPTelegram {initData:string;initDataUnsafe?:{user?:{id:string|number}};colorScheme?:string;ready():void;expand():void;setHeaderColor?(color:string):void;openLink(url:string):void}
type RPCollectionSnapshot={docs:{id:string;data:()=>RPDoc}[]};
type RPSubscriber=(snapshot:RPCollectionSnapshot)=>void;
type RPDocMap=Record<string,RPDoc>;
type RPBatch={cs:string[];p:Promise<Record<string,RPRow[]>>};
type RPLoadJob={delta:RPDocMap;promise:Promise<void>};
type RPConfig={url?:string;key?:string;bot?:string};
type RPDownload={filename:string;data:BlobPart};
interface RPDBBridge {readonly sb:RPClient|null;readonly uid:string|null;readonly paymentsReady:boolean}
interface Window {
 RP_CONFIG?:RPConfig;Telegram?:{WebApp:RPTelegram};supabase?:{createClient(url:string,key:string,options:{auth:{persistSession:boolean;autoRefreshToken:boolean;detectSessionInUrl:boolean;storageKey:string}}):RPClient};
 onTelegramAuth?:(user:unknown)=>void;RPDB?:RPDBBridge;assetData?:(id:string)=>Promise<string>;B?:(id:string)=>string;
 claude?:{use(k:string):Promise<unknown>};RP?:{inTG:boolean;tg?:RPTelegram;ready:Promise<void>;logout():Promise<void>};
}
declare function render():void;
// Rental Pro: Supabase база + Telegram орқали кириш.
// Илова коди window.claude.use('db'|'user'|'assets'|'downloads') ни чақиради — бу файл уларни Supabase орқали беради.
(()=>{
  const C=window.RP_CONFIG||{},tg=window.Telegram&&window.Telegram.WebApp,inTG=!!(tg&&tg.initData);
  let sb:RPClient|null=null,uid:string|null=null,ro=true,doneFn!:()=>void,chan:RPChannel|null=null;
  const ready=new Promise<void>(r=>doneFn=r);
  const cache:Record<string,RPDocMap>={},subs:Record<string,RPSubscriber[]>={},BL:Record<string,string>={},BP:Record<string,number>={};let rt=0;
  const $=(s:string)=>document.querySelector<HTMLElement>(s);
  const say=(t:string,bad?:boolean)=>{const m=$('#lmsg');if(m){m.textContent=t;m.className=bad?'bad':''}};

  async function finish(session:RPAuthSession){
    uid=session.user.id;
    // умумий иш майдони: рухсат берилган ходимлар эганинг маълумотини кўради
    const wk='rp-ws-'+session.user.id;
    const rk='rp-ro-'+session.user.id;
    const cw=localStorage.getItem(wk);if(cw)uid=cw;ro=true;
    const [w,r]=await Promise.allSettled([sb!.rpc('rp_ws'),sb!.rpc('rp_ro')]);
    if(w.status==='fulfilled'&&w.value.data){uid=w.value.data;localStorage.setItem(wk,uid)}
    if(w.status==='fulfilled'&&!w.value.error&&w.value.data&&r.status==='fulfilled'&&!r.value.error&&typeof r.value.data==='boolean'){ro=r.value.data;localStorage.setItem(rk,ro?'1':'0')}
    if(ro)document.documentElement.classList.add('ro');
    document.documentElement.classList.add('authed');
    document.dispatchEvent(new Event('rp-authed'));
    doneFn();
  }
  async function exchange(payload:{widget?:unknown;initData?:string}){
    const r=await fetch(C.url+'/functions/v1/rp-auth',{method:'POST',headers:{'content-type':'application/json',apikey:C.key!},body:JSON.stringify(payload)});
    let j:{error?:string;token_hash?:string}={};try{j=await r.json()}catch{}
    if(!r.ok)throw new Error(j.error||('HTTP '+r.status));
    const{data,error}=await sb!.auth.verifyOtp({token_hash:j.token_hash!,type:'magiclink'});
    if(error)throw error;
    finish(data.session!);
  }
  window.onTelegramAuth=user=>{say('Кирилмоқда…');exchange({widget:user}).catch(e=>say(msg(e),true))};
  const msg=(e:unknown)=>{const s=String(e&&(e as RPError).message||e);return s==='not_allowed'?'Бу Telegram ҳисобига ҳали рухсат берилмаган. Эгага сўров юборилди: у ботда тасдиқлагач, қайта очинг.':s==='bad_signature'||s==='expired'?'Telegram маълумоти эскирган. Қайта уриниб кўринг.':'Кириб бўлмади: '+s};

  window.RPDB={get sb(){return sb},get uid(){return uid},
    get paymentsReady(){
      return !!uid && ['ops','vehicles','rentals'].every(c=>cache[c] && !loading.has(c) && !stale.has(c));
    }};
  async function init(){
    if(!C.url||!C.key||!window.supabase){say('Сайт ҳали созланмаган (config.js).',true);return}
    sb=window.supabase.createClient(C.url,C.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,storageKey:'rp-auth'}});
    let session:RPAuthSession|null=null;try{({data:{session}}=await sb!.auth.getSession())}catch{}
    if(!session&&!navigator.onLine){try{const raw=JSON.parse(localStorage.getItem('rp-auth')||'null');if(raw&&raw.user)session={user:raw.user}}catch{}}
    if(inTG){
      try{tg!.ready();tg!.expand();tg!.setHeaderColor&&tg!.setHeaderColor(tg!.colorScheme==='dark'?'#191D20':'#F2F3F5')}catch{}
      const tid=tg!.initDataUnsafe&&tg!.initDataUnsafe.user&&tg!.initDataUnsafe.user.id;
      if(session&&String(session.user.user_metadata&&session.user.user_metadata.tg_id)===String(tid))return finish(session);
      say('Кирилмоқда…');
      try{await exchange({initData:tg!.initData})}catch(e){say(msg(e),true)}
      return;
    }
    if(session)return finish(session);
    // Браузер: Telegram Login Widget
    const box=$('#tglogin');
    if(!C.bot)say('Telegram бот ҳали уланмаган.',true);
    if(box&&C.bot){const s=document.createElement('script');s.async=true;s.src='https://telegram.org/js/telegram-widget.js?22';
      s.setAttribute('data-telegram-login',C.bot);s.setAttribute('data-size','large');s.setAttribute('data-radius','14');
      s.setAttribute('data-onauth','onTelegramAuth(user)');s.setAttribute('data-request-access','write');box.append(s)}
  }

  // ---- db: Firestore'га ўхшаш кичик интерфейс, rp_docs жадвали устида ----
  const collOf=(p:unknown)=>String(p).split('/').pop()!;
  function emit(c:string){const docs=Object.entries(cache[c]||{}).map(([id,v])=>({id,data:()=>JSON.parse(JSON.stringify(v))}));(subs[c]||[]).forEach(f=>{try{f({docs})}catch(e){console.error(e)}})}
  // v312: бир вақтда сўралган бўлимлар битта сўровга йиғилади, 1000 тадан бўлакларга бўлиниб, бирданига юкланади (олдин ҳар бўлимга алоҳида, пул ёзувлари кетма-кет эди).
  // Бўлаклар орасида янги ёзув қўшилса сатр сурилиб, биттаси тушиб қолиши мумкин: ҳар бўлакдаги жами сон (count) ҳар хил чиқса, ҳаммаси кетма-кет қайта ўқилади.
  const TK='rp-total';let bq:RPBatch|null=null;
  function fetchColl(c:string){if(!bq){const b=bq={cs:[]} as unknown as RPBatch;b.p=new Promise<void>(r=>setTimeout(r,0)).then(()=>{bq=null;return fetchMany(b.cs)})}
    bq.cs.push(c);return bq.p.then(m=>m[c]||[])}
  async function fetchMany(cs:string[]){
    const page=async(i:number,plain?:number)=>{const r=await sb!.from('rp_docs').select('coll,id,data',plain?undefined:{count:'exact'}).in('coll',cs).order('coll').order('id').range(i*1000,i*1000+999);if(r.error)throw r.error;return r};
    const big=cs.length>9,pages=(t:number)=>Math.max(1,Math.ceil(t/1000));let known=0;try{known=big?+localStorage.getItem(TK)!||0:0}catch{}
    let R:RPPageResult[]|null=null;try{R=await Promise.all(Array.from({length:pages(known)},(_,i)=>page(i)))}catch(e){if(pages(known)===1)throw e}
    if(R&&pages(R[0].count!)>R.length){const n=R.length;R=R.concat(await Promise.all(Array.from({length:pages(R[0].count!)-n},(_,i)=>page(n+i))))}
    let all=R?R.flatMap(r=>r.data):[];
    if(!R||R.some(r=>r.count!==R[0].count)||all.length!==R[0].count){all=[];for(let i=0;;i++){const r=await page(i,1);all=all.concat(r.data);if(r.data.length<1000)break}}
    if(big)try{localStorage.setItem(TK,all.length as unknown as string)}catch{}
    const m:Record<string,RPRow[]>={};for(const r of all)(m[r.coll]=m[r.coll]||[]).push(r);return m}
  async function loadCollNet(c:string,delta:RPDocMap){const all=await fetchColl(c);
    cache[c]=Object.fromEntries(all.map(r=>[r.id,r.data]));Object.assign(cache[c],delta)}
  // Интернетсиз режим: охирги юкланган маълумот қурилмада сақланади ва фақат кўриш учун очилади
  const snapKey=(c:string)=>'rp-snap-'+uid+'-'+c,H=document.documentElement;
  const loading=new Map<string,RPLoadJob>(),stale=new Set<string>();
  function loadColl(c:string){
    if(loading.has(c))return loading.get(c)!.promise;
    const job={delta:Object.create(null)} as RPLoadJob;
    loading.set(c,job);
    job.promise=refresh(c,job.delta).finally(()=>loading.delete(c));
    return job.promise
  }
  async function refresh(c:string,delta:RPDocMap){
    try{await loadCollNet(c,delta);stale.delete(c);try{localStorage.setItem(snapKey(c),JSON.stringify(cache[c]))}catch{};if(!stale.size)H.classList.remove('offline')}
    catch(e){stale.add(c);H.classList.add('offline');if(cache[c])return;let s:string|null=null;try{s=localStorage.getItem(snapKey(c))}catch{}
      if(s){cache[c]=JSON.parse(s);H.classList.add('offline');return}
      throw e}}
  const reloadAll=()=>{if(uid)Object.keys(subs).forEach(c=>loadColl(c).then(()=>emit(c)).catch(()=>{}))};
  // Жонли алоқа узилиб қайта уланса, орада келган ёзувлар йўқолмасин: кетаётган юклаш тугагач яна бир марта ўқилади
  const reloadAfter=()=>{Promise.allSettled([...loading.values()].map(j=>j.promise)).then(reloadAll)};let joined=false;
  addEventListener('online',reloadAll);
  addEventListener('offline',()=>H.classList.add('offline'));
  function live(){if(chan)return;
    chan=sb!.channel('rp-'+uid).on('postgres_changes',{event:'*',schema:'public',table:'rp_docs',filter:'user_id=eq.'+uid},p=>{
      const r=p.new&&p.new.coll?p.new:null;if(!r)return;if(loading.has(r.coll))loading.get(r.coll)!.delta[r.id]=r.data;if(!cache[r.coll])return;cache[r.coll][r.id]=r.data;emit(r.coll)}).subscribe(s=>{if(s!=='SUBSCRIBED')return;if(joined)reloadAfter();joined=true})}
  addEventListener('visibilitychange',()=>{if(!document.hidden)reloadAll()});
  // Серверда рад этилган сақлаш хато журналига ҳам тушади (журналнинг ўзидан ташқари)
  const bad=(e:unknown,c?:string)=>{if(c!=='errlog')console.error(e);return e};
  const db={async setMany(batch:[string,string,RPDoc][]){
    if(ro)throw new Error('Сизда фақат кўриш ҳуқуқи бор.');
    const updated_at=new Date().toISOString();
    const rows=batch.map(([coll,id,data])=>({user_id:uid,coll,id,data,updated_at}));
    const {error}=await sb!.from('rp_docs').upsert(rows,{onConflict:'user_id,coll,id'});
    if(error)throw bad(error);
    for(const {coll,id,data} of rows){
      if(loading.has(coll))loading.get(coll)!.delta[id]=data;
      (cache[coll]=cache[coll]||{})[id]=JSON.parse(JSON.stringify(data));
    }
    for(const coll of new Set(rows.map(r=>r.coll)))emit(coll);
  },collection:(p:unknown)=>{const c=collOf(p);return{
    doc:(id:string)=>({set:async (v:RPDoc)=>{
      if(ro)throw new Error('Сизда фақат кўриш ҳуқуқи бор.');
      const{error}=await sb!.from('rp_docs').upsert({user_id:uid,coll:c,id,data:v,updated_at:new Date().toISOString()},{onConflict:'user_id,coll,id'});
      if(error)throw bad(error,c);if(loading.has(c))loading.get(c)!.delta[id]=v;(cache[c]=cache[c]||{})[id]=JSON.parse(JSON.stringify(v));emit(c)},
      // Фақат янги ёзув. Рақам банд бўлса (бошқа телефон ёки қайта уриниш) устидан ёзмайди: PK (user_id,coll,id) буни базанинг ўзида тўсади.
      create:async (v:RPDoc)=>{
        if(ro)throw new Error('Сизда фақат кўриш ҳуқуқи бор.');
        const{error}=await sb!.from('rp_docs').insert({user_id:uid,coll:c,id,data:v,updated_at:new Date().toISOString()});
        if(error){if(error.code==='23505'){loadColl(c).then(()=>emit(c)).catch(()=>{});throw Object.assign(new Error('exists'),{exists:true})}throw bad(error,c)}
        if(loading.has(c))loading.get(c)!.delta[id]=v;(cache[c]=cache[c]||{})[id]=JSON.parse(JSON.stringify(v));emit(c)}}),
    onSnapshot:(f:RPSubscriber,err?:(e:unknown)=>void)=>{(subs[c]=subs[c]||[]).push(f);if(!cache[c]){try{const s=localStorage.getItem(snapKey(c));if(s){cache[c]=JSON.parse(s);emit(c)}}catch{}}loadColl(c).then(()=>emit(c)).catch(e=>{console.error(e);err&&err(e)});live();return()=>{subs[c]=subs[c].filter(x=>x!==f)}}
  }}};

  // ---- файллар: Supabase Storage (rp-files, ҳар кимнинг ўз папкаси) ----
  // 4-босқич (25.12): 300 КБ дан катта JPEG расм сақлашдан олдин узун томони 1800 пикселгача кичрайтирилади (сифат 0.82).
  // Ҳужжат рақамлари ўқилишича қолади (бот ҳам шу ўлчамда ўқийди). PNG ва PDF га тегилмайди (шаффоф фон сақланади).
  // Кичраймаса ёки браузер қила олмаса, асл файл сақланади.
  async function shrinkJpeg(blob:Blob){
    try{
      if(blob.size<=307200||typeof createImageBitmap!=='function'||typeof document==='undefined')return blob;
      const bm=await createImageBitmap(blob,{imageOrientation:'from-image'}),k=Math.min(1,1800/Math.max(bm.width,bm.height));
      if(k>=1&&blob.size<=1048576){bm.close&&bm.close();return blob}
      const c=document.createElement('canvas');c.width=Math.max(1,Math.round(bm.width*k));c.height=Math.max(1,Math.round(bm.height*k));
      const x=c.getContext('2d')!;x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(bm,0,0,c.width,c.height);bm.close&&bm.close();
      const out=await new Promise<Blob|null>(r=>c.toBlob(r,'image/jpeg',.82));
      return out&&out.size>0&&out.size<blob.size?out:blob;
    }catch{return blob}
  }
  const assets={upload:async (blob:Blob)=>{
    if(ro)throw new Error('Фақат кўриш ҳуқуқи бор.');
    if(!blob?.size||blob.size>15728640)throw new Error('Файл ҳажми мос эмас.');
    const head=Array.from(new Uint8Array(await blob.slice(0,12).arrayBuffer()),x=>x.toString(16).padStart(2,'0')).join('');
    const type=head.startsWith('25504446')?'application/pdf':head.startsWith('89504e470d0a1a0a')?'image/png':head.startsWith('ffd8ff')?'image/jpeg':/^52494646.{8}57454250/.test(head)?'image/webp':'';
    if(!type)throw new Error('PDF, JPG, PNG ёки WEBP керак.');
    if(type==='image/jpeg')blob=await shrinkJpeg(blob);
    const id=(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2)).replace(/[^\w-]/g,'');
    const{error}=await sb!.storage.from('rp-files').upload(uid+'/'+id,blob,{contentType:type,upsert:false});if(error)throw error;return{id}}};
  const PX='data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
  // шартнома PDF учун: омбордаги расмни data: манзил сифатида ўқиш (ташқи сайтга чиқмайди)
  window.assetData=async (id:string)=>{if(!sb||!uid||!id)return'';const{data,error}=await sb!.storage.from('rp-files').download(uid+'/'+id);if(error||!data)return'';return await new Promise<string>(ok=>{const fr=new FileReader();fr.onload=()=>ok(String(fr.result||''));fr.onerror=()=>ok('');fr.readAsDataURL(data)})};
  // v232: расм ҳаволалари бир йўла сўралади (30 та расм = 1 та сўров, олдин 30 та эди)
  const BQ=new Set<string>();let bqT=0;
  const bFlush=()=>{bqT=0;const ids=[...BQ];BQ.clear();
    for(let i=0;i<ids.length;i+=100){const part=ids.slice(i,i+100),pre=uid+'/';
      sb!.storage.from('rp-files').createSignedUrls(part.map(x=>pre+x),60*60*24*7).then(({data})=>{let any=false;
        for(const r of data||[]){const id=String(r&&r.path||'').slice(pre.length);if(r&&r.signedUrl&&!r.error&&id){BL[id]=r.signedUrl;any=true}}
        if(any){clearTimeout(rt);rt=setTimeout(()=>{if(typeof render==='function'&&!(document.activeElement&&document.activeElement.closest('form')))render()},60)}}).catch(()=>{})}};
  window.B=(id:string)=>{if(BL[id])return BL[id];if(!BP[id]&&sb&&uid){BP[id]=1;BQ.add(id);if(!bqT)bqT=setTimeout(bFlush,20)}return PX};

  // ---- юклаб олиш: браузерда тўғридан-тўғри, Telegram'да ташқи браузер орқали ----
  const downloads={save:async({filename,data}:RPDownload)=>{
    const isX=/\.(xlsx|pdf)$/.test(filename),type=/\.pdf$/.test(filename)?'application/pdf':isX?'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':/\.json$/.test(filename)?'application/json':/\.html?$/.test(filename)?'text/html':'text/csv';const blob=isX?new Blob([data],{type}):new Blob([data],{type:type+';charset=utf-8'});
    let bot=false;
    if(isX){try{const{data:{session}}=await sb!.auth.getSession();const fd=new FormData();fd.append('file',new File([blob],filename,{type}));fd.append('caption','📎 Rent Manzul · '+filename);
      const r=await fetch(C.url+'/functions/v1/rp-sendfile',{method:'POST',headers:{authorization:'Bearer '+session!.access_token,apikey:C.key!},body:fd});bot=r.ok}catch{}}
    if(bot)return{bot:true};
    if(inTG){const path=uid+'/exports/'+Date.now()+'-'+filename;const{error}=await sb!.storage.from('rp-files').upload(path,blob,{contentType:type,upsert:true});if(error)throw error;
      const{data:u}=await sb!.storage.from('rp-files').createSignedUrl(path,600,{download:filename});tg!.openLink(u.signedUrl);return}
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=filename;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000)}};

  const user={id:async()=>uid};
  window.claude={use:async k=>{await ready;return{db,user,assets,downloads}[k as 'db'|'user'|'assets'|'downloads']||null}};
  window.RP={inTG,tg,ready,logout:async()=>{try{await sb!.auth.signOut()}catch{}localStorage.removeItem('rp-auth');location.reload()}};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>init().catch(e=>say(msg(e),true)));else init().catch(e=>say(msg(e),true));
})();
