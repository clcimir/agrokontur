import * as T from './three/three.module.min.js';

const TAU = Math.PI * 2;
const ivory = 0xfff9e9, hoof = 0x3e3530, eye = 0x180f0b;

// Each mesh is made of sections perpendicular to the spine (+x), legs (-y)
// or ears (±z). Rows contain the centre and two radii of the section.
function sculpt(model, coat, index) {
  const positions = [], colors = [], indices = [], marks = [];
  const white = new T.Color(ivory), dark = new T.Color(coat);
  function loft(paint, rows, sides = 12, axis = 'x') {
    const pattern = typeof paint === 'function';
    const solid = pattern ? null : new T.Color(paint);
    function point(x,y,z) {
      const mark = pattern ? paint(x,y,z) : 1;
      const c = solid || (mark > 0 ? dark : white);
      positions.push(x,y,z);
      colors.push(c.r,c.g,c.b);
      marks.push(mark);
    }
    const start = marks.length;
    for (const [x,y,z,a,b] of rows) {
      for (let j=0;j<sides;j++) {
        const u = a*Math.cos(j*TAU/sides), v = b*Math.sin(j*TAU/sides);
        if (axis === 'x') point(x,y+u,z+v);
        else if (axis === 'down') point(x+u,y,z+v);
        else point(x+u,y+v*axis,z);
      }
    }
    const end = marks.length-sides, cap = marks.length;
    point(...rows[0]);
    point(...rows[rows.length-1]);
    for (let j=0;j<sides;j++) {
      const k = (j+1)%sides;
      indices.push(cap,start+k,start+j,cap+1,end+j,end+k);
      for (let i=start;i<end;i+=sides) {
        indices.push(i+j,i+k,i+sides+j,i+k,i+sides+k,i+sides+j);
      }
    }
  }
  function oval(paint,x,y,z,w,h,d) {
    const rows = [];
    for (let i=0;i<6;i++) {
      const t = (i+.5)*Math.PI/6;
      rows.push([x-w*Math.cos(t),y,z,h*Math.sin(t),d*Math.sin(t)]);
    }
    loft(paint,rows,8);
  }
  model(loft,oval,index,coat);

  // Split only the triangles crossed by a marking. Both coat colours meet
  // at the same positions and share the smooth normals of the original hide.
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  if (!marks.some(value=>value<=0)) {
    geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    return geometry;
  }
  const normals = Array.from(geometry.attributes.normal.array);
  const faces = [];
  function border(i,j) {
    const t = marks[i]/(marks[i]-marks[j]);
    const first = positions.length/3;
    for (const endpoint of [i,j]) {
      for (let k=0;k<3;k++) {
        const a = i*3+k, b = j*3+k;
        positions.push(positions[a]+(positions[b]-positions[a])*t);
        normals.push(normals[a]+(normals[b]-normals[a])*t);
        colors.push(colors[endpoint*3+k]);
      }
    }
    return first;
  }
  for (let n=0;n<indices.length;n+=3) {
    let a=indices[n], b=indices[n+1], c=indices[n+2];
    if ((marks[a]>0)===(marks[b]>0) && (marks[b]>0)===(marks[c]>0)) {
      faces.push(a,b,c);
      continue;
    }
    // Rotate the winding until a is the corner of the isolated colour.
    while ((marks[b]>0)!==(marks[c]>0)) [a,b,c]=[b,c,a];
    const p = border(a,b), q = border(a,c);
    faces.push(a,p,q,p+1,b,c,p+1,c,q+1);
  }
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.setIndex(faces);
  return geometry;
}

