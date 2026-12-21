"""Build the static site for a relative URL, optionally export a clean Pages directory."""
from pathlib import Path
import json, shutil, sys, zipfile
from urllib.parse import urlsplit
from html.parser import HTMLParser
from portfolio import products, stories, catalog, connectors, robot_groups, robot_pilots, hosting, phases

robot_types = {number: group for group,(numbers,_) in robot_groups.items() for number in numbers}
if (set(robot_types) != set(range(1, len(catalog['robotics'])+1))
    or sum(len(numbers) for numbers,_ in robot_groups.values()) != len(robot_types)
    or not robot_pilots.issubset(robot_types)):
    raise ValueError('Проверьте группы робототехники. Каждая задача должна входить в одну группу.')

root=Path(__file__).resolve().parent
media=root/'media'
for i,((slug,name,img,lead,body,inputs,modules),story) in enumerate(zip(products,stories,strict=True)):
    story.update(slug=slug,product=name,modules=list(dict.fromkeys([story["route"],*modules.split()])))
(media/'demo.js').write_text('const DEMO = '+json.dumps(stories,ensure_ascii=False,indent=2)+';\n','utf8')
def picture(name,alt=''):
    return f'<img src="media/{name}.webp" loading="lazy" alt="{alt}">'
def label(x): return f'<div class="label">{x}</div>'
def details(rows):
    return ''.join(f'<details><summary>{a}</summary><p>{b}</p></details>' for a,b in rows)
def partners(light=False):
    tks,t1=('tks-white.png','t1-light.png') if light else ('tks-dark.png','t1.webp')
    return f'<div class="partners"><img src="media/partners/{tks}" alt="ТКС"><img src="media/partners/{t1}" alt="Т1"></div>'
def header(home):
    pre='' if home else 'index.html'
    menu=[('solutions','Решения'),('farm','3D-ферма'),('workspace','Кабинет'),('integrations','Интеграции'),('start','Внедрение')]
    return f"""<a class="skip" href="#main">К содержанию</a><header class="wrap">
    <div class="brand-row"><a class="logo" href="index.html"><img src="media/contour.svg" alt="">АгроКонтур</a>{partners()}</div>
    <nav id="nav">{''.join(f'<a href="{pre}#{id}">{name}</a>' for id,name in menu)}{partners()}</nav>
    <a class="enter" href="cabinet/index.html#/svodka">Демо-кабинет <span>↗</span></a>
    <button id="toggle" aria-controls="nav" aria-expanded="false" aria-label="Меню"><i></i><i></i></button></header>"""
def chapter(i):
    s=stories[i]
    return f"""<section class="case dark" id="case" data-story="{i}"><div class="wrap">
    {label("Разбор на учебных данных")}<h2>{s['question']}</h2>
    <div class="split casebody"><div class="still">{picture(s['photo'])}<div><strong>{s["value"]}</strong>{s['unit']}</div></div>
    <div class="story"><small>{s['source']}</small><div class="tabs">{''.join(f'<button aria-pressed="{str(n==0).lower()}" data-step="{n}">{step}</button>' for n,step in enumerate(['Сигнал','Проверка','Решение']))}</div>
    <p aria-live="polite">{s['steps'][0]}</p><button class="btn lime" data-next>Проверить причину →</button><a class="btn lime" hidden href="cabinet/index.html#/{s['route']}">Открыть в кабинете ↗</a></div></div></div></section>"""
def flow_icon(kind):
    shapes={
        'camera':'<rect x="2" y="5" width="14" height="12" rx="3"/><path d="M16 9l6-3v10l-6-3M9 17v4m-4 0h8"/>',
        'server':'<rect x="3" y="3" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="7" rx="2"/><path d="M7 6.5h1m-1 11h1M12 6.5h5m-5 11h5"/>',
        'cloud':'<path d="M6 18a5 5 0 0 1-.5-10 7 7 0 0 1 13 2 4 4 0 0 1-.5 8Z"/>',
        'screen':'<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M12 17v4m-5 0h10M8 10l3 3 5-6"/>',
    }
    return f'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">{shapes[kind]}</svg>'

