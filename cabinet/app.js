const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const state = {
  route: "svodka",
  tasks: [],
  selectedCow: "KRS-1042",
  taskFilter: "all",
  customDocuments: [],
  assistantMessages: []
};

const esc = value => String(value ?? "").replace(/[&<>'"]/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;",'"':"&quot;"}[char]));

const statusBadge = status => {
  const value = String(status).toLowerCase();
  const tone = /тревог|ошиб|просроч|риск|нет связи|расхожд|проверка/.test(value) ? "bad" : /высокий|наблюд|опозд|выдан|площадке|обрабатыва|задерж|подтвержд/.test(value) ? "warn" : /норм|онлайн|обработан|синхрон|закрыт|проведён|исправ/.test(value) ? "good" : "info";
  return `<span class="badge ${tone}">${esc(status)}</span>`;
};
const card = (title, content, actions = "", className = "") => `<section class="card ${className}"><div class="card-header"><h2>${title}</h2>${actions}</div>${content}</section>`;
const table = (caption, headers, rows) => `<div class="table-wrapper" tabindex="0" role="region" aria-label="${esc(caption)}"><table><caption>${esc(caption)}</caption><thead><tr>${headers.map(header => `<th scope="col">${esc(header)}</th>`).join("")}</tr></thead><tbody>${rows.map(row => `<tr>${row.map((cell,index) => index === 0 ? `<th scope="row">${cell}</th>` : `<td data-label="${esc(headers[index])}">${cell}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
const sectionIntro = section => `<div class="page-intro"><div><div class="workspace-kicker">Демо · 19 декабря 2026</div><h1>${section.id==='svodka'?'Сводка хозяйства':esc(section.title)}</h1>${section.id==='svodka'?'':`<p>${esc(section.subtitle)}</p>`}</div><div class="page-actions"><button class="button accent" type="button" data-new-task>+ Задача</button></div></div>`;
const taskRows = tasks => {
  if (!tasks.length) return `<div class="empty">В этой очереди пусто.</div>`;
  return `<ul class="list">${tasks.map(task => `<li><label class="check-row ${task.status === "done" ? "completed" : ""}"><input type="checkbox" data-complete="${task.id}" ${task.status === "done" ? "checked" : ""}><span><span class="list-title">${esc(task.title)}</span><span class="list-meta">${esc(task.area)} · ${esc(task.owner)} · ${esc(task.due)}</span><span class="list-meta">${esc(task.note)}</span>${task.result?`<strong class="result">Итог · ${esc(task.result)}</strong>`:""}</span></label><span>${statusBadge(taskStatus(task))} ${statusBadge(task.priority === "high" ? "Высокий" : task.priority === "medium" ? "Средний" : "Низкий")}${task.route===state.route?"":`<button class="table-link" type="button" data-route="${esc(task.route)}" data-task-id="${task.id}">Открыть</button>`}</span></li>`).join("")}</ul>`;
};
const taskOrder = (a,b)=>Number(b.status==="overdue")-Number(a.status==="overdue") || Number(b.priority==="high")-Number(a.priority==="high");
function focusTask(id){
  state.taskFilter="all";
  const focus=()=>{
    const target=$('#page [data-complete="'+id+'"]');
    target?.focus({preventScroll:true});
    target?.scrollIntoView({block:"center"});
  };
  if(state.route==="zadachi"){render();focus();}
  else {
    window.addEventListener("hashchange",focus,{once:true});
    location.hash="#/zadachi";
  }
}
const tasksCard = (limit = 5) => card("Единая очередь работ", taskRows(state.tasks.filter(task => task.status !== "done")
  .sort(taskOrder)
  .slice(0,limit)), `<button class="table-link" type="button" data-route="zadachi">Все задачи →</button>`);
const cowTable = () => table("Животные в наблюдении",["Бирка","Группа","Надой, л","Соматические клетки, тыс./мл","Упитанность","Походка","Состояние"],COWS.map(cow => [`<button class="table-link" type="button" data-cow="${cow.tag}">${cow.tag}</button>`,esc(cow.group),numberRu(cow.yield),cow.scc,numberRu(cow.bcs),cow.mobility,statusBadge(cow.state)]));
const documentsTable = () => table("Последние документы",["Документ","Дата","Источник","Раздел","Статус","Основание"],[...state.customDocuments,...DOCUMENTS].map((doc,index) => [`<button class="table-link" type="button" data-record="${index}">${esc(doc[0])}</button>`,esc(doc[1]),esc(doc[2]),esc(doc[3]),statusBadge(doc[4]),esc(doc[5])]));
const integrationsTable = () => table("Свежесть источников",["Система","Последний обмен","Объём","Статус"],INTEGRATIONS.map(row => [esc(row[0]),esc(row[1]),esc(row[2]),statusBadge(row[3])]));

function renderSvodka() {
  const results=state.tasks.filter(t=>t.status==="done");
  return `<div class="overview">${estatePanel()}${taskPanel()}${milkPanel()}${climatePanel()}</div>
    <h2 class="practice-title">Примеры проверок</h2>${practice()}
    ${tasksCard(4)}
    ${results.length?card("Результаты проверок",taskRows(results)):""}
    <div class="grid three" style="margin-top:16px">${card("Производство",`<ul class="list"><li><span>Дойные коровы<strong>126</strong></span><span class="badge good">34,0 л</span></li><li><span>Из них после отёла<strong>24</strong></span><span class="badge info">контроль</span></li><li><span>Нетели<strong>21</strong></span><span class="badge accent">план</span></li></ul>`,`<button class="table-link" data-route="moloko">Стадо →</button>`)}${card("Отклонения",`<ul class="list"><li><span>THI корпуса 2<strong>78</strong></span><span class="badge warn">4,6 ч</span></li><li><span>Топливо<strong>430 л</strong></span><span class="badge warn">3,35 %</span></li><li><span>Походка KRS-1042<strong>78</strong></span><span class="badge bad">−8</span></li></ul>`,`<button class="table-link" data-route="zadachi">Разобрать →</button>`)}${card("Качество данных",`<div class="split-metrics"><div class="mini"><strong>96,8 %</strong><span>с цитатой</span></div><div class="mini"><strong>6</strong><span>источников</span></div><div class="mini"><strong>4 мин</strong><span>задержка</span></div></div>`,`<button class="table-link" data-route="dokumenty">Документы →</button>`)}</div><div style="margin-top:16px">${integrationsTable()}</div>`;
}
function renderKormoceh() {
  return `<div class="grid main">${card("Выдача по группам",table("Группы кормления",["Группа","Голов","Суточная масса","Замесы","Точность"],FEED_GROUPS.map(row => row.map(cell => esc(cell)))))}${card("Масса корма за сутки",barChart(FEED_GROUPS.map(r=>r[0]),feedMass," кг"))}</div><div class="grid three" style="margin-top:16px">${rationPanel()}${card("Питательность",`<ul class="list"><li><span>Сухое вещество<strong>44,2 %</strong></span><span class="badge good">норма</span></li><li><span>Крахмал<strong>27,8 %</strong></span><span class="badge good">норма</span></li><li><span>Протеин<strong>16,4 %</strong></span><span class="badge info">план</span></li><li><span>NDF<strong>31,2 %</strong></span><span class="badge info">план</span></li></ul>`)}${card("Контроль смесителя",`<p>Завершено 7 из 7 замесов.</p><div class="progress"><i style="width:100%"></i></div><p class="card-note">Отклонение ингредиентов: максимум 2,8 %. Последний замес завершён в 09:18.</p><button class="button ghost" type="button" data-new-task>Назначить проверку</button>`)}</div>`;
}
function renderMoloko() {
  return `<div class="overview">${milkPanel()}${herdPanel()}</div><div class="grid three" style="margin:16px 0">${card("Качество молока",`<ul class="list"><li><span>Жир<strong>3,92 %</strong></span><span class="badge good">норма</span></li><li><span>Белок<strong>3,28 %</strong></span><span class="badge good">норма</span></li><li><span>Соматические клетки<strong>182 тыс.</strong></span><span class="badge good">норма</span></li><li><span>Мочевина<strong>21,6 мг/дл</strong></span><span class="badge info">контроль</span></li></ul>`)}${card("Репродукция",`<ul class="list"><li><span>Ожидаются отёлы<strong>12</strong></span><span class="badge warn">30 дней</span></li><li><span>К осеменению<strong>8</strong></span><span class="badge info">7 дней</span></li><li><span>К проверке стельности<strong>18</strong></span><span class="badge info">список</span></li><li><span>Стельных<strong>64</strong></span><span class="badge good">44 %</span></li></ul>`)}${card("Доильный зал",`<ul class="list"><li><span>Сессий за сутки<strong>3</strong></span><span class="badge good">штатно</span></li><li><span>Пропущено доений<strong>2</strong></span><span class="badge warn">проверить</span></li><li><span>Средняя длительность<strong>6,8 мин</strong></span><span>−0,4 мин</span></li><li><span>Коров в час<strong>52</strong></span><span>+3</span></li></ul>`)}</div>${cowTable()}`;
}
function renderKorova() {
  const cow = COWS.find(item => item.tag === state.selectedCow) || COWS[0];
  return card(cow.name,`<label>Бирка <select data-selected-cow>${COWS.map(c=>`<option ${c.tag===cow.tag?"selected":""} value="${c.tag}">${c.tag} · ${c.name}</option>`).join("")}</select></label>
    <ul class="list"><li>Состояние ${statusBadge(cow.state)}</li><li>День лактации <strong>${cow.dim}</strong></li>
    <li>Соматические клетки <strong>${cow.scc} тыс./мл</strong></li><li>Репродукция <strong>${cow.repro}</strong></li></ul>
    <p class="card-note">Оценка походки помогает выбрать животных для осмотра. Окончательное заключение даёт специалист.</p>`,go('moloko','К стаду')) + taskRows(state.tasks.filter(t=>t.title.includes(cow.tag)));
}
function renderKlimat() {
  return `<div class="grid main">${card("Индекс тепловой нагрузки · вчера",trendPlot(["00:00","04:00","08:00","12:00","16:00","20:00","23:00"],[66,64,67,72,78,74,69],"",60,80,72),"","climate-chart")}${card("Открытая тревога",`<h3>Корпус 2 · THI 78</h3><p>Выше порога 72 уже <strong>4,6 часа</strong>. Пик в 15:40. Замеры поступают каждые 4 минуты.</p><ul class="list"><li><span>Проверить вентиляторы<strong>2 и 4</strong></span>${statusBadge("Назначить")}</li><li><span>Проверить поилки и поток воды<strong>все линии</strong></span></li><li><span>Повторный замер<strong>через 30 мин</strong></span></li></ul><button class="button accent" data-new-task>Назначить осмотр</button>`,"","warning-card")}</div><div style="margin-top:16px">${table("Состояние корпусов",["Корпус","Температура","Влажность","THI","Состояние","Замер"],CLIMATE.map(row => [esc(row[0]),esc(row[1]),esc(row[2]),esc(row[3]),statusBadge(row[4]),esc(row[5])]))}</div>`;
}
function renderTehnika() {
  return `<div class="grid main">${machineMap()}${fleetPanel()}</div><div style="margin-top:16px">${table("Машины и показатели",["Машина","Тип","Позиция","Статус","Наработка / пробег","Расход"],VEHICLES.map(row => [esc(row[0]),esc(row[1]),esc(row[2]),statusBadge(row[3]),esc(row[4]),esc(row[5])]))}</div>`;
}
function renderToplivo() {
  return `<div class="grid three">${card("Резервуар А · ДТ",`<p class="metric-value">24,8 м³</p><div class="progress"><i style="width:69%"></i></div><p class="card-note">69 % · хватит на 18 суток</p>`)}${card("Резервуар Б · ДТ",`<p class="metric-value">10,2 м³</p><div class="progress"><i style="width:46%"></i></div><p class="card-note">46 % · хватит на 9 суток</p>`)}${card("Резервуар В · бензин",`<p class="metric-value">3,4 м³</p><div class="progress"><i style="width:57%"></i></div><p class="card-note">57 % · хватит на 24 суток</p>`)}</div><div class="grid main" style="margin-top:16px">${card("Путевые листы",table("Документы списания",["Документ","Машина","Дата","Списано","Статус"],WAYBILLS.map(row => [esc(row[0]),esc(row[1]),esc(row[2]),esc(row[3]),statusBadge(row[4])])))}${card("Сверка колонки и листов",`<p class="metric-value">430 л</p><p>Налито 12 840 л · списано 12 410 л.</p><div class="progress"><i style="width:3.35%;background:var(--warn)"></i></div><p class="card-note">Расхождение 3,35 %. Проверьте ПЛ-2026-180 и две выдачи без номера машины.</p><button class="button accent" data-route="dokumenty">Перейти к документам</button>`,"","warning-card")}</div>`;
}
function renderVesovaya() {
  return `<div class="grid main">${weightPanel()}${card("Расчёт зачётного веса",`<ul class="list"><li><span>Брутто<strong>462,8 т</strong></span></li><li><span>Тара<strong>−172,6 т</strong></span></li><li><span>Физическое нетто<strong>290,2 т</strong></span></li><li><span>Влажность и сорность<strong>−3,8 т</strong></span></li><li><span>Зачётный вес<strong>286,4 т</strong></span><span class="badge good">проверено</span></li></ul>`)}</div><div style="margin-top:16px">${table("Товарно-транспортные накладные",["ТТН","Машина","Груз","Брутто","Зачётный вес","Статус"],WEIGHING.map(row => [esc(row[0]),esc(row[1]),esc(row[2]),esc(row[3]),esc(row[4]),statusBadge(row[5])]))}</div>`;
}
function renderLyudi() {
  return `<div class="grid three">${card("Смена сегодня",`<div class="split-metrics"><div class="mini"><strong>31</strong><span>на объекте</span></div><div class="mini"><strong>7</strong><span>в рейсе</span></div><div class="mini"><strong>4</strong><span>не вышли</span></div></div><p class="card-note">Проходов: 126 · последний 09:36</p>`)}${card("Опоздания",`<ul class="list"><li><span>Сидоров М. В.<strong>+12 мин</strong></span><span class="badge warn">механик</span></li><li><span>Смирнова Е. А.<strong>+26 мин</strong></span><span class="badge warn">оператор</span></li><li><span>Два сотрудника<strong>+18 / +28 мин</strong></span></li></ul>`)}${card("Табель и наряды",`<ul class="list"><li><span>Табелей к проверке<strong>2</strong></span><span class="badge warn">сегодня</span></li><li><span>Нарядов открыто<strong>6</strong></span><span class="badge info">работа</span></li><li><span>Норма смены<strong>8,0 ч</strong></span><span class="badge good">план</span></li></ul><button class="button ghost" data-new-task>Выдать наряд</button>`)}</div><div style="margin-top:16px">${table("Сотрудники и смена",["Сотрудник","Роль","Приход","Уход","Часы","Состояние"],EMPLOYEES.map(row => [esc(row[0]),esc(row[1]),esc(row[2]),esc(row[3]),esc(row[4]),statusBadge(row[5])]))}</div>`;
}
function renderUchet() {
  return card("Сверка выгрузки",`<p>Три документа ждут проводки. Две проводки требуют первичных документов. Проверьте путевой лист ПЛ-2026-180 по журналу выдачи топлива.</p><div class="links">${go('toplivo')}${go('dokumenty')}</div>`)+documentsTable();
}
function renderWatch() {
  return table("Камеры для проверки",["Камера","Участок","Связь","Последнее событие","Действие"],CAMERAS.map((c,i)=>[c.id,c.name,statusBadge(c.status),c.event,i<2?`<button class="table-link" data-cow="${i?'KRS-1104':'KRS-1042'}">К животному →</button>`:i===2?go('stol'):'<button class="table-link" data-new-task>Назначить проверку</button>']));
}
function renderDocuments() {
  return `<div class="filters"><label class="button accent" for="document-upload">Загрузить документ</label><input id="document-upload" type="file" hidden multiple accept=".pdf,.doc,.docx,.txt,.jpg,.png"><span class="card-note">В демо добавляется только имя файла до перезагрузки страницы. Содержимое не анализируется.</span></div><div class="grid three">${card("При подключении к системе",`<ol class="timeline"><li><strong>Загрузка оригинала</strong><p class="card-note">Хеш и неизменный файл.</p></li><li><strong>Распознавание</strong><p class="card-note">Текст, таблицы и сканы.</p></li><li><strong>Факты с цитатами</strong><p class="card-note">Каждое число связано с фрагментом.</p></li><li><strong>Сверка</strong><p class="card-note">1С, производство и интеграции.</p></li></ol>`)}${card("Распознавание",`<div class="split-metrics"><div class="mini"><strong>96,8 %</strong><span>фактов с цитатой</span></div><div class="mini"><strong>24</strong><span>в очереди</span></div><div class="mini"><strong>6</strong><span>на проверке</span></div></div><p class="card-note">Пустое значение не подменяется нулём.</p>`)}${card("Последние обмены",`<ul class="list"><li><span>1С<strong>09:42</strong></span><span class="badge good">готово</span></li><li><span>Элеватор<strong>09:36</strong></span><span class="badge good">готово</span></li><li><span>Лаборатория<strong>08:58</strong></span><span class="badge info">18 проб</span></li></ul>`)}</div><div style="margin-top:16px">${documentsTable()}</div>`;
}



function renderLawyer() {
  return `<div class="grid main">${card("Договор поставки 24-З",`<div class="split-metrics"><div class="mini"><strong>3</strong><span>важных риска</span></div><div class="mini"><strong>4</strong><span>слабых места</span></div><div class="mini"><strong>7</strong><span>сильных сторон</span></div></div><p class="card-note">ООО «Зерно» · поставка пшеницы · 14 статей · проверен 17.12.</p><button class="button ghost" data-new-task>Назначить проверку</button>`)}${card("Краткий отчёт",`<p>Договор можно использовать после уточнения порядка изменения цены и согласования сроков приёмки. Реквизиты, предмет и ответственность сторон заполнены.</p><p class="card-note">Заключение является демонстрацией интерфейса и не юридической консультацией.</p>`)}</div><div class="grid three" style="margin-top:16px">${card("Риск · изменение цены",`<p><strong>Пункт 8.2:</strong> поставщик может изменить цену в одностороннем порядке без повторного согласования.</p><p class="card-note">Рекомендация: допустить изменение только по подписанному дополнительному соглашению.</p>`,"","warning-card")}${card("Слабое место · приёмка",`<p>Срок подписания акта не определён, а мотивированный отказ не описан. Это создаёт спор о дате приёмки.</p><p class="card-note">Предложить 3 рабочих дня и фиксацию замечаний по качеству.</p>`)}${card("Сильная сторона",`<p>Зафиксированы влажность, сорность, порядок взвешивания и документы подтверждения качества.</p><p class="card-note">Есть ссылка на актуальные условия ГОСТ и образец акта.</p>`)}</div>`;
}
function renderTasks() {
  const filtered = state.tasks.filter(task => state.taskFilter === "all" || state.taskFilter === task.status || (state.taskFilter === "high" && task.priority === "high" && task.status !== "done"));
  return `<div class="filters"><button class="button small ${state.taskFilter==="all"?"accent":"ghost"}" data-filter="all">Все</button><button class="button small ${state.taskFilter==="open"?"accent":"ghost"}" data-filter="open">Открытые</button><button class="button small ${state.taskFilter==="high"?"accent":"ghost"}" data-filter="high">Высокий приоритет</button><button class="button small ${state.taskFilter==="overdue"?"accent":"ghost"}" data-filter="overdue">Просроченные</button><button class="button small ${state.taskFilter==="done"?"accent":"ghost"}" data-filter="done">Выполненные</button></div><div class="grid main">${card(`Очередь · ${filtered.length}`,taskRows(filtered))}${card("Как закрыть задачу",`<ol class="timeline"><li><strong>Сигнал</strong><p class="card-note">Камера, датчик, документ или сотрудник.</p></li><li><strong>Основание</strong><p class="card-note">Видео, график, цитата и свежесть данных.</p></li><li><strong>Назначение</strong><p class="card-note">Ответственный, срок и ожидаемый результат.</p></li><li><strong>Исполнение</strong><p class="card-note">Нажмите на галочку рядом с задачей и запишите результат.</p></li></ol><button class="button ghost" data-route="svodka">Вернуться к сводке</button>`)}</div>`;
}

function render() {
  const route = location.hash.replace(/^#\//,"") || "svodka";
  const section = SECTIONS.find(item => item.id === route) || SECTIONS[0];
  state.route = section.id;
  const content = {svodka:renderSvodka,kormoceh:renderKormoceh,moloko:renderMoloko,korova:renderKorova,klimat:renderKlimat,tehnika:renderTehnika,toplivo:renderToplivo,vesovaya:renderVesovaya,lyudi:renderLyudi,uchet:renderUchet,watch:renderWatch,dokumenty:renderDocuments,"ii-analitik":renderAnalyst,"ii-yurist":renderLawyer,zadachi:renderTasks}[section.id]?.() ?? extra(section.id);
  const story=storyFor(section.id);
  const metrics=metricsFor(section);
  $("#page").innerHTML = sectionIntro(section) + (metrics.length && !story ? metricCards(metrics) : "") + (story ? investigation(story) : "") + content;
  document.title = `${section.title} — АгроКонтур`;
  $$(".nav-link").forEach(link => link.id === `nav-${section.id}` ? link.setAttribute("aria-current","page") : link.removeAttribute("aria-current"));
  $("#page").focus({preventScroll:true});
  if(!$("#sidebar").classList.contains("open")){
    const nav=$("#main-nav");
    const active=$("#nav-"+section.id);
    if(active.offsetTop<nav.scrollTop+nav.offsetTop || active.offsetTop+active.offsetHeight>nav.scrollTop+nav.offsetTop+nav.clientHeight)
      nav.scrollTop=active.offsetTop-nav.offsetTop-nav.clientHeight/2;
  }
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.hidden = true, 3200);
}
function saveTasks() {
  try { localStorage.setItem("agrokontur_tasks", JSON.stringify(state.tasks)); }
  catch { $("#storage-note").hidden=false; }
}
function addTask({title,area,owner,priority,note,due}) {
  const story=$("#task-form").dataset.story;
  const route=story||area;
  const [date,time]=due.split("T");
  state.tasks.unshift({id:Date.now(),story,title:title.trim(),area:sectionFor(route).title,owner:owner.trim(),priority,note:note.trim(),due:date.split("-").reverse().join(".")+" · "+time,status:"open",route});
  state.taskFilter="all";
  saveTasks();
  if(!story)location.hash="#/zadachi";
  render();
  showToast("Задача добавлена в очередь");
}








function openRecord(index) {
  const doc = [...state.customDocuments,...DOCUMENTS][index];
  if (!doc) return;
  $("#record-content").innerHTML = `<div class="dialog-head"><h2>${esc(doc[0])}</h2><button class="icon-button" data-close-dialog aria-label="Закрыть">×</button></div>${table("Данные документа",["Поле","Значение"],[["Дата",esc(doc[1])],["Источник",esc(doc[2])],["Раздел",esc(doc[3])],["Статус",statusBadge(doc[4])],["Основание",esc(doc[5])]])}<p class="card-note" style="margin-top:14px">Учебный пример карточки. Внешние системы не подключены.</p>`;
  $("#record-dialog").showModal();
}







function submitAssistant(event,input) {
  event.preventDefault();
  const question = input.value.trim();
  if (!question) return;
  const target = event.target.id === "page-assistant-form" ? $("#page .assistant-messages") : $("#assistant-messages");
  const result = assistantAnswer(question);
  target.insertAdjacentHTML("beforeend",`<div class="message user">${esc(question)}</div><div class="message assistant">${esc(result.answer)}<small>Источник: <button class="table-link" type="button" data-route="${result.route}">${esc(result.source)} →</button></small></div>`);
  input.value = "";
  target.scrollTop = target.scrollHeight;
}
function exportCsv() {
  const section = SECTIONS.find(item => item.id === state.route);
  const rows = [["Показатель","Значение","Комментарий"],...metricsFor(section).map(metric => metric.slice(0,3))];
  const story=storyFor(section.id);
  if(section.id==="svodka") rows.push(...metricsFor(sectionFor("zadachi")).map(metric=>metric.slice(0,3)));
  if(story && section.metrics.length)rows.push(...story.signals);
  if(!story && !metricsFor(section).length){
    for(const tr of $$("#page tr"))rows.push([...tr.cells].map(cell=>cell.textContent.trim()));
    if(rows.length===1) rows.push([section.title,section.subtitle,"Учебный пример"]);
  }
  const list=state.tasks.filter(t=>["zadachi","svodka"].includes(section.id)||t.route===section.id);
  if(list.length)rows.push([],["Задача","Ответственный","Срок","Статус","Комментарий","Результат"],...list.map(t=>[t.title,t.owner,t.due,taskStatus(t),t.note,t.result||""]));
  const csv = "\ufeff" + rows.map(row => row.map(cell => `"${String(cell).replace(/^(?=\s*[=+@-])/,"'").replaceAll('"','""')}"`).join(";")).join("\r\n");
  const url = URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));
  const link = document.createElement("a");
  link.href = url;
  link.download = `agrokontur-${section.id}.csv`;
  link.click();
  URL.revokeObjectURL(url);
  showToast("CSV сформирован");
}
function closeSidebar() {
  $("#sidebar").classList.remove("open");
  $("#sidebar-overlay").hidden = true;
  $("#menu-button").setAttribute("aria-expanded","false");
}

function init() {
  $(".skip-link").onclick=event=>{event.preventDefault();$("#page").focus()};
  try {
    const saved = JSON.parse(localStorage.getItem("agrokontur_tasks") || "null");
    state.tasks = Array.isArray(saved) && saved.every(t=>Number.isSafeInteger(t.id) && sectionFor(t.route)) ? saved : structuredClone(INITIAL_TASKS);
  } catch {
    state.tasks=structuredClone(INITIAL_TASKS); $("#storage-note").hidden=false;
  }
  let previousGroup = "";
  $("#main-nav").innerHTML = SECTIONS.map(section => {
    const group = section.group !== previousGroup ? `<div class="nav-group">${esc(section.group)}</div>` : "";
    previousGroup = section.group;
    return `${group}<a class="nav-link" id="nav-${section.id}" href="#/${section.id}">${glyph(section.id)}<span>${esc(section.title)}</span></a>`;
  }).join("");
  $("#menu-button").addEventListener("click",() => {
    const open = $("#sidebar").classList.toggle("open");
    $("#sidebar-overlay").hidden = !open;
    $("#menu-button").setAttribute("aria-expanded",String(open));
  });
  $("#sidebar-overlay").addEventListener("click",closeSidebar);
  $$(".nav-link").forEach(link => link.addEventListener("click",closeSidebar));
  $("#assistant-button").addEventListener("click",() => {
    const panel = $("#assistant-panel");
    panel.hidden = !panel.hidden;
    $("#assistant-button").setAttribute("aria-expanded",String(!panel.hidden));
    if (!panel.hidden) $("#assistant-input").focus();
  });
  $("#assistant-close").addEventListener("click",() => {
    $("#assistant-panel").hidden = true;
    $("#assistant-button").setAttribute("aria-expanded","false");
  });
  $("#assistant-form").addEventListener("submit",event => submitAssistant(event,$("#assistant-input")));

  $("#global-search").addEventListener("keydown",event => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    const query = event.target.value.trim().toLowerCase();
    if (!query) return;
    const cow = COWS.find(item => `${item.tag} ${item.name}`.toLowerCase().includes(query));
    if (cow) {
      state.selectedCow = cow.tag;
      location.hash = "#/korova";
      if (state.route === "korova") render();
      return;
    }
    const section = SECTIONS.find(item => item.title.toLowerCase().includes(query));
    if (section) location.hash = `#/${section.id}`;
    else {
      const doc=[...state.customDocuments,...DOCUMENTS].findIndex(d=>d[0].toLowerCase().includes(query));
      const task=state.tasks.find(t=>t.title.toLowerCase().includes(query));
      if(doc>=0) openRecord(doc);
      else if(task) focusTask(task.id);
      else showToast("Ничего не найдено. Попробуйте KRS-1042 или «Топливо».");
    }
  });
  $("#export-button").addEventListener("click",exportCsv);
  $("#task-form").addEventListener("submit",event => {
    event.preventDefault();
    const data = new FormData(event.target);
    const values=Object.fromEntries(data.entries());
    for(const key of ["title","owner"]){
      if(!values[key].trim()){
        const field=event.target.elements[key];
        field.value="";
        field.reportValidity();
        return;
      }
    }
    addTask(values);
    event.target.reset();
    $("#task-dialog").close();
  });
  document.addEventListener("click",event => {
    const button = event.target.closest("button,[data-close-dialog]");
    if (!button) return;
    if (button.hasAttribute("data-close-dialog")) {
      button.closest("dialog")?.close();
      return;
    }
    if (button.dataset.route) {
      if(button.dataset.route==="zadachi") state.taskFilter=button.dataset.queue || "all";
      if(button.dataset.taskId){
        const task=state.tasks.find(t=>t.id===Number(button.dataset.taskId));
        const cow=COWS.find(c=>task.title.includes(c.tag));
        if(cow)state.selectedCow=cow.tag;
      }
      location.hash = `#/${button.dataset.route}`;
      $("#assistant-panel").hidden = true;
      $("#assistant-button").setAttribute("aria-expanded","false");
      return;
    }
    if (button.dataset.cow) {
      state.selectedCow = button.dataset.cow;
      location.hash = "#/korova";
      if (state.route === "korova") render();
      return;
    }
    if (button.hasAttribute("data-new-task")) {
      prepareTask(button);
      return;
    }











    if (button.dataset.filter) {
      state.taskFilter = button.dataset.filter;
      render();
      return;
    }
    if (button.dataset.record !== undefined) openRecord(Number(button.dataset.record));
  });
  document.addEventListener("change",event => {
    if (event.target.id === "document-upload") {
      for (const file of event.target.files) {
        state.customDocuments.unshift([file.name,"—","В этом браузере","Новый документ","Только имя","Содержимое недоступно в демо"]);
      }
      render();
      showToast(`Добавлено документов: ${event.target.files.length}`);
      event.target.value = "";
    }
    if (event.target.matches("[data-complete]")) {
      const task = state.tasks.find(item => item.id === Number(event.target.dataset.complete));
      const checked=event.target.checked;
      event.target.checked=!checked;
      if(task) finishTask(task,checked);





    }
    if (event.target.matches("[data-selected-cow]")) {
      state.selectedCow = event.target.value;
      render();
    }
  });
  document.addEventListener("submit",event => {
    if (event.target.id === "page-assistant-form") submitAssistant(event,$("#page-assistant-input"));
  });
  window.addEventListener("hashchange",()=>{render();window.scrollTo(0,0)});
  render();
}

document.addEventListener("DOMContentLoaded",init);