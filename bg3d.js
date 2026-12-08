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

  let day=false;
  function setTheme(mode){day=mode==='light';
    hemi.color.set(day?0xffffff:0x9fc4ff);hemi.groundColor.set(day?0xcfe0f5:0x0a1020);hemi.intensity=day?1.3:.8;
    for(const m of mats){m.opacity=day?.55:.78;m.emissiveIntensity=day?.06:.2}
    pm.color.set(day?0x4a78b8:0xcfe3ff);pm.opacity=day?.45:.7;
    l1.intensity=day?25:60;l2.intensity=day?22:50;l3.intensity=day?20:45}
  const onTheme=()=>setTheme(window.RPTheme?RPTheme.eff():'dark');
  addEventListener('rp-theme',onTheme);onTheme();

  let tx=0,ty=0,mx=0,my=0,sy=0;
  addEventListener('pointermove',e=>{tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5},{passive:true});
  addEventListener('scroll',()=>{sy=scrollY},{passive:true});
  // Телефонни қиялатиш билан чуқурлик (Telegram DeviceOrientation ёки браузер гироскопи)
  const tgw=window.Telegram&&Telegram.WebApp,html=document.documentElement;
  const tilt=(g,b)=>{tx=Math.max(-.5,Math.min(.5,g/60));ty=Math.max(-.5,Math.min(.5,(b-45)/90))};
  let gyro=false;
  try{if(tgw&&tgw.DeviceOrientation&&tgw.isVersionAtLeast&&tgw.isVersionAtLeast('8.0')){
    tgw.onEvent('deviceOrientationChanged',()=>{const d=tgw.DeviceOrientation;if(d.gamma!=null){gyro=true;tilt(d.gamma*180/Math.PI,d.beta*180/Math.PI)}});
    tgw.DeviceOrientation.start({refresh_rate:60,need_absolute:false})}}catch{}
  addEventListener('deviceorientation',e=>{if(e.gamma!=null){gyro=true;tilt(e.gamma,e.beta)}},{passive:true});

  function size(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
  new ResizeObserver(size).observe(canvas);size();

  const t0=performance.now();let run=true,raf=0,dead=false;
  function frame(now){
    if(dead)return;
    const t=(now-t0)/1000;mx+=(tx-mx)*.04;my+=(ty-my)*.04;
    html.style.setProperty('--gx',(mx*2).toFixed(3));html.style.setProperty('--gy',(my*2).toFixed(3));
    cam.position.x=mx*3;cam.position.y=-my*2-sy*.004;cam.lookAt(0,-sy*.004,0);
    for(const o of items){
      o.m.rotation.x+=o.sp.x*.01;o.m.rotation.y+=o.sp.y*.01;o.m.rotation.z+=o.sp.z*.01;
      o.m.position.y=o.y0+Math.sin(t*.5+o.ph)*o.amp;
      o.m.position.x=o.x0+Math.cos(t*.3+o.ph)*o.amp*.6;
    }
    dust.rotation.y=t*.01;dust.position.y=Math.sin(t*.2)*.4;
    l1.position.set(Math.sin(t*.4)*12,Math.cos(t*.3)*7,4);
    l2.position.set(Math.cos(t*.35)*12,Math.sin(t*.45)*7,3);
    l3.position.set(Math.sin(t*.25+2)*10,Math.cos(t*.5)*8,6);
    renderer.render(scene,cam);
    if(run&&!reduce)raf=requestAnimationFrame(frame)}
  raf=requestAnimationFrame(frame);
  document.addEventListener('visibilitychange',()=>{run=!document.hidden;if(run&&!reduce&&!dead)raf=requestAnimationFrame(frame)});
  return{stop(){dead=true;run=false;removeEventListener('rp-theme',onTheme);cancelAnimationFrame(raf);renderer.dispose()}};
}
