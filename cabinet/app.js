const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const state = {
  route: "svodka",
  tasks: [],
  review: "new",
  selectedCow: "KRS-1042",
  taskFilter: "all",
  customDocuments: [],
  assistantMessages: []
};

const esc = value => String(value ?? "").replace(/[&<>'"]/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;",'"':"&quot;"}[char]));
const money = value => new Intl.NumberFormat("ru-RU").format(value) + " ₽";
const statusBadge = status => {
  const value = String(status).toLowerCase();
  const tone = /тревог|ошиб|просроч|риск|нет связи|расхожд|проверка/.test(value) ? "bad" : /наблюд|опозд|выдан|площадке|обрабатыва|задерж|подтвержд/.test(value) ? "warn" : /норм|онлайн|обработан|синхрон|закрыт|проведён|исправ/.test(value) ? "good" : "info";
  return `<span class="badge ${tone}">${esc(status)}</span>`;
};
const metricCards = metrics => `<section class="metrics" aria-label="Ключевые показатели">${metrics.map(([label,value,delta,tone,percent]) => `<article class="metric"><span class="metric-label">${esc(label)}</span><strong class="metric-value">${esc(value)}</strong><span class="metric-delta ${tone}">${esc(delta)}</span><div class="metric-bar"><i style="width:${percent}%"></i></div></article>`).join("")}</section>`;
const card = (title, content, actions = "", className = "") => `<section class="card ${className}"><div class="card-header"><h2>${title}</h2>${actions}</div>${content}</section>`;
const table = (caption, headers, rows) => `<div class="table-wrapper" tabindex="0" role="region" aria-label="${esc(caption)}"><table><caption>${esc(caption)}</caption><thead><tr>${headers.map(header => `<th scope="col">${esc(header)}</th>`).join("")}</tr></thead><tbody>${rows.map(row => `<tr>${row.map((cell,index) => index === 0 ? `<th scope="row">${cell}</th>` : `<td data-label="${esc(headers[index])}">${cell}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
const lineChart = (labels, values, suffix = "") => {
  const width = 720, height = 230, left = 35, right = 15, top = 20, bottom = 35;
  const max = Math.max(...values) * 1.08, min = Math.min(...values) * 0.85;
  const range = max - min || 1;
  const points = values.map((value,index) => ({x:left + index * (width-left-right)/(values.length-1), y:top + (max-value)/range*(height-top-bottom), value}));
  const coords = points.map(point => `${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(" ");
  const area = `${left},${height-bottom} ${coords} ${points.at(-1).x},${height-bottom}`;
  return `<svg class="chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="График: ${labels.join(", ")}"><defs><linearGradient id="chart-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#237653" stop-opacity=".25"/><stop offset="1" stop-color="#237653" stop-opacity="0"/></linearGradient></defs>${[0,1,2,3].map(step => {const y=top+step*(height-top-bottom)/3;return `<line class="chart-grid" x1="${left}" y1="${y}" x2="${width-right}" y2="${y}"/>`}).join("")}<polygon class="chart-area" points="${area}"/><polyline class="chart-line" points="${coords}"/>${points.map((point,index) => `<circle class="chart-dot" cx="${point.x}" cy="${point.y}" r="4"><title>${esc(labels[index])}: ${point.value}${esc(suffix)}</title></circle>`).join("")}${labels.map((label,index) => index%Math.ceil(labels.length/7)===0 || index===labels.length-1 ? `<text x="${points[index].x}" y="${height-10}" text-anchor="middle">${esc(label)}</text>` : "").join("")}</svg>`;
};
const barChart = (labels, values, suffix = "") => {
  const max = Math.max(...values) || 1;
  return `<div class="bar-chart" role="img" aria-label="Столбчатая диаграмма">${labels.map((label,index) => `<div class="bar-column"><span class="sr-only">${esc(label)}: ${values[index]}${esc(suffix)}</span><i class="bar" style="height:${Math.max(3,values[index]/max*88)}%" title="${esc(label)}: ${values[index]}${esc(suffix)}"></i><span class="bar-label">${esc(label)}</span></div>`).join("")}</div>`;
};
const sectionIntro = section => `<div class="page-intro"><div><div class="workspace-kicker">AGROKONTUR / ОПЕРАЦИОННЫЙ КОНТУР</div><h1>${esc(section.title)}</h1><p>${esc(section.subtitle)}</p></div><div class="page-actions"><button class="button ghost" type="button" data-refresh>Обновить</button><button class="button accent" type="button" data-new-task>+ Задача</button></div></div>`;
const taskRows = tasks => {
  if (!tasks.length) return `<div class="empty">В этой очереди пусто.</div>`;
  return `<ul class="list">${tasks.map(task => `<li><label class="check-row ${task.status === "done" ? "completed" : ""}"><input type="checkbox" data-complete="${task.id}" ${task.status === "done" ? "checked" : ""}><span><span class="list-title">${esc(task.title)}</span><span class="list-meta">${esc(task.area)} · ${esc(task.owner)} · ${esc(task.due)}</span><span class="list-meta">${esc(task.note)}</span></span></label><span>${statusBadge(task.priority === "high" ? "Высокий" : task.priority === "medium" ? "Средний" : "Низкий")}<button class="table-link" type="button" data-route="${esc(task.route)}">Открыть</button></span></li>`).join("")}</ul>`;
};
const tasksCard = (limit = 5) => card("Единая очередь работ", taskRows(state.tasks.filter(task => task.status !== "done").slice(0,limit)), `<button class="table-link" type="button" data-route="zadachi">Все задачи →</button>`);
const cowTable = () => table("Животные в наблюдении",["Бирка","Группа","Надой, л","SCC","BCS","Mobility","Состояние"],COWS.map(cow => [`<button class="table-link" type="button" data-cow="${cow.tag}">${cow.tag}</button>`,esc(cow.group),cow.yield,cow.scc,cow.bcs,cow.mobility,statusBadge(cow.state)]));
const documentsTable = () => table("Последние документы",["Документ","Дата","Источник","Раздел","Статус","Доказательство"],[...state.customDocuments,...DOCUMENTS].map((doc,index) => [`<button class="table-link" type="button" data-record="${index}">${esc(doc[0])}</button>`,esc(doc[1]),esc(doc[2]),esc(doc[3]),statusBadge(doc[4]),esc(doc[5])]));
const integrationsTable = () => table("Свежесть источников",["Система","Последний обмен","Объём","Статус"],INTEGRATIONS.map(row => [esc(row[0]),esc(row[1]),esc(row[2]),statusBadge(row[3])]));

function renderSvodka() {
  return `${reviewOverview()}<div class="grid main">${card("Надой за 14 дней",lineChart(["06.12","07.12","08.12","09.12","10.12","11.12","12.12","13.12","14.12","15.12","16.12","17.12","18.12","19.12"],[4010,4140,4085,4202,4168,4250,4194,4310,4272,4090,4218,4260,4090,4286]," л"))}${tasksCard(4)}</div><div class="grid three" style="margin-top:16px">${card("Производство",`<ul class="list"><li><span>Дойные коровы<strong>126</strong></span><span class="badge good">34,0 л</span></li><li><span>Свежие<strong>18</strong></span><span class="badge info">контроль</span></li><li><span>Нетели<strong>27</strong></span><span class="badge accent">план</span></li></ul>`,`<button class="table-link" data-route="moloko">Стадо →</button>`)}${card("Отклонения",`<ul class="list"><li><span>THI корпуса 2<strong>78</strong></span><span class="badge warn">4,6 ч</span></li><li><span>Топливо<strong>430 л</strong></span><span class="badge warn">3,3 %</span></li><li><span>Mobility KRS-1042<strong>78</strong></span><span class="badge bad">−8</span></li></ul>`,`<button class="table-link" data-route="zadachi">Разобрать →</button>`)}${card("Качество данных",`<div class="split-metrics"><div class="mini"><strong>96,8 %</strong><span>с цитатой</span></div><div class="mini"><strong>6</strong><span>источников</span></div><div class="mini"><strong>4 мин</strong><span>задержка</span></div></div>`,`<button class="table-link" data-route="dokumenty">Документы →</button>`)}</div><div style="margin-top:16px">${integrationsTable()}</div>`;
}
function renderKormoceh() {
  return `<div class="grid main">${card("План и факт выдачи по группам",table("Группы кормления",["Группа","Голов","Суточная масса","Замесы","Точность"],FEED_GROUPS.map(row => row.map(cell => esc(cell)))))}${card("Стоимость рациона",`<p class="metric-value">32 480 ₽</p><p class="card-note">по ценам ингредиентов на 19.12</p>${barChart(["Кукуруза","Ячмень","Соя","Силос","Добавки"],[12400,6820,5940,5240,2080]," ₽")}`)}</div><div class="grid three" style="margin-top:16px">${card("Рецепт Дойная 1",`<ul class="list"><li><span>Кукурузный силос<strong>18,4 кг</strong></span><span>46 %</span></li><li><span>Люцерна<strong>8,2 кг</strong></span><span>21 %</span></li><li><span>Концентрат<strong>9,6 кг</strong></span><span>24 %</span></li><li><span>Премикс<strong>3,6 кг</strong></span><span>9 %</span></li></ul>`)}${card("Питательность",`<ul class="list"><li><span>Сухое вещество<strong>44,2 %</strong></span><span class="badge good">норма</span></li><li><span>Крахмал<strong>27,8 %</strong></span><span class="badge good">норма</span></li><li><span>Протеин<strong>16,4 %</strong></span><span class="badge info">план</span></li><li><span>NDF<strong>31,2 %</strong></span><span class="badge info">план</span></li></ul>`)}${card("Контроль смесителя",`<p>Загружено 6 из 6 замесов.</p><div class="progress"><i style="width:100%"></i></div><p class="card-note">Отклонение ингредиентов: максимум 2,8 %. Последний замес завершён в 09:18.</p><button class="button ghost" type="button" data-refresh>Сформировать наряд</button>`)}</div>`;
}
function renderMoloko() {
  return `${lineChart(["06.12","07.12","08.12","09.12","10.12","11.12","12.12","13.12","14.12","15.12","16.12","17.12","18.12","19.12"],[4010,4140,4085,4202,4168,4250,4194,4310,4272,4090,4218,4260,4090,4286]," л")}<div class="grid three" style="margin:16px 0">${card("Качество молока",`<ul class="list"><li><span>Жир<strong>3,92 %</strong></span><span class="badge good">норма</span></li><li><span>Белок<strong>3,28 %</strong></span><span class="badge good">норма</span></li><li><span>SCC<strong>182 тыс.</strong></span><span class="badge good">норма</span></li><li><span>Мочевина<strong>21,6 мг/дл</strong></span><span class="badge info">контроль</span></li></ul>`)}${card("Репродукция",`<ul class="list"><li><span>Ожидаются отёлы<strong>12</strong></span><span class="badge warn">30 дней</span></li><li><span>К осеменению<strong>8</strong></span><span class="badge info">7 дней</span></li><li><span>К проверке стельности<strong>18</strong></span><span class="badge info">список</span></li><li><span>Стельных<strong>64</strong></span><span class="badge good">44 %</span></li></ul>`)}${card("Доильный зал",`<ul class="list"><li><span>Сессий за сутки<strong>3</strong></span><span class="badge good">штатно</span></li><li><span>Пропущено доений<strong>2</strong></span><span class="badge warn">проверить</span></li><li><span>Средняя длительность<strong>6,8 мин</strong></span><span>−0,4 мин</span></li><li><span>Коров в час<strong>52</strong></span><span>+3</span></li></ul>`)}</div>${cowTable()}`;
}
function renderKorova() {
  const cow = COWS.find(item => item.tag === state.selectedCow) || COWS[0];
  return `<div class="filters"><label>Животное <select class="filter-input" data-selected-cow>${COWS.map(item => `<option value="${item.tag}" ${item.tag===cow.tag?"selected":""}>${item.tag} · ${item.name}</option>`).join("")}</select></label><button class="button ghost" type="button" data-new-task>Создать задачу</button></div><div class="grid main">${card(`${cow.tag} · ${cow.name}`,`<div class="cow-hero"><img class="cow-photo" src="../assets/img/dairy.webp" alt="Фото животного" width="180" height="180"><div><div class="split-metrics"><div class="mini"><strong>${cow.yield} л</strong><span>надой за сутки</span></div><div class="mini"><strong>${cow.dim}</strong><span>дней лактации</span></div><div class="mini"><strong>${cow.lactation}</strong><span>лактация</span></div></div><ul class="list"><li><span>Группа<strong>${esc(cow.group)}</strong></span>${statusBadge(cow.state)}</li><li><span>Репродукция<strong>${esc(cow.repro)}</strong></span></li><li><span>SCC<strong>${cow.scc} тыс.</strong></span><span class="badge ${cow.scc>250?"warn":"good"}">${cow.scc>250?"проверка":"норма"}</span></li></ul></div></div>`)}${card("Походка и упитанность · Демо",`<video class="video" controls preload="metadata" poster="../assets/video/presentation-kabinet-20261215.webp" aria-label="Иллюстрация походки, не запись выбранного животного"><source src="../assets/video/gait-side-20261214.mp4" type="video/mp4"></video><div class="split-metrics" style="margin-top:12px"><div class="mini"><strong>${cow.mobility}</strong><span>Mobility Score</span></div><div class="mini"><strong>${cow.bcs}</strong><span>BCS</span></div></div><p class="card-note">Ролик иллюстрирует ракурс и не относится к выбранному животному. Показатели в карточке тестовые.</p><button class="button accent" type="button" data-new-task>Создать задачу на осмотр</button>`)}</div><div class="grid two" style="margin-top:16px">${card("Надой по дням",lineChart(["13.12","14.12","15.12","16.12","17.12","18.12","19.12"],[34.2,35.8,36.1,35.4,37.0,36.2,cow.yield]," л"))}${card("События животного",`<ol class="timeline"><li><time>18.12 · CV</time><strong>Снижение Mobility Score до ${cow.mobility}</strong><p class="card-note">Демонстрационная запись, не результат осмотра.</p></li><li><time>16.12 · Доение</time><strong>Контрольная дойка ${cow.yield} л</strong><p class="card-note">SCC ${cow.scc} тыс.</p></li><li><time>02.12 · Репродукция</time><strong>${esc(cow.repro)}</strong></li><li><time>14.11 · Осмотр</time><strong>Плановый осмотр без замечаний</strong></li></ol>`)}</div>`;
}
function renderKlimat() {
  return `<div class="grid main">${card("THI по корпусам",lineChart(["00:00","04:00","08:00","12:00","16:00","20:00","23:00"],[66,64,67,72,78,74,69]))}${card("Открытая тревога",`<h3>Корпус 2 · THI 78</h3><p>Выше порога 72 уже <strong>4,6 часа</strong>. Пик в 15:40. Замеры поступают каждые 4 минуты.</p><ul class="list"><li><span>Проверить вентиляторы<strong>2 и 4</strong></span>${statusBadge("Назначить")}</li><li><span>Проверить поилки и поток воды<strong>все линии</strong></span></li><li><span>Повторный замер<strong>через 30 мин</strong></span></li></ul><button class="button accent" data-new-task>Создать вмешательство</button>`,"","warning-card")}</div><div style="margin-top:16px">${table("Состояние корпусов",["Корпус","Температура","Влажность","THI","Состояние","Замер"],CLIMATE.map(row => [esc(row[0]),esc(row[1]),esc(row[2]),esc(row[3]),statusBadge(row[4]),esc(row[5])]))}</div>`;
}
function renderTehnika() {
  return `<div class="grid main">${card("Техника на карте",`<div class="map-placeholder" role="img" aria-label="Схема расположения техники"><span class="map-pin p1">JD</span><span class="map-pin p2">CL</span><span class="map-pin p3">KZ</span><span class="map-pin p4">CB</span></div>`)}${card("Состояние парка",`<ul class="list"><li><span>В работе<strong>6</strong></span><span class="badge good">онлайн</span></li><li><span>На базе<strong>6</strong></span><span class="badge info">стоят</span></li><li><span>Требуется ТО<strong>2</strong></span><span class="badge warn">план</span></li><li><span>Нет сигнала<strong>0</strong></span><span class="badge good">норма</span></li></ul><button class="button ghost" data-new-task>Создать задание</button>`)}</div><div style="margin-top:16px">${table("Машины и показатели",["Машина","Тип","Позиция","Статус","Моточасы","Расход"],VEHICLES.map(row => [esc(row[0]),esc(row[1]),esc(row[2]),statusBadge(row[3]),esc(row[4]),esc(row[5])]))}</div>`;
}
function renderToplivo() {
  return `<div class="grid three">${card("Резервуар А · ДТ",`<p class="metric-value">24,8 м³</p><div class="progress"><i style="width:69%"></i></div><p class="card-note">69 % · хватит на 18 суток</p>`)}${card("Резервуар Б · ДТ",`<p class="metric-value">10,2 м³</p><div class="progress"><i style="width:46%"></i></div><p class="card-note">46 % · хватит на 9 суток</p>`)}${card("Резервуар В · бензин",`<p class="metric-value">3,4 м³</p><div class="progress"><i style="width:57%"></i></div><p class="card-note">57 % · хватит на 24 суток</p>`)}</div><div class="grid main" style="margin-top:16px">${card("Путевые листы",table("Документы списания",["Документ","Машина","Дата","Списано","Статус"],WAYBILLS.map(row => [esc(row[0]),esc(row[1]),esc(row[2]),esc(row[3]),statusBadge(row[4])])))}${card("Сверка колонки и листов",`<p class="metric-value">430 л</p><p>Налито 12 840 л · списано 12 410 л.</p><div class="progress"><i style="width:33%;background:var(--warn)"></i></div><p class="card-note">Основное расхождение: ПЛ-2026-180 и две выдачи без номера машины.</p><button class="button accent" data-route="uchet">Перейти к документам</button>`,"","warning-card")}</div>`;
}
function renderVesovaya() {
  return `<div class="grid main">${card("Вес по дням",barChart(["13.12","14.12","15.12","16.12","17.12","18.12","19.12"],[32.4,41.8,36.2,44.1,38.6,40.2,53.1]," т"))}${card("Расчёт зачётного веса",`<ul class="list"><li><span>Брутто<strong>462,8 т</strong></span></li><li><span>Тара<strong>−172,6 т</strong></span></li><li><span>Физическое нетто<strong>290,2 т</strong></span></li><li><span>Влажность и сорность<strong>−3,8 т</strong></span></li><li><span>Зачётный вес<strong>286,4 т</strong></span><span class="badge good">проверено</span></li></ul>`)}</div><div style="margin-top:16px">${table("Товарно-транспортные накладные",["ТТН","Машина","Груз","Брутто","Зачётный вес","Статус"],WEIGHING.map(row => [esc(row[0]),esc(row[1]),esc(row[2]),esc(row[3]),esc(row[4]),statusBadge(row[5])]))}</div>`;
}
function renderLyudi() {
  return `<div class="grid three">${card("Смена сегодня",`<div class="split-metrics"><div class="mini"><strong>31</strong><span>на объекте</span></div><div class="mini"><strong>7</strong><span>в рейсе</span></div><div class="mini"><strong>4</strong><span>не вышли</span></div></div><p class="card-note">Проходов: 126 · последний 09:36</p>`)}${card("Опоздания",`<ul class="list"><li><span>Сидоров М. В.<strong>+12 мин</strong></span><span class="badge warn">механик</span></li><li><span>Смирнова Е. А.<strong>+26 мин</strong></span><span class="badge warn">оператор</span></li><li><span>Два сотрудника<strong>+18 / +28 мин</strong></span></li></ul>`)}${card("Табель и наряды",`<ul class="list"><li><span>Табелей к проверке<strong>2</strong></span><span class="badge warn">сегодня</span></li><li><span>Нарядов открыто<strong>6</strong></span><span class="badge info">работа</span></li><li><span>Норма смены<strong>8,0 ч</strong></span><span class="badge good">план</span></li></ul><button class="button ghost" data-new-task>Выдать наряд</button>`)}</div><div style="margin-top:16px">${table("Сотрудники и смена",["Сотрудник","Роль","Приход","Уход","Часы","Состояние"],EMPLOYEES.map(row => [esc(row[0]),esc(row[1]),esc(row[2]),esc(row[3]),esc(row[4]),statusBadge(row[5])]))}</div>`;
}
function renderUchet() {
  return `${card("Исходящие платежи и контрагенты",`<div class="grid three"><div><span class="metric-label">Исходящие платежи</span><p class="metric-value">5 321 291 ₽</p><span class="card-note">расход за 30 дней</span></div><div><span class="metric-label">По получателям</span><p><strong>ООО «Нефтебаза Поволжье»</strong></p><p>3 626 478,46 ₽</p><div class="progress"><i style="width:68%"></i></div></div><div><span class="metric-label">Концентрация выплат</span><p><strong>68,2 %</strong> — ООО «Нефтебаза Поволжье».</p><p class="card-note">Проверьте выдачу топлива.</p><button class="table-link" data-route="toplivo">Разобрать →</button></div></div>`,"<span class='badge info'>300 документов · 300 строк</span>")}<div class="grid main" style="margin-top:16px">${card("Строк первички по дням",barChart(["14.11","16.11","18.11","20.11","22.11","24.11","26.11","28.11","30.11","02.12","04.12","06.12","08.12","10.12","12.12","14.12"],[1,9,9,9,9,9,9,9,9,9,9,9,9,9,9,8]," строк"))}${card("Проверка проводок",`<ul class="list"><li><span>Документов без проводки<strong>3</strong></span><span class="badge warn">разобрать</span></li><li><span>Проводок без первички<strong>2</strong></span><span class="badge bad">важно</span></li><li><span>Совпадение сумм<strong>296 / 300</strong></span><span class="badge good">98,7 %</span></li><li><span>Последний обмен<strong>09:42</strong></span><span class="badge good">готово</span></li></ul>`)}</div><div style="margin-top:16px">${documentsTable()}</div>`;
}
const REVIEW_KEY = "agrokontur_demo_review_cam01_v1";
const REVIEW_LABELS = {new:"Не разобрано",pending:"На проверке",insufficient:"Недостаточно данных"};
function reviewOverview() {
  return `<section class="review-overview"><div><p class="review-kicker">РАБОЧАЯ ОЧЕРЕДЬ / ДЕМО</p><h2>Одна запись требует сверки</h2><p>RFID и визуальный ID не совпали на проходе CAM-01. Идентификатор животного не установлен.</p></div><div class="review-overview-actions"><span class="review-status">${REVIEW_LABELS[state.review]}</span><button class="button accent" type="button" data-route="watch">Открыть разбор <span aria-hidden="true">→</span></button></div></section>`;
}
function renderWatch() {
  return `<section class="review-case" aria-labelledby="review-title"><div class="review-head"><div><p class="review-kicker">СЛУЧАЙ 01 / ДЕМОНСТРАЦИЯ</p><h2 id="review-title">Два источника, разные идентификаторы</h2><p>Расхождение зарегистрировано в тестовом наборе. Оно не подтверждает принадлежность прохода конкретному животному.</p></div><span class="review-status" aria-live="polite">${REVIEW_LABELS[state.review]}</span></div>
  <div class="review-evidence"><div><p class="review-kicker">01 / ВИДЕО</p><video class="video" controls playsinline preload="none" poster="../assets/video/presentation-kabinet-20261215.webp" aria-label="Демонстрационный фрагмент прохода"><source src="../assets/video/gait-side-20261214.mp4" type="video/mp4"></video><p class="card-note">Иллюстрация ракурса CAM-01, не запись этого события и не доказательство личности.</p></div>
  <div><p class="review-kicker">02 / ТЕСТОВЫЕ ЗАПИСИ</p><dl class="review-sources"><div><dt>Журнал RFID · строка DEMO-RFID-01</dt><dd>KRS-1104</dd></div><div><dt>Визуальная запись · строка DEMO-CAM-01</dt><dd>KRS-1108</dd></div><div><dt>Связь камеры с журналом</dt><dd>Не подтверждена</dd></div></dl></div></div>
  <div class="review-controls" role="group" aria-label="Решение по демонстрационному случаю"><button class="button accent" type="button" data-review="pending" aria-pressed="${state.review==="pending"}">На проверку</button><button class="button ghost" type="button" data-review="insufficient" aria-pressed="${state.review==="insufficient"}">Недостаточно данных</button><button class="table-link" type="button" data-review="new">Сбросить демо</button></div><p class="card-note">Решение сохраняется только в этом браузере. Записи стада не меняются.</p></section>
  <details class="camera-archive"><summary>Другие демонстрационные камеры</summary><div class="grid two">${CAMERAS.filter(camera => camera.id !== "CAM-01").map(camera => card(`${esc(camera.id)} · ${esc(camera.name)}`,`<video class="video" controls playsinline preload="none" poster="${camera.poster}" aria-label="Демонстрационный ролик ${esc(camera.id)}"><source src="${camera.video}" type="video/mp4"></video><p class="card-note">Демонстрационный ролик, не прямая трансляция.</p>`)).join("")}</div></details>`;
}
function renderDocuments() {
  return `<div class="filters"><label class="button accent" for="document-upload">Загрузить документ</label><input id="document-upload" type="file" hidden multiple accept=".pdf,.doc,.docx,.txt,.jpg,.png"><span class="card-note">В демо показывается только имя выбранного файла. Содержимое не читается и не отправляется.</span></div><div class="grid three">${card("Этапы обработки",`<ol class="timeline"><li><strong>Загрузка оригинала</strong><p class="card-note">Хеш и неизменный файл.</p></li><li><strong>Распознавание</strong><p class="card-note">Текст, таблицы и сканы.</p></li><li><strong>Факты с цитатами</strong><p class="card-note">Каждое число связано с фрагментом.</p></li><li><strong>Сверка</strong><p class="card-note">1С, производство и интеграции.</p></li></ol>`)}${card("Распознавание",`<div class="split-metrics"><div class="mini"><strong>96,8 %</strong><span>фактов с цитатой</span></div><div class="mini"><strong>24</strong><span>в очереди</span></div><div class="mini"><strong>6</strong><span>на проверке</span></div></div><p class="card-note">Пустое значение не подменяется нулём.</p>`)}${card("Последние обмены",`<ul class="list"><li><span>1С<strong>09:42</strong></span><span class="badge good">готово</span></li><li><span>Элеватор<strong>09:36</strong></span><span class="badge good">готово</span></li><li><span>Лаборатория<strong>08:58</strong></span><span class="badge info">18 проб</span></li></ul>`)}</div><div style="margin-top:16px">${documentsTable()}</div>`;
}
function renderAnalyst() {
  return `<div class="grid main">${card("Диалог с данными",`<div class="assistant-messages" style="padding:0;max-height:520px"><div class="message assistant"><strong>Вопрос:</strong> кого проверить сегодня в первую очередь?</div><div class="message user">Сначала KRS-1042: Mobility Score снизился на 8 пунктов за неделю до 78. Затем корпус 2: THI выше 72 уже 4,6 часа. Третья — KRS-1178: SCC 312 тыс. на 18-й день лактации.<small>Основано на CV за 18.12, показателях микроклимата и контрольной дойке.</small></div><div class="message assistant"><strong>Расчёт приоритета:</strong> сила отклонения × длительность × влияние на производство. Это повод для осмотра, а не автоматический диагноз.</div></div><form class="assistant-form" id="page-assistant-form"><input id="page-assistant-input" placeholder="Задайте вопрос по данным…" required><button class="button accent">Спросить</button></form>`)}${card("Источники и ограничения",`<ul class="list"><li><span>CV за 18.12<strong>8 событий</strong></span><button class="table-link" data-route="watch">Видео</button></li><li><span>Доильный зал<strong>4 286 л</strong></span><button class="table-link" data-route="moloko">Надой</button></li><li><span>Микроклимат<strong>6 корпусов</strong></span><button class="table-link" data-route="klimat">THI</button></li><li><span>Документы<strong>1 284</strong></span><button class="table-link" data-route="dokumenty">Цитаты</button></li></ul><p class="card-note">AI формулирует ответ только по доступным данным. Изменения создаются как черновики задач и требуют подтверждения.</p>`)}</div>`;
}
function renderLawyer() {
  return `<div class="grid main">${card("Договор поставки 24-З",`<div class="split-metrics"><div class="mini"><strong>3</strong><span>важных риска</span></div><div class="mini"><strong>4</strong><span>слабых места</span></div><div class="mini"><strong>7</strong><span>сильных сторон</span></div></div><p class="card-note">ООО «Зерно» · поставка пшеницы · 14 статей · проверен 17.12.</p><button class="button ghost" data-new-task>Назначить проверку</button>`)}${card("Краткий отчёт",`<p>Договор можно использовать после уточнения порядка изменения цены и согласования сроков приёмки. Реквизиты, предмет и ответственность сторон заполнены.</p><p class="card-note">Заключение является демонстрацией интерфейса и не юридической консультацией.</p>`)}</div><div class="grid three" style="margin-top:16px">${card("Риск · изменение цены",`<p><strong>Пункт 8.2:</strong> поставщик может изменить цену в одностороннем порядке без повторного согласования.</p><p class="card-note">Рекомендация: допустить изменение только по подписанному дополнительному соглашению.</p>`,"","warning-card")}${card("Слабое место · приёмка",`<p>Срок подписания акта не определён, а мотивированный отказ не описан. Это создаёт спор о дате приёмки.</p><p class="card-note">Предложить 3 рабочих дня и фиксацию замечаний по качеству.</p>`)}${card("Сильная сторона",`<p>Зафиксированы влажность, сорность, порядок взвешивания и документы подтверждения качества.</p><p class="card-note">Есть ссылка на актуальные условия ГОСТ и образец акта.</p>`)}</div>`;
}
function renderTasks() {
  const filtered = state.tasks.filter(task => state.taskFilter === "all" || state.taskFilter === task.status || (state.taskFilter === "high" && task.priority === "high" && task.status !== "done"));
  return `<div class="filters"><button class="button small ${state.taskFilter==="all"?"accent":"ghost"}" data-filter="all">Все</button><button class="button small ${state.taskFilter==="open"?"accent":"ghost"}" data-filter="open">Открытые</button><button class="button small ${state.taskFilter==="high"?"accent":"ghost"}" data-filter="high">Высокий приоритет</button><button class="button small ${state.taskFilter==="overdue"?"accent":"ghost"}" data-filter="overdue">Просроченные</button><button class="button small ${state.taskFilter==="done"?"accent":"ghost"}" data-filter="done">Выполненные</button><button class="button accent" data-new-task>+ Новая задача</button></div><div class="grid main">${card(`Очередь · ${filtered.length}`,taskRows(filtered))}${card("Как формируется приоритет",`<ol class="timeline"><li><strong>Сигнал</strong><p class="card-note">CV, датчик, документ или сотрудник.</p></li><li><strong>Доказательство</strong><p class="card-note">Видео, график, цитата и свежесть данных.</p></li><li><strong>Назначение</strong><p class="card-note">Ответственный, срок и ожидаемый результат.</p></li><li><strong>Исполнение</strong><p class="card-note">Подтверждение, исход и оценка эффекта.</p></li></ol><button class="button ghost" data-route="svodka">Вернуться к сводке</button>`)}</div>`;
}

function render() {
  const route = location.hash.replace(/^#\//,"") || "svodka";
  const section = SECTIONS.find(item => item.id === route) || SECTIONS[0];
  state.route = section.id;
  const content = {svodka:renderSvodka,kormoceh:renderKormoceh,moloko:renderMoloko,korova:renderKorova,klimat:renderKlimat,tehnika:renderTehnika,toplivo:renderToplivo,vesovaya:renderVesovaya,lyudi:renderLyudi,uchet:renderUchet,watch:renderWatch,dokumenty:renderDocuments,"ii-analitik":renderAnalyst,"ii-yurist":renderLawyer,zadachi:renderTasks}[section.id]();
  $("#page").innerHTML = sectionIntro(section) + metricCards(section.metrics) + content;
  document.title = `${section.title} — AgroKontur`;
  $$(".nav-link").forEach(link => link.id === `nav-${section.id}` ? link.setAttribute("aria-current","page") : link.removeAttribute("aria-current"));
  $("#page").focus({preventScroll:true});
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.hidden = true, 3200);
}
function saveTasks() {
  localStorage.setItem("agrokontur_tasks", JSON.stringify(state.tasks));
}
function addTask({title,area,owner,priority,note}) {
  const routes = {"Здоровье":"korova","Репродукция":"moloko","Кормление":"kormoceh","Техника":"tehnika","Документы":"dokumenty"};
  state.tasks.unshift({id:Date.now(),title,area,owner,priority,note:note || "Создано вручную в прототипе.",due:"Сегодня",status:"open",route:routes[area] || "zadachi"});
  saveTasks();
  render();
  showToast("Задача создана и добавлена в очередь");
}
function openRecord(index) {
  const doc = [...state.customDocuments,...DOCUMENTS][index];
  if (!doc) return;
  $("#record-content").innerHTML = `<div class="dialog-head"><h2>${esc(doc[0])}</h2><button class="icon-button" data-close-dialog aria-label="Закрыть">×</button></div>${table("Данные документа",["Поле","Значение"],[["Дата",esc(doc[1])],["Источник",esc(doc[2])],["Раздел",esc(doc[3])],["Статус",statusBadge(doc[4])],["Доказательство",esc(doc[5])]])}<p class="card-note" style="margin-top:14px">Оригинал документа и цитата связаны. В прототипе показана структура записи, а не содержимое реального файла.</p>`;
  $("#record-dialog").showModal();
}
function assistantAnswer(question) {
  const text = question.toLowerCase();
  if (text.includes("топлив") || text.includes("430")) return {answer:"Расхождение топлива — 430 л за 30 дней: налито 12 840 л, списано 12 410 л. Основной документ для проверки — ПЛ-2026-180 и две выдачи без машины.",source:"Топливо",route:"toplivo"};
  if (text.includes("надой") || text.includes("молок")) return {answer:"Надой за 19.12 — 4 286 л, на 196 л больше предыдущего дня. Средний надой дойной коровы — 34,0 л. Жир 3,92 %, белок 3,28 %, SCC 182 тыс.",source:"Молоко и стадо",route:"moloko"};
  if (text.includes("климат") || text.includes("thi") || text.includes("жар")) return {answer:"Корпус 2 требует проверки: THI 78 при пороге 72, длительность 4,6 часа. Начните с вентиляторов 2 и 4 и проверки доступа к воде.",source:"Микроклимат",route:"klimat"};
  if (!/здоров|задач|осмотр|кого провер|стад/.test(text)) return {answer:"Этот вопрос не входит в демонстрационные сценарии. Попробуйте спросить о надое, топливе или задачах.",source:"Демо",route:"svodka"};
  return {answer:"В первую очередь осмотрите KRS-1042: Mobility Score снизился с 86 до 78. Затем проверьте корпус 2: THI выше 72 уже 4,6 часа. Третья — KRS-1178: SCC 312 тыс. на 18-й день лактации. Это поводы для проверки, а не диагнозы.",source:"Сводка и CV",route:"korova"};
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
  const rows = [["Показатель","Значение","Комментарий"],...section.metrics.map(metric => metric.slice(0,3))];
  const csv = "\ufeff" + rows.map(row => row.map(cell => `"${String(cell).replaceAll('"','""')}"`).join(";")).join("\r\n");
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
  try {
    const saved = JSON.parse(localStorage.getItem("agrokontur_tasks") || "null");
    state.tasks = Array.isArray(saved) && saved.length ? saved : INITIAL_TASKS;
  } catch {
    state.tasks = INITIAL_TASKS;
  }
  try {
    const savedReview = localStorage.getItem(REVIEW_KEY);
    if (Object.hasOwn(REVIEW_LABELS,savedReview)) state.review = savedReview;
  } catch { /* review remains available in this tab */ }
  let previousGroup = "";
  $("#main-nav").innerHTML = SECTIONS.map(section => {
    const group = section.group !== previousGroup ? `<div class="nav-group">${esc(section.group)}</div>` : "";
    previousGroup = section.group;
    return `${group}<a class="nav-link" id="nav-${section.id}" href="#/${section.id}"><span class="nav-number">${section.number}</span><span>${esc(section.title)}</span></a>`;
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
  $("#page-assistant-form")?.addEventListener("submit",() => {});
  $("#global-search").addEventListener("keydown",event => {
    if (event.key !== "Enter") return;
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
    else showToast("Ничего не найдено. Попробуйте KRS-1042 или «Топливо».");
  });
  $("#export-button").addEventListener("click",exportCsv);
  $("#task-form").addEventListener("submit",event => {
    event.preventDefault();
    const data = new FormData(event.target);
    addTask(Object.fromEntries(data.entries()));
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
      $("#task-dialog").showModal();
      return;
    }
    if (button.hasAttribute("data-refresh")) {
      render();
      showToast("Данные обновлены из локального набора");
      return;
    }
    if (Object.hasOwn(REVIEW_LABELS,button.dataset.review)) {
      const decision = button.dataset.review;
      state.review = decision;
      let persisted = true;
      try { localStorage.setItem(REVIEW_KEY,decision); } catch { persisted = false; }
      render();
      $(`[data-review="${decision}"]`)?.focus({preventScroll:true});
      showToast(persisted ? `Демо: ${REVIEW_LABELS[decision]}` : "Решение доступно только до закрытия страницы.");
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
        state.customDocuments.unshift([file.name,"19.12.2026","Локальная загрузка","Новый документ","Не обработан","Добавлено только имя файла"]);
      }
      render();
      showToast(`Добавлено документов: ${event.target.files.length}`);
      event.target.value = "";
    }
    if (event.target.matches("[data-complete]")) {
      const task = state.tasks.find(item => item.id === Number(event.target.dataset.complete));
      if (task) {
        task.status = event.target.checked ? "done" : "open";
        saveTasks();
        showToast(event.target.checked ? "Задача выполнена" : "Задача возвращена в работу");
        setTimeout(render,250);
      }
    }
    if (event.target.matches("[data-selected-cow]")) {
      state.selectedCow = event.target.value;
      render();
    }
  });
  document.addEventListener("submit",event => {
    if (event.target.id === "page-assistant-form") submitAssistant(event,$("#page-assistant-input"));
  });
  window.addEventListener("hashchange",render);
  render();
}

document.addEventListener("DOMContentLoaded",init);
