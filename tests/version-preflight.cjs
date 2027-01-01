// Fail fast before browser install if checked-in source, generated bundle and cache disagree.
const fs=require('node:fs'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(p,'utf8');
const source=read('web/src/main.tsx'),bundle=read('r/rp-react.js'),sw=read('sw.js'),index=read('index.html'),legacy=read('legacy.html');
const v=Number(source.match(/\bversion:\s*(\d+)\s*,/)?.[1]);
assert(Number.isInteger(v)&&v>0,'React source release number missing');
assert(new RegExp('\\bversion:'+v+'[,}]').test(bundle),'React bundle version does not match source');
const release=sw.match(/const V\s*=\s*['"]rp-v(\d+)['"]/)?.[1];assert(release,'SW release missing');
for(const [label,s] of [['index',index],['legacy',legacy],['SW',sw]])assert(s.includes('r/rp-react.js?v'+release),label+' React cache mismatch');
console.log('version preflight: React',v,'app',release);

require('../scripts/sync-release-history.cjs').run(true);
