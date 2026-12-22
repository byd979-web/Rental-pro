// Дизайн ғоялари намунаси (mock/ideas.html) расмини олади. Ҳақиқий маълумот йўқ.
const {chromium}=require('playwright');const path=require('path');const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900},deviceScaleFactor:2});
 await p.goto('file://'+path.resolve(__dirname,'../mock/ideas.html'));await p.waitForTimeout(500);fs.mkdirSync(path.resolve(__dirname,'../shots'),{recursive:true});
 await p.screenshot({path:path.resolve(__dirname,'../shots/mock-ideas.png'),fullPage:true});await b.close();console.log('mock ok')})();