def implementation():
    controls=[]
    panels=[]
    for key,option in hosting.items():
        name=option['name']
        controls.append(f'<button data-host="{key}" aria-controls="host-{key}">{name}</button>')
        route=''.join(f'<li>{flow_icon(icon)}<span>{text}</span></li>' for icon,text in option['route'])
        panels.append(f"""<article id="host-{key}" class="deployment">
        <div class="flow">{picture('editorial/server-'+key)}
        <span>Кормовой стол · {name}</span><ol aria-label="Путь данных">{route}</ol></div>
        <div><h3>{option['title']}</h3><dl>
        <dt>Подключение</dt><dd>{option['setup']}</dd>
        <dt>Где хранятся данные</dt><dd>{option['data']}</dd>
        <dt>Если пропадёт интернет</dt><dd>{option['offline']}</dd>
        </dl></div></article>""")
    steps=''.join(f'<li><small>0{i}</small><h3>{title}</h3><p>{body}</p></li>' for i,(title,body) in enumerate(phases,1))
    return f"""<section id="start"><div class="wrap">
    <div class="implementation-brand">{label('Внедрение')}{partners()}</div>
    <div class="hosting-head"><h2>Где разместить <em>сервер?</em></h2>
    <div class="tabs hosting-options" role="group" aria-label="Размещение сервера" hidden>{''.join(controls)}</div></div>
    <div class="hosting-panels" aria-live="polite">{''.join(panels)}</div>
    <div id="pilot">{label('Пример запуска')}<h2>От одной камеры <em>до всей фермы</em></h2>
    <ol class="process">{steps}</ol>
    <div class="pilot-next"><p>Расскажите, какую задачу хотите решить, сколько у вас площадок и как работает интернет. Вместе подберём схему подключения и составим план пилота.</p>
    <div class="actions"><a class="btn" href="#contacts">Обсудить внедрение ↗</a><a class="line" href="livestock.html#case">Разобрать пример →</a></div></div>
    </div></div></section>"""

screens=[
    ('svodka','Сводка','Сверьте показатели фермы и найдите на карте корпус, которому нужно внимание.'),
    ('moloko','Молоко','Сравните надои по группам и проверьте, где изменились показатели.'),
    ('tehnika','Техника','Посмотрите, какие машины сейчас в работе и какие ждут обслуживания.'),
    ('vesovaya','Весовая','Сопоставьте вес партий с накладными и найдите незакрытые рейсы.'),
]

