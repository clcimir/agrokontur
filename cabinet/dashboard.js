// Shared visual language for navigation, operational indicators and charts.
const glyphs = {
  expand:"M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6",
  close:"M5 5l14 14M5 19 19 5",
  svodka:"M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  smena:"M5 20V4a1 1 0 0 1 1-1h13v15H7a2 2 0 0 0 0 4h12M9 8h6M9 12h4",
  zadachi:"M8 5H5a1 1 0 0 0-1 1v15h16V6a1 1 0 0 0-1-1h-3M8 3h8v4H8zM8 14l3 3 5-6",
  uchet:"M4 2h16v20H4zM8 6h8v3H8zM8 13h1m3 0h1m3 0h.1M8 17h1m3 0h1m3 0h.1",
  "ii-analitik":"M10 3c0 6-3 9-8 9 5 0 8 3 8 9 0-6 3-9 8-9-5 0-8-3-8-9ZM19 2v6m-3-3h6M19 16v5m-2.5-2.5h5",
  "ii-yurist":"M12 3v18m-6 0h12M3 7l18-2M5 7l-4 8h8L5 7m14-2-4 8h8l-4-8",
  stol:"M2 12h20l-4 7H6zM6 19v2m12-2v2M4 12c1-4 4-4 6-3 0-5 6-5 7 0 3-1 4 2 4 3",
  kormoceh:"M5 22V7l7-5 7 5v15M5 8h14M5 16h14M9 8v14",
  moloko:"M12 2c-2 4-8 10-8 13a8 8 0 0 0 16 0c0-3-6-9-8-13ZM8 15a4 4 0 0 0 3 4",
  korova:"M6 6 3 3m15 3 3-3M6 11C2 11 1 8 1 6h5l3-2h6l3 2h5c0 2-1 5-5 5l-1 6M6 6l1 11M9 10h.1m5.9 0h.1M10 15h4a4 3.5 0 1 1 0 7h-4a4 3.5 0 1 1 0-7ZM10 18.5h.1m3.9 0h.1",
  klimat:"M10 14V5a3 3 0 1 0-6 0v9a5 5 0 1 0 6 0ZM7 9v9M15 7h6m-6 5h4m-4 5h6",
  watch:"M3 5h12v14H3zM15 10l6-4v12l-6-4Z",
  polya:"m2 6 7-3 6 3 7-3v15l-7 3-6-3-7 3ZM9 3v15M15 6v15",
  osmotry:"M12 22v-8Q2 14 2 5q10 0 10 9c0-7 3-11 10-11q0 11-10 11M6 22h12",
  toplivo:"M3 21h12M5 21V3h9v18M5 10h9m0 3h2q2 0 2 2v2a2 2 0 0 0 4 0V8l-4-4M19 5v5h3",
  tehnika:"M12 16a5 5 0 1 1-10 0 5 5 0 1 1 10 0Zm10 2a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM5 11V4m-2 0h9l2 7h6v4M12 18h4M17 11V6",
  vesovaya:"M3 3h18v18H3zM7 9q5-5 10 0l-3 4h-4ZM12 12l2-4",
  lyudi:"M16 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0Zm4-4a4 4 0 0 1 0 8m1 4q4 0 4 6",
  partii:"M3 7l9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5M12 12v10M8 4.5l9 5",
  proby:"M8 3h8m-6 0v8L3 21h18l-7-10V3M7 15h10",
  dokumenty:"M5 2h9l5 5v15H5ZM14 2v6h5M9 12h6M9 16h6",
  cikly:"M3 11a9 9 0 0 1 16-5l2 3m0-6v6h-6M21 13a9 9 0 0 1-16 5l-2-3m0 6v-6h6",
  roboty:"M4 7h16v13H4zM12 7V3m-2 0h4M9 12v2m6-2v2M1 11v5m22-5v5",
  search:"M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5",
  download:"M12 2v13m-5-5 5 5 5-5M3 15v6h18v-6",
  date:"M3 5h18v16H3zM8 3v4m8-4v4M3 10h18",
  flag:"M5 22V3q4-2 8 0t7 0v11q-3 2-7 0t-8 0",
  arrow:"M4 12h16m-6-6 6 6-6 6",
  up:"M6 18 18 6M7 6h11v11",
  menu:"M3 6h18M3 12h18M3 18h18"
};
function glyph(name){
  return `<svg class="glyph" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${glyphs[name] || glyphs.svodka}"/></svg>`;
}

