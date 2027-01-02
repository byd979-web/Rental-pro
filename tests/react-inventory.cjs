// Read-only route inventory; exact source registration and annotated route keys must match.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const base=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(base,p),'utf8');
const index=read('index.html'),src=read('web/src/main.tsx'),inv=JSON.parse(read('docs/react-route-inventory.json'));
const pages=index.match(/\bconst pages\s*=\s*\{[\s\S]*?(?=\blet sig\s*=)/)?.[0]||'';
const routes=[...pages.matchAll(/\b(\w+)\s*:\s*\['[^']*'\s*,/g)].map(m=>m[1]).sort();
const keys=[...(src.match(/const screens:[^=]*=\s*\{([^}]+)\}/)?.[1]||'').matchAll(/\b(\w+)\s*:/g)].map(m=>m[1]).sort();
assert(routes.length&&keys.length,'source route or screen registry missing');
assert.equal(new Set(routes).size,routes.length);
assert.equal(new Set(keys).size,keys.length);
assert.deepEqual(Object.keys(inv.routes).sort(),routes,'route inventory does not cover actual routes');
const counts={full:0,hybrid:0,legacy:0};
for(const [name,r] of Object.entries(inv.routes)){
 assert(Object.hasOwn(counts,r.state),name+' unknown migration state');
 counts[r.state]++;
 if(r.state!=='legacy')assert(keys.includes(r.component),name+' registered component missing');
}
const version=Number(src.match(/\bversion:\s*(\d+)\s*,/)?.[1]);assert(version>0);
console.log(JSON.stringify({version,registeredComponents:keys.length,routeEntries:routes.length,counts,remainingRoutes:counts.hybrid+counts.legacy,definition:inv.definition},null,2));
