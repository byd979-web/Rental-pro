// One release history source. Embed in the page so cached builds never show newer notes.
const fs=require('node:fs'),assert=require('node:assert/strict');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const write=(f,s)=>fs.writeFileSync(path.join(root,f),s);
function validate(entries,build){
 assert(Array.isArray(entries)&&entries.length,'Release history missing');
 assert.equal(entries[0].build,build,'Add a release record for the exact new build');
 let previous=Infinity, newer=null;
 for(const e of entries){
  assert(Number.isSafeInteger(e.build)&&e.build>0&&e.build<previous,'Builds must be unique, newest first'); previous=e.build;
  assert(/^\d{4}-\d{2}-\d{2}$/.test(e.date)&&Number.isFinite(Date.parse(e.date)),'Release date missing');
  for(const k of ['major','features','fixes'])assert(Array.isArray(e[k])&&e[k].every(s=>typeof s==='string'&&s.trim().length>0),'Invalid '+k+' notes');
  assert(e.major.length+e.features.length+e.fixes.length,'Release notes required');
  if(e.version===null){assert(e.build<378,'Semantic version required since build 378');continue;}
  assert(/^\d+\.\d+\.\d+$/.test(e.version),'Invalid semantic version');
  const v=e.version.split('.').map(Number);assert(v.every(Number.isSafeInteger),'Invalid version numbers');
  if(newer){const expected=newer.entry.major.length?[v[0]+1,0,0]:newer.entry.features.length?[v[0],v[1]+1,0]:[v[0],v[1],v[2]+1];assert.deepEqual(newer.v,expected,'Version must increment for its highest change category');}
  newer={entry:e,v};
 }
 assert.equal(entries[0].version===null,false,'Current semantic version missing');
 return entries;
}
function embed(entries){return '<script type="application/json" id="rp-release-history">'+JSON.stringify(entries).replace(/</g,'\\u003c')+'</script>';}
function run(check=false){const build=Number(read('sw.js').match(/const V\s*=\s*['"]rp-v(\d+)['"]/)?.[1]);const entries=validate(JSON.parse(read('web/release-history.json')),build),tag=embed(entries),pattern=/<script type="application\/json" id="rp-release-history">[\s\S]*?<\/script>/;
 for(const file of ['index.html','legacy.html']){const s=read(file);if(check){assert(s.includes(tag),file+' release history is stale');}else if(file==='index.html'){write(file,pattern.test(s)?s.replace(pattern,()=>tag):s.replace('</head>',()=>tag+'\n</head>'));}}
 return entries;
}
if(require.main===module){run(process.argv.includes('--check'));console.log('Release history OK');}
module.exports={validate,embed,run};
