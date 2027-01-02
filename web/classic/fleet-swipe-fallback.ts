// BEGIN PART fallback-fleet-driver-shortcut
document.addEventListener('click',e=>{const st=(e.target as HTMLElement).closest&&(e.target as HTMLElement).closest('.cv-hero .cv-st.on');if(!st)return;const b=st.closest('.cv-hero')!.querySelector<HTMLElement>('[data-dopen]');if(b)b.click()});
// END PART fallback-fleet-driver-shortcut
// BEGIN PART fallback-fleet-scroll
let fleetTouch=false,fleetT=0,restoreVehicle:string|null=null;
const fleetStep=(w:HTMLElement)=>w.children.length>1?(w.children[1] as HTMLElement).offsetLeft-(w.children[0] as HTMLElement).offsetLeft:0;
const fleetIdx=(w:HTMLElement)=>{const s=fleetStep(w);return s?Math.max(0,Math.min(w.children.length-1,Math.round(w.scrollLeft/s))):0};
function fleetGo(w:HTMLElement,i:number){const c=w.children[i];if(!c)return;const a=w.getBoundingClientRect(),b=c.getBoundingClientRect();w.scrollTo({left:w.scrollLeft+b.left-a.left-(a.width-b.width)/2,behavior:'instant'})}
function fleetLoop(w:HTMLElement|null){if(!w||!w.isConnected||!(w.firstElementChild as HTMLElement|null)?.dataset.loop)return;const C=w.children as HTMLCollectionOf<HTMLElement>,i=fleetIdx(w),n=C.length,k=i===0?n-2:i===n-1?1:-1;if(k>0)w.scrollTo({left:w.scrollLeft+C[k].offsetLeft-C[i].offsetLeft,behavior:'instant'})}
function fleetPosition(){const w=document.querySelector<HTMLElement>('#app .k1sw.fleet');return w&&w.children.length?w.children[fleetIdx(w)].querySelector<HTMLElement>('[data-vopen]')?.dataset.vopen||null:null}
function restoreFleet(id:string|null){const w=document.querySelector<HTMLElement>('#app .k1sw.fleet');if(!w)return;const L=[...w.children] as HTMLElement[],i=L.findIndex(x=>!x.dataset.loop&&x.querySelector<HTMLElement>('[data-vopen]')?.dataset.vopen===id),k=i<0?L.findIndex(x=>!x.dataset.loop):i;if(k>0)fleetGo(w,k);if(k>=0)fleetDots(w)}
function fleetDots(w:HTMLElement){const d=w.nextElementSibling;if(!d||!d.classList.contains('k1dots'))return;const n=w.children.length,m=d.children.length,i=(w.firstElementChild as HTMLElement).dataset.loop?(fleetIdx(w)-1+m)%m:Math.round(w.scrollLeft/Math.max(1,w.scrollWidth-w.clientWidth)*(n-1));[...d.children].forEach((x,j)=>x.classList.toggle('on',j===i))}
document.addEventListener('touchstart',e=>{const w=(e.target as HTMLElement).closest?.<HTMLElement>('.k1sw.fleet');fleetTouch=!!w;if(w&&(e as TouchEvent).touches.length===1)fleetLoop(w)},{passive:true});
for(const t of['touchend','touchcancel'])document.addEventListener(t,e=>{if(!fleetTouch||(e as TouchEvent).touches.length)return;fleetTouch=false;fleetSoon(document.querySelector<HTMLElement>('#app .k1sw.fleet'))},{passive:true});
function fleetSoon(w:HTMLElement|null){clearTimeout(fleetT);fleetT=setTimeout(()=>{if(!fleetTouch)fleetLoop(w)},140)}
document.addEventListener('scroll',e=>{const w=e.target as HTMLElement|null;if(!w||!w.matches||!w.matches('[data-k1sw]'))return;fleetDots(w);if(w.classList.contains('fleet'))fleetSoon(w)},true);
// END PART fallback-fleet-scroll