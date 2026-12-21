import * as T from './three/three.module.min.js';

import {countryside} from './countryside.js';
import {fleet} from './fleet.js';
import {createHerd} from './herd.js';
import {anchors, deviceIcon, instruments, routes} from './network.js';

// All distances in the little model use the same ground plane (x, z).
const TAU = Math.PI * 2;
const view = { yaw: .4, rise: .53, width: 25.1, center: .88 };
// Spread the buttons around the silhouette in the initial phone view.
// Switch back to projected positions as soon as the visitor rotates or zooms.
const phoneLayout={
  satellite:[.22,.08],camera:[.12,.32], probe:[.36,.18], tractor:[.54,.15], drone:[.78,.26],
  cart:[.30,.43], dog:[.9,.54], collar:[.21,.78], scale:[.43,.88], server:[.76,.84],
};
const framing = a => 14.85 + 3.35 * Math.sin(a)**2 + .55 * Math.abs(Math.sin(a*2));
const stops = {
  robot: ['Роботы',0,1,.6,.24],
  shift: ['Смена',-3,4.5,-3.2,-.2],
  herd:   ['Стадо',    -4.1, 1.1, 4.1, .21],
  feed:   ['Корма',    -7.1, 4.25,-2.9, .74],
  fields: ['Поля',      5.65, .65,-3.3, .56],
  gates:  ['Весовая',   3.41, .32, 4.8, .26],
  books:  ['Лаборатория',      7.6, 2.65, 3.53, .38],
};