const dailyMilk=[4010,4140,4085,4202,4168,4250,4194,4310,4272,4090,4218,4260,4090,4286];
const milkDates=dailyMilk.map((_,i)=>String(i+6).padStart(2,'0')+'.12');
const feedMass = FEED_GROUPS.map(row=>Number(row[2].replace(/\D/g,'')));
const herdSize = FEED_GROUPS.reduce((sum,row)=>sum+Number(row[1]),0);
const milking = herdSize-Number(FEED_GROUPS.at(-1)[1]);

// Interpolate between observations without overshooting local highs and lows.
function seriesPath(values,x,y){
  const points=values.map((v,i)=>[x(i),y(v)]);
  const slopes=points.slice(1).map(([u,v],i)=>(v-points[i][1])/(u-points[i][0]));
  function tangent(i){
    if(i===0) return slopes[0];
    if(i===slopes.length) return slopes[i-1];
    const a=slopes[i-1], b=slopes[i];
    return a*b>0 ? 2*a*b/(a+b) : 0;
  }
  return 'M'+points[0]+points.slice(1).map(([u,v],i)=>{
    const [a,b]=points[i], dx=(u-a)/3;
    return `C${a+dx},${b+dx*tangent(i)} ${u-dx},${v-dx*tangent(i+1)} ${u},${v}`;
  }).join('');
}

function kpiGraphic(i){
  if(i===0){
    const percent=100*milking/herdSize;
    return `<span class="kpi-gauge" aria-label="Доля дойных коров ${Math.round(percent)} %">
      <svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="28" stroke="#ffffff30"/>
      <circle cx="32" cy="32" r="28" stroke="#d8f78c" pathLength="100" stroke-dasharray="${percent} 100" stroke-linecap="round"/></svg>${Math.round(percent)}%</span>`;
  }
  if(i===1){
    const path=seriesPath(dailyMilk,j=>j*100/(dailyMilk.length-1),v=>38-(v-4000)/10);
    return `<svg class="kpi-curve" viewBox="0 0 104 44" aria-hidden="true">
      <defs><linearGradient id="spark" x2="0" y2="1"><stop stop-color="#87cd77" stop-opacity=".6"/><stop offset="1" stop-color="#87cd77" stop-opacity="0"/></linearGradient></defs>
      <path d="${path}L100 44H0Z" fill="url(#spark)"/><path d="${path}" fill="none" stroke="#248250" stroke-width="2.3" stroke-linejoin="round"/></svg>`;
  }
  if(i===2) return `<span class="kpi-fleet" aria-hidden="true">${fleetSegments()}</span>`;
  return `<span class="kpi-feed" aria-hidden="true">${feedMass.map(v=>`<i style="width:${100*v/Math.max(...feedMass)}%"></i>`).join('')}</span>`;
}

function fleetSegments(){
  return Object.keys(fleet).filter(type=>type!=='offline').map(type=>`<i class="${type}"></i>`.repeat(fleet[type])).join('');
}

