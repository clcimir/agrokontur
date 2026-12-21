// Each pin is anchored in the same world coordinates as the machinery.
export const anchors = {
  satellite:[-8.92,7.27,2.6],
  dog:[3.15,1,.42], drone:[5.2,4.2,-3.7], camera:[-4.79,2.42,-.28],
  probe:[-.86,1.66,-3.2], tractor:[2.24,1.99,-3.08], cart:[0,1,.6],
  collar:[-3.04,1,5.03], scale:[3.42,.23,4.88], server:[5.63,1.39,4.9],
};

const icons={
  satellite:'M9 8l7 7-4 4-7-7zM12 11l2-2m-2-3 5-5 6 6-5 5zM6 16l-3 3m-1-5 8 8M6 20l-2 2',
  dog:'M3 8h13l2-4 4 3v3h-4l-2 3H4z M6 13l-2 3 2 4m4-7-2 3 2 4m5-7-2 3 2 4m3-9-1 5 2 4M3 8 2 5',
  drone:'M5 5l14 14M19 5 5 19M8 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M22 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M8 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0M22 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  camera:'M4 6h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2ZM16 10l6-4v12l-6-4',
  probe:'M9 13V5a3 3 0 0 1 6 0v8a5 5 0 1 1-6 0ZM12 17V9M18 6h3m-3 4h2',
  tractor:'M12 16a5 5 0 1 1-10 0 5 5 0 1 1 10 0M22 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0M4 4h9m-7 7V4h6l2 7h6v4m-8 3h4m1-7V7',
  cart:'M3 5h18l-2 10H5L3 5Zm6 13a2 2 0 1 1-4 0 2 2 0 1 1 4 0Zm10 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM9 9v2m6-2v2',
  collar:'M2 8C2 1 22 1 22 8v4c0 2-3 4-6 4M2 8v4c0 2 3 4 6 4M2 8c0 6 20 6 20 0M9 13h6v7H9z',
  scale:'M4 3h16a2 2 0 0 1 2 2l-2 14q0 2-2 2H6q-2 0-2-2L2 5a2 2 0 0 1 2-2ZM6 9q6-5 12 0m-6 4 3-4',
};
export function deviceIcon(id){
  return `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${icons[id]}"/></svg>`;
}

export function instruments({move,box,cyl}) {
  const black=0x18272c, white=0xfbf4d6, leaf=0xc2ef54, grey=0x556368;
  // Barn camera, climate sensor and data cabinet at the office.
  move(-4.79,2.35,-.28,.42);
  box(black,0,0,-.15,.09,.09,.6);
  box(white,0,.09,.04,.38,.29,.6,.23);
  cyl(black,0,.02,.35,.123,.11,Math.PI/2+.23);
  move(-.86,1.56,-3.2);
  cyl(grey,0,-.24,0,.047,.88);
  for(let i=0;i<4;i++)cyl(i===0?leaf:white,0,i*.072,0,.153,.047);
  move(5.63,0,4.9);
  box(grey,0,.73,0,.72,1.42,.77);
  box(white,0,1.45,0,.75,.08,.81);
  for(let j=0;j<5;j++){
    box(black,0,1.24-.21*j,.39,.59,.17,.06);
    box(leaf,-.19,1.24-.21*j,.43,.09,.052,.03);
  }
  move(0,0,0);
}

// CSS moves packets along the projected data paths.
export function routes(layer){
  const ns='http://www.w3.org/2000/svg';
  const svg=document.createElementNS(ns,'svg');
  svg.classList.add('telemetry');
  svg.setAttribute('aria-hidden','true');
  layer.append(svg);
  const lines={};
  for(const key of Object.keys(anchors)){
    const line=document.createElementNS(ns,'path');
    lines[key]=line;
    svg.append(line);
  }
  return (points,active,mode,offline,partner)=>{
    svg.style.display=active?'':'none';
    if(!active)return;
    const target=mode==='cloud'?'cloud':'server';
    const order=Object.keys(lines);
    for(const id of order){
      const line=lines[id];
      const a=points[id],b=points[id==='server'?'cloud':target];
      if(!a||!b||id==='server'&&mode!=='hybrid'){
        line.removeAttribute('d');
        line.classList.remove('current','cut');
        continue;
      }
      const lift=Math.min(105,Math.hypot(a.x-b.x,a.y-b.y)*.3);
      line.setAttribute('d',`M${a.x} ${a.y} Q${(a.x+b.x)/2} ${Math.max(8,Math.min(a.y,b.y)-lift)} ${b.x} ${b.y}`);
      const live=id===active||id===partner||id==='server';
      line.classList.toggle('current',live);
      line.classList.toggle('cut',offline&&(id==='server'||mode==='cloud'));
    }
  };
}
