// Rental Pro — иловадаги жонли 3D фон: сузиб юрувчи рангли шакллар ва зарралар
import * as THREE from './vendor/three.module.min.js';

export function startBg(canvas){
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small=innerWidth<700;
  const renderer=new THREE.WebGLRenderer({canvas,antialias:!small,alpha:true,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,small?1.5:2));
  const scene=new THREE.Scene();
  const cam=new THREE.PerspectiveCamera(45,1,0.1,100);cam.position.set(0,0,18);

  const hemi=new THREE.HemisphereLight(0xffffff,0x223355,1);scene.add(hemi);
  const l1=new THREE.PointLight(0x5fc2ff,60,40,1.5),l2=new THREE.PointLight(0xffb85c,50,40,1.5),l3=new THREE.PointLight(0x9a7bff,45,40,1.5);
  scene.add(l1,l2,l3);

  const PAL=[0x2f9be0,0xd9ad58,0x42c78f,0x8a6cff,0xff7a8a,0x5fe0e0];
  const geos=[new THREE.IcosahedronGeometry(1,0),new THREE.OctahedronGeometry(1.1,0),new THREE.TorusGeometry(.9,.32,16,40),new THREE.TorusKnotGeometry(.7,.22,80,12),new THREE.BoxGeometry(1.4,1.4,1.4),new THREE.DodecahedronGeometry(1,0)];
  const rnd=(a,b)=>a+Math.random()*(b-a);
  const lowEnd=(navigator.hardwareConcurrency||4)<=4||small;
  const items=[],N=lowEnd?10:16,mats=[];
  for(let i=0;i<N;i++){
    const col=PAL[i%PAL.length];
    const mat=new THREE.MeshStandardMaterial({color:col,metalness:.45,roughness:.28,transparent:true,opacity:.8,emissive:col,emissiveIntensity:.18});
    mats.push(mat);
    const m=new THREE.Mesh(geos[i%geos.length],mat);
    const side=i%2?1:-1,sc=rnd(.5,1.5);
    const wide=innerWidth/innerHeight>1;m.position.set(side*(wide?rnd(5,18):rnd(1.5,5.5)),rnd(-9,9),rnd(-14,-3));
    m.scale.setScalar(sc);
    m.rotation.set(rnd(0,6),rnd(0,6),rnd(0,6));
    scene.add(m);
    items.push({m,sp:new THREE.Vector3(rnd(-.3,.3),rnd(-.3,.3),rnd(-.3,.3)),ph:rnd(0,6.28),amp:rnd(.4,1.2),y0:m.position.y,x0:m.position.x,depth:m.position.z});
  }
  // Ёруғ зарралар
  const pg=new THREE.BufferGeometry(),pp=[];for(let i=0;i<(small?120:260);i++)pp.push(rnd(-26,26),rnd(-16,16),rnd(-20,4));
  pg.setAttribute('position',new THREE.Float32BufferAttribute(pp,3));
  const pm=new THREE.PointsMaterial({color:0xcfe3ff,size:.09,transparent:true,opacity:.7,depthWrite:false});
  const dust=new THREE.Points(pg,pm);scene.add(dust);

  // ===== 5D қатлам: туннель ҳалқалари, марказий кристалл, оқувчи зарралар, босганда портлаш =====
  const ADD=THREE.AdditiveBlending;
  const rings=[],RN=small?10:16,ringGeo=new THREE.TorusGeometry(7,.035,6,96);
  for(let i=0;i<RN;i++){
    const mt=new THREE.MeshBasicMaterial({color:PAL[i%PAL.length],transparent:true,opacity:.5,blending:ADD,depthWrite:false});
    const r=new THREE.Mesh(ringGeo,mt);r.position.z=-i*(60/RN)-2;r.rotation.z=rnd(0,6.28);r.scale.setScalar(rnd(.8,1.5));
    scene.add(r);rings.push({r,mt,sp:rnd(-.25,.25)})}
  const core=new THREE.Group();core.position.set(0,0,-22);
  const coreW=new THREE.Mesh(new THREE.IcosahedronGeometry(5,1),new THREE.MeshBasicMaterial({color:0x7fd0ff,wireframe:true,transparent:true,opacity:.22,blending:ADD,depthWrite:false}));
  const coreK=new THREE.Mesh(new THREE.TorusKnotGeometry(2.2,.5,140,14,2,3),new THREE.MeshBasicMaterial({color:0xffc86a,wireframe:true,transparent:true,opacity:.28,blending:ADD,depthWrite:false}));
  core.add(coreW,coreK);scene.add(core);
  // оқувчи рангли зарралар
  const FN=small?160:360,fp=new Float32Array(FN*3),fc=new Float32Array(FN*3),fv=[];
  const tc=new THREE.Color();
  for(let i=0;i<FN;i++){fp[i*3]=rnd(-14,14);fp[i*3+1]=rnd(-10,10);fp[i*3+2]=rnd(-50,6);fv.push(rnd(.6,2.2));tc.setHex(PAL[i%PAL.length]);fc.set([tc.r,tc.g,tc.b],i*3)}
  const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.BufferAttribute(fp,3));fg.setAttribute('color',new THREE.BufferAttribute(fc,3));
  const fm=new THREE.PointsMaterial({size:.12,vertexColors:true,transparent:true,opacity:.9,blending:ADD,depthWrite:false});
  const flow=new THREE.Points(fg,fm);scene.add(flow);
  // босганда портлаш
  const BN=60,bp=new Float32Array(BN*3),bv=[],bg=new THREE.BufferGeometry();
  for(let i=0;i<BN;i++){bp[i*3+2]=999;bv.push(new THREE.Vector3())}
  bg.setAttribute('position',new THREE.BufferAttribute(bp,3));
  const bm=new THREE.PointsMaterial({size:.28,color:0xffe9a8,transparent:true,opacity:1,blending:ADD,depthWrite:false});
  const burst=new THREE.Points(bg,bm);scene.add(burst);let bt=0;
  addEventListener('pointerdown',e=>{
    const x=(e.clientX/innerWidth-.5)*12,y=-(e.clientY/innerHeight-.5)*8;
    for(let i=0;i<BN;i++){bp[i*3]=x;bp[i*3+1]=y;bp[i*3+2]=2;bv[i].set(rnd(-1,1),rnd(-1,1),rnd(-.4,.4)).normalize().multiplyScalar(rnd(.04,.16))}
    bg.attributes.position.needsUpdate=true;bt=1},{passive:true});
  let lastSy=0,warp=0;

  let day=false;
  function setTheme(mode){day=mode==='light';
    hemi.color.set(day?0xffffff:0x9fc4ff);hemi.groundColor.set(day?0xcfe0f5:0x0a1020);hemi.intensity=day?1.3:.8;
    for(const m of mats){m.opacity=day?.55:.78;m.emissiveIntensity=day?.06:.2}
    const bl=day?THREE.NormalBlending:ADD,DPAL=[0x0b6fd1,0xb8741a,0x0a9c64,0x6a3fe0,0xe0345a,0x0aa3b0];
    rings.forEach((o,i)=>{o.mt.blending=bl;o.mt.color.setHex((day?DPAL:PAL)[i%6]);o.mt.needsUpdate=true});
    for(const m of [coreW.material,coreK.material,fm,bm]){m.blending=bl;m.needsUpdate=true}
    coreW.material.color.setHex(day?0x0b4fa8:0x7fd0ff);coreK.material.color.setHex(day?0xc0560a:0xffc86a);coreK.material.opacity=day?.55:.28;
    for(let i=0;i<FN;i++){tc.setHex((day?DPAL:PAL)[i%6]);fc.set([tc.r,tc.g,tc.b],i*3)}fg.attributes.color.needsUpdate=true;fm.size=day?.16:.12;
    fm.opacity=day?.85:.9;coreW.material.opacity=day?.5:.22;pm.color.set(day?0x4a78b8:0xcfe3ff);pm.opacity=day?.45:.7;
    l1.intensity=day?25:60;l2.intensity=day?22:50;l3.intensity=day?20:45}
  const onTheme=()=>setTheme(window.RPTheme?RPTheme.eff():'dark');
  addEventListener('rp-theme',onTheme);onTheme();

  let tx=0,ty=0,mx=0,my=0,sy=0;
  addEventListener('pointermove',e=>{tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5},{passive:true});
  addEventListener('scroll',()=>{sy=scrollY},{passive:true});
  // Телефонни қиялатиш билан чуқурлик (Telegram DeviceOrientation ёки браузер гироскопи)
  const tgw=window.Telegram&&Telegram.WebApp,html=document.documentElement;
  let gx0=0,gy0=0;const tilt=(g,b)=>{const nx=Math.max(-.5,Math.min(.5,g/60)),ny=Math.max(-.5,Math.min(.5,(b-45)/90));gx0+=(nx-gx0)*.08;gy0+=(ny-gy0)*.08;if(Math.abs(gx0-tx)>.03)tx=gx0;if(Math.abs(gy0-ty)>.03)ty=gy0};
  let gyro=false;
  try{if(tgw&&tgw.DeviceOrientation&&tgw.isVersionAtLeast&&tgw.isVersionAtLeast('8.0')){
    tgw.onEvent('deviceOrientationChanged',()=>{const d=tgw.DeviceOrientation;if(d.gamma!=null){gyro=true;tilt(d.gamma*180/Math.PI,d.beta*180/Math.PI)}});
    tgw.DeviceOrientation.start({refresh_rate:60,need_absolute:false})}}catch{}
  addEventListener('deviceorientation',e=>{if(e.gamma!=null){gyro=true;tilt(e.gamma,e.beta)}},{passive:true});

  function size(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
  new ResizeObserver(size).observe(canvas);size();

  const t0=performance.now();let run=true,raf=0,dead=false,lgx=0,lgy=0,lfov=45,ssy=0;
  function frame(now){
    if(dead)return;
    const t=(now-t0)/1000;mx+=(tx-mx)*.03;my+=(ty-my)*.03;
    if(Math.abs(mx-lgx)>.004||Math.abs(my-lgy)>.004){lgx=mx;lgy=my;html.style.setProperty('--gx',(mx*2).toFixed(2));html.style.setProperty('--gy',(my*2).toFixed(2))}
    cam.position.x=mx*3;ssy+=(sy-ssy)*.05;cam.position.y=-my*2-ssy*.004;cam.lookAt(0,-ssy*.004,0);
    for(const o of items){
      o.m.rotation.x+=o.sp.x*.01;o.m.rotation.y+=o.sp.y*.01;o.m.rotation.z+=o.sp.z*.01;
      o.m.position.y=o.y0+Math.sin(t*.5+o.ph)*o.amp;
      o.m.position.x=o.x0+Math.cos(t*.3+o.ph)*o.amp*.6;
    }
    dust.rotation.y=t*.01;dust.position.y=Math.sin(t*.2)*.4;
    l1.position.set(Math.sin(t*.4)*12,Math.cos(t*.3)*7,4);
    l2.position.set(Math.cos(t*.35)*12,Math.sin(t*.45)*7,3);
    l3.position.set(Math.sin(t*.25+2)*10,Math.cos(t*.5)*8,6);
    // 5D: ҳалқалар туннели, кристалл, оқим, портлаш
    const dsy=Math.abs(sy-lastSy);lastSy=sy;warp+=(Math.min(dsy*.01,.6)-warp)*.03;
    const nf=45+warp*5;if(Math.abs(nf-lfov)>.05){lfov=nf;cam.fov=nf;cam.updateProjectionMatrix()}
    for(const o of rings){o.r.position.z+=.03+warp*.15;o.r.rotation.z+=o.sp*.01;if(o.r.position.z>8)o.r.position.z-=62;
      const d=Math.min(1,Math.max(0,(o.r.position.z+60)/40));o.mt.opacity=(day?.7:.55)*d*(1-Math.max(0,(o.r.position.z-2)/6))}
    core.rotation.x=t*.12+my*1.2;core.rotation.y=t*.17+mx*1.6;coreK.rotation.z=-t*.22;
    const pul=1+Math.sin(t*1.3)*.06;core.scale.setScalar(pul);
    const fa=fg.attributes.position.array;
    for(let i=0;i<FN;i++){fa[i*3+2]+=fv[i]*(.05+warp*.2);if(fa[i*3+2]>6){fa[i*3+2]=-50;fa[i*3]=rnd(-14,14);fa[i*3+1]=rnd(-10,10)}}
    fg.attributes.position.needsUpdate=true;
    if(bt>0){bt-=.02;for(let i=0;i<BN;i++){bp[i*3]+=bv[i].x;bp[i*3+1]+=bv[i].y;bp[i*3+2]+=bv[i].z}bg.attributes.position.needsUpdate=true;bm.opacity=Math.max(0,bt)}
    else if(bm.opacity>0){bm.opacity=0}
    renderer.render(scene,cam);
    if(run&&!reduce)raf=requestAnimationFrame(frame)}
  raf=requestAnimationFrame(frame);
  document.addEventListener('visibilitychange',()=>{run=!document.hidden;if(run&&!reduce&&!dead)raf=requestAnimationFrame(frame)});
  return{stop(){dead=true;run=false;removeEventListener('rp-theme',onTheme);cancelAnimationFrame(raf);renderer.dispose()}};
}
