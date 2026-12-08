// Rental Pro — 3D кеча шаҳри (бош саҳифа фони)
import * as THREE from './vendor/three.module.min.js';

export function startScene(canvas){
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  const scene=new THREE.Scene();
  scene.fog=new THREE.Fog(0x0a1630,26,70);
  const cam=new THREE.PerspectiveCamera(38,1,0.1,200);

  // Ёруғлик
  const hemi=new THREE.HemisphereLight(0x9fc4ff,0x0a1020,0.9);scene.add(hemi);
  const moon=new THREE.DirectionalLight(0xbfd8ff,1.1);moon.position.set(-12,22,10);scene.add(moon);
  const warm=new THREE.PointLight(0xffb85c,40,30,1.6);warm.position.set(0,6,0);scene.add(warm);

  // Ер
  const ground=new THREE.Mesh(new THREE.CircleGeometry(40,64),new THREE.MeshStandardMaterial({color:0x0e1d3a,roughness:.95}));
  ground.rotation.x=-Math.PI/2;scene.add(ground);
  const grid=new THREE.GridHelper(80,40,0x1f3b6e,0x14284d);grid.position.y=.01;grid.material.transparent=true;grid.material.opacity=.45;scene.add(grid);

  // Деразалар текстураси
  function windows(lit){
    const cells=[];for(let y=6;y<128;y+=12)for(let x=6;x<64;x+=14)cells.push([x,y,Math.random()<lit,Math.random()<.7]);
    const mk=day=>{const c=document.createElement('canvas');c.width=64;c.height=128;const g=c.getContext('2d');
      g.fillStyle=day?'#e9f0fb':'#16294d';g.fillRect(0,0,64,128);
      for(const[x,y,on,warmOn]of cells){g.fillStyle=on?(warmOn?(day?'#ffd98a':'#ffd27a'):(day?'#7fb8ea':'#9fd8ff')):(day?'#a9bddd':'#0c1a36');g.fillRect(x,y,8,7)}
      const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.magFilter=THREE.NearestFilter;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
    return{n:mk(0),d:mk(1)}}
  const city=new THREE.Group();scene.add(city);
  const rnd=(a,b)=>a+Math.random()*(b-a);
  const blocks=[],skins=[];
  for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
    if(Math.abs(i)<=1&&Math.abs(j)<=1)continue; // марказ — бизнинг бино учун
    if(Math.random()<.18)continue;
    const w=rnd(1.4,2.2),d=rnd(1.4,2.2),h=rnd(1.5,7)*(1-Math.hypot(i,j)/9)+1;
    const W=windows(.45),rp=Math.max(1,Math.round(h/2.5));W.n.repeat.set(1,rp);W.d.repeat.set(1,rp);const tex=W.n;
    const side=new THREE.MeshStandardMaterial({color:0x2a4a80,map:tex,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:.55,roughness:.6});
    const top=new THREE.MeshStandardMaterial({color:0x1b3463,roughness:.8});skins.push({side,top,W});
    const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),[side,side,top,top,side,side]);
    m.position.set(i*3.1+rnd(-.3,.3),h/2,j*3.1+rnd(-.3,.3));city.add(m);m.userData={h,d:.3+Math.hypot(i,j)*.13};blocks.push(m);
  }
  // Марказий бино — олтин
  const hero=new THREE.Group();city.add(hero);
  const HW=windows(.8);HW.n.repeat.set(2,4);HW.d.repeat.set(2,4);const htex=HW.n;
  const gold=new THREE.MeshStandardMaterial({color:0xd9ad58,map:htex,emissive:0xffc46b,emissiveMap:htex,emissiveIntensity:.9,metalness:.35,roughness:.35});
  const tower=new THREE.Mesh(new THREE.BoxGeometry(3,9,3),[gold,gold,new THREE.MeshStandardMaterial({color:0xf1d28c,metalness:.6,roughness:.25}),gold,gold,gold]);tower.position.y=4.5;hero.add(tower);
  const roof=new THREE.Mesh(new THREE.ConeGeometry(2.3,2.2,4),new THREE.MeshStandardMaterial({color:0xf1d28c,metalness:.7,roughness:.2,emissive:0x6b4a12,emissiveIntensity:.4}));roof.position.y=10.1;roof.rotation.y=Math.PI/4;hero.add(roof);
  // Калит белгиси (айланади)
  const key=new THREE.Group();const km=new THREE.MeshStandardMaterial({color:0x5fc2ff,emissive:0x2f9be0,emissiveIntensity:1.2,metalness:.5,roughness:.3});
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.6,.17,16,40),km);ring.position.x=-.7;key.add(ring);
  const shaft=new THREE.Mesh(new THREE.BoxGeometry(1.6,.22,.22),km);shaft.position.x=.6;key.add(shaft);
  for(const x of[.9,1.25]){const tooth=new THREE.Mesh(new THREE.BoxGeometry(.18,.4,.22),km);tooth.position.set(x,-.25,0);key.add(tooth)}
  key.position.y=13;hero.add(key);

  // Машиналар — марказ атрофида айланади
  const cars=[];
  function car(color,r,speed,phase){const g=new THREE.Group();
    const body=new THREE.Mesh(new THREE.BoxGeometry(1.1,.35,.55),new THREE.MeshStandardMaterial({color,metalness:.5,roughness:.35}));body.position.y=.3;g.add(body);
    const cab=new THREE.Mesh(new THREE.BoxGeometry(.55,.28,.48),new THREE.MeshStandardMaterial({color:0x0b1530,metalness:.8,roughness:.1}));cab.position.set(-.05,.6,0);g.add(cab);
    const head=new THREE.PointLight(0xfff1c2,3,4,2);head.position.set(.7,.35,0);g.add(head);
    scene.add(g);cars.push({g,r,speed,phase})}
  car(0xffffff,5.2,.32,0);car(0xc9363e,5.2,.32,Math.PI);car(0x2f9be0,7.4,-.22,1.3);

  // Юлдузлар
  const sg=new THREE.BufferGeometry(),sp=[];for(let i=0;i<500;i++){const a=Math.random()*Math.PI*2,e=rnd(.15,1.2),R=rnd(60,90);sp.push(Math.cos(a)*R*Math.cos(e),Math.sin(e)*R,Math.sin(a)*R*Math.cos(e))}
  sg.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));const stars=new THREE.Points(sg,new THREE.PointsMaterial({color:0xcfe3ff,size:.35,sizeAttenuation:true}));scene.add(stars);

  // Сичқонча / бармоқ параллакси
  let mx=0,my=0,tx=0,ty=0;
  addEventListener('pointermove',e=>{tx=(e.clientX/innerWidth-.5);ty=(e.clientY/innerHeight-.5)},{passive:true});
  addEventListener('deviceorientation',e=>{if(e.gamma!=null){tx=Math.max(-.5,Math.min(.5,e.gamma/60));ty=Math.max(-.5,Math.min(.5,(e.beta-45)/90))}},{passive:true});

  // Кун / тун режими
  let warmBase=36,dead=false;
  function setTheme(mode){if(dead)return;const day=mode==='light';
    scene.fog.color.set(day?0xb4d7f8:0x0a1630);scene.fog.near=day?30:26;scene.fog.far=day?72:70;
    hemi.color.set(day?0xffffff:0x9fc4ff);hemi.groundColor.set(day?0xbcd2ee:0x0a1020);hemi.intensity=day?1.15:.9;
    moon.color.set(day?0xfff1d0:0xbfd8ff);moon.intensity=day?2.2:1.1;moon.position.set(day?14:-12,22,10);
    warmBase=day?6:36;
    ground.material.color.set(day?0xcfe2f8:0x0e1d3a);grid.material.opacity=day?0:.45;
    for(const k of skins){const m=day?k.W.d:k.W.n;k.side.map=m;k.side.emissiveMap=m;k.side.color.set(day?0xffffff:0x2a4a80);k.side.emissiveIntensity=day?.1:.55;k.top.color.set(day?0xc5d6ef:0x1b3463);k.side.needsUpdate=true}
    const hm=day?HW.d:HW.n;gold.map=hm;gold.emissiveMap=hm;gold.emissiveIntensity=day?.3:.9;gold.needsUpdate=true;
    stars.visible=!day}
  const onTheme=()=>setTheme(window.RPTheme?RPTheme.eff():'dark');
  addEventListener('rp-theme',onTheme);onTheme();

  function size(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<700?50:36;if(w>=900)cam.setViewOffset(w,h,-w*.2,0,w,h);else cam.clearViewOffset();cam.updateProjectionMatrix()}
  new ResizeObserver(size).observe(canvas);size();

  let t0=performance.now(),run=true,raf=0;
  function frame(now){
    const t=(now-t0)/1000;mx+=(tx-mx)*.05;my+=(ty-my)*.05;
    const ik=reduce?1:Math.min(1,t/3.6),ke=1-Math.pow(1-ik,3),ez=u=>1-Math.pow(1-Math.max(0,Math.min(1,u)),3);
    const a=(reduce?0:t*.06)+mx*.8+(1-ke)*1.5,sm=canvas.clientWidth<700,R=(sm?44:31)*(1+(1-ke)*.7);
    cam.position.set(Math.sin(a)*R,(sm?17:14)+my*-5+(1-ke)*10,Math.cos(a)*R);
    if(!reduce&&ik<1||t<4.5){for(const b of blocks){const s=reduce?1:Math.max(.001,ez((t-b.userData.d)/1.3));b.scale.y=s;b.position.y=b.userData.h/2*s}
      hero.scale.y=reduce?1:Math.max(.001,ez((t-.1)/1.9))}cam.lookAt(0,sm?-4:5,0);
    key.rotation.y=t*1.2;key.position.y=13+Math.sin(t*1.6)*.35;
    warm.intensity=warmBase+Math.sin(t*2)*warmBase*.16;
    for(const c of cars){c.g.scale.setScalar(Math.max(.001,ke));const ang=c.phase+t*c.speed;c.g.position.set(Math.cos(ang)*c.r,0,Math.sin(ang)*c.r);c.g.rotation.y=-ang+(c.speed>0?-Math.PI/2:Math.PI/2)}
    renderer.render(scene,cam);if(run&&!reduce)raf=requestAnimationFrame(frame)}
  raf=requestAnimationFrame(frame);
  document.addEventListener('visibilitychange',()=>{run=!document.hidden;if(run&&!reduce)raf=requestAnimationFrame(frame)});
  return{stop(){dead=true;run=false;removeEventListener('rp-theme',onTheme);cancelAnimationFrame(raf);renderer.dispose()}};
}