const sites=[
  {id:'polya',x:30,y:30,name:'Поле Северное-4',note:'6,4 га из 80 га требуют осмотра · архив мая',
   boundary:'M55 0H383L316 166Q300 211 262 193L162 150Q109 135 99 92L64 59Z'},
  {id:'tehnika',x:43,y:61,name:'Поле Южное-2',note:VEHICLES[1][0]+' · '+VEHICLES[1][3].toLowerCase(),
   boundary:'M28 382Q49 302 157 270L264 229Q321 210 404 272L486 329L532 382Z'},
  {id:'kormoceh',x:61,y:34,name:'Кормоцех',note:'7 замесов · 8,64 т на четыре группы',
   boundary:'M369 127L464 119L472 166L365 170Z'},
  {id:'klimat',x:75,y:54,name:'Корпус 2',note:'Индекс тепловой нагрузки 78 · порог 72',
   boundary:'M477 165L534 170L531 234L471 229Z'}
];
let activeSite=0;
function siteLink(){
  const site=sites[activeSite];
  return `<a href="#/${site.id}"><span><strong>${site.name}</strong><small>${site.note}</small></span>${glyph('arrow')}</a>`;
}
function siteView(){
  return `<div class="estate-view">
    <div class="estate-title">${glyph('polya')}Учебная схема</div>
    <button class="expand-site" type="button" aria-label="Развернуть схему" data-expand>${glyph('expand')}</button>
    <svg class="estate-bounds" aria-hidden="true" viewBox="0 0 680 382" preserveAspectRatio="none"><path d="${sites[activeSite].boundary}"/></svg>
    ${sites.map(({x,y,id,name},i)=>`<button type="button" class="estate-pin" data-site="${i}" aria-label="${name}" title="${name}" aria-pressed="${i===activeSite}" style="left:${x}%;top:${y}%">${glyph(id)}</button>`).join('')}
    <div class="estate-detail" aria-live="polite">${siteLink()}</div>
  </div>`;
}
function estatePanel(){
  return `<section class="estate" aria-label="Участки хозяйства">${siteView()}<dialog aria-label="Схема хозяйства" class="estate-dialog"></dialog></section>`;
}
function toggleEstate(){
  const dialog=$('.estate-dialog');
  if(dialog.open){dialog.close();return;}
  const view=$('.estate-view');
  const toggle=$('[data-expand]',view);
  dialog.append(view);
  toggle.innerHTML=glyph('close');
  toggle.setAttribute('aria-label','Свернуть схему');
  dialog.addEventListener('close',()=>{
    dialog.before(view);
    toggle.innerHTML=glyph('expand');
    toggle.setAttribute('aria-label','Развернуть схему');
    toggle.focus({preventScroll:true});
  },{once:true});
  dialog.showModal();
}
function climatePanel(){
  const threshold=72;
  return card("Микроклимат",`<div class="climate-key">Индекс тепловой нагрузки <b>Порог ${threshold}</b></div>
    <div class="bullet-list">${CLIMATE.map(([name,temp,,index,status])=>`<a href="#/klimat" class="${Number(index)>threshold?'is-hot':''}">
      <span>${esc(name)}</span><small>${esc(temp)}</small>
      <i style="--level:${(Number(index)-60)*5}%;--threshold:${(threshold-60)*5}%"><b></b></i><strong>${index}</strong>
      <span class="sr-only">${esc(status)}</span></a>`).join('')}</div>
    <div class="bullet-axis"><span>60</span><span>70</span><span>80</span></div>`,go('klimat','По корпусам'),'climate-panel');
}

function nextTasks(){
  const tasks=state.tasks.filter(task=>task.status!=='done').sort(taskOrder).slice(0,2);
  return `<div class="next-up">${tasks.map(task=>`<button type="button" data-jump="${task.id}">
    <span class="task-icon ${task.status}">${glyph(task.route)}</span>
    <span><strong>${esc(task.title)}</strong><small>${task.status==='overdue'?'Просрочено · ':''}${esc(task.owner)} · ${esc(task.due)}</small></span>
    ${glyph('arrow')}</button>`).join('') || '<p>Все задачи выполнены</p>'}</div>`;
}

