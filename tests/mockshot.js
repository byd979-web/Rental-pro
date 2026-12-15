const {chromium}=require('playwright');const path=require('path');const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900},deviceScaleFactor:2});
await p.goto('file://'+path.resolve('mockup/mock.html'));await p.waitForTimeout(500);fs.mkdirSync('shots',{recursive:true});
await p.screenshot({path:'shots/mockup.png',fullPage:true});await b.close();console.log('ok')})();
