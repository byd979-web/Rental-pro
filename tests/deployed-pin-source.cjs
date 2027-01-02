// Compare checked-out active bot / sheet dependency source with the last recorded
// immutable live pin. Does not query networks or claim the live pin is current.
const fs=require('node:fs'),crypto=require('node:crypto'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const manifest=JSON.parse(fs.readFileSync(path.join(root,'docs/deployed-edge-pins.json'),'utf8'));
let n=0,bad=[];
for(const [name,fn] of Object.entries(manifest.functions)){
 if(fn.frozen)continue;
 for(const [file,expected] of Object.entries(fn.sourceBlobs)){
  let actual=null;
  if(fs.existsSync(path.join(root,file))){
   const b=fs.readFileSync(path.join(root,file));actual=crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
  }
  n++;if(actual!==expected)bad.push(name+': '+file);
 }
}
console.log((n-bad.length)+'/'+n+' source blobs match recorded live pins');
if(bad.length){console.log('Changed source (not necessarily deployed):\n'+bad.join('\n'));if(process.argv.includes('--expect-aligned'))process.exitCode=1}
