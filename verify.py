from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from functools import partial
base=Path(__file__).resolve().parent.parent/'output'
out=base/'playwright'
out.mkdir(exist_ok=True)
class Handler(SimpleHTTPRequestHandler):
 protocol_version="HTTP/1.1"
 def log_message(self,*args): pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(base)))
Thread(target=server.serve_forever,daemon=True).start()
root=f'http://127.0.0.1:{server.server_port}/agrokontur-pages/'
errors=[]
with sync_playwright() as p:
 b=p.chromium.launch(channel='msedge',headless=True)
 t=b.new_page(reduced_motion='reduce')
 t.on('requestfailed',lambda r: print(r.url,r.failure) if 'ABORTED' not in r.failure else None)
 t.set_default_timeout(3500)
 t.on('pageerror', lambda e: errors.append(str(e)))
 t.on('console',lambda m:errors.append(m.text[:200]) if m.type=='error' else None)
 t.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 else None)
 def shot(name):
  t.evaluate('document.fonts.ready')
  t.screenshot(path=out/(name+'.jpg'),quality=84)
 def check(page):
  r=t.evaluate('''()=>document.documentElement.scrollWidth-innerWidth''')
  if r>1:errors.append((page,r,t.evaluate("""()=>[...document.querySelectorAll('body *')].filter(x=>x.getBoundingClientRect().right>innerWidth+2&&!x.closest('.table-wrapper')).slice(0,5).map(x=>x.tagName+'.'+x.className)""")))
 def nav(route):
  t.goto(root+'cabinet/index.html#/'+route)
  t.wait_for_function("id=>document.querySelector('#nav-'+id)?.getAttribute('aria-current')==='page'",arg=route)
 try:
  for width in ([1440,390] if 'quick' in sys.argv else [1440,390,768,320,1024]):
   t.set_viewport_size({"width":width,"height":850})
   t.goto(root)
   t.wait_for_selector('.report h3:not(:empty)',state='attached')
   demo=t.evaluate('DEMO')
   if width in [1440,390]:shot('agro'+str(width))
   check('home'+str(width))
   assert t.locator('.heroFoot > button').count()==0
   assert t.locator('footer .partners img').evaluate_all('imgs=>imgs.length===2 && imgs.every(img=>img.naturalWidth) && imgs[0].height===24 && imgs[1].height===20')
   assert t.locator('#start .partners img:visible').count()==2
   assert t.locator('header .partners:visible').count()==int(width>560)
   assert t.locator('.morning img').evaluate_all('imgs=>imgs.length===2 && imgs.every(img=>img.naturalWidth>0)')
   if width in [1440,390]:
    video=t.locator('#tour video')
    assert video.evaluate("v=>v.preload==='none' && !v.autoplay && v.controls")
    video.evaluate("v=>{v.muted=true;v.textTracks[0].mode='hidden';return v.play()}")
    t.wait_for_function("()=>document.querySelector('#tour video').currentTime>.2",timeout=10000)
    assert video.evaluate("v=>{v.pause();return v.duration>94 && v.duration<95 && v.textTracks[0].cues.length>20}")
    for screen in ['moloko','tehnika','vesovaya','svodka']:
     t.locator(f'[data-screen="{screen}"]').click()
     assert t.locator('.screen-stage a:visible img').evaluate('async img=>{await img.decode();return img.naturalWidth===2160}')
     assert t.locator('#screen-link').get_attribute('href').endswith('#/'+screen)
     check('gallery'+screen+str(width))
    t.evaluate('window.scrollTo(0,0)')
    t.wait_for_timeout(150)
   if width==1440:
    def tractor_x():return t.locator('.tractor').bounding_box()['x']
    start_x=tractor_x()
    t.emulate_media(reduced_motion='no-preference')
    t.wait_for_function("x=>document.querySelector('.tractor').getBoundingClientRect().x<x-3",arg=start_x)
    t.emulate_media(reduced_motion='reduce')
    t.wait_for_function("()=>document.querySelector('.tractor').getAnimations()[0].playState==='paused'")
    t.wait_for_timeout(100)
    paused_x=tractor_x()
    t.wait_for_timeout(120)
    assert abs(tractor_x()-paused_x)<.5
    t.emulate_media(reduced_motion='no-preference')
    t.evaluate("document.querySelector('.morning').getAnimations({subtree:true}).forEach(a=>a.finish())")
    assert 0<tractor_x()<start_x*.5
    t.emulate_media(reduced_motion='reduce')
    photos=t.locator('.tile img, .flow img, .preview img, .evening').evaluate_all("""async imgs=>{
      await Promise.all(imgs.map(img=>{img.loading='eager';return img.decode()}))
      return imgs.map(img=>img.src)
    }""")
    assert len(set(photos))==16
   if width<700:
    t.click('#toggle')
    assert t.locator('#nav').is_visible()
    assert t.locator('header .partners img:visible').count()==2
    t.keyboard.press('Escape')
    assert not t.locator('#nav').is_visible()
   if width==1440:
    for anchor in ['solutions','workspace','integrations','contacts']:
     t.locator('#'+anchor).evaluate('e=>e.scrollIntoView()')
     t.wait_for_timeout(150)
     shot(anchor)

   if width<=700:t.select_option('#sector','4')
   else:t.locator('[data-groups]').nth(4).click()
   assert t.input_value('#sector')=='4'
   assert t.locator('.matches a:visible').count()>=3
   t.fill('#search','инкубац')
   assert t.locator('.matches a:visible').count()==1
   t.click('#clear')
   t.fill('#search','робособаки')
   assert t.locator('.matches a:visible').count()==2
   t.locator('.matches a:visible').last.click()
   t.wait_for_selector('article:target details[open] .pilot')
   assert t.locator('article:target .robot-info > p').bounding_box()['width'] > width * .30
   for kind in t.locator('[data-kind]').all():
    kind.click()
    assert t.locator('.robot-list article:visible').count()==int(kind.locator('span').inner_text())
    assert t.locator('.robot-list details[open]:visible').count()==1
    check('robotics'+str(width))
   t.goto(root)
   assert t.input_value('#sector')=='0'
   assert t.is_visible('.solutions')
   t.locator('[data-move="1"]').click()
   assert t.locator('.teaser a').get_attribute('href')=='crops.html#case'
   for i,s in enumerate(demo):
    t.locator('[data-preview]').nth(i).click()
    assert t.locator('.report .btn').get_attribute('href').endswith(s['route'])
   t.locator('#farm').evaluate('e=>e.scrollIntoView()')
   t.wait_for_selector('.node-pin:visible')
   assert t.locator('.node-pin:visible').count()==9
   assert t.locator('.telemetry path[d]').count()==9
   assert t.locator('.farm-tools').is_visible()
   if width==1440:
    t.click('[data-node=satellite]')
    assert 'Куда отправить дрон' in t.inner_text('.signal')
    t.click('[data-expand]')
    t.wait_for_function("()=>document.fullscreenElement===document.querySelector('.model')")
    t.click('[data-expand]')
    t.wait_for_function("()=>!document.fullscreenElement")
    t.wait_for_timeout(250)
    def connections():
     return t.locator('.telemetry path[d]').evaluate_all('paths=>paths.map(p=>p.getAttribute("d"))')
    start=connections()
    t.click('[data-motion]')
    t.wait_for_timeout(800)
    t.click('[data-motion]')
    end=connections()
    assert sum(a!=b for a,b in zip(start,end))==5
    t.wait_for_timeout(200)
    assert end==connections()
   routes={r for s in demo for r in s['modules']}
   for pin in t.locator('.node-pin').all():
    pin.click()
    name=pin.get_attribute('aria-label')
    assert t.locator('.signal strong').first.inner_text()==name
    assert t.locator('.signal-route').inner_text().startswith(name)
    assert t.locator('.device-picker').input_value()==pin.get_attribute('data-node')
    assert pin.get_attribute('aria-pressed')=='true'
    assert t.get_attribute('[data-view]','href').split('#/')[-1] in routes
    if t.is_visible('.pair'):
     t.click('.pair')
     assert t.locator('.telemetry .current').count()==2
     assert t.locator('.node-pin.paired').count()==1
     assert ' + ' in t.inner_text('.signal-route')
     check('pair'+name+str(width))
     t.click('.pair')
     assert t.locator('.telemetry .current').count()==1
   if width<=700:
    t.select_option('.device-picker','camera')
   else:
    t.click('[data-device=camera]')
   assert t.locator('[data-node=camera]').get_attribute('aria-pressed')=='true'
   t.click('.network-tools [data-host=hybrid]')
   assert t.is_visible('#host-hybrid')
   assert t.locator('.telemetry .current[d]').count()==2
   pins=t.locator('.valley-tag:visible').evaluate_all('els=>els.map(e=>e.getBoundingClientRect().toJSON())')
   for i,a in enumerate(pins):
    for b2 in pins[:i]:
     assert a['right']<=b2['left'] or b2['right']<=a['left'] or a['bottom']<=b2['top'] or b2['bottom']<=a['top'],(width,a,b2)
   check('hybrid'+str(width))
   t.locator('#farm').evaluate('e=>e.scrollIntoView()')
   if width in [1440,390]:shot('farm'+str(width))
   t.click('.online')
   assert t.locator('.telemetry .current.cut').count()==1 and 'восстановления' in t.inner_text('.signal')
   t.click('.network-tools [data-host=cloud]')
   assert not t.is_visible('[data-node=server]') and t.is_visible('#host-cloud')
   assert 'Передача прервана' in t.inner_text('.signal')
   t.click('[data-node=cloud]')
   assert t.locator('.hosting-options [data-host=cloud]').evaluate('e=>e===document.activeElement')
   t.click('.hosting-options [data-host=local]')
   assert t.is_visible('#host-local') and 'продолжаются' in t.inner_text('.signal')
   assert t.locator('.telemetry .cut').count()==0
   t.click('.online')
   t.click('[data-zoom="0.6"]')
   t.click('[data-reset]')
   t.click('[data-layer=areas]')
   t.wait_for_selector('[data-place]')
   print(width,'network and areas passed')
   t.locator('[data-place="robot"]').click()
   assert t.locator('.context a').get_attribute('href').endswith('cikly')
   t.click('[data-reset]')
   for s in demo:
    t.goto(root+s['slug']+'.html')
    check(s['slug']+str(width))
    assert t.locator('.cover').get_attribute('src')=='media/editorial/detail-'+s['slug']+'.webp'
    assert t.locator('.cover').evaluate('img=>img.naturalWidth>0')
    t.locator('.still img').evaluate("img=>{img.loading='eager';return img.decode()}")
    assert t.locator('.modules a').count()==len(s['modules'])
    if s['slug']=='livestock' and width==1440:shot('livestock')
    for _ in range(2):t.locator('[data-next]').click()
    assert t.locator('.story a').is_visible()
   for s in demo:
    for route in s['modules']:
     nav(route)
     check(route+str(width))
     if width in [1440,390] and route in ['svodka','stol','zadachi']:shot(route+str(width))
     if route=='svodka':
      t.click('[data-expand]')
      t.wait_for_selector('.estate-dialog[open]')
      for site,target in enumerate(('polya','tehnika','kormoceh','klimat')):
       marker=t.locator(f'[data-site="{site}"]')
       marker.click()
       assert marker.get_attribute('aria-pressed')=='true'
       assert t.locator('.estate-detail a').get_attribute('href')=='#/'+target
      t.keyboard.press('Escape')
      t.wait_for_selector('.estate > .estate-view')
      t.click('[data-site="0"]')
      next_task=t.locator('[data-jump]').first
      task_id=next_task.get_attribute('data-jump')
      next_task.click()
      t.wait_for_selector(f'[data-complete="{task_id}"]:focus')
      nav('svodka')
      for n in (7,14):
       t.click(f'[data-days="{n}"]')
       assert t.locator('.reading').count()==n
       t.locator('.reading').last.focus()
       assert '286' in t.locator('.reading .tip:visible').last.inner_text()
      for key in ('overdue','high','open','done'):
       selector=f'[data-queue="{key}"]'
       expected=int(t.inner_text(selector+' b'))
       t.click(selector)
       t.wait_for_selector(f'[data-filter="{key}"].accent')
       assert t.locator('[data-complete]').count()==expected
       nav('svodka')
      t.click('.ring')
      t.wait_for_selector('[data-filter="all"].accent')
     if route=='tehnika':
      for marker in t.locator('[data-machine]').all():
       marker.click()
       assert marker.get_attribute('aria-pressed')=='true'
       assert marker.get_attribute('aria-label')==t.inner_text('.machine-status strong')
     if route=='vesovaya':
      for mode in ('line','bar'):
       t.click(f'[data-chart="{mode}"]')
       assert t.locator('.weight-view .columns').count()==int(mode=='bar')
       assert t.locator('.reading').count()==7
       t.locator('.reading').last.focus()
       assert '286,4' in t.locator('.reading:last-of-type .tip').inner_text()
   print('passed',width,errors[:5],flush=True)
  for s in demo:
   nav(s['route'])
   if s['route']=='polya':t.click('[data-zone="1"]')
   t.click('[data-story]')
   t.click('#task-form [type=submit]')
   t.click('.investigation [data-complete]')
   t.fill('#result-form textarea','Осмотр завершён <проверено>')
   t.click('#result-form button.accent')
   t.reload()
   t.wait_for_selector('.result')
   assert '<проверено>' in t.inner_text('.result')
  nav('svodka')
  assert t.locator('.result').count()==6
  assert t.inner_text('[data-queue="done"] b')=='6'
  nav('zadachi')
  t.click('[data-filter="done"]')
  assert t.locator('[data-complete]').count()==6
  with t.expect_download() as dl: t.click('#export-button')
  assert dl.value.path().read_text('utf8').count('Осмотр завершён')==6
  t.click('[data-complete]')
  assert t.locator('[data-complete]').count()==5
  nav('ii-analitik')
  t.locator('[data-ask]').first.click()
  t.wait_for_selector('.message.assistant button')
  t.on('dialog',lambda d:d.accept())
  t.evaluate("document.querySelector('#reset').click()")
  nav('svodka')
  assert t.locator('.result').count()==0
  t.click('#page [data-new-task]')
  t.fill('input[name=title]','Разобрать журнал смены')
  t.fill('input[name=owner]','Мастер')
  t.click('#task-form button[type=submit]')
  t.wait_for_url('**/index.html#/zadachi')
  t.wait_for_selector('text=Разобрать журнал смены')
  t.set_viewport_size({'width':1440,'height':900})
  t.fill('#global-search','KRS-1178')
  t.press('#global-search','Enter')
  t.wait_for_selector('[data-selected-cow]')
  assert t.locator('[data-selected-cow]').input_value()=='KRS-1178'
  t.fill('#global-search','Протокол 19-А')
  t.press('#global-search','Enter')
  t.wait_for_selector('#record-dialog[open]')
  t.keyboard.press('Escape')
  nav('dokumenty')
  t.set_input_files('#document-upload',{'name':'test.txt','mimeType':'text/plain','buffer':b'test'})
  t.wait_for_selector('text=Только имя')
  t.goto(root)
  t.fill('#search','надой')
  t.locator('.matches a:visible').first.click()
  t.wait_for_selector('article:target')
  t.add_init_script("""const original=HTMLCanvasElement.prototype.getContext;
   HTMLCanvasElement.prototype.getContext=function(mode,...args){
     return mode==='webgl2'?null:original.call(this,mode,...args)
   }""")
  t.goto(root)
  t.locator('#farm').evaluate('e=>e.scrollIntoView()')
  t.wait_for_selector('#valley img')
  t.click('[data-node=drone]')
  assert 'пропуски всходов' in t.inner_text('.signal')
  t.click('[data-layer=areas]')
  t.click('[data-place=shift]')
  assert t.locator('.context a').get_attribute('href').endswith('smena')
  print('flows passed')
 finally:
  print('errors',errors[:30])
  b.close()
  server.shutdown()
assert not errors
