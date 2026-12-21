const storyFor = route => DEMO.find(s => s.route === route);
const taskFor = route => state.tasks.find(t => t.story === route);
const sectionFor = id => SECTIONS.find(s=>s.id===id);
const taskStatus = task => ({open:"В работе",done:"Выполнено",overdue:"Просрочено"})[task.status];
const go = (route, title=sectionFor(route).title) => `<a class="table-link" href="#/${route}">${title} →</a>`;
const numberRu = n => n.toLocaleString('ru-RU');
function metricsFor(section) {
  const tasks = state.tasks;
  const done = tasks.filter(t=>t.status==='done').length;
  const counts = [
    ["В работе",tasks.length-done,"включая просроченные"],
    ["Завершено",done,"из "+tasks.length,"good"],
    ["Просрочено",tasks.filter(t=>t.status==='overdue').length,"на начало смены","bad"],
    ["Высокий приоритет",tasks.filter(t=>t.priority==='high' && t.status!=='done').length,"требуют внимания","warn"]
  ];
  if(section.id==='svodka') return [
    ...section.metrics,
    ["Техника в работе",fleet.active+" из "+fleetTotal,fleet.base+" на базе · "+fleet.service+" требуют ТО"],
    sectionFor("kormoceh").metrics[0]
  ];
  if(section.id==='zadachi') return counts;
  if(section.id==='korova') {
    const c=COWS.find(c=>c.tag===state.selectedCow);
    return [[c.tag,c.name,c.group],["Надой",numberRu(c.yield)+" л","за сутки"],["Упитанность",numberRu(c.bcs),"из 5 баллов"],["Походка",c.mobility,"из 100 баллов"]];
  }
  const s=storyFor(section.id);
  return section.metrics.length ? section.metrics : s ? s.signals : [];
}

function practice() {
  return `<div class="practice">${DEMO.map(s=>{
    const task=taskFor(s.route);
    return `<a href="#/${s.route}"><img src="../media/${s.photo}.webp" alt=""><div><small>${s.product} · ${task ? taskStatus(task) : s.title}</small><strong>${s.question}</strong></div><span>↗</span></a>`;
  }).join('')}</div>`;
}
function fieldPlan(){
  return `<div class="field-plan" aria-label="Условная схема поля Северное-4">
    <button aria-pressed="true" data-zone="0">А · 4,1 га</button>
    <button aria-pressed="false" data-zone="1">Б · 2,3 га</button>
    <span>Схема облёта · 24 мая</span></div>
    <p id="reading" aria-live="polite">${zoneInfo(0)}</p>`;
}
function zoneInfo(i){
  const signal = storyFor("polya").signals[i];
  return signal[0]+" · "+signal[2]+". "+(i ? "Уточните границы тени на месте." : "Проверьте густоту на нескольких отрезках ряда.");
}
function investigation(s){
  const task=taskFor(s.route);
  const links = s.modules.slice(1).map(id=>go(id)).join('');
  return `<section class="investigation">
  <div class="evidence">
    ${s.route==='polya'?fieldPlan():`<img src="../media/${s.photo}.webp" alt="">`}
    <div class="observations">${s.signals.map(([a,b,c])=>`<div><span>${a} · ${b}</span><strong>${c}</strong></div>`).join('')}</div>
  </div>
  <div class="decision">
    <small>${s.source}</small><h2>${s.question}</h2>
    <ol>${s.steps.map((step,i)=>`<li><strong>${['Сигнал','Проверка','Следующий шаг'][i]}</strong>${step}</li>`).join('')}</ol>
    ${task?taskRows([task]):`<button class="button accent" data-new-task data-story="${s.route}">Назначить проверку →</button>`}
    <div class="links">${go('zadachi','Все задачи')}${go('svodka','Сводка')}</div>
  </div>
  <div class="links related">${links}<a class="table-link" href="../${s.slug}.html">Возможности решения ↗</a></div>
  </section>`;
}
function extra(id){
  switch(id){
    case 'osmotry':
      return card("Маршрут агронома",table("Точки обхода",["Участок","Площадь","По снимку","Что проверить"],
        storyFor('polya').signals.map((row,i)=>[...row,['Пересчитать всходы','Повторить замер без тени','Сверить с планом 70 тыс./га'][i]])),go('polya'));
    case 'proby':
      return card("Протокол 19-А · пшеница",table("Проба по ТТН-0379",["Показатель","Измерено","Договор 24-З","Вывод"],[
        ["Влажность","15,2 %","до 14,5 %",statusBadge("Выше на 0,7 п. п.")],
        ["Повторный замер","Нет данных","До разгрузки","Сверить место отбора и номер образца"]
      ]),go('partii','К партии'))+`<div class="links">${go('vesovaya')}${go('dokumenty')}${go('ii-yurist')}</div>`;
    case 'roboty':
      return card("Оборудование фермы",table("Последний обмен",["Номер","Установка","Последняя запись","Разбор"],[
        ["Р-02","Кормораздатчик","06:29 · доставлено 1 380 кг",go("cikly")],
        ["П-01","Пододвигатель","08:08 · проход подтверждён",go("stol")],
        ["Д-03","Доильная установка","09:40 · данные получены",go("moloko")]
      ]));
    default: return '';
  }
}
function renderAnalyst(){
  return card("Вопрос по хозяйству",`<div class="filters">${["Что с кормами?","Где редкие всходы?","Какой надой?","Сколько задач?","Расход топлива","Проба пшеницы"].map(q=>`<button class="button ghost" data-ask>${q}</button>`).join('')}</div>
    <div class="assistant-messages" aria-live="polite"></div>
    <form class="assistant-form" id="page-assistant-form"><input required aria-label="Вопрос" id="page-assistant-input" placeholder="Спросите о смене"><button class="button accent">Спросить</button></form>`);
}
function assistantAnswer(question){
  const q=question.toLowerCase();
  let route='svodka',answer='В демо нет ответа на этот вопрос. Выберите пример в сводке или спросите о задачах.';
  if(/задач|поруч|сегодня/.test(q)){
    route='zadachi';
    answer='В работе '+state.tasks.filter(t=>t.status!=='done').length+' из '+state.tasks.length+'. Откройте очередь, чтобы назначить проверку или записать результат.';
  }else if(/молок|надо[йия]|удой/.test(q)){
    route='moloko'; answer='За сутки получили 4 286 л от 126 дойных коров. Это на 196 л больше, чем накануне.';
  }else if(/здоров|походк|осмотр|коров/.test(q)){
    route='moloko';answer='У KRS-1042 оценка походки снизилась с 86 до 78. Сверьте с осмотром и отметьте результат в задачах.';
  }else{
    const i=[/корм|стол/,/пол[еяю]|всход|посев/,/топлив|бензин|расход/,/зерн|проб|пшениц|влажн/,/смен|журнал/,/робот|цикл/].findIndex(r=>r.test(q));
    if(i>=0){route=DEMO[i].route;answer=DEMO[i].steps.slice(0,2).join(" ")}
  }
  return {route,answer,source:sectionFor(route).title};
}