def home():
    sectors=["Все задачи","Животноводство","Поля и сады","Теплицы","Птицеводство","Рыбоводство","Пчеловодство","Хранение и переработка"]
    # Industry-specific entry points. Each link leads to the relevant task on the solution page.
    by_sector=[
        [], [[1,2,3,4,5,6,7,8,9,10,11,13,14],[],[7],[1,6],[1,5],[1,2,16,20]],
        [[],[1,2,3,4,5,6,7,8,9,10,11,12,14],[1,2,5,6],[2,3,7],[1,2,6],[3,4,5,6,10,14,15,17,18,19,22]],
        [[],[4,7,9],[6],[3,7],[1,6],[7,8,21]],
        [[13],[],[7],[8],[1],[11]],
        [[12],[],[],[],[1],[12,23]],
        [[],[13],[],[],[],[]],
        [[],[],[3,7],[1,2,3,4,5,6],[2,3,4],[9,13]]
    ]
    index=[]
    for i,(slug,name,*_) in enumerate(products):
        for n,(title,body,metric) in enumerate(catalog[slug],1):
            groups=[str(k) for k,rows in enumerate(by_sector) if k and n in rows[i]]
            extra=''
            if slug=='robotics':
                group=robot_types[n]
                extra=group+' '+robot_groups[group][1]
            index.append(f'<a data-sectors="{"".join(groups)}" data-search="{body} {metric} {extra}" href="{slug}.html#task-{n}"><span>{title}</span><small>{name} ↗</small></a>')
    return f"""
    <section class="hero">
    <div class="morning" aria-hidden="true">
    <img src="media/editorial/hero-landscape.webp" class="landscape" alt="" fetchpriority="high">
    <div class="fog"></div>
    <div class="tractor"><img src="media/editorial/hero-tractor.webp" width="2172" height="724" fetchpriority="high" alt=""><span class="glint"></span></div>
    </div>
    <div class="wrap">
    <div class="heroTitle"><h1>Всё хозяйство<br><em>в поле зрения</em></h1>
    <p>ИИ для управления стадом, полями и техникой.<br>От первого сигнала до проверки результата.</p></div>
    <div class="heroFoot"><div class="actions"><a class="btn lime" href="#solutions">Изучить решения ↓</a><a class="btn glass" href="#contacts">Обсудить задачу ↗</a></div>
    <div class="teaser"><div aria-live="polite" aria-atomic="true"><small>Пример<span> из кабинета</span> &nbsp; <span class="example-number">01 / 06</span></small><a href="livestock.html#case">Кормовой стол ↗</a></div><button aria-label="Предыдущий пример" data-move="-1">←</button><button aria-label="Следующий пример" data-move="1">→</button></div>
    </div></div></section>
    <script defer src="media/morning.js"></script>
    <section class="dark intro" id="tour"><div class="wrap tour-grid">
    <div>{label("Видеообзор · 1 мин 35 с")}<h2>Один день <em>в хозяйстве</em></h2>
    <p>Корм привезли вовремя, но коровы до него не достают. Посмотрите, как мастер находит причину и проверяет результат. Дальше в смене — микроклимат, осмотр всходов и приёмка зерна.</p>
    <a class="line" href="#workspace">Посмотреть кабинет ↓</a></div>
    <video controls playsinline preload="none" width="1280" height="720" aria-label="АгроКонтур. Один день в хозяйстве, демонстрационный пример" poster="media/tour/poster.webp" src="media/tour/shift.mp4">
    <track kind="subtitles" srclang="ru" label="Русский" src="media/tour/shift.vtt">
    <a href="media/tour/shift.mp4">Скачать обзор в MP4</a></video></div></section>
    <section id="solutions" class="wrap">{label('Возможности платформы')}<div class="catalog-head"><h2>Решения для <em>вашего хозяйства</em></h2>
    <div class="finder"><input type="search" id="search" placeholder="Найти задачу" aria-label="Поиск по задачам"><button type="button" id="clear" hidden>Сбросить ×</button></div></div>
    <div class="tabs filters" role="group" aria-label="Выбор отрасли">{''.join(f'<button data-groups="{i}" aria-pressed="{str(i==0).lower()}">{k}</button>' for i,k in enumerate(sectors))}</div>
    <div class="sector-picker"><select aria-label="Выбор отрасли" id="sector">{''.join(f'<option value="{i}">{k if i else "Все отрасли"}</option>' for i,k in enumerate(sectors))}</select></div>
    <p role="status" id="found" hidden></p><div class="matches" hidden>{''.join(index)}</div>
    <div class="solutions">{''.join(tile(i) for i in range(6))}</div>
    <p class="other">У вас особая задача? <a href="#contacts" class="line">Обсудим её с командой ↗</a></p></section>
    <section id="farm"><div class="wrap"><div class="farm-intro">{label('Интерактивная ферма')}<h2>Как всё <em>связано</em></h2>
    <p>Выберите устройство на ферме и проследите путь от наблюдения до решения.</p>
    <div class="tabs layers" role="group" aria-label="Что показать на ферме"><button data-layer="network" aria-pressed="true">Устройства</button><button data-layer="areas" aria-pressed="false">Участки</button></div></div>
    <div class="model">
    <div class="network-tools" hidden>
    <div class="tabs" role="group" aria-label="Размещение сервера на схеме">{''.join(f'<button data-host="{key}">{option["name"]}</button>' for key,option in hosting.items())}</div>
    <button class="online" aria-pressed="false" aria-label="Смоделировать отключение интернета">Интернет есть</button></div>
    <div id="valley"></div><div class="signal-route" hidden></div>
    <div class="farm-tools" hidden><button data-zoom="-0.6" aria-label="Отдалить">−</button><button data-reset>Вся ферма</button><button data-zoom="0.6" aria-label="Приблизить">+</button><button data-motion>Пауза</button><button data-expand hidden aria-label="На весь экран"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 9V3H9 M15 3H21V9 M21 15V21H15 M9 21H3V15"/></svg></button></div></div>
    <div class="tabs farm-index" role="group" aria-label="Выбор на ферме"></div>
    <div class="context" aria-live="polite"><div><small>Учебная ферма · Стадо</small><h3>126 дойных коров</h3></div><p>За сутки получено 4 286 л молока. Сравните группы и откройте карточку животного.</p><a class="btn" href="cabinet/index.html#/moloko">Открыть раздел ↗</a></div>
    <div class="signal" aria-live="polite" hidden><small>Пример работы</small><h3></h3><button class="pair" aria-pressed="false" hidden></button><ol></ol>
    <div class="actions"><a class="line" data-view>Пример в кабинете ↗</a><a class="line" href="#start">Как подключить ↓</a></div></div></div></section>
    <section id="workspace" class="dark"><div class="wrap">{label('Демонстрационное хозяйство')}
    <div class="showcase"><div><h2>Личный <em>кабинет</em></h2>
    <div class="screen-choice" role="group" aria-label="Скриншоты разделов кабинета">
    {''.join(f'<button data-screen="{key}" aria-pressed="{str(i==0).lower()}" aria-controls="screen-{key}">{name}</button>' for i,(key,name,_) in enumerate(screens))}</div>
    <p id="screen-note" aria-live="polite">{screens[0][2]}</p>
    <a id="screen-link" class="line" href="cabinet/index.html#/svodka">Открыть раздел ↗</a></div>
    <div class="screen-stage">
    {''.join(f'<a id="screen-{key}" data-note="{note}" href="cabinet/index.html#/{key}" {"hidden" if i else ""}><img alt="Открыть раздел «{name}» в демо-кабинете" width="2160" height="1470" loading="lazy" src="media/tour/{key}.webp"></a>' for i,(key,name,note) in enumerate(screens))}
    </div></div><h2>Шесть задач <em>в кабинете</em></h2>
    <div class="preview"><div role="group" aria-label="Задачи в кабинете">{''.join(f'<button data-preview="{i}" aria-pressed="{str(i==0).lower()}">{picture("editorial/thumb-"+s["slug"])}{s["title"]}</button>' for i,s in enumerate(stories))}</div>
    <div class="report"><small></small><h3 aria-live="polite"></h3><div class="records"></div><div class="actions"><a class="btn" href="cabinet/index.html#/stol">Открыть в кабинете ↗</a><a href="livestock.html#case" class="line">Разобрать пример →</a></div></div></div></div></section>
    <section id="integrations" class="wrap split"><div>{label('Интеграции')}<h2>Как подключить <em>ваши системы</em></h2><p>Вместе с вашей ИТ-службой уточняем, откуда получать данные, как часто их обновлять и кому открыть доступ. Для первой проверки достаточно доступа на чтение.</p></div>
    <div>{details([(a,f'<strong>{b}</strong><br>{c}') for a,b,c in connectors])}</div></section>
    {implementation()}
    <section class="wrap split" id="faq"><h2>Частые <em>вопросы</em></h2><div>{details(faq)}</div></section>"""
