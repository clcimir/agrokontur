import * as T from './three/three.module.min.js';

const HALF_PI = Math.PI / 2;

// Draw a longitudinal section in (z, y), then extrude across the axle.
function section(points, bevel = 0) {
  const shape = new T.Shape(points.map(([z,y]) => new T.Vector2(-z,y)));
  const mesh = new T.ExtrudeGeometry(shape, {
    depth: 1 - 2*bevel, bevelEnabled: bevel > 0,
    bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2,
  });
  return mesh.translate(0,0,bevel-.5).rotateY(HALF_PI);
}

export function machinery({move,part,box,blob,cyl,shade,attach,tractor,joint}) {
  const green=0x519b2e, pine=0x276638, lime=0x75b533, yellow=0xffcb28;
  const black=0x172329, steel=0x56656a, silver=0xacbab7, light=0xfff7ce;
  const sides=[-1,1];
  const rounded=section([[-.43,-.43],[.43,-.43],[.43,.43],[-.43,.43]],.07);
  const panel=(...args)=>part(rounded,...args);
  const start=tractor.position.z;
  const axles=[];

  // Rounded shoulders, recessed rims and staggered chevrons share the same
  // geometry on both axles. Local +z points towards the grille.
  const tyre = new T.LatheGeometry([
    [.53,-.90],[.66,-1],[.79,-.99],[.90,-.88],[.95,-.66],
    [.95,.66],[.90,.88],[.79,.99],[.66,1],[.53,.90],[.53,-.90],
  ].map(p=>new T.Vector2(...p)),28);
  const ring=new T.TorusGeometry(1,.101,6,24);
  const arc=[];
  for(let i=-6;i<=6;i++)arc.push([Math.sin(i*.18),Math.cos(i*.18)]);
  const inner=arc.map(([a,b])=>[.925*a,.925*b]).reverse();
  const guard=section([...arc,...inner]);
  function axle(at,r,track,width,count,rear) {
    const hub=joint(tractor,0,r,at);
    axles.push({hub,r});
    cyl(black,0,r,at,r*.23,2*track,0,HALF_PI);
    for (const side of sides) {
      const cx=side*track, edge=side*(track+width/2);
      attach(hub);
      move(0,-r,-at);
      part(tyre,0x232b30,cx,r,at,r,width/2,r,0,0,HALF_PI);
      for (let i=0;i<count;i++) {
        for (const row of sides) {
          const a=(i+.1*row)*2*Math.PI/count;
          box(0x303a3d,cx+row*width*.228,r+r*.96*Math.cos(a),at+r*.96*Math.sin(a),
            width*.55,r*.08,r*.13,a,row*.54);
        }
      }
      cyl(0xc18119,cx,r,at,r*.56,width*.94,0,HALF_PI);
      part(ring,yellow,edge+side*.013,r,at,r*.504,r*.504,.151,0,HALF_PI);
      cyl(0xeba91b,edge,r,at,r*.5,.034,0,HALF_PI);
      cyl(yellow,edge+side*.029,r,at,r*.345,.03,0,HALF_PI);
      cyl(pine,edge+side*.045,r,at,r*.132,.05,0,HALF_PI);
      for (let i=0;i<6;i++) {
        const a=i*Math.PI/3;
        cyl(steel,edge+side*.046,r+r*.235*Math.cos(a),at+r*.235*Math.sin(a),.014,.016,0,HALF_PI);
      }
      attach(tractor);
      const outer=r*1.14;
      part(guard,rear?green:black,cx,r,at,width*1.04,outer,outer,rear?0:-.34);
      if(!rear)box(black,side*.341,.829,at,.102,.069,.097);
    }
  }
  axle(-.67,.565,.515,.33,21,true);
  axle(.80,.414,.503,.287,16,false);

  // Transmission, drawbar and stacked front ballast plates.
  panel(pine,0,.49,.035,.555,.33,2.22);
  box(black,0,.577,-.48,.67,.242,1.22);
  panel(steel,0,.456,-1.109,.491,.258,.28);
  box(black,0,.39,-1.244,.24,.062,.28);
  cyl(silver,0,.435,-1.32,.04,.132);
  for(const s of sides) {
    box(steel,s*.207,.506,-1.19,.065,.09,.41,.42);
    box(silver,s*.207,.659,-1.144,.035,.403,.036,.34);
  }
  box(black,0,.436,1.184,.442,.15,.328);
  for(let i=-3;i<=3;i++)panel(i%2?pine:0x38783c,i*.075,.466,1.312,.073,.196,.24);

  // Sloping engine cover, air intakes, grille and paired headlamps.
  const hood=section([[-.043,.606],[1.128,.606],[1.164,.697],[1.145,.92],
    [1.046,.985],[.703,1.032],[.034,1.079]],.052);
  part(hood,green,0,0,0,.65,1,1);
  panel(0x5ba338,0,1.083,.498,.378,.037,.801,.081);
  for(const s of sides) {
    box(yellow,s*.327,1.008,.604,.014,.046,1.024,.09);
    panel(pine,s*.327,.851,.49,.022,.212,.609,.085);
    for(let i=0;i<6;i++)box(black,s*.342,.884-.01*i,.31+i*.064,.015,.15,.031,.29);
  }
  panel(black,0,.788,1.209,.544,.331,.056,-.075);
  for(let i=-2;i<=2;i++)box(steel,0,.737+.043*i,1.244+.003*i,.485,.013,.012);
  for(const s of sides) {
    panel(light,s*.175,.895,1.252,.155,.066,.024,0,0,s*.14);
    box(0xffad27,s*.264,.91,1.231,.031,.061,.025);
  }
  box(yellow,0,.891,1.249,.063,.063,.016,0,0,Math.PI/4);

  // A glazed cab with a sprung seat, steering column and instrument console.
  panel(green,0,.726,-.463,.738,.163,1.116);
  const glass=section([[-1.023,.789],[.09,.789],[-.021,1.555],[-.983,1.555]]);
  glass.userData.glass=true;
  part(glass,0x78bfc9,0,0,0,.708,1,1);
  cyl(steel,0,.906,-.627,.093,.25);
  panel(black,0,1.008,-.605,.343,.098,.308);
  panel(steel,0,1.175,-.744,.337,.345,.098,-.105);
  panel(black,0,1.373,-.763,.208,.125,.082,-.105);
  panel(black,0,1.027,-.056,.565,.127,.225);
  cyl(black,0,1.103,-.203,.024,.299,-.625);
  part(ring,black,0,1.222,-.286,.117,.117,.135,HALF_PI-.625);
  box(black,0,1.222,-.286,.223,.022,.022);
  for(const side of sides) {
    box(black,side*.353,1.167,.035,.047,.792,.054,-.144);
    box(black,side*.353,1.168,-1.003,.052,.788,.056,.052);
    box(black,side*.355,1.17,-.534,.029,.777,.03);
    box(black,side*.373,1.179,-.449,.044,.032,.118);
    // Mirror arms, stair rails and anti-slip treads.
    box(black,side*.492,1.433,.013,.292,.028,.028,0,0,-.17*side);
    panel(black,side*.615,1.352,.005,.105,.172,.051,0,-.27*side);
    box(silver,side*.609,1.352,-.022,.08,.134,.009,0,-.27*side);
    for(const step of [0,1,2]) {
      const sx=side*(.525-.04*step);
      box(black,sx,.285+.152*step,.139,.191,.041,.262);
      box(silver,sx+side*.096,.285+.152*step,.139,.014,.032,.245);
    }
    for(const offset of [.025,.254])box(steel,side*.453,.495,offset,.027,.461,.032,0,0,side*.23);
    box(black,side*.36,.702,.139,.129,.054,.299);
    panel(black,side*.538,.985,-1.154,.213,.112,.104,.72);
    panel(0xe84424,side*.538,1.013,-1.194,.164,.073,.047,.72);
  }
  box(black,-.112,1.319,.021,.022,.48,.025,-.143,0,-.55);
  panel(black,0,1.554,-.494,.863,.086,1.194);
  panel(green,0,1.614,-.494,.913,.106,1.235);
  panel(lime,0,1.675,-.505,.68,.046,.846);
  for(const side of sides) {
    for(const end of [-1,1]) {
      panel(black,side*.328,1.552,-.494+end*.592,.187,.094,.091);
      panel(light,side*.328,1.553,-.494+end*.642,.14,.056,.022);
    }
  }
  cyl(black,.331,1.697,-.929,.066,.077);
  cyl(0xff9618,.331,1.769,-.929,.065,.086);
  blob(0xffbe29,.331,1.815,-.929,.066,.033,.066);
  cyl(black,.334,1.129,.199,.055,.618);
  cyl(steel,.334,1.337,.199,.059,.046);
  cyl(black,.334,1.511,.199,.037,.221);
  cyl(black,.334,1.654,.155,.037,.125,-.86);
  const beacon=joint(tractor,.331,1.78,-.929);
  attach(beacon);
  box(0xfff8a6,0,0,.07,.094,.086,.044);
  attach(null);

  // The lens points diagonally down the weighbridge towards the barrier.
  move(4.52,0,4.43,-.68);
  shade(4.52,4.43,.72,.72);
  panel(steel,0,.071,0,.347,.141,.347);
  cyl(black,0,.244,0,.095,.284);
  cyl(silver,0,1.099,0,.052,1.728);
  panel(steel,0,.868,.083,.194,.295,.116);
  box(yellow,0,.91,.145,.131,.036,.014);
  box(black,0,1.924,.119,.076,.065,.282);
  cyl(black,0,2.003,.221,.05,.144);
  const tilt=.46;
  panel(0xf1edda,0,2.121,.222,.237,.219,.449,tilt);
  panel(light,0,2.206,.315,.263,.038,.503,tilt);
  panel(black,0,2.026,.413,.243,.212,.062,tilt);
  for(const s of sides)blob(0xff4a2d,s*.121,2.062,.288,.013,.013,.013);
  for(const [color,r,d] of [[steel,.091,.253],[black,.063,.276],[0x276277,.049,.287]]) {
    cyl(color,0,2.121-d*Math.sin(tilt),.222+d*Math.cos(tilt),r,.022,HALF_PI+tilt);
  }
  move(0,0,0);
  return time=>{
    const distance=-.73*(1-Math.cos(time*.68));
    tractor.position.z=start+distance;
    for(const {hub,r} of axles)hub.rotation.x=distance/r;
    beacon.rotation.y=time*5.7;
  };
}
