import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import * as typed from '../web/src/camera-geometry.ts';
const src=fs.readFileSync(new URL('../camera.js',import.meta.url),'utf8');
const legacy=vm.runInNewContext(`(()=>{
 const window={};${src.slice(src.indexOf('function rpCameraGeometry'),src.indexOf('function shoot'))};
 ${src.slice(src.indexOf('const ONE='),src.indexOf('const SIDE='))}
 return {stepsFor,frame(cw,ch,r){const w={clientWidth:cw,clientHeight:ch},steps=[{r}],i=0;
 ${src.slice(src.indexOf(' const rect='),src.indexOf(' const show='))}return rect()},
 crop(R,cw,ch,vw,vh){let result;const rect=()=>R,w={clientWidth:cw,clientHeight:ch},v={videoWidth:vw,videoHeight:vh};
 const document={createElement:()=>({getContext(){return {drawImage(_v,sx,sy,sw,sh,_x,_y,width,height){result={sx,sy,sw,sh,width,height}}}}})};
 ${src.slice(src.indexOf(' const crop='),src.indexOf(' const snap='))}crop();return result}};
})()`);
let n=0;const eq=(a,b)=>{assert.deepEqual(a,JSON.parse(JSON.stringify(b)));n++};
for(const kind of ['','Паспорт','Гувоҳнома','права','ID','Техпаспорт','Бошқа','Суғурта'])for(const scan of [false,true])eq(typed.cameraSteps(kind,scan),legacy.stepsFor(kind,scan));
for(const [cw,ch] of [[320,680],[360,780],[412,915],[780,360],[1280,720],[720,720]])for(const ratio of [0,1.42,1.5,1.58,1.586]){
 const frame=typed.cameraFrame(cw,ch,ratio);eq(frame,legacy.frame(cw,ch,ratio));
 for(const [vw,vh] of [[2560,1920],[1920,2560],[640,480],[480,640],[4000,3000]])eq(typed.cameraCrop(frame,cw,ch,vw,vh),legacy.crop(frame,cw,ch,vw,vh));
}
console.log(n+' camera geometry and document step parity checks passed');
