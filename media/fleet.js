import * as T from './three/three.module.min.js';
import {machinery} from './machinery.js';
import {anchors} from './network.js';

const pi=Math.PI, cycle=2*pi;
const ink=0x18272c, ivory=0xfbf4d6, lime=0xc2ef54, steel=0x556368, blue=0x3eaff1;
const ease=t=>t*t*(3-2*t);

// Moving pieces share geometry buffers. Only joints and instance matrices change.
export function fleet(api) {
  const {attach,box,cyl,blob,shadow}=api;
  const world=new T.Group(), tips={};
  function joint(parent,x=0,y=0,z=0){
    const node=new T.Group();
    node.position.set(x,y,z);
    parent.add(node);
    return node;
  }
  function vehicle(id,ground=0){
    const [x,y,z]=anchors[id], body=joint(world,x,ground,z);
    tips[id]=joint(body,0,y-ground);
    attach(body);
    return body;
  }

  const dog=vehicle('dog',.04);
  shadow(dog,2.1,1.1);
  box(ink,0,.73,0,1.16,.31,.44);
  box(ivory,0,.84,0,1.08,.24,.49);
  box(lime,.15,.97,0,.45,.03,.38);
  for(const s of [-1,1])blob(blue,.59,.77,s*.12,.03,.046,.046);
  const legs=[];
  for(const end of [-1,1])for(const side of [-1,1]){
    const hip=joint(dog,end*.43,.72,side*.28);
    const knee=joint(hip,0,-.4,0);
    attach(hip);
    cyl(ink,0,0,0,.145,.16,pi/2);
    cyl(ivory,0,0,0,.092,.175,pi/2);
    box(ivory,0,-.2,0,.14,.4,.115);
    attach(knee);
    cyl(ink,0,0,0,.089,.13,pi/2);
    box(steel,0,-.2,0,.078,.4,.078);
    blob(ink,0,-.4,0,.078,.07,.07);
    legs.push({hip,knee,phase:end===side?0:.5});
  }

  const drone=vehicle('drone',anchors.drone[1]);
  shadow(drone,2.8,2.5);
  box(ink,0,0,0,.7,.24,.74);
  box(ivory,0,.135,0,.68,.14,.76);
  const rotors=[];
  for(const s of [-1,1]){
    attach(drone);
    box(ink,0,.02,0,2.36,.11,.115,0,s*.73);
    box(ink,s*.32,-.24,0,.052,.47,.052);
    box(ink,s*.32,-.46,0,.072,.065,.72);
    for(const t of [-1,1]){
      const prop=joint(drone,s*.86,.28,t*.77);
      rotors.push({prop,spin:s*t});
      attach(prop);
      cyl(ink,0,-.15,0,.12,.25);
      cyl(t>0?lime:0xe65b27,0,-.085,0,.132,.065);
      box(ink,0,0,0,1.23,.032,.082);
      for(const side of [-1,1])box(ivory,side*.565,0,0,.085,.035,.083);
      cyl(ivory,0,.03,0,.06,.052);
    }
  }
  const lens=joint(drone,0,-.26,.29);
  attach(lens);
  box(ivory,0,0,0,.31,.26,.31);
  cyl(ink,0,-.01,.18,.112,.105,pi/2);
  cyl(blue,0,-.01,.24,.072,.015,pi/2);

  const cart=vehicle('cart',.035);
  shadow(cart,2.4,1.35);
  box(ink,0,.29,0,1.4,.34,.75);
  box(0xf9b83d,0,.58,0,1.38,.34,.79);
  box(ivory,0,.79,0,1.2,.14,.76);
  cyl(ink,.47,.92,0,.11,.14);
  cyl(0xff6b26,.47,1.02,0,.09,.09);
  for(const s of [-1,1]){
    box(ink,s*.69,.58,0,.03,.13,.58);
    box(lime,s*.71,.58,0,.015,.06,.45);
  }
  const wheels=[];
  for(const x of [-.48,.48])for(const s of [-1,1]){
    const wheel=joint(cart,x,.21,s*.39);
    wheels.push(wheel);
    attach(wheel);
    cyl(ink,0,0,0,.21,.15,pi/2);
    cyl(steel,0,0,0,.118,.16,pi/2);
    box(ivory,0,0,s*.085,.155,.035,.02);
  }

  const tractor=vehicle('tractor',.03);
  shadow(tractor,2.3,3.9);
  const drive=machinery({...api,tractor,joint});
  // An orbital imaging platform, shown at symbolic scale above the valley.
  const satellite=vehicle('satellite',anchors.satellite[1]);
  box(0xe1a235,0,0,0,.83,.78,.82);
  box(ivory,0,.41,0,.9,.12,.86);
  box(steel,0,.04,0,3.76,.09,.09);
  cyl(ink,0,-.55,0,.29,.35);
  cyl(blue,0,-.735,0,.215,.04);
  cyl(ivory,0,.58,0,.058,.24);
  blob(ivory,0,.69,0,.33,.09,.33);
  for(const s of [-1,1]){
    box(steel,s*1.17,0,0,1.2,.82,.068);
    for(let col=0;col<5;col++)for(let row=0;row<3;row++){
      box(col%2?0x205ca6:0x274276,s*(.715+col*.227),(row-1)*.25,0,.205,.226,.085);
    }
  }
  attach(null);

  function animate(time){
    // Walk the headland, then turn on the spot. Opposite feet share a phase.
    const pass=(time+1.92)%10.88, back=pass>=5.44, t=pass%5.44;
    const walk=Math.min(1,t/3.84);
    const turn=Math.max(0,(t-3.84)/1.6);
    dog.position.x=anchors.dog[0]+2.688*(back?.5-walk:walk-.5);
    dog.rotation.y=pi*((back?1:0)+ease(turn));
    const stride=t/.64;
    const bob=.017*Math.sin(stride*2*cycle);
    dog.position.y=.04+bob;
    for(const {hip,knee,phase} of legs){
      const p=(stride+phase)%1;
      const swing=p>.5, u=swing?p*2-1:p*2;
      const dx=(swing?ease(u)-.5:.5-u)*.224*(t<3.84?1:.18);
      const dy=.66+bob-(swing?.125*Math.sin(pi*u)**2:0);
      // Two equal 40 cm links keep the support foot on the road.
      const half=Math.acos(Math.hypot(dx,dy)/.8);
      hip.rotation.z=Math.atan2(dx,dy)-half;
      knee.rotation.z=2*half;
    }
    const flight=time*.65;
    drone.position.set(5.2+1.35*(1-Math.cos(flight)),4.2+.25*Math.sin(time*1.85),-3.7+1.24*Math.sin(flight));
    drone.rotation.set(.065*Math.sin(flight),.3+.5*Math.sin(flight),-.07*Math.cos(flight));
    lens.rotation.x=.84+.28*Math.sin(flight*2);
    for(const {prop,spin} of rotors)prop.rotation.y=spin*(time*22+.47);

    cart.position.x=-3.51*(1-Math.cos(time*.36));
    for(const wheel of wheels)wheel.rotation.z=-cart.position.x/.21;
    drive(time);
    satellite.position.x=anchors.satellite[0]+.62*Math.sin(.32*time);
    satellite.rotation.set(-.3,.16+.18*Math.sin(time*.35),.28);
    world.updateMatrixWorld();
  }
  animate(0);
  return {animate,tips};
}