// Batch all stationary parts by geometry. A fence post or a clump of wheat
// adds an instance, not a material, texture or draw call.
function farm(scene) {
  let seed = 6123;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const pick = palette => palette[Math.floor(rand() * palette.length)];
  const cube = new T.BoxGeometry(), round = new T.SphereGeometry(1, 12, 8);
  const pole = new T.CylinderGeometry(1, 1, 1, 28);
  const crown = new T.CylinderGeometry(.08, 1, 1, 24);
  const gable = new T.CylinderGeometry(1, 1, 1, 3);
  const material = new T.MeshStandardMaterial({roughness: .89});
  const dummy = new T.Object3D();
  let basis = new T.Matrix4();
  const batches = new Map(), mobile=new Map(), updates=[];
  let pivot=null;
  function attach(node){
    pivot=node;
    basis.identity();
  }
  const move = (x,y,z,angle=0) => {
    basis = new T.Matrix4().makeRotationY(angle).setPosition(x,y,z);
  };
  function part(shape, color, x,y,z, w,h,d, rx=0,ry=0,rz=0) {
    dummy.position.set(x,y,z);
    dummy.rotation.set(rx,ry,rz);
    dummy.scale.set(w,h,d);
    dummy.updateMatrix();
    const buffer=pivot?mobile:batches;
    if (!buffer.has(shape)) buffer.set(shape, []);
    buffer.get(shape).push([dummy.matrix.clone().premultiply(basis), color, pivot]);
  }
  const box = (...args) => part(cube, ...args);
  const blob = (...args) => part(round, ...args);
  const cyl = (color,x,y,z,r,h,rx=0,rz=0) => part(pole,color,x,y,z,r,h,r,rx,0,rz);
  const cream = 0xfff4d7, ink = 0x243838, metal = 0x647776, dark = 0x29483f;
  const plaster = 0xffecd0, tile = 0xb94b2f, fence = 0xffe6b7;
  const shades = [];
  const shade = (x,z,w,d) => shades.push([x,z,w,d]);

  countryside(scene,{rand,pick,shade,part,cyl});

  // Timber barn with a pair of sliding doors, glazing and standing seams.
  function roof(width,depth,y,rise,paint) {
    const angle = Math.atan2(rise,width/2), run=Math.hypot(width/2,rise);
    part(gable,paint===tile?plaster:0xa33925,0,y+rise/3,0,width/Math.sqrt(3),depth,2*rise/3,-Math.PI/2);
    for(const side of [-1,1]) {
      const x=side*width/4, rr=-angle*side;
      box(paint,x,y+rise/2,0,run+.34,.135,depth+.39,0,0,rr);
      for(const end of [-1,1])box(cream,x,y+rise/2,end*(depth/2+.21),run+.39,.132,.088,0,0,rr);
      for(let j=-depth/2;j<=depth/2;j+=.42)
        box(paint===tile?0xda6944:0x597072,x,y+rise/2+.082,j,run+.27,.044,.042,0,0,rr);
    }
    cyl(paint,0,y+rise+.074,0,.097,depth+.55,Math.PI/2);
  }
  move(-3.12,0,-3.1);
  shade(-3.12,-3.1,7.55,7.25);
  box(0xa93320,0,1.25,0,4.16,2.5,4.53);
  for(let i=-1.98;i<2.04;i+=.155){
    const tint=pick([0x9c3220,0xb64025,0xca5230,0xab3124]);
    for(const s of [-1,1])box(tint,i,1.22,s*2.267,.141,2.42,.022);
  }
  roof(4.16,4.53,2.50,1.36,0x293d44);
  for(const side of [-1,1]) {
    for(let j=-2;j<2.21;j+=.22)box(0xcc5739,side*2.096,1.22,j,.052,2.4,.048);
    for(const end of [-1,1])box(cream,side*2.075,1.23,end*2.258,.15,2.46,.15);
    box(cream,side*2.136,.13,0,.063,.22,4.48);
    for(let j=-1.54;j<1.65;j+=1.035) {
      box(cream,side*2.138,1.47,j,.075,.88,.70);
      box(ink,side*2.178,1.47,j,.046,.72,.55);
      box(cream,side*2.22,1.47,j,.028,.72,.044);
      box(cream,side*2.22,1.47,j,.028,.045,.55);
    }
    box(cream,0,2.36,side*2.30,4.24,.136,.096);
    box(cream,0,2.96,side*2.30,1,.75,.09);
    box(ink,0,2.96,side*2.358,.82,.59,.05);
    box(cream,0,2.96,side*2.402,.048,.6,.047);
    box(cream,0,2.96,side*2.402,.83,.05,.047);
    box(cream,0,1.06,side*2.30,2.46,2.12,.085);
    for(const k of [-1,1]) {
      box(0x953020,k*.56,1,side*2.355,1.04,1.95,.063);
      for(const direction of [-1,1])box(cream,k*.56,1,side*2.41,.064,2.16,.063,0,0,direction*.48);
    }
  }
  box(cream,0,4.02,0,.86,.84,.86);
  for(let i=-.17;i<.21;i+=.18) {
    box(dark,0,4.1+i,.434,.61,.08,.02);
    box(dark,.434,4.1+i,0,.02,.08,.61);
  }
  part(new T.ConeGeometry(.84,.64,4),tile,0,4.72,0,1,1,1,0,Math.PI/4);
  cyl(ink,0,5.24,0,.028,.54);
  box(ink,0,5.46,0,.72,.04,.04);
  box(ink,.26,5.46,0,.16,.21,.045);
  move(0,0,0);
  for(const [x,z,h] of [[-6.92,-4.56,4.4],[-7.16,-2.25,3.56]]) {
    shade(x,z,3.6,3.6);
    cyl(0xb7c4c0,x,h/2,z,.982,h);
    for(let i=.17;i<h;i+=.12)cyl(0x899f9b,x,i,z,.99,.02);
    for(let i=.13;i<h;i+=.48)cyl(0xb5bfbc,x,i,z,.997,.047);
    cyl(metal,x,h,z,1.075,.12);
    part(crown,0xb6c8ca,x,h+.31,z,1.09,.57,1.09);
    cyl(cream,x,h+.64,z,.17,.19);
    for(const side of [-1,1])cyl(metal,x+side*.165,h/2,z+1.01,.028,h);
    for(let j=.19;j<h;j+=.245)box(metal,x,j,z+1.016,.36,.038,.04);
  }

  // Round bales along the edge of the yard.
  for(const [x,z] of [[-.38,-1.01],[.49,-1.05],[1.32,-1.03],[-.13,-1.87],[.79,-1.9]]) {
    cyl(0xf4c252,x,.451,z,.433,.80,0,Math.PI/2);
    for(const sign of [-1,1])cyl(0xdca23c,x+sign*.224,.451,z,.449,.053,0,Math.PI/2);
    cyl(0xde9e33,x+.41,.45,z,.185,.024,0,Math.PI/2);
  }

  // Truck scale, rising barrier and accounts office.
  box(metal,3.42,.054,3.54,1.52,.075,3.69);
  for(let i=-1.57;i<=1.57;i+=.182)box(0xabbaba,3.42,.093,3.54+i,1.35,.026,.153);
  for(const side of [-1,1]) {
    box(0xf6b626,3.42+side*.69,.13,3.54,.093,.12,3.51);
    box(0xb62e24,3.42+side*1.01,.49,5.79,.19,.96,.22);
    box(cream,3.42+side*1.01,.85,5.79,.2,.156,.23);
  }
  for(let j=0;j<9;j++)box(j%2?0xe34426:cream,2.55+.22*j,1.04,5.79,.221,.137,.105);
  move(7.60,0,3.53);
  shade(7.60,3.53,5.8,4.9);
  box(plaster,0,.895,0,3.28,1.79,2.43);
  roof(3.28,2.43,1.79,.86,tile);
  box(0xc99f77,1.04,2.26,-.6,.37,1.2,.42);
  box(tile,1.04,2.87,-.6,.46,.13,.5);
  box(dark,0,.658,1.236,.618,1.32,.08);
  box(0xffdc79,.2,.62,1.301,.08,.076,.069);
  for(const sign of [-1,1]){
    box(0x386367,sign*1,1,1.232,.67,.735,.07);
    box(cream,sign*1,1,1.29,.061,.75,.05);
    box(cream,sign*1,.61,1.29,.82,.105,.19);
    box(0x386367,sign*1.657,1,0,.09,.82,1.58);
    for(const j of [-.47,0,.47])box(cream,sign*1.714,1,j,.04,.83,.062);
  }
  box(0xcabda3,0,.073,1.51,1.1,.146,.51);
  move(0,0,0);
  for(let j=0;j<9;j++)box(0xbda577,4.56+.388*j,.021,5.44,.34,.042,.7);

  function rail(x,z,length,angle=0) {
    move(x,0,z,angle);
    const span = Math.ceil(length/1.49);
    for(let i=0;i<=span;i++)box(fence,length*i/span,.387,0,.111,.776,.108);
    for(const y of [.292,.61])box(fence,length*.5,y,0,length,.11,.074);
    move(0,0,0);
  }
  rail(-8.68,1.78,9.89); rail(-8.68,6.23,9.89);
  rail(-8.68,1.78,4.45,-Math.PI/2); rail(1.21,1.78,4.45,-Math.PI/2);
  rail(4.68,6.43,3.21);
  const animateHerd=createHerd(scene,shade);
  const shadow=(body,w,d)=>shades.push([0,0,w,d,body]);
  const vehicles=fleet({attach,move,part,box,blob,cyl,shade,shadow});
  instruments({move,box,cyl,blob,shade});
  move(0,0,0);

  // Covered crop rows.
  move(8.5,0,-3.2);
  const arch = new T.CylinderGeometry(1,1,1,24,1,false,-Math.PI/2,Math.PI);
  part(arch,0xbddad3,0,.53,0,.96,4.9,.95,-Math.PI/2);
  box(0x9dbab4,0,.265,0,1.92,.53,4.9);
  for(let k=0;k<=7;k++)part(arch,cream,0,.53,-2.45+k*.7,.98,.05,.97,-Math.PI/2);
  box(ink,0,.46,2.46,.58,.92,.05);
  move(0,0,0);

  // The hub and blades form one moving part. Only the fixed structures
  // cast into the baked directional shadow map.
  const rotor = new T.Group();
  rotor.position.set(.84,4.51,-5.15);
  const mast = new T.CylinderGeometry(.113,.265,4.5,12);
  part(mast,cream,.84,2.25,-5.71,1,1,1);
  box(cream,.84,4.51,-5.66,.46,.43,1.01);
  cyl(tile,.84,4.51,-5.12,.218,.208,Math.PI/2);
  const wing = new T.CylinderGeometry(.039,.148,2.02,6);
  const wingPaint = new T.MeshStandardMaterial({color:0xffffed,roughness:.88});
  for(let j=0;j<3;j++){
    const blade = new T.Mesh(wing, wingPaint);
    blade.rotation.z=TAU*j/3;
    blade.position.set(-Math.sin(blade.rotation.z)*1.037,Math.cos(blade.rotation.z)*1.037,0);
    rotor.add(blade);
  }
  scene.add(rotor);
  const glass=new T.MeshStandardMaterial({roughness:.23,transparent:true,opacity:.48,depthWrite:false,side:T.DoubleSide});
  for(const group of [batches,mobile])for(const [shape, parts] of group) {
    const window=shape.userData.glass;
    const geometry = new T.InstancedMesh(shape,window?glass:material,parts.length);
    parts.forEach(([matrix,color],i)=>{
      geometry.setMatrixAt(i,matrix);
      geometry.setColorAt(i,new T.Color(color));
    });
    geometry.castShadow = !window && group===batches;
    geometry.receiveShadow = !window;
    if(group===mobile){
      geometry.frustumCulled=false;
      geometry.instanceMatrix.setUsage(T.DynamicDrawUsage);
      const world=new T.Matrix4();
      updates.push(()=>{
        parts.forEach(([matrix,,node],i)=>geometry.setMatrixAt(i,world.multiplyMatrices(node.matrixWorld,matrix)));
        geometry.instanceMatrix.needsUpdate=true;
      });
    }
    scene.add(geometry);
  }

  // Soft contact occlusion on the grass and beneath the footprint.
  const blur = document.createElement('canvas');
  blur.width = blur.height = 128;
  const ctx=blur.getContext('2d'), gradient = ctx.createRadialGradient(64,64,0,64,64,64);
  gradient.addColorStop(0,'rgba(255,255,255,.73)');
  gradient.addColorStop(.5,'rgba(255,255,255,.45)');
  gradient.addColorStop(1,'rgba(255,255,255,0)');
  ctx.fillStyle=gradient;
  ctx.fillRect(0,0,128,128);
  const aoMap = new T.CanvasTexture(blur);
  const ao = new T.MeshBasicMaterial({color:0x102213,map:aoMap,transparent:true,depthWrite:false,opacity:.67});
  const plane = new T.PlaneGeometry();
  const patches = new T.InstancedMesh(plane,ao,shades.length);
  shades.forEach(([x,z,w,d,body],i)=>{
    if(body){
      updates.push(()=>{
        dummy.rotation.set(-Math.PI/2,0,body.rotation.y);
        dummy.position.set(body.position.x,.052,body.position.z);
        dummy.scale.set(w,d,1);
        dummy.updateMatrix();
        patches.setMatrixAt(i,dummy.matrix);
        patches.instanceMatrix.needsUpdate=true;
      });
      return;
    }
    dummy.rotation.set(-Math.PI/2,0,0);
    dummy.position.set(x,.052,z);
    dummy.scale.set(w,d,1);
    dummy.updateMatrix();
    patches.setMatrixAt(i,dummy.matrix);
  });
  scene.add(patches);
  const contact = new T.Mesh(plane,ao);
  contact.position.set(0,-2.62,0);
  contact.scale.set(32,22,1);
  contact.rotation.x=-Math.PI/2;
  scene.add(contact);
  let time = 0;
  function animate(dt){
    time+=dt;
    rotor.rotation.z=time*.56;
    animateHerd(dt);
    vehicles.animate(time);
    for(const update of updates)update();
  }
  animate(0);
  return {animate,tips:vehicles.tips};
}

