const one = selector => document.querySelector(selector);
const all = selector => document.querySelectorAll(selector);
const cabinet = route => 'cabinet/index.html#/' + route;
function pressed(selector, current) {
  all(selector).forEach(button => button.setAttribute('aria-pressed', String(current === button)));
}
function menu(open) {
  one('#toggle').setAttribute('aria-expanded', String(open));
  one('#nav').classList.toggle('show', open);
  if(open) one('#nav a').focus({preventScroll:true});
}
document.addEventListener('focusin', e => {
  if(!e.target.closest('#nav,#toggle') && one('#nav').classList.contains('show')) menu(false);
});
document.addEventListener('click', e => menu(!!e.target.closest('#toggle') && !one('#nav').classList.contains('show')));
document.addEventListener('keydown', e => {
  if(e.key === 'Escape' && one('#nav').classList.contains('show')) {
    menu(false);
    one('#toggle').focus();
  }
});
let teaser = 0;
all('[data-move]').forEach(b => b.onclick = () => {
  teaser = (teaser + Number(b.dataset.move) + DEMO.length) % DEMO.length;
  const s = DEMO[teaser];
  one('.example-number').textContent = '0' + (teaser+1) + ' / 06';
  one('.teaser a').href = s.slug + '.html#case';
  one('.teaser a').textContent = s.title + ' ↗';
});
if(one('#search')){
  const search=one('#search');
  const sector=one('#sector');
  sector.onchange=()=>all('[data-groups]')[sector.selectedIndex].click();
  const normalize=s=>s.toLowerCase().replaceAll('ё','е');
  function update(){
    const group=one('[data-groups][aria-pressed=true]').dataset.groups;
    sector.value=group;
    const query=normalize(search.value.trim());
    const filtered=!!query || group!=='0';
    let count=0;
    for(const a of all('.matches a')){
      const text=normalize(a.textContent+' '+a.dataset.search);
      a.hidden=(group!=='0'&&!a.dataset.sectors.includes(group)) || !query.split(/\s+/).every(word=>text.includes(word));
      if(!a.hidden)count++;
    }
    one('.solutions').hidden=filtered;
    one('.matches').hidden=one('#clear').hidden=one('#found').hidden=!filtered;
    one('#found').textContent=count ? 'Задач по вашему выбору · '+count : 'Ничего не найдено. Попробуйте другую формулировку или обсудите задачу с нами.';
  }
  all('[data-groups]').forEach(b => b.onclick = () => {
    pressed('[data-groups]', b);
    update();
  });
  search.oninput=update;
  one('#clear').onclick=()=>{
    search.value='';
    one('[data-groups]').click();
    search.focus();
  };
  window.addEventListener('pageshow',update);
}
if(one('.robot-list')){
  const rows=Array.from(all('.robot-list article'));
  function showGroup(button,selected) {
    pressed('[data-kind]',button);
    for(const row of rows) {
      row.hidden=button!==one('[data-kind]') && row.dataset.type!==button.dataset.kind;
      row.querySelector('details').open=false;
    }
    (selected || rows.find(row=>!row.hidden)).querySelector('details').open=true;
  }
  function revealTask(){
    const target=rows.find(row=>'#'+row.id===location.hash);
    if(!target) return;
    showGroup(one('[data-kind]'),target);
    target.scrollIntoView({behavior:'instant',block:'start'});
  }
  all('[data-kind]').forEach(button=>button.onclick=()=>{
    if(location.hash.startsWith('#task-')) history.replaceState(null,'','#scope');
    showGroup(button);
  });
  showGroup(one('[data-kind]'));
  window.addEventListener('hashchange',revealTask);
  revealTask();
}
all('[data-screen]').forEach(button => {
  button.onclick = () => {
    const target = document.getElementById(button.getAttribute('aria-controls'));
    pressed('[data-screen]',button);
    all('.screen-stage a').forEach(item => item.hidden = item !== target);
    one('#screen-note').textContent = target.dataset.note;
    one('#screen-link').href = target.href;
  };
});

