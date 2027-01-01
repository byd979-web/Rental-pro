// Typed controller for the existing history, Telegram Back button and scroll restoration.
// The host bridge supplies the current application state and existing view functions.
export interface NavigationState {
  page: string; doc: string; sel: string; vsel: string; dsel: string; asel: string;
  actNew: unknown; ledger?: boolean; ownerFilter?: string;
}
interface Entry {s?: string; v?: unknown; y?: number; ov?: number}
type Render = (this: unknown,...args: unknown[]) => unknown;
interface BackButton {show():void;hide():void;onClick(fn:()=>void):void}
export interface NavigationHost {
  state(): NavigationState;
  restore(state: NavigationState): void;
  view(): unknown;
  restoreView(v: unknown): void;
  navSame(): boolean;
  editing(): boolean;
  cashOpen(): boolean;
  closeCash(): void;
  closeReport(): void;
  closeHandover(): void;
  getRender(): Render;
  setRender(fn: Render): void;
  backButton?: BackButton;
}
export function installNavigation(host: NavigationHost): void {
  const snap=()=>JSON.stringify(host.state());
  const depth=()=>{const s=host.state();return s.page!=='home'||!!(s.doc||s.sel||s.vsel||s.dsel||s.asel||s.actNew)};
  const BB=host.backButton;
  const ovOpen=()=>{const a=document.getElementById('rcp'),b=document.getElementById('repov');return !!((a&&a.classList.contains('on'))||(b&&!b.hidden)||document.getElementById('camov')||host.cashOpen()||document.querySelector('#hosh.on'))};
  const ovClose=()=>{const a=document.getElementById('rcp'),b=document.getElementById('repov'),c=document.getElementById('camov');
    if(c){c.querySelector<HTMLElement>('#cx')?.click();return}
    if(document.querySelector('#hosh.on')){host.closeHandover();return}
    if(b&&!b.hidden){try{host.closeReport()}catch{b.hidden=true}return}
    if(a&&a.classList.contains('on')){a.classList.remove('on');return}
    if(host.cashOpen())host.closeCash()
  };
  const sync=()=>{if(!BB)return;try{(depth()||ovOpen())?BB.show():BB.hide()}catch{/* host unavailable */}};
  const view=()=>{try{return host.view()}catch{return null}};
  let last=snap(),applying=false,wasOv=false,lastV=view();
  try{history.scrollRestoration='manual'}catch{/* older browser */}
  history.replaceState({s:last},'');
  let yT=0;
  addEventListener('scroll',()=>{if(yT)return;yT=window.setTimeout(()=>{yT=0;const e=history.state as Entry|null;if(e&&e.s===last&&snap()===last)history.replaceState({...e,y:Math.round(scrollY)},'')},200)},{passive:true});
  const remember=()=>{if(!applying&&snap()===last)lastV=view()};
  document.addEventListener('click',remember,true);
  const orig=host.getRender();
  host.setRender(function(this: unknown,...a: unknown[]){
    const y0=Math.round(scrollY),r=orig.apply(this,a);
    if(!applying){
      const s=snap();if(s!==last&&host.navSame()){last=s;history.replaceState({s},'')}
      else if(s!==last){
        const e=history.state as Entry|null;
        if(e&&e.s===last)history.replaceState({s:last,v:lastV,y:y0},'');
        last=s;
        if(document.querySelector('#hosh')&&(history.state as Entry|null)?.ov)history.replaceState({s},'');else history.pushState({s},'');
      }
    }
    lastV=view();sync();return r
  });
  let own=false;
  addEventListener('popstate',(event: PopStateEvent)=>{
    const e=event.state as Entry|null;
    if(own){own=false;if(host.editing()&&e&&e.s===last){sync();return}}
    if(ovOpen()){ovClose();sync();return}
    const s=e?.s;if(!s||!e)return;
    const o=JSON.parse(s) as NavigationState;applying=true;
    try{host.restore(o);last=s;host.restoreView(e.v);host.getRender().call(window)}finally{applying=false}
    scrollTo(0,e.y||0);sync()
  });
  new MutationObserver(()=>{
    const now=ovOpen(),e=history.state as Entry|null;
    if(now&&!wasOv)history.pushState({ov:1},'');
    else if(!now&&wasOv&&e&&e.ov){own=true;history.back()}
    wasOv=now;sync()
  }).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden']});
  if(BB)BB.onClick(()=>{history.back()});
  sync();
}