function prepareTask(button){
  const form=$('#task-form');
  form.reset();
  const s=storyFor(button.dataset.story);
  const route=s?.route || state.route;
  const fields=form.elements;
  fields.area.innerHTML=SECTIONS.filter(x=>x.id!=='zadachi').map(x=>`<option value="${x.id}">${x.title}</option>`).join('');
  fields.area.value=route==='zadachi'?'svodka':route;
  form.dataset.story=s?.route || '';
  fields.area.disabled=!!s;
  if(s){
    fields.title.value=s.task;
    fields.note.value=s.source;
    fields.owner.value=s.owner;
  }else if(route==='korova') fields.title.value="Осмотреть "+state.selectedCow;
  $('#task-dialog').showModal();
}
function finishTask(task,checked) {
  if(!checked){
    task.status=task.before || 'open';
    task.result='';
    saveTasks();render();
    return;
  }
  const form=$('#result-form');
  form.reset();
  $('#task-name').textContent=task.title;
  form.onsubmit=e=>{
    e.preventDefault();
    const result=form.elements.result.value.trim();
    if(!result){form.elements.result.value="";return form.elements.result.reportValidity()}
    task.before=task.status;
    task.status='done';
    task.result=result;
    saveTasks();
    $('#finish').close();
    render();
    showToast('Результат добавлен в сводку');
  };
  $('#finish').showModal();
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b)return;
  if(b.matches('[data-zone]')){
    $$('[data-zone]').forEach(zone=>zone.setAttribute('aria-pressed',String(zone===b)));
    $('#reading').textContent=zoneInfo(Number(b.dataset.zone));
  }
  if(b.matches('[data-ask]')){
    $('#page-assistant-input').value=b.textContent;
    $('#page-assistant-form').requestSubmit();
  }
  if(b.id==='reset' && confirm('Вернуть исходные учебные задачи? Ваши поручения и результаты в этом браузере будут удалены.')){
    state.tasks=structuredClone(INITIAL_TASKS);
    state.taskFilter='all';
    state.selectedCow=COWS[0].tag;
    state.customDocuments=[];
    $('#assistant-messages').replaceChildren();
    $('#assistant-close').click();
    saveTasks();closeSidebar();location.hash='#/svodka';render();
    showToast('Учебные данные восстановлены');
  }
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && !$('dialog[open]')){
    closeSidebar();
    $('#assistant-close').click();
  }
});
