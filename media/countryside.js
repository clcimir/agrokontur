import * as T from './three/three.module.min.js';

// The soil, road, meadow and stand of trees share the farm's world coordinates.
// Build them once when the viewer gets close. No image downloads or per-frame noise.
export function countryside(scene,{rand,pick,shade,part,cyl}) {
  const pi=Math.PI, tau=2*pi;
  const color=new T.Color();
  const vertices=[], colors=[];
  function point(x,y,z,c,strength=1) {
    vertices.push(x,y,z);
    color.setHex(c).multiplyScalar(strength);
    colors.push(color.r,color.g,color.b);
  }
  function finish(cast) {
    const mesh=new T.BufferGeometry();
    mesh.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    mesh.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    mesh.computeVertexNormals();
    const obj=new T.Mesh(mesh,new T.MeshStandardMaterial({roughness:1,vertexColors:true,side:T.DoubleSide}));
    obj.castShadow=cast;obj.receiveShadow=true;
    scene.add(obj);
    vertices.length=colors.length=0;
  }
  // Flat, irregular island top. The boundary of the meadow is shared with the
  // cut face of the soil so the two never separate when the camera rotates.
  const n=224;
  const rim=Array.from({length:n},(_,i)=>{
    const a=tau*i/n, x=Math.cos(a),z=Math.sin(a);
    const r=(Math.abs(x)**8+Math.abs(z)**8)**(-1/8);
    const wav=1+Math.sin(7*a)*.012+Math.cos(18*a)*.007+(rand()-.5)*.009;
    return [x*r*11.32*wav,z*r*7.42*wav];
  });
  const canvas=document.createElement('canvas');
  const w=canvas.width=1536,h=canvas.height=1024, ctx=canvas.getContext('2d');
  ctx.scale(w/24,h/16);ctx.translate(12,8);
  ctx.fillStyle='#809a38';ctx.fillRect(-12,-8,24,16);
  for(let i=0;i<420;i++){
    const x=rand()*24-12,z=rand()*16-8,r=.22+rand()*1.7;
    const g=ctx.createRadialGradient(x,z,0,x,z,r);
    g.addColorStop(0,pick(['#25441860','#bed44d69','#fdcd443b','#32531755']));
    g.addColorStop(1,'#617c2300');ctx.fillStyle=g;ctx.fillRect(x-r,z-r,r*2,r*2);
  }
  ctx.fillStyle='#755133';ctx.fillRect(3.21,-6.41,6.04,5.97);
  const road=(x,z,a,b)=>{
    ctx.fillStyle='#b79863';ctx.fillRect(x,z,a,b);
    ctx.fillStyle='#cfae79';ctx.fillRect(x+.065,z+.065,a-.13,b-.13);
  };
  road(-12,-.17,24,1.56);road(2.46,.4,1.91,8);
  road(1.48,-6.65,1.64,7.53);road(-5.83,-1.23,6.09,1.96);
  road(4.01,5.04,3.38,.88);road(6.39,4.52,1.06,1.1);
  ctx.lineWidth=.16;ctx.lineCap='round';ctx.strokeStyle='#e7c68e';
  for(const k of [-1,1]){
    ctx.beginPath();ctx.moveTo(-12,.61+.43*k);ctx.lineTo(12,.61+.43*k);
    ctx.moveTo(3.42+.5*k,8);ctx.lineTo(3.42+.5*k,2.1);
    ctx.quadraticCurveTo(3.42+.5*k,.54-.43*k,1.22,.54-.43*k);
    ctx.moveTo(2.3+.49*k,-6.2);ctx.lineTo(2.3+.49*k,-.05);ctx.stroke();
  }
  for(let i=0;i<3600;i++){
    ctx.fillStyle=pick(['#4d542f44','#fffcd960','#353f252e']);
    ctx.fillRect(rand()*24-12,rand()*16-8,.012+rand()*.07,.026);
  }
  const pixels=ctx.getImageData(0,0,w,h), p=pixels.data;
  for(let i=0;i<p.length;i+=4){
    const g=(rand()-.5)*39;
    p[i]+=g;p[i+1]+=g;p[i+2]+=g*.8;
  }
  ctx.putImageData(pixels,0,0);
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.flipY=false;tex.anisotropy=4;
  const ground=new T.BufferGeometry(),pos=[0,0,0],uv=[.5,.5],faces=[];
  rim.forEach(([x,z],i)=>{
    pos.push(x,0,z);uv.push(x/24+.5,z/16+.5);faces.push(0,1+(i+1)%n,i+1);
  });
  ground.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  ground.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  ground.setIndex(faces);ground.computeVertexNormals();
  const top=new T.Mesh(ground,new T.MeshStandardMaterial({map:tex,roughness:1}));
  top.receiveShadow=true;scene.add(top);
  let prev=rim.map(([x,z])=>[x,0,z]);
  const bed=rim.map((_,i)=>Math.sin(i*.22)*.16+Math.cos(i*.51)*.12+(rand()-.5)*.36);
  for(const [depth,scale,variance,tint] of [
    [.17,1.002,.19,0x657a28],[.29,.998,.22,0x544e20],[.46,.995,.28,0x714523],
    [.71,.985,.48,0x905632],[1.04,.974,.78,0x68432e],[1.32,.958,1,0x553624],
    [1.73,.918,1.4,0x422c22],[2.12,.84,1.65,0x322720],[2.49,.61,1.54,0x25231b],[2.62,0,.1,0x1e1b14]
  ]){
    const ring=rim.map(([x,z],i)=>{
      const s=scale*(1+variance*(rand()-.5)*.053);
      return [x*s,-depth+variance*bed[i],z*s];
    });
    ring.forEach((v,i)=>{
      const j=(i+1)%n, tone=.6+.68*rand();
      for(const q of [prev[i],prev[j],v, v,prev[j],ring[j]])point(...q,tint,tone*(.78+.36*rand()));
    });
    prev=ring;
  }
  finish(true);

  // Grass tufts and wild flowers, including the grassy lip of the cutaway.
  const blade=(x,y,z,span,rise,c,a,slant=.02)=>{
    const u=Math.cos(a)*span,v=Math.sin(a)*span;
    point(x-u,y,z-v,c,.46);point(x+u,y,z+v,c,.62);
    point(x+slant,y+rise,z+slant*.54,c,1.42);
  };
  const greens=[0xbcd74a,0x8eac2e,0x6e9625,0xd1c44d,0x5c8529];
  for(let i=0;i<9900;i++){
    let x,z;
    if(i<2200){
      const k=i%n,j=(k+1)%n,t=rand(),f=.962+rand()*.041;
      x=f*(rim[k][0]*t+rim[j][0]*(1-t));z=f*(rim[k][1]*t+rim[j][1]*(1-t));
    }else{
      x=rand()*22-11;z=rand()*14.55-7.275;
      if((x/11.2)**8+(z/7.35)**8>1)continue;
    }
    if(z>-.18&&z<1.38 || x>2.46&&x<4.37&&z>0 || x>1.55&&x<9.3&&z<0&&z>-6.51 ||
       z<.1&&x>-5.88&&x<.02&&z>-5.28||z>2&&z<5.96&&x>=4.21&&x<8.57)continue;
    const tall=Math.abs(z)>6.35||Math.abs(x)>8.95, r=(tall?.28:.12)*(.45+rand());
    const a=tau*rand(),g=pick(greens);
    blade(x,0,z,.029,r,g,a);
    blade(x,0,z,.021,r*.84,g,a+1.6,-.039);
    if(rand()<.067)blade(x,r*.84,z,.036,.055,pick([0xffcc30,0xfffcde]),a);
  }
  finish(false);

  // Repeated rows of wheat ears and wide maize leaves; the exposed soil is
  // still visible between the rows even when viewed nearly from above.
  for(let i=0;i<16;i++){
    const grain=i<8;
    for(let j=0;j<68;j++){
      const x=3.45+i*.369+(rand()-.5)*.1,z=-6.24+.084*j;
      const r=grain?.34+rand()*.14:.24+rand()*.13;
      const c=grain?pick([0xd99421,0xf5c54e,0xdca124,0xf3b036]):pick([0x568627,0x92b936,0x78a535]);
      for(let k=0;k<6;k++){
        const a=k*tau/6+rand()*.36;
        blade(x+.04*Math.cos(a),0,z+.07*Math.sin(a),grain?.045:.092,r*(.6+rand()*.55),c,a,Math.cos(a)*(grain?.07:.136));
      }
      if(grain){
        const y=r+.04;
        blade(x,.065,z,.029,y,0xe5ac35,.4);
        blade(x+.019,y*.82,z,.046,.16,0xffda73,0);
        blade(x+.019,y*.82,z,.04,.16,0xffdc75,1.6);
      }
    }
  }
  finish(true);

  // A canopy is made of rounded volumes with a lit fringe of individual leaves.
  const puff=new T.IcosahedronGeometry(1,1);
  const pebble=new T.IcosahedronGeometry(1);
  const tree=(x,z,height,slim=false)=>{
    const r=height*(slim?.145:.272);
    shade(x,z,r*3.4,r*3.3);
    cyl(0x583a20,x,.3*height,z,.069+.026*r,height*.6);
    const tint=pick([0x567c25,0x79952c,0x88a831,0x427433,0x487329,0x547721]);
    for(let k=0;k<13;k++){
      const a=k*2.39,b=Math.sqrt(k/13),dx=x+Math.sin(a)*r*b*.7,dz=z+Math.cos(a)*r*b*.7;
      const dy=height*(.91-b*.36+.09*rand()),w=r*(.43+.22*rand()),h=w*(slim?1.86:1.04);
      part(puff,new T.Color(tint).multiplyScalar(.52+(.9-b*.6)*rand()).getHex(),dx,dy,dz,w,h,w,0,a);
      for(let m=0;m<36;m++){
        const ang=rand()*tau,v=rand()*2-1,u=Math.sqrt(1-v*v);
        const t=dy+v*h;
        const lcol=rand()>.42?tint:pick([0x9dae31,0xb0be40,0x3e722a,0x719429]);
        blade(dx+u*w*Math.cos(ang),t,dz+u*w*Math.sin(ang),.045,.075+rand()*.063,lcol,ang+pi/2,rand()*.14-.07);
      }
    }
  };
  for(const t of [
    [-9.5,-5.11,3.87],[-8.37,-5.95,3.35,true],[-10,-3.48,2.55],[-9.8,-1.98,3.17,true],
    [-5.64,-6.22,2.9,true],[-4.7,-6.22,3.63,true],[-3.73,-6.22,2.85,true],[-1.24,-6.2,2.86],
    [9.58,-5.63,2.04],[10.05,-4.43,2.68,true],[10.17,-2.61,2.37,true],[10.13,-1.14,1.38],
    [9.8,1.92,1.57],[10,3.33,2.34,true],[9.37,5.52,2.2],[8.04,6.24,1.36],
    [-9.8,2.27,2.36],[-9.95,3.91,1.9,true],[-9.4,5.14,1.38],[1.73,2.39,1.44],
  ])tree(...t);
  for(let i=0;i<200;i++){
    const x=(i%2?1:-1)*(9.41+rand()*1.27), z=-5.87+rand()*11.4;
    if(z>-.4&&z<1.6)continue;
    const r=.055+rand()*.25;
    part(pebble,pick([0x929431,0x596f2d,0x324923,0x95816a]),x,r*.4,z,r,r*.79,r*.78,0,rand()*pi);
  }
  finish(false);
}