function preview(b) {
  pressed('[data-preview]', b);
  const s = DEMO[b.dataset.preview];
  one('.preview .line').href = s.slug + '.html#case';
  one('.report small').textContent = s.source;
  one('.report h3').textContent = s.question;
  one('.records').innerHTML = s.signals.map(([a,d,c])=>`<div><span>${a} · ${d}</span><strong>${c}</strong></div>`).join('');
  one('.report .btn').href = cabinet(s.route);
}
all('[data-preview]').forEach((b,i) => {
  b.onclick = () => preview(b);
  if(!i) preview(b);
});
const modules = one('.modules');
if(modules) {
  const s = DEMO[modules.dataset.index];
  modules.innerHTML = s.modules.map(id=>`<a href="${cabinet(id)}">${SECTIONS.find(x=>x.id===id).title} <span>↗</span></a>`).join('');
  const next = one('[data-next]');
  let current = 0;
  function step(n) {
    current = n;
    pressed('[data-step]',one('[data-step="'+n+'"]'));
    one('.story p').textContent = s.steps[n];
    next.textContent = n ? 'Посмотреть решение →' : 'Проверить причину →';
    next.hidden = n === 2;
    one('.story a').hidden = !next.hidden;
  }
  all('[data-step]').forEach((b,i)=>b.onclick=()=>step(i));
  next.onclick = () => {
    step(current+1);
    if(next.hidden) one('.story a').focus({preventScroll:true});
  };
}
const places = {
  herd:['Стадо','126 дойных коров','За сутки получено 4 286 л молока. Сравните группы и откройте карточку животного.','moloko'],
  feed:['Корма','28 минут без доступа к корму','Сверьте журнал проходов машины с отметками камеры в секции 2.','stol'],
  fields:['Поля','6,4 га на осмотр','На снимке с дрона видны два участка с редкими всходами. Сравните их с контрольной зоной.','polya'],
  gates:['Весовая','4 незакрытых рейса','Сравните данные взвешивания с накладными. Найдите машины, которые ещё на площадке.','vesovaya'],
  books:['Лаборатория','Влажность зерна 15,2 %','Проверьте условия договора и назначьте повторный отбор пробы.','partii'],
  robot:['Роботы','Задержка на 17 минут','Проверьте время готовности смеси и выезда раздатчика.','cikly'],
  shift:['Смена','3 записи в журнале','Сверьте сообщения бригадира и передайте оставшиеся вопросы следующей смене.','smena']
};
// Данные демонстрации. События не передаются с реальных устройств.
const devices = {
  satellite:['Спутник','Куда отправить дрон?', 'Снимает поля в разные дни. Спутник показан в условном масштабе.', 'Система сравнивает снимки без облаков и отмечает участки, где изменилось состояние посевов.', 'Агроном выбирает точки для облёта и осмотра на земле.'],
  dog:['Робособака','Где проверить посевы?', 'Снимает нижние листья кукурузы в междурядьях.', 'ИИ отмечает пожелтевшие листья на карте.', 'Агроном осматривает растения и берёт пробы.'],
  drone:['Дрон','Какие участки обойти?', 'Передаёт снимки поля после облёта.', 'ИИ выделяет пропуски всходов и оценивает их площадь.', 'Агроном проверяет отмеченные зоны перед пересевом.'],
  camera:['Камера','Доступен ли корм?', 'Показывает кормовой стол после раздачи.', 'ИИ замечает, что корм оказался далеко от животных.', 'Мастер направляет пододвигатель и проверяет новый кадр.'],
  probe:['Датчик','Не жарко ли коровам?', 'Измеряет температуру и влажность в коровнике.', 'Система рассчитывает индекс тепловой нагрузки и сравнивает его с порогом для секции.', 'Зоотехник проверяет вентиляторы и поилки. Через 30 минут сверяет новый замер.'],
  tractor:['Трактор','Где остались пропуски?', 'Передаёт маршрут и время работы орудия.', 'Система сверяет обработанные полосы с заданием.', 'Диспетчер уточняет у механизатора, куда нужно вернуться.'],
  cart:['Кормораздатчик','Почему задержалась раздача?', 'Сообщает время выезда и номер секции.', 'Система сверяет цикл с графиком замеса.', 'Мастер проверяет задержку и уточняет план смены.'],
  collar:['Ошейник','Кому нужен осмотр?', 'Датчик передаёт активность животного.', 'Система сравнивает её с обычным уровнем этой коровы.', 'Зоотехник сверяет наблюдение с надоями и осматривает корову.'],
  scale:['Весы','Весь ли груз доставлен?', 'Фиксируют вес машины до и после разгрузки.', 'Система сравнивает разницу с массой в накладной.', 'Кладовщик проверяет расхождение до приёмки партии.'],
};
const recipients={satellite:'Агроном',dog:'Агроном',drone:'Агроном',camera:'Мастер',probe:'Зоотехник',tractor:'Диспетчер',cart:'Мастер',collar:'Зоотехник',scale:'Кладовщик'};
const views={satellite:'polya',dog:'osmotry',drone:'polya',camera:'stol',probe:'klimat',tractor:'tehnika',cart:'cikly',collar:'korova',scale:'vesovaya'};
const pairs={
  satellite:['drone','Сверить со снимками дрона','Что изменилось на поле?','Спутник показывает участок с редкими всходами. Дрон снимает его крупным планом.','ИИ совмещает снимки по координатам и уточняет границы пропусков.'],
  dog:['drone','Добавить снимки дрона','Где осмотреть посевы вблизи?','Дрон выделяет неоднородные участки. Робособака снимает растения в этих точках.','ИИ сопоставляет снимки по координатам и отмечает пожелтевшие листья.'],
  drone:['tractor','Сверить с маршрутом трактора','Где проверить качество сева?','Дрон снимает всходы, трактор передаёт маршрут сеялки.','Система накладывает карту пропусков на проходы сеялки.'],
  camera:['cart','Добавить журнал раздачи','Почему корм недоступен?','Камера показывает кормовой стол, раздатчик сообщает время прохода.','ИИ проверяет, остался ли корм в пределах досягаемости после раздачи.'],
  cart:['camera','Сверить с камерой','До какой секции дошёл корм?','Раздатчик отмечает проход. Камера снимает стол в этой секции.','Система сверяет время прохода с появлением корма на записи.'],
  tractor:['drone','Сверить со снимками дрона','Где проверить пропуски?','Трактор передаёт маршрут сева, дрон снимает всходы.','Система отмечает участки, где редкие всходы совпали с пропуском прохода.'],
};
function farm(host) {
  let model;
  let selected = 'herd';
  let device='dog', network=true, location='local', offline=false;
  const panel=one('.signal');
  const modeText=one('.farm-intro p');
  const internet=one('.online');
  const viewer=host.parentElement;
  const expand=one('[data-expand]');
  if(document.fullscreenEnabled && viewer.requestFullscreen){
    expand.hidden=false;
    expand.title='На весь экран';
    expand.onclick=async()=>{
      try{
        if(document.fullscreenElement===viewer)await document.exitFullscreen();
        else await viewer.requestFullscreen();
      }catch{
        expand.hidden=true;
      }
    };
    document.addEventListener('fullscreenchange',()=>{
      const full=document.fullscreenElement===viewer;
      expand.title=full?'Свернуть':'На весь экран';
      expand.setAttribute('aria-label',expand.title);
      expand.querySelector('path').setAttribute('d',full
        ?'M3 9H9V3 M15 3V9H21 M21 15H15V21 M9 21V15H3'
        :'M3 9V3H9 M15 3H21V9 M21 15V21H15 M9 21H3V15');
    });
  }
  const route=one('.signal-route');
  const pair=one('.pair');
  let paired=false;
  pair.onclick=()=>{
    paired=!paired;
    if(paired)model?.reset();
    showSignal();
  };
  const picker=document.createElement('select');
  picker.className='device-picker';
  picker.setAttribute('aria-label','Устройство на ферме');
  for(const [id,[name]] of Object.entries(devices))picker.add(new Option(name,id));
  picker.onchange=()=>pick(picker.value);
  function showSignal(){
    const [name,title,source,analysis,decision]=devices[device];
    const comparison=pairs[device];
    const second=paired?comparison[0]:null;
    const sources=paired?name+' + '+devices[second][0]:name;
    pair.hidden=!comparison;
    pair.textContent=paired?'−  Только '+name.toLowerCase():comparison?'+  '+comparison[1]:'';
    pair.setAttribute('aria-pressed',String(paired));
    one('[data-view]').href=cabinet(views[device]);
    const cloud=location==='cloud';
    const stalled=cloud && offline;
    picker.value=device;
    const link=cloud?'Облако':'Сервер фермы';
    route.textContent=stalled?sources+'  ·  Нет связи с облаком':[sources,link,recipients[device]].join('  →  ');
    if(location==='hybrid')route.textContent+=offline?'  ·  Офис ждёт связи':'  +  Офис';
    if(location==='local'&&offline)route.textContent+='  ·  Локальная сеть работает';
    route.classList.toggle('delayed',offline && location!=='local');
    panel.querySelector('small').textContent='Учебный пример · '+name;
    panel.querySelector('h3').textContent=paired?comparison[2]:title;
    const steps=[
      [sources,stalled?'Без связи данные останутся на площадке, если настроена локальная запись.':paired?comparison[3]:source],
      [cloud?'Облачный сервер':'Сервер фермы', stalled?'Передача прервана. Новых данных для анализа нет.':paired?comparison[4]:analysis],
      [stalled?'Кабинет ждёт связи':'На ферме',stalled?'В облаке осталась последняя сводка. Для новых уведомлений нужна связь.':paired&&device==='satellite'?'Агроном проверяет отмеченные места в поле и решает, нужен ли пересев.':decision],
    ];
    if(location==='hybrid')steps.push(['В офисе',offline?'Сводка обновится после восстановления связи.':'В облако уходит сводка событий без исходных записей.']);
    if(location==='local'&&offline) steps.push(['Без интернета','Проверки продолжаются внутри сети фермы.']);
    if(offline&&!cloud&&device==='satellite')steps.push(['Архив снимков','Сервер работает с загруженными снимками. Для получения новых снимков от поставщика нужна связь.']);
    panel.querySelector('ol').innerHTML=steps.map(([a,b])=>`<li><strong>${a}</strong> ${b}</li>`).join('');
    pressed('[data-device]',one('[data-device="'+device+'"]'));
    model?.connect(network?device:null,location,offline,second);
  }
  function changeLocation(next){
    location=next;
    all('[data-host]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.host===location)));
    all('.deployment').forEach(p=>p.hidden=p.id!=='host-'+location);
    showSignal();
  }
  all('[data-host]').forEach(b=>b.onclick=()=>changeLocation(b.dataset.host));
  one('.hosting-options').hidden=false;
  internet.onclick=()=>{
    offline=!offline;
    internet.setAttribute('aria-pressed',String(offline));
    internet.textContent=offline?'Нет интернета':'Интернет есть';
    showSignal();
  };
  function layer(value){
    network=value==='network';
    pressed('[data-layer]',one('[data-layer="'+value+'"]'));
    one('.context').hidden=network;
    picker.hidden=route.hidden=panel.hidden=one('.network-tools').hidden=!network;
    all('[data-place]').forEach(b=>b.hidden=network);
    all('[data-device]').forEach(b=>b.hidden=!network);
    modeText.textContent=network?'Выберите устройство. Отключите интернет на схеме и посмотрите, кто продолжит получать сигналы.':'Выберите участок, чтобы увидеть показатели и перейти к проверке.';
    showSignal();
    if(!network)model?.select(selected,false);
    model?.reset();
  }
  function pick(id) {
    if(id==='server'||id==='cloud'){
      if(document.fullscreenElement===viewer)document.exitFullscreen();
      one('#start').scrollIntoView();
      one('.hosting-options [aria-pressed=true]').focus({preventScroll:true});
      return;
    }
    if(devices[id]){
      paired=false;
      device=id;
      showSignal();
      return;
    }
    selected = id;
    const [place,title,description,route] = places[id];
    model?.select(id,true);
    one('.context small').textContent = 'Учебная ферма · ' + place;
    one('.context h3').textContent = title;
    one('.context p').textContent = description;
    one('.context a').href = cabinet(route);
    pressed('.farm-index button',one('[data-place="'+id+'"]'));
  }
  one('.farm-index').innerHTML = Object.entries(places).map(([id,[label]])=>`<button data-place="${id}">${label}</button>`).join('')
    +Object.entries(devices).map(([id,[name]])=>`<button data-device="${id}">${name}</button>`).join('');
  one('.farm-index').append(picker);
  all('[data-place]').forEach(b=>b.onclick=()=>pick(b.dataset.place));
  all('[data-device]').forEach(b=>b.onclick=()=>pick(b.dataset.device));
  all('[data-layer]').forEach(b=>b.onclick=()=>layer(b.dataset.layer));
  pick(selected);
  changeLocation(location);
  layer('network');
  const observer = new IntersectionObserver(entries => {
    if(entries[0].isIntersecting) {
      observer.disconnect();
      loadModel(host,pick).then(view => {
        model = view;
        showSignal();
        if(!network) model?.select(selected,selected!=='herd');
      });
    }
  }, {rootMargin:'400px'});
  observer.observe(host);
}
async function loadModel(host,pick) {
  let model;
  try {
    const {mount} = await import('./media/valley.js');
    model = mount(host,pick,devices);
  } catch {
    host.innerHTML = '<img src="media/valley.webp" alt="Схема учебной фермы">';
  }
  if(!model?.interactive) {
    one('.farm-intro p').textContent = 'Выберите устройство в списке, чтобы проследить путь сигнала без 3D.';
    return model;
  }
  one('.farm-tools').hidden = false;
  one('[data-reset]').onclick = () => model.reset();
  all('[data-zoom]').forEach(b=>b.onclick=()=>model.magnify(Number(b.dataset.zoom)));
  let motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const toggle = one('[data-motion]');
  function update() {
    model.setMotion(motion);
    toggle.textContent = motion ? 'Пауза' : 'Движение';
  }
  toggle.onclick = () => {motion = !motion; update()};
  update();
  return model;
}
if(one('#valley')) farm(one('#valley'));