def tile(i):
    slug,name,img,lead,body,inputs,modules=products[i]
    return f'<a class="tile" data-index="{i}" href="{slug}.html">{picture(img)}<span class="num" aria-hidden="true">0{i+1}</span><div><h3>{name}</h3><span>{lead}</span></div><b>↗</b></a>'
def robot_catalog(inputs):
    def tab(group, count, active=False):
        return f'<button data-kind="{group}" aria-pressed="{str(active).lower()}">{group} <span>{count}</span></button>'
    tabs=tab('Все задачи',len(robot_types),True)
    tabs+=''.join(tab(group,len(numbers)) for group,(numbers,_) in robot_groups.items())
    rows=[]
    for n,group in robot_types.items():
        title,body,metric=catalog['robotics'][n-1]
        badge='<small class="pilot">Пилот</small>' if n in robot_pilots else ''
        rows.append(f"""<article id="task-{n}" data-type="{group}"><details>
        <summary><span>{group}</span><span>{title} {badge}</span></summary>
        <div class="robot-info"><p>{body}</p><div><strong>Что измеряем</strong><p>{metric}</p></div></div>
        </details></article>""")
    return f"""{label('Возможности внедрения')}<div class="split">
    <div><h2>Задачи <em>для роботов</em></h2><a class="line case-link" href="#case">Разобрать задержку кормораздатчика ↓</a></div>
    <div><p>Для задач с пометкой «Пилот» сначала проверим метод на небольшом участке и сравним результат с ручным осмотром.</p><strong>Что можно подключить</strong><p>{inputs}</p></div></div>
    <div class="tabs robot-tabs" role="group" aria-label="Тип техники">{tabs}</div>
    <div class="scope robot-list">{''.join(rows)}</div>"""