function herdPanel(){
  const colors=['#185840','#6caa68','#c2de78','#eab469'];
  const counts=FEED_GROUPS.map(row=>Number(row[1]));
  let angle=0;
  const stops=counts.map((n,i)=>{
    const start=angle;
    angle+=n*100/herdSize;
    return `${colors[i]} ${start}% ${angle-.6}%,white ${angle-.6}% ${angle}%`;
  });
  return card('Состав стада',`<div class="herd-total" style="background:conic-gradient(${stops.join(',')})"><span><b>${herdSize}</b>голов</span></div>
    <ul>${FEED_GROUPS.map(([group,count],i)=>`<li><i style="background:${colors[i]}"></i>${esc(group)}<b>${count}</b></li>`).join('')}</ul>`,go('kormoceh','Рацион'),'herd-panel');
}

let milkPeriod=14;
function milkPanel(){
  return card("Надой по дням",`<div class="milk-view">${milkPlot()}</div>`,
    `<div class="period" role="group" aria-label="Период графика">${[7,14].map(n=>`<button type="button" data-days="${n}" aria-pressed="${n===milkPeriod}">${n} дней</button>`).join('')}</div>`,"milk-panel");
}
function milkPlot(){
  const values=dailyMilk.slice(-milkPeriod);
  const avg=Math.round(values.reduce((a,b)=>a+b,0)/values.length);
  return `<div class="chart-summary"><strong>${numberRu(avg)} л</strong> в среднем за сутки</div>
    ${trendPlot(milkDates.slice(-milkPeriod),values,' л',4000,4400)}
    <div class="chart-extremes"><span>Мин. <b>${numberRu(Math.min(...values))} л</b></span>
    <span>Макс. <b>${numberRu(Math.max(...values))} л</b></span></div>`;
}
// Scale the data path independently of the text. Labels stay legible at phone widths.
function trendPlot(labels,values,unit,min,max,threshold,columns=false){
  const x=i=>columns ? (i+.5)*100/labels.length : labels[i].includes(':') ? parseInt(labels[i],10)*100/23 : i*100/(labels.length-1), y=v=>100*(max-v)/(max-min);
  const path=seriesPath(values,x,y);
  const ticks=[0,1,2,3,4].map(n=>`<div class="tick" style="top:${25*n}%"><span>${numberRu(max-n*(max-min)/4)}</span></div>`);
  const last=values.length-1;
  const pointsUI=values.map((value,i)=>{
    const label=labels[i], position=x(i);
    const short=i===0||i===last||i===Math.floor(last/2);
    const show=last<=6 || (i%2===0&&i<last-1) || i===last;
    return `<button type="button" class="reading${threshold && value>threshold?' above':''}" style="--hit:${100/last}%;left:${position}%;--at:${y(value)}%;--align:${position<20?'0':position>80?'-100%':'-50%'}"
      aria-label="${label}, ${numberRu(value)}${unit}"><i></i>
      <span class="tip">${label} · ${numberRu(value)}${unit}</span></button>
      ${show?`<span class="x-label${short?' keep':''}" style="left:${position}%">${label}</span>`:''}`;
  }).join('');
  return `<div class="plot${columns?' columns':''}"><div class="plot-inner">
    ${ticks.join('')}
    ${columns?'':`<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <defs><linearGradient id="fill-${state.route}" x1="0" y1="0" x2="0" y2="1">
      <stop stop-color="#61b766" stop-opacity=".38"/><stop offset="1" stop-color="#a8d093" stop-opacity=".025"/></linearGradient></defs>
      <path d="${path}L100 100H0Z" fill="url(#fill-${state.route})"/>
      <path d="${path}" stroke="#237348" fill="none" stroke-width="3" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
    </svg>`}
    ${threshold?`<div class="limit" style="top:${y(threshold)}%"><span>Порог ${threshold}</span></div>`:''}
    ${pointsUI}</div></div>`;
}

