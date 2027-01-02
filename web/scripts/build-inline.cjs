// Strict classic fragments embedded in their original position in the main script.
// Keep each boundary unique; the browser receives ordinary JS generated from TS.
const {execFileSync}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const root=path.resolve(__dirname,'../..'),cwd=path.join(root,'web'),file=path.join(root,'index.html');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'rp-inline-'));
let html=fs.readFileSync(file,'utf8');
try{
 for(const [source,names] of [['finance-core',['finance-core']],['rent-calendar',['rent-calendar']],['cash-core',['cash-core']],['rental-tariffs',['rent-pay-core','off-core','bonus-core','tariff-core','total-core']],['operator-investor',['hold-core','investor-core','car-economy']],['month-core',['month-core']],['driver-ledger',['driver-score','driver-balance','driver-black','driver-price']],['permit-core',['permit-core']],['fine-ledger',['fine-chips','fine-time','fine-calendar','fine-identity','fine-ledger']],['deposit-ledger',['deposit-core','rental-chain']],['date-display',['date-basic','date-long','date-format']],['investor-report',['report-group','investor-day']],['calendar-model',['timeline-model','calendar-rents','calendar-payment','calendar-source','calendar-page-model']],['gps-oil',['gps-time','gps-display','oil-model','gps-compact','gps-distance','gps-odometer','gps-watcher-view']],['document-views',['doc-image-kind','driver-doc-slots','file-list-core','file-row-model','printable-doc','files-page-model']],['reminders-gaps',['reminder-popup-model','reminder-expiry','reminder-list','reminder-summary','missing-data']],['audit-view',['audit-state','audit-model','audit-fallback']],['payment-view',['payment-identity','payment-coverage','payment-row-data']],['dashboard-fleet',['home-totals','home-deposit-kpi','home-cash-tiles','home-main-tiles','fleet-totals','fleet-today-rows','fleet-sort']],['report-owner',["owner-forecast","owner-ranking","owner-fleet","owner-expected","owner-detail","report-scope","report-chart","report-detail","debt-view","search-view","backup-view"]],["list-calendar-fines",["driver-root","gantt-state","gantt-grid","gantt-selected","gantt-panel","fleet-root","contract-list","settings-model","fine-payment","fine-event","fine-list"]],["finance-view",["owner-day","hold-view","month-view","cash-page","owner-payments","classic-day","invest-view","invest-cards"]],["control-view",["cash-view","cash-list","control-kind","control-items","control-call","control-panel","control-sync","property-drawer","car-directory","cash-fallback-list","cash-fallback-rows","control-summary","control-fallback","directory-card-legacy","contract-fallback"]],["motion-view",["motion-style","motion-prefs","motion-flight","motion-page","motion-picker"]],["detail-overlays",["fine-sheet-view","fine-sheet-open","document-card-view","document-upload-view"]],["geo-pdf-view",["geo-distance-view","geo-error-view","geo-watch-view","geo-pdf-report"]],["route-render",["restore-view-state","route-page-table","route-render-view","route-scheduled-render"]],["calendar-fallback",["calendar-classic-view"]],["finance-fallback",["hold-classic-view","monthly-classic-view","cash-date-range","cash-classic-view"]],["payment-fallback",["debt-payment-rows","payment-classic-row","payment-operation-row","payment-list-render"]],["report-fallback",["fallback-report-hero","fallback-report-detail","fallback-debt-view","fallback-search-view"]],["car-sheet-fallback",["car-sheet-navigation","car-section-tabs"]],["driver-swipe-fallback",["fallback-driver-list-cards","fallback-driver-list-page","card-swipe-navigation"]],["currency-preview",["purchase-rate-preview","apartment-rate-preview"]],["portrait-media",["portrait-sticker-cache","portrait-face-crop","portrait-review-rotation"]],["contract-doc-fallback",["vehicle-calendar-gesture","rental-contract-document"]],["housing-fallback",["housing-utility-list","housing-drawer-legacy","housing-rent-payment"]],["home-day-fallback",["home-day-state","home-day-gesture","home-owner-panels","home-day-calculation"]],["owner-occupancy-fallback",["fallback-owner-payment-menu","fallback-owner-tools","fallback-occupancy-rules","fallback-home-report-views"]],['profile-model',['profile-car-top', 'profile-car-act', 'profile-car-dash', 'profile-car-row', 'profile-driver-row', 'profile-driver-due', 'profile-driver-hero', 'profile-driver-doc', 'profile-driver-black', 'profile-driver-note']]]){
  const output=path.join(tmp,source+'.js');
  const args=['--strict','--alwaysStrict','false','--target','ES2020','--lib','ES2020,DOM,DOM.Iterable','--module','none','--skipLibCheck','--noEmitOnError','--outFile',output,'classic/'+source+'.ts'];
  execFileSync(process.execPath,[require.resolve('typescript/bin/tsc'),...args],{stdio:'inherit',cwd});
  const emitted=fs.readFileSync(output,'utf8');
  for(const name of names){
  const start='// BEGIN GENERATED '+name+'\n',end='// END GENERATED '+name;
  const a=html.indexOf(start),b=html.indexOf(end,a+start.length);
  if(a<0||b<0||html.indexOf(start,a+1)>=0||html.indexOf(end,b+1)>=0)throw Error('Invalid inline markers: '+name);
  let generated=emitted;
  if(names.length>1){
   const part='// BEGIN PART '+name+'\n',finish='// END PART '+name,sa=emitted.indexOf(part),sb=emitted.indexOf(finish,sa+part.length);
   if(sa<0||sb<0||emitted.indexOf(part,sa+1)>=0||emitted.indexOf(finish,sb+1)>=0)throw Error('Invalid generated part: '+name);
   generated=emitted.slice(sa+part.length,sb);
  }
  if(/<\/script/i.test(generated))throw Error('Unsafe script closing tag: '+name);
  const next=html.slice(0,a+start.length)+generated+html.slice(b);
  if(process.argv.includes('--check')&&next!==html)throw Error('Stale generated inline fragment: '+name);
  html=next;
  }
 }
 if(!process.argv.includes('--check'))fs.writeFileSync(file,html);
}finally{fs.rmSync(tmp,{recursive:true,force:true})}