function body(loft,oval,index) {
  const phase = index*2.39, lean = Math.sin(phase), spread = Math.cos(phase);
  // A continuous field wraps the patch boundaries over the back and haunches.
  function coat(x,y,z) {
    const u = x + .062*Math.sin(y*12+z*6+phase) + .031*Math.sin(z*22-y*19+x*11);
    const v = y + .058*Math.cos(x*16+z*9-phase) + .02*Math.sin(y*20+x*27+phase);
    const rump = -.429-u+.072*lean+(.31+.21*lean)*(v-.76);
    const shoulder = u-.352+.066*spread+(.32-.21*spread)*(v-.72);
    const saddle = .207+.086*lean-Math.hypot(u+.089+z*.31*spread,(v-.94)*.78,z*.25);
    const flank = .12+.032*spread-Math.hypot(u-.069+lean*.17,(v-.633)*.9,z*.22);
    const edge = .013*Math.sin(46*x-37*y+31*z+phase);
    return Math.min(Math.max(rump,shoulder,saddle,flank)+edge, v-.47-.063*lean);
  }
  // Back line, belly line and half width from the pins to the brisket.
  const barrel = [
    [-.651,.826,.707,.063],[-.632,.903,.631,.148],[-.597,.962,.567,.194],
    [-.552,.992,.514,.223],[-.49,1.017,.465,.246],[-.454,1.029,.444,.256],[-.416,1.038,.428,.261],
    [-.365,1.04,.407,.267],[-.319,1.029,.392,.263],[-.268,1.02,.377,.263],
    [-.232,1.019,.37,.272],[-.198,1.018,.365,.282],[-.158,1.015,.36,.291],
    [-.115,1.012,.358,.299],[-.073,1.011,.357,.303],[-.031,1.01,.359,.304],
    [.013,1.011,.363,.302],[.052,1.012,.369,.297],[.092,1.014,.376,.289],
    [.132,1.018,.384,.277],[.161,1.022,.392,.265],[.191,1.027,.399,.254],
    [.247,1.04,.42,.242],[.307,1.05,.426,.239],[.366,1.043,.443,.241],
    [.427,1.023,.473,.229],[.482,.993,.502,.207],[.526,.951,.543,.172],
    [.554,.894,.605,.136],[.563,.81,.664,.087],
  ];
  loft(coat,barrel.map(([x,top,bottom,w])=>[x,(top+bottom)/2,0,(top-bottom)/2,w]),28);
  oval(0xe4aa8d,-.341,.387,0,.186,.119,.149);
  for (const side of [-1,1]) {
    for (const x of [-.403,-.298]) {
      loft(0xcd8977,[[x,.307,.06*side,.021,.022],[x,.245,.066*side,.015,.015],
        [x,.237,.066*side,.009,.009]],7,'down');
    }
    // The stifle bends forward, the hock back. Shift the pastern on each
    // side so that the four feet take the weight in slightly different poses.
    for (const rear of [false,true]) {
      const x = rear ? -.456 : .358, z = (rear ? .16 : .144)*side;
      const step = side*(rear ? .063*Math.cos(phase) : .064+.032*lean);
      const rows = rear ? [
        [-.421,.878,.108,.038],[-.441,.811,.128,.077],[-.451,.737,.151,.108],[-.459,.632,.149,.111],
        [-.433,.524,.135,.099],[-.42,.451,.114,.082],[-.445,.383,.082,.065],
        [-.497,.321,.062,.051],[-.506,.286,.054,.044],[-.491,.252,.042,.037],
      ] : [
        [.328,.804,.092,.058],[.341,.738,.117,.091],[.348,.687,.122,.103],[.358,.542,.101,.084],
        [.345,.442,.084,.067],[.352,.381,.057,.048],[.368,.319,.051,.041],
        [.37,.284,.052,.044],[.367,.245,.038,.036],
      ];
      rows.push([x,.164,.033,.031],[x-.006,.123,.042,.036],[x-.003,.098,.039,.037],
        [x+.014,.066,.037,.036]);
      loft(coat,rows.map(([cx,y,a,b])=>[cx+step*Math.max(0,1-y/.55),y,z,a,b]),12,'down');
      const foot = x+.87*step;
      for (const toe of [-1,1]) {
        const offset = z+toe*.023;
        loft(hoof,[[foot+.013,.083,offset,.036,.02],[foot+.021,.055,offset,.05,.024],
          [foot+.032,.018,offset,.064,.023],[foot+.032,.003,offset,.063,.021]],8,'down');
      }
    }
  }
}

function neck(loft,_oval,index) {
  const collar = (x,y,z)=>Math.hypot(x-.23+.045*Math.sin(y*19+z*14+index),.44*y+.027*index-.08,z*.29)
    - (index%3===0 ? .127 : .088);
  loft(collar,[
    [-.14,.005,0,.123,.114],[-.076,.002,0,.191,.157],[-.012,.004,0,.223,.181],[.063,0,0,.223,.179],
    [.119,-.012,0,.217,.167],[.169,-.018,0,.204,.149],[.215,-.016,0,.19,.137],
    [.261,-.007,0,.179,.129],[.314,.003,0,.159,.119],[.389,.015,0,.134,.109],
    [.458,.032,0,.119,.103],[.516,.044,0,.092,.084],
  ],16);
}

