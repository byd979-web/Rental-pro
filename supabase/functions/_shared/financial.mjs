// Server-side only. JSON remains the lossless restore source.
const xml=s=>String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
export function restoreSnapshot(body){
 const x=JSON.parse(body);
 if(x.app!=='rental-pro'||x.version!==1||!Array.isArray(x.docs))throw Error('Invalid snapshot');
 const groups=new Map();
 for(const {coll,id,data} of x.docs){
  if(typeof coll!=='string'||!coll||typeof id!=='string'||!id||!data||typeof data!=='object'||Array.isArray(data))throw Error('Invalid document');
  if(!groups.has(coll))groups.set(coll,new Map());
  const g=groups.get(coll);if(g.has(id))throw Error('Duplicate document');
  g.set(id,data);
 }
 return groups;
}
export async function retry(job,delay=ms=>new Promise(resolve=>setTimeout(resolve,ms))){
 for(let i=0;i<3;i++)try{return await job(i+1)}catch(err){if(i===2)throw err;await delay(300*2**i)}
}
export async function workbook(groups,Zip){
 const zip=new Zip(),sheets=[];
 const add=(name,rows)=>{
  const n=sheets.push(name);
  const col=i=>i<26?String.fromCharCode(65+i):col(Math.floor(i/26)-1)+col(i%26);
  const cell=(val,i,j)=>{
   const addr=col(i)+(j+1);
   if(typeof val==='number'&&Number.isFinite(val)&&Math.abs(val)<1e15)return `<c r="${addr}"><v>${val}</v></c>`;
   if(typeof val==='boolean')return `<c r="${addr}" t="b"><v>${Number(val)}</v></c>`;
   const s=val==null?'':typeof val==='object'?JSON.stringify(val):String(val);
   if(s.length>32767)throw Error('Cell exceeds Excel limit');
   return `<c r="${addr}" t="inlineStr"><is><t xml:space="preserve">${xml(s)}</t></is></c>`;
  };
  if(rows.length>1048576||rows[0].length>16384)throw Error('Sheet exceeds Excel limit');
  const body=rows.map((r,j)=>`<row r="${j+1}">${r.map((v,i)=>cell(v,i,j)).join('')}</row>`).join('');
  zip.file('xl/worksheets/sheet'+n+'.xml',`<worksheet xmlns="${ns}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" state="frozen"/></sheetView></sheetViews><cols><col min="1" max="${rows[0].length}" width="22" customWidth="1"/></cols><sheetData>${body}</sheetData><autoFilter ref="A1:${col(rows[0].length-1)}${rows.length}"/></worksheet>`);
 };
 const table=[['Сана','Кирим / чиқим','Тоифа','Сумма (UZS)','USD','Курс','Усул','Ижара','Объект','Изоҳ','ID']];
 for(const [id,o] of groups.get('ops')||[])if(!o.void)table.push([o.date,o.kind,o.type,o.amount,o.usd,o.usdRate,o.method,o.rental||o.contract,o.vehicle||o.property,o.note,id]);
 add('Ҳаракатлар',table);
 for(const key of ['ops','rentals','contracts','vehicles','properties','payouts','investors','fines','history','meters','readings','categories']){
  const g=groups.get(key);if(!g?.size)continue;
  const keys=[...new Set([...g.values()].flatMap(Object.keys))].filter(k=>k!=='id').sort();
  add('data_'+key,[['id',...keys],...[...g].map(([id,v])=>[id,...keys.map(k=>Object.hasOwn(v,k)?v[k]:null)])]);
 }
 const links=sheets.map((name,i)=>`<Relationship Id="rId${i+1}" Type="${rel}/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('');
 const relationships=x=>`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${x}</Relationships>`;
 zip.file('_rels/.rels',relationships(`<Relationship Id="rId1" Type="${rel}/officeDocument" Target="xl/workbook.xml"/>`));
 zip.file('xl/_rels/workbook.xml.rels',relationships(links));
 zip.file('xl/workbook.xml',`<workbook xmlns="${ns}" xmlns:r="${rel}"><sheets>${sheets.map((s,i)=>`<sheet name="${xml(s)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets></workbook>`);
 zip.file('[Content_Types].xml',`<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>${sheets.map((_,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`);
 return zip.generateAsync({type:'uint8array',compression:'DEFLATE'});
}