const dailyWeights=[232.4,241.8,236.2,244.1,238.6,240.2,286.4];
const weightDates=dailyWeights.map((_,i)=>String(i+13)+'.12');
let asBars=true;
function weightPanel(){
  const average=dailyWeights.reduce((a,b)=>a+b,0)/dailyWeights.length;
  return card("Зачётный вес",`<div class="chart-summary"><strong>${numberRu(+average.toFixed(1))} т</strong> в среднем за сутки</div>
    <div class="weight-view">${weightPlot()}</div>
    <div class="chart-extremes"><span>За неделю <b>${numberRu(+(average*7).toFixed(1))} т</b></span>
    <span>Пик <b>${numberRu(Math.max(...dailyWeights))} т</b></span></div>`,
    `<div class="period" role="group" aria-label="Вид графика">
      <button type="button" data-chart="bar" aria-pressed="${asBars}">Столбцы</button>
      <button type="button" data-chart="line" aria-pressed="${!asBars}">Линия</button></div>`,"weight-panel");
}
function weightPlot(){
  return trendPlot(weightDates,dailyWeights,' т',asBars?0:220,asBars?320:300,null,asBars);
}

function rationPanel(){
  const parts=[['Кукурузный силос',18.4],['Люцерна',8.2],['Концентрат',9.6],['Премикс',3.6]];
  const sum=parts.reduce((s,row)=>s+row[1],0);
  const percent=kg=>(kg*100/sum);
  return card('Рацион «Дойная 1»',`<div class="chart-summary"><strong>${numberRu(+sum.toFixed(1))} кг</strong> в смеси</div>
    <div class="mixture" aria-hidden="true">${parts.map(([,kg])=>`<i style="flex:${kg}"></i>`).join('')}</div>
    <ul class="recipe">${parts.map(([name,kg])=>`<li><i></i><span>${name}</span><b>${numberRu(kg)} кг</b><small>${Math.round(percent(kg))} %</small></li>`).join('')}</ul>`);
}

function barChart(labels,values,suffix){
  const max=Math.max(...values);
  return `<div class="compare-bars">${values.map((value,i)=>`<div>
    <span>${esc(labels[i])}</span><i><b style="width:${100*value/max}%"></b></i>
    <strong>${numberRu(value)}${suffix}</strong></div>`).join('')}</div>`;
}

function metricCards(metrics){
  const links=['moloko','moloko','tehnika','kormoceh'];
  const icons=['korova','moloko','tehnika','stol'];
  return `<section class="metrics" aria-label="Ключевые показатели">${metrics.map(([label,value,delta,tone=''],i)=>{
    const home=state.route==='svodka';
    const tag=home?'a':'article';
    return `<${tag} class="metric"${home?' href="#/'+links[i]+'"':''}>
      <span class="metric-label">${home?glyph(icons[i]):''}${esc(label)}${home?glyph("up"):''}</span>
      <span class="metric-core"><strong class="metric-value">${esc(value)}</strong>${home?kpiGraphic(i):''}</span>
      <span class="metric-delta ${tone}">${esc(delta)}</span>
    </${tag}>`;
  }).join('')}</section>`;
}

function taskPanel(){
  const tasks=state.tasks;
  const high=tasks.filter(t=>t.priority==='high' && t.status!=='done').length;
  const series=[['open','Открытые','#267654'],['overdue','Просроченные','#e88248'],['done','Выполненные','#b3d96c']];
  let from=0;
  const slices=[],legend=[];
  for(const [key,label,color] of series){
    const count=tasks.filter(t=>t.status===key).length;
    const end=from+count*100/(tasks.length||1);
    if(count){
      const gap=count===tasks.length?0:Math.min(.65,(end-from)/4);
      slices.push(`${color} ${from}% ${end-gap}%`,`white ${end-gap}% ${end}%`);
    }
    from=end;
    legend.push(`<button type="button" data-route="zadachi" data-queue="${key}">
      <i style="background:${color}"></i>${label}<b>${count}</b>${glyph('arrow')}</button>`);
  }
  return card('Задачи смены',`<div class="task-split">
    <button type="button" data-route="zadachi" class="ring" style="background:${slices.length?'conic-gradient('+slices.join(',')+')':'#e6ede4'}">
      <span><b>${tasks.length}</b>Всего задач</span>
    </button>
    <div class="task-legend">${legend.join('')}</div></div>
    <button class="urgent" type="button" data-route="zadachi" data-queue="high">${glyph('flag')}Высокий приоритет<b>${high}</b>${glyph('arrow')}</button>${nextTasks()}`,
    '<button class="table-link" data-route="zadachi">Все задачи →</button>', 'task-panel');
}