function head(loft,oval,index,coat) {
  // The local x axis follows the forehead down to the muzzle.
  const blaze = (x,y,z) => Math.abs(z+.012*Math.sin(22*x+index)) -
    (.027+.019*Math.cos(22*x)+.011*(index%3)) + Math.max(0,.034-y);
  loft(blaze,[
    [-.139,.035,0,.049,.059],[-.114,.024,0,.091,.097],[-.077,.002,0,.122,.122],
    [-.025,-.005,0,.144,.139],[.027,-.008,0,.15,.145],[.067,-.01,0,.147,.142],
    [.105,-.017,0,.143,.133],[.139,-.014,0,.134,.116],[.169,-.009,0,.119,.098],
    [.212,.003,0,.099,.085],[.256,.012,0,.085,.081],[.311,.018,0,.078,.093],
    [.356,.019,0,.069,.089],
  ],16);
  loft(0xd79c86,[
    [.28,.034,0,.057,.079],[.316,.032,0,.075,.103],[.354,.029,0,.078,.112],
    [.391,.024,0,.066,.102],[.411,.022,0,.049,.077],[.418,.02,0,.025,.048],
  ],16);
  oval(0x653f33,.356,-.042,0,.049,.012,.084);
  oval(0xbf826e,.338,-.055,0,.056,.025,.078);
  for (const side of [-1,1]) {
    oval(eye,.085,.059,.12*side,.026,.023,.016);
    oval(0xc5ac8a,.077,.068,.134*side,.005,.005,.003);
    oval(0x462e29,.386,.073,.064*side,.018,.012,.024);
    const tilt = side*.014*Math.cos(index);
    loft(coat,[
      [-.042,-.018,side*.098,.029,.035],[-.058,-.017,side*.157,.041,.046],
      [-.065,-.015,side*.207,.057,.05],[-.067,-.022,side*.253,.051,.042],
      [-.069,-.028+tilt,side*.296,.033,.026],[-.067,-.036+tilt,side*.319,.008,.007],
    ],10,side);
    loft(0xb07561,[[-.051,.019,side*.155,.009,.006],[-.062,.026,side*.211,.035,.01],
      [-.063,.014,side*.251,.03,.009],[-.061,-.008+tilt,side*.29,.007,.004]],8,side);
    loft(0xeaa525,[[-.033,.017,side*.224,.008,.013],[-.004,.016,side*.236,.01,.015],
      [.004,.014,side*.241,.011,.029],[.05,-.003,side*.252,.009,.028]],8);
  }
}

function tail(loft) {
  loft(ivory,[
    [0,0,0,.036,.033],[-.051,-.052,0,.028,.027],[-.083,-.113,0,.022,.021],
    [-.107,-.216,0,.017,.017],[-.113,-.319,0,.014,.014],[-.107,-.467,0,.013,.013],
    [-.121,-.574,0,.014,.014],
  ],8,'down');
  loft(0x42332a,[[-.114,-.513,0,.014,.014],[-.124,-.586,0,.035,.031],
    [-.136,-.639,0,.042,.036],[-.16,-.694,0,.031,.023],[-.167,-.74,0,.006,.007]],8,'down');
}

export function createHerd(scene,shade) {
  const material = new T.MeshStandardMaterial({vertexColors:true,roughness:.92});
  const poses = [
    // x, z, direction, size, grazing phase, coat
    [-7.34,2.95,-.21,1.04,3.8,0x232226],
    [-4.92,3.64,-2.91,.95,.5,0x9c4929],
    [-3.04,2.67,-.38,1.02,1.8,0x302724],
    [-.52,3.18,-1.96,1.04,4.7,0x202326],
    [-6.66,5.08,.46,.88,2.3,0x743c26],
    [-3.44,5.03,-.05,1.08,4.1,0x242529],
    [-.44,5.18,2.94,.92,1.6,0xb16236],
  ];
  const tails = new T.InstancedMesh(sculpt(tail,ivory),material,poses.length);
  tails.instanceMatrix.setUsage(T.DynamicDrawUsage);
  tails.receiveShadow = true;
  scene.add(tails);
  const animals = poses.map(([x,z,direction,size,phase,coat],index)=>{
    const make = model => new T.Mesh(sculpt(model,coat,index),material);
    const torso = make(body), throat = make(neck), skull = make(head);
    torso.receiveShadow = throat.receiveShadow = skull.receiveShadow = true;
    torso.position.set(x,0,z);
    torso.rotation.y = direction;
    torso.scale.setScalar(size);
    torso.castShadow = true;
    throat.position.set(.428,.792,0);
    skull.position.set(.514,.043,0);
    torso.add(throat);
    throat.add(skull);
    scene.add(torso);
    shade(x,z,(1.59+.47*Math.abs(Math.cos(direction)))*size,
      (1.19+.83*Math.abs(Math.sin(direction)))*size);
    torso.updateMatrix();
    const dock = torso.matrix.clone().multiply(new T.Matrix4().makeTranslation(-.558,.965,0));
    return {throat,skull,dock,phase};
  });
  let time = 0;
  const matrix = new T.Matrix4();
  function animate(dt) {
    time += dt;
    animals.forEach(({throat,skull,dock,phase},i)=>{
      const cycle = time*(.36+i*.021)+phase;
      const graze = T.MathUtils.smoothstep(Math.sin(cycle),-.69,.33);
      const pitch = .23-1.11*graze+.026*Math.sin(time*2.35+phase);
      throat.rotation.set(0,.18*Math.sin(cycle*1.86),pitch,'YXZ');
      skull.rotation.set(0,.11*Math.cos(cycle*2.7),-.9-.37*graze-pitch+.033*Math.sin(cycle*6),'YXZ');
      const flick = Math.max(0,Math.sin(cycle*2.91))**5;
      const swish = .085*Math.sin(cycle*2)+flick*.49*Math.sin(time*4.8+i);
      tails.setMatrixAt(i,matrix.makeRotationX(swish).premultiply(dock));
    });
    tails.instanceMatrix.needsUpdate = true;
  }
  animate(0);
  return animate;
}