function createStage(host,canvas) {
  const options = {alpha:true,antialias:true,powerPreference:'low-power'};
  const context = canvas.getContext('webgl2',options);
  if(!context)throw new Error('WebGL 2 unavailable');
  const renderer = new T.WebGLRenderer({canvas,context,...options});
  const scene = new T.Scene();
  const light = new T.DirectionalLight(0xfff0ce, 3.42);
  light.position.set(-17,12,10);
  light.castShadow = true;
  light.shadow.mapSize.setScalar(host.clientWidth < 500 ? 1024 : 2048);
  Object.assign(light.shadow.camera,{left:-15,right:15,bottom:-15,top:15,near:.1,far:45});
  light.shadow.camera.updateProjectionMatrix();
  light.shadow.normalBias = .026;
  light.shadow.bias = -.00017;
  light.shadow.radius = 2;
  const rim=new T.DirectionalLight(0xffce70,.44);
  rim.position.set(6,5,-11);
  scene.add(light,rim,new T.HemisphereLight(0xc9e3ff,0xd6ac91,.78));
  renderer.toneMapping=T.NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  const {animate,tips} = farm(scene);
  function dispose() {
    scene.traverse(part=>{
      part.geometry?.dispose();
      part.material?.map?.dispose();
      part.material?.dispose();
      part.dispose?.();
    });
    renderer.dispose();
  }
  return {renderer,scene,animate,tips,dispose};
}