function fleetPanel(){
  const groups=[['active','В работе'],['base','На базе'],['service','Требуется ТО']];
  const bars=fleetSegments();
  const legend=groups.map(([type,label])=>`<li><span><i class="${type}"></i>${label}</span>
    <strong>${fleet[type]}</strong></li>`).join('');
  return card('Состояние парка',`
    <div class="fleet-strip" aria-hidden="true">${bars}</div>
    <ul class="list fleet-legend">${legend}</ul>
    <p class="card-note">На связи ${fleetTotal-fleet.offline} из ${fleetTotal} машин</p>
    <button class="button ghost" data-new-task>Создать задание</button>`,
    '', 'fleet-card');
}

const positions=[['JD',29,20],['CL',32,74],['КЗ',46,54],['JCB',61,40],['УАЗ',76,55]];
function machineDetails(i){
  const [name,type,where,status,,fuel]=VEHICLES[i];
  return `<span><strong>${esc(name)}</strong><small>${esc(type)} · ${esc(where)}</small></span>
    <span>${statusBadge(status)}<small>${esc(fuel)}</small></span>`;
}
function machineMap(){
  return card("Техника на карте",`<div class="fleet-map" role="group" aria-label="Выберите машину">
    ${positions.map(([label,x,y],i)=>`<button type="button" style="left:${x}%;top:${y}%" data-machine="${i}" aria-pressed="${i===0}" aria-label="${esc(VEHICLES[i][0])}">${label}</button>`).join('')}
    </div><div class="machine-status" aria-live="polite">${machineDetails(0)}</div>`,
    `<span class="card-note">Учебная схема · ${positions.length} из ${fleetTotal} машин</span>`);
}

for(const [selector,icon] of [['.global-search','search'],['.topbar-date','date'],['#menu-button','menu'],['#export-button','download'],['#assistant-button','ii-analitik']]){
  $(selector).insertAdjacentHTML('afterbegin',glyph(icon));
}
$('#page').addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button) return;
  if(button.hasAttribute('data-expand')) toggleEstate();
  if(button.hasAttribute('data-site')){
    activeSite=Number(button.dataset.site);
    for(const pin of $$('[data-site]')) pin.setAttribute('aria-pressed',String(pin===button));
    $('.estate-bounds path').setAttribute('d',sites[activeSite].boundary);
    $('.estate-detail').innerHTML=siteLink();
  }
  if(button.dataset.jump) focusTask(Number(button.dataset.jump));
  if(button.matches('.reading')) button.focus({preventScroll:true});
  if(button.dataset.chart){
    asBars=button.dataset.chart==='bar';
    for(const item of $$('[data-chart]')) item.setAttribute('aria-pressed',String(item===button));
    $('.weight-view').innerHTML=weightPlot();
  }
  if(button.hasAttribute('data-days')){
    milkPeriod=Number(button.dataset.days);
    for(const item of $$('[data-days]')) item.setAttribute('aria-pressed',String(item===button));
    $('.milk-view').innerHTML=milkPlot();
  }
  if(button.hasAttribute('data-machine')){
    for(const item of $$('[data-machine]')) item.setAttribute('aria-pressed',String(item===button));
    $('.machine-status').innerHTML=machineDetails(Number(button.dataset.machine));
  }
});