def product(i):
    slug,name,img,lead,body,inputs,modules=products[i]
    cards=''.join(f'<article id="task-{j+1}"><small>{j+1:02d}</small><h3>{a}</h3><div><p>{b}</p><strong>Что измеряем</strong> {c}</div></article>' for j,(a,b,c) in enumerate(catalog[slug]))
    scope=f"""{label("Возможности внедрения")}<div class="split"><h2>Задачи <em>хозяйства</em></h2><div><p>Подбираем модули под вашу площадку. Для каждого согласуем источник данных, способ проверки и критерий результата.</p><strong>Что можно подключить</strong><p>{inputs}</p></div></div>
    <div class="scope">{cards}</div>"""
    action='<a class="btn" href="#case">Разобрать пример ↓</a>'
    if slug=='robotics':
        scope=robot_catalog(inputs)
        action='<a class="btn" href="#scope">Выбрать технику ↓</a>'
    return f"""<section class="wrap overview"><div><a class="line" href="index.html#solutions">← Все решения</a>
    <h1>{name}</h1><p class="lead">{lead}</p><p>{body}</p><div class="actions">{action}<a class="line" href="#contacts">Обсудить задачу ↗</a></div></div>
    <img class="cover" src="media/editorial/detail-{slug}.webp" fetchpriority="high" alt=""></section>
    <section id="scope" class="wrap">{scope}</section>{chapter(i)}
    <section class="wrap"><div class="split"><h2>Рабочее <em>пространство</em></h2><div class="modules" data-index="{i}"></div></div>
    <div class="related">{''.join(f'<a href="{p[0]}.html">{p[1]} ↗</a>' for p in products if p[0]!=slug)}</div></section>"""