export function mount(host, onPick, devices) {
  const layer = document.createElement('div');
  if(getComputedStyle(host).position==='static')host.style.position='relative';
  const canvas=document.createElement('canvas');
  canvas.setAttribute('aria-hidden','true');
  layer.className='valley-stage';
  layer.append(canvas);
  host.append(layer);
  const camera = new T.OrthographicCamera(-1,1,1,-1,.1,100);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let motion=!reduce.matches, visible=false, dragging=null, frame=0, lastDraw=0, lastTick=0;
  let width=0,height=0, selected='herd', yaw=view.yaw, targetYaw=yaw;
  const center=new T.Vector3(), aim=new T.Vector3();
  let zoom=1,targetZoom=1;
  let stage, disposed=false, entry=1;
  function approach(value){
    const t=motion?value:1;
    if(!stage||t===entry)return;
    entry=t;cameraPosition();request();
  }
  let device=null, partner=null, mode='local', offline=false;
  const drawRoutes=routes(layer);
  const nodes={...stops,cloud:['Облако',0,0,0]};
  for(const [id,coords] of Object.entries(anchors)){
    nodes[id]=[id==='server'?'Сервер':devices[id][0],...coords];
  }
  const tags = Object.entries(nodes).map(([id,[label,x,y,z]])=>{
    const tag=document.createElement('button');
    const line=document.createElement('span');
    line.className='valley-line';
    line.setAttribute('aria-hidden','true');
    tag.className='valley-tag';
    tag.dataset.node=id;
    if(id==='server'||id==='cloud'){
      tag.classList.add('hub');
      tag.title='Где разместить сервер?';
    }
    tag.type='button';
    tag.textContent=label;
    if(devices[id]){
      tag.classList.add('node-pin');
      tag.setAttribute('aria-label',label);
      tag.title=label;
      tag.innerHTML=deviceIcon(id);
    }
    tag.addEventListener('click',()=>onPick?.(id));
    layer.append(line,tag);
    return {id,tag,line,position:new T.Vector3(x,y,z)};
  });

  const tip=new T.Vector3();
  const sensor=id=>stage?.tips[id==='robot'?'cart':id];
  let points={};
  function link(pin){
    const {line,id}=pin;
    const point=points[id];
    const moving=sensor(id);
    if(moving){
      tip.setFromMatrixPosition(moving.matrixWorld).project(camera);
      point.x=(tip.x+1)*width/2;
      point.y=(1-tip.y)*height/2;
    }
    if(pin.line.hidden)return;
    const dx=pin.cx-point.x,dy=pin.cy-point.y;
    line.style.height=Math.hypot(dx,dy)+'px';
    line.style.transform='translate('+point.x+'px,'+point.y+'px) rotate('+Math.atan2(-dx,dy)+'rad)';
  }
  // Keep touch targets steady as the machines pass underneath.
  function trackTips(){
    for(const pin of tags)if(points[pin.id]&&sensor(pin.id))link(pin);
    if(device)drawRoutes(points,device,mode,offline,partner);
  }
  function placeTags() {
    const occupied=[];
    points={};
    // The controls and details sit in a dedicated strip below the farm.
    const projected = tags.filter(({id,tag,line})=>{
      const visible=device ? !(id in stops) && !(id==='cloud'&&mode==='local') && !(id==='server'&&mode==='cloud') : id in stops;
      if(!visible)tag.hidden=line.hidden=true;
      return visible;
    }).map(pin=>{
      const p=pin.position.clone();
      if(zoom>1.01&&sensor(pin.id))p.setFromMatrixPosition(sensor(pin.id).matrixWorld);
      p.project(camera);
      const cloud=pin.id==='cloud';
      const px=cloud?width-pin.w/2-10:(p.x+1)*width/2;
      const py=cloud?pin.h/2+10:(1-p.y)*height/2;
      points[pin.id]={x:px,y:py};
      pin.px=px;pin.py=py;
      return pin;
    });
    for(const pin of projected.sort((a,b)=>a.py-b.py)) {
      const {tag,line,w,h,px,py} = pin;
      const clampX=u=>Math.min(width-w-6,Math.max(6,u));
      const clampY=v=>Math.min(height-h-6,Math.max(6,v));
      let best=Infinity,x=0,y=0;
      const compact=width<500;
      const down=['gates','books','herd','scale','collar','server'].includes(pin.id);
      const gap=compact ? (pin.id==='gates'?26:19):Math.min(49,height*.073);
      const outside=px<-15||px>width+15||py<-15||py>height+15;
      tag.hidden=line.hidden=outside;
      if(outside)continue;
      if(pin.id==='cloud'){
        line.hidden=true;
        x=px-w/2;y=py-h/2;
        tag.style.transform='translate('+x+'px,'+y+'px)';
        occupied.push({x,y,w,h});
        continue;
      }
      const layout=compact && device && Math.abs(zoom-1)<.001 && Math.abs(Math.sin((yaw-view.yaw)/2))<.001 && phoneLayout[pin.id];
      const desired=layout?height*layout[1]-h/2:py+(down ? gap : -h-gap);
      const targetX=layout?width*layout[0]:px;
      for(const shift of [0,-1,1,-2,2,-3,3]) {
        for(const slide of [0,-.6,.6,-1,1,-2,2]) {
          const q=clampX(targetX-w/2+slide*(w+8));
          const v=clampY(desired+shift*(h+6));
          let cost=Math.hypot(q+w/2-targetX,v-desired);
          if(device&&projected.some(p=>p.px>q-7&&p.px<q+w+7&&p.py>v-7&&p.py<v+h+7))cost+=100;
          if(occupied.some(b=>q<b.x+b.w+6&&q+w+6>b.x&&v<b.y+b.h+6&&v+h+6>b.y))cost+=10000;
          if(cost<best){best=cost;x=q;y=v}
        }
        if(best<gap)break;
      }
      occupied.push({x,y,w,h});
      pin.cx=x+w/2;pin.cy=y+h/2;
      tag.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px)';
      if(!sensor(pin.id))link(pin);
    }
    trackTips();
  }
  function cameraPosition() {
    if(!width||!height)return;
    const ratio=width/height;
    const angle=yaw-(1-entry)*.55;
    layer.style.setProperty('--feather', Math.min(12,1+Math.max(0,zoom-1)*21)+'%');
    const span=stage ? Math.max(view.width,framing(angle)*ratio)/(zoom*(1+.2*(1-entry))) : view.width*Math.max(1,ratio/1.52);
    const u=center.x,v=center.z;
    const rise=view.rise-.28*(1-entry)+.13*Math.min(1,zoom-1);
    const distance=32*Math.cos(rise);
    Object.assign(camera,{left:-span/2,right:span/2,top:span/ratio/2,bottom:-span/ratio/2});
    const y=view.center+center.y;
    camera.position.set(u+Math.sin(angle)*distance,y+32*Math.sin(rise),v+Math.cos(angle)*distance);
    camera.lookAt(u,y,v);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    placeTags();
  }

  function request() {
    if(!disposed&&stage&&visible&&!document.hidden&&!frame)frame=requestAnimationFrame(draw);
  }
  function draw(t) {
    frame=0;
    if (!stage||!visible||document.hidden||!width||!height)return;
    const following=targetZoom>1 && sensor(device||selected);
    const moving=Math.abs(yaw-targetYaw)+Math.abs(zoom-targetZoom)+center.distanceTo(aim)>.0005;
    if(!dragging&&(!moving||following)&&motion&&t-lastDraw<32){request();return}
    const dt=Math.min(.09,(t-(lastTick||t))/1000);
    lastTick=lastDraw=t;
    if(motion)stage.animate(dt);
    if(following)centerOnDevice();
    if(moving || (following&&motion)) {
      const k=motion&&!dragging ? 1-Math.exp(-dt*9) : 1;
      yaw+=(targetYaw-yaw)*k;
      zoom+=(targetZoom-zoom)*k;
      center.lerp(aim,k);
      cameraPosition();
    }else if(motion)trackTips();
    stage.renderer.render(stage.scene,camera);
    if(motion||moving)request();
  }
  function size() {
    width=layer.clientWidth;height=layer.clientHeight;
    if(!width||!height)return;
    layer.classList.toggle('compact',width<500);
    for(const pin of tags)pin.tag.hidden=false;
    for(const pin of tags){pin.w=pin.tag.offsetWidth;pin.h=pin.tag.offsetHeight}
    if(stage) {
      stage.renderer.setPixelRatio(Math.min(Math.max(devicePixelRatio,1.25),2,2048/width));
      stage.renderer.setSize(width,height,false);
    }
    cameraPosition();request();
  }
  function fallback() {
    stage?.dispose();stage=null;
    const img=new Image();
    img.src=new URL('./valley.webp',import.meta.url).href;
    img.alt='Ферма с пастбищем, силосными башнями, полем и весовой';
    layer.style.cursor='default';
    canvas.replaceWith(img);
    yaw=targetYaw=view.yaw;zoom=targetZoom=1;aim.set(0,0,0);center.copy(aim);entry=1;
    host.parentElement.querySelector('.farm-tools').hidden=true;
    size();
  }
  function select(id,focus=true) {
    if(!Object.hasOwn(stops,id))return;
    selected=id;
    for (const pin of tags)if(pin.id in stops)pin.tag.setAttribute('aria-pressed',String(pin.id===id));
    if(!stage||!focus)return;
    const [,x,,z,angle]=stops[id];
    targetYaw=yaw+Math.atan2(Math.sin(angle-yaw),Math.cos(angle-yaw));
    aim.set(x*.78,id==="feed"?.96:.32,z*.78);
    targetZoom=width<600?1.98:1.72;
    request();
  }
  function connect(id,hosting,disconnected,second){
    device=id;mode=hosting;offline=disconnected;partner=second;
    for(const pin of tags)if(devices[pin.id]){
      pin.tag.setAttribute('aria-pressed',String(pin.id===device));
      pin.tag.classList.toggle('paired',pin.id===partner);
    }
    layer.classList.toggle('offline',offline);
    layer.classList.toggle('network',!!device);
    if(device && targetZoom>1)centerOnDevice();
    placeTags();
    request();
  }
  function centerOnDevice(){
    const live=sensor(device||selected);
    if(live){
      aim.setFromMatrixPosition(live.matrixWorld);
      aim.y-=view.center;
    }else{
      const [x,y,z]=anchors[device];
      aim.set(x,y-view.center,z);
    }
  }
  function reset(){
    targetZoom=1;aim.set(0,0,0);
    targetYaw=yaw+Math.atan2(Math.sin(view.yaw-yaw),Math.cos(view.yaw-yaw));
    request();
  }
  function magnify(step){
    targetZoom=T.MathUtils.clamp(targetZoom+step,1,3.4);
    if(device && targetZoom>1)centerOnDevice();
    if(targetZoom<=1.05)aim.set(0,0,0);
    request();
  }
  function setMotion(enabled) {
    motion=!!enabled;layer.classList.toggle('paused',!motion);if(!motion)approach(1);request();
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!stage||!e.isPrimary||e.button!==0)return;
    dragging={id:e.pointerId,x:e.clientX,angle:yaw};
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    if(dragging?.id!==e.pointerId)return;
    targetYaw=dragging.angle-(e.clientX-dragging.x)*3.8/width;
    request();
  });
  canvas.addEventListener('lostpointercapture',()=>{dragging=null});
  canvas.addEventListener('webglcontextlost',fallback,{once:true});
  try {
    stage=createStage(host,canvas);
  } catch {
    fallback();
  }
  const resize=new ResizeObserver(size);
  resize.observe(layer);
  const watch=new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;lastTick=0;request();
  });
  watch.observe(layer);
  const preference=e=>setMotion(!e.matches);
  document.addEventListener('visibilitychange',request);
  reduce.addEventListener('change',preference);
  size();
  document.fonts.ready.then(()=>{if(!disposed)size()});
  return {select,connect,reset,magnify,setMotion,approach,get interactive(){return !!stage},dispose(){
    disposed=true;cancelAnimationFrame(frame);
    document.removeEventListener('visibilitychange',request);
    reduce.removeEventListener('change',preference);
    watch.disconnect();resize.disconnect();stage?.dispose();layer.remove();
  }};
}
