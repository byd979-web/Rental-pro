// Document camera framing and crop calculation. No upload or data side effects.
export interface CameraStep {t:string;r:number;skip?:boolean}
export interface CameraFrame {x:number;y:number;w:number;h:number;none?:boolean}
export function cameraFrame(cw:number,ch:number,r:number):CameraFrame {
 if(!r)return{x:0,y:0,w:cw,h:ch,none:true};
 const asp=ch>cw?1/r:r;let fw=cw*.9,fh=fw/asp;const maxh=ch*.64;if(fh>maxh){fh=maxh;fw=fh*asp}
 return{x:(cw-fw)/2,y:Math.max(60,(ch-fh)/2-30),w:fw,h:fh};
}
export function cameraCrop(R:CameraFrame,cw:number,ch:number,vw:number,vh:number){
 const s=Math.max(cw/vw,ch/vh),ox=(cw-vw*s)/2,oy=(ch-vh*s)/2;
 const sx=(R.x-ox)/s,sy=(R.y-oy)/s,sw=R.w/s,sh=R.h/s,k=Math.min(1,2400/Math.max(sw,sh));
 return {sx:Math.max(0,sx),sy:Math.max(0,sy),sw:Math.min(vw,sw),sh:Math.min(vh,sh),width:Math.round(sw*k),height:Math.round(sh*k)};
}
export function cameraSteps(kind:string,scan:boolean):CameraStep[]{
 if(scan)return[{t:'Ҳужжатни рамкага сиғдиринг',r:1.5}];
 if(/паспорт/i.test(kind))return[{t:'Паспорт: расмли саҳифа',r:1.42},{t:'Паспорт: кейинги саҳифа (орқа)',r:1.42}];
 if(/гувоҳ|права|id/i.test(kind))return[{t:'Олд томони',r:1.586},{t:'Орқа томони',r:1.586}];
 return [{t:'Суратга олинг',r:0}];
}