faq=[("Нужно менять учётную программу?","Сначала проверяем доступные выгрузки и интерфейсы обмена. Проводки, расчёт зарплаты и налогов остаются в вашей учётной системе."),
("Можно использовать существующие камеры?","Проверяем ракурс, освещение и качество записи на примерах вашей площадки. Для отдельных задач, например измерения объёма, могут понадобиться дополнительные датчики."),
("Нужно ли покупать сервер?","Сначала проверим, какое оборудование у вас уже есть. Для подбора мощности учитываем число камер, разрешение, частоту анализа и срок хранения записей. Для облачного варианта проверим, могут ли камеры передавать данные напрямую или потребуется устройство связи на ферме."),
("Кто будет обслуживать систему?","До запуска согласуем с вашей ИТ-службой, кто следит за состоянием сервера и камер, устанавливает обновления и проверяет резервные копии. Для сотрудников определим, кому сообщать о сбоях и когда ждать ответа."),
("Что произойдёт, если пропадёт связь?","При локальной и гибридной схеме анализ на ферме продолжается, если работают питание и внутренняя сеть. В облачной схеме без связи новые сигналы задержатся. До запуска проверим, как долго оборудование может хранить кадры и как восстановить передачу."),
("Кто принимает решение по сигналу ИИ?","Специалист сверяет данные с исходным документом, показанием или осмотром. Полномочия и правила управления оборудованием согласуем до запуска."),
("Как проверить пользу на своём хозяйстве?","Выберите повторяющуюся задачу. Сравним время проверки, число подтверждённых событий и пропуски до и после подключения на сопоставимых сменах."),
("Что доступно в демонстрации?","В кабинете можно сверить учебные данные, назначить поручение, записать результат и выгрузить показатели. Ответы помощника подготовлены для примера. Подключение ваших систем и оборудования обсуждаем отдельно.")]
footer=f"""<footer id="contacts"><img class="evening" loading="lazy" src="media/editorial/case-sunset.webp" alt=""><div class="wrap">
<div class="label">Команда АгроКонтура</div><h2>Обсудим вашу задачу?</h2>
<p>Расскажите, что хотите изменить в работе хозяйства. Подберём решение и покажем, как проверить его на вашей площадке.</p>
<div class="actions"><a class="btn lime" href="mailto:office@tksholding.ru?subject=АгроКонтур">office@tksholding.ru ↗</a><a class="btn glass" href="tel:+79299271305">+7 (929) 927-13-05</a></div>
<div class="bottom">
{partners(light=True)}
<span><strong>АгроКонтур от ТКС и Т1</strong>ТКС — системный интегратор Холдинга Т1</span>
<a href="https://aifabrika.tech/">Создано на Фабрике ИИ ↗</a><a href="#top" aria-label="Наверх">↑</a></div></div></footer>"""
pages=['index']+[r[0] for r in products]
for n,page in enumerate(pages):
    title=products[n-1][1] if n else 'Управление хозяйством с ИИ'
    desc=products[n-1][4] if n else 'Объединяем данные фермы, полей и техники. Изучите решения ТКС для агропредприятий и откройте демо-кабинет.'
    (root/(page+'.html')).write_text(f"""<!doctype html>
<html lang="ru" id="top"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>АгроКонтур · {title}</title><meta name="description" content="{desc}">
{'<link rel="preload" as="image" href="media/editorial/hero-landscape.webp" fetchpriority="high">' if not n else ''}
<link rel="icon" href="media/contour.svg"><link rel="stylesheet" href="media/valley.css"><link rel="stylesheet" href="site.css">
<script defer src="media/demo.js"></script><script defer src="cabinet/data.js"></script><script defer src="site.js"></script></head>
<body class="{'detail' if n else 'home'}">{header(not n)}<main id="main">{product(n-1) if n else home()}</main>{footer}</body></html>""",'utf8')
files=[*(x+'.html' for x in pages),'site.css','site.js','cabinet/index.html','cabinet/app.js','cabinet/data.js','cabinet/app.css','cabinet/modules.js','cabinet/theme.css','cabinet/dashboard.css','cabinet/dashboard.js']
class References(HTMLParser):
    def __init__(self, name):
        super().__init__()
        self.name=name
        self.ids=set()
        self.links=[]
        self.feed((root/name).read_text('utf8'))
    def handle_starttag(self, tag, attrs):
        attrs=dict(attrs)
        if tag=='iframe' or (tag=='video' and (
            self.name!='index.html' or attrs.get('src')!='media/tour/shift.mp4'
            or 'autoplay' in attrs or attrs.get('preload')!='none')):
            raise ValueError(tag)
        if 'id' in attrs:
            if attrs['id'] in self.ids:
                raise ValueError('Duplicate id '+attrs['id'])
            self.ids.add(attrs['id'])
        for key in ('href','src','poster'):
            if key in attrs:
                self.links.append(attrs[key])

# Keep the old photographic set available to editors, out of the Pages ZIP.
files.extend(f.relative_to(root).as_posix() for f in media.rglob('*') if f.is_file()
             and (f.parent != media or f.suffix != '.webp' or f.name == 'valley.webp'))
html={name:References(name) for name in files if name.endswith('.html')}
routes=[route for s in stories for route in s['modules']]
if len(set(routes))!=len(routes):
    raise ValueError("A cabinet section belongs to multiple groups")
for name,refs in html.items():
    for link in refs.links:
        url=urlsplit(link)
        if url.scheme in ('mailto','tel','https'):
            continue
        target=((root/name).parent/url.path).resolve().relative_to(root).as_posix() if url.path else name
        if target not in files:
            raise ValueError(f'{name} → {link}')
        if url.fragment:
            anchors=html[target].ids | ({'/'+r for r in routes} if target=='cabinet/index.html' else set())
            if url.fragment not in anchors:
                raise ValueError(f'{name} → {link}')

if '--pages' in sys.argv:
    target=root.parent/'output/agrokontur-pages'
    target.mkdir(parents=True,exist_ok=True)
    for name in files:
        (target/name).parent.mkdir(parents=True,exist_ok=True)
        shutil.copyfile(root/name,target/name)
    (target/'.nojekyll').touch()
    with zipfile.ZipFile(str(target)+'.zip','w',zipfile.ZIP_DEFLATED) as bundle:
        for name in [*files,'.nojekyll']:
            bundle.write(target/name,name)
print('Страниц',len(pages),'сценариев',sum(map(len,catalog.values())))
