"""Offline Chrome smoke and rendering checks. Does not use any player profile."""
import subprocess,tempfile,time,json,urllib.request,base64,os,sys
from pathlib import Path
import websocket
sys.stdout.reconfigure(encoding='utf8')
P=Path(__file__).resolve().parent;preview=P/'preview';preview.mkdir(exist_ok=True)
chrome=Path(os.environ['PROGRAMFILES'])/'Google/Chrome/Application/chrome.exe'
errors=[]
with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as d:
 p=subprocess.Popen([str(chrome),'--headless','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-background-networking','--no-first-run','--user-data-dir='+d,'--remote-debugging-port=0','about:blank'],stderr=subprocess.DEVNULL)
 try:
  pf=Path(d)/'DevToolsActivePort'
  for _ in range(120):
   if pf.exists():break
   time.sleep(.1)
  port=pf.read_text().splitlines()[0]
  tabs=json.load(urllib.request.urlopen('http://127.0.0.1:'+port+'/json'))
  ws=websocket.create_connection(next(t['webSocketDebuggerUrl'] for t in tabs if t['type']=='page'),suppress_origin=True,timeout=60)
  def call(method,**args):
   ws.send(json.dumps(dict(method=method,id=1,params=args)))
   while True:
    res=json.loads(ws.recv());ev=res.get('method');pr=res.get('params',{})
    if ev=='Runtime.exceptionThrown' or ev=='Runtime.consoleAPICalled' and pr['type']=='error' or ev=='Log.entryAdded' and pr['entry']['level']=='error':
     errors.append(str(pr)[:550]);print(errors[-1],flush=True)
    if res.get('id')==1:return res['result']
  def run(js):
   out=call('Runtime.evaluate',expression=js,returnByValue=True,awaitPromise=True)
   if 'exceptionDetails' in out:raise RuntimeError(out['result']['description'])
   return out['result'].get('value')
  def size(w,h):call('Emulation.setDeviceMetricsOverride',width=w,height=h,deviceScaleFactor=1,mobile=False)
  def shot(name):
   if '--no-shots' in sys.argv:return
   time.sleep(.24)
   (preview/(name+'.png')).write_bytes(base64.b64decode(call('Page.captureScreenshot')['data']))
  def page(f):
   call('Page.navigate',url=(P/f).as_uri())
   time.sleep(.65)
   for _ in range(100):
    if run('window.ready===true'):return
    if errors:break
    time.sleep(.1)
   raise RuntimeError(run('document.body.innerText.slice(-360)'))
  call('Runtime.enable');call('Log.enable')
  mode=sys.argv[1] if len(sys.argv)>1 else 'gallery'
  if mode in ('gallery','quick'):
   size(1152,800);page('index.html')
   print(run('[world.scene.meshes.length,world.scene.getActiveMeshIndices?.(),document.body.scrollWidth]'))
   shot('gallery')
   run('show(58);');shot('gate')
  if mode in ('sample','game'):
   size(360,800);page('play.html')
   run('''world.engine.stopRenderLoop();start();draw()''')
   shot('start')
   for idx,z in [(0,6),(8,8),(9,6),(11,10),(10,7),(1,5),(0,14)]:
    print(idx,run(f"seed={idx};build();start();player.z={z};hud();camera(true);draw();[world.scene.meshes.length,world.scene.getActiveMeshes().length,world.scene.getActiveIndices()/3]"))
    shot('scene'+str(idx)+'-'+str(z))
  if mode=='gallery':
   from PIL import Image,ImageDraw,ImageFont
   import io
   run("world.engine.stopRenderLoop();document.body.style='margin:0';document.body.append($('view'));$('view').style='position:fixed;left:0;top:0;width:220px;height:160px';world.resize()")
   cards=run("assets.flatMap(a=>a.variants.map((m,v)=>[a.id,v,m.label,m.triangles||0]))")
   sheet=Image.new('RGB',(1100,920),'white');font=ImageFont.truetype('arial.ttf',13)
   k=0
   for i,v,label,tri in cards:
    if not tri:continue
    raw=run(f"show({i},{v});world.resize();t=.09;frame();$('view').toDataURL().split(',')[1]")
    im=Image.open(io.BytesIO(base64.b64decode(raw))).convert('RGB')
    assert max(hi-lo for lo,hi in im.getextrema())>10,(i,v)
    x=(k%5)*220;y=(k//5%5)*184
    sheet.paste(im,(x,y))
    ImageDraw.Draw(sheet).text((x+5,y+161),f'{i:03}  {label}',fill='#46261e',font=font)
    k+=1
    if k%25==0 or k==155:
     sheet.crop((0,0,1100,920 if k%25==0 else 184)).save(preview/('sheet%d.png'%((k-1)//25)))
     sheet=Image.new('RGB',(1100,920),'white')
   print(k,'models rendered')


  if mode=='game':
   run("$('length').value='quick'")
   scripts=json.loads(subprocess.check_output(['node',str(P/'test_routes.js'),'--json']))
   run('''window.replay=(test,hz)=>{
     seed=test.index;$('length').value=test.long?'long':'quick'
     build();start()
     for(const [key,secs] of test.inputs){
      if(key!=='wait')move(key)
      const n=Math.ceil(hz*secs)
      for(let i=0;i<n&&mode==='play';i++)step(secs/n)
      if(mode==='end')break
     }
     return [player.z,route.goal,player.fish,player.discount,mode,$('title').textContent]
   }''')
   snapshots=[]
   for test in scripts[:36]:
    hz=60 if test['prizes'] else 30
    r=run('replay('+json.dumps(test)+','+str(hz)+')')
    if r[0]!=r[1] or r[4]!='end' or test['prizes'] and r[2:4]!=[50,10]:raise AssertionError((test['index'],test['prizes'],r))
    if test['prizes']:
     stat=run('''(()=>{
      const metrics=[];for(const row of route.rows)if(row.prize)row.prize.taken=false
      for(let z of [0,4,8,12,route.goal-2]){
       const before=world.engine._drawCalls.current;player.z=z;player.x=0;camera(true);draw()
       metrics.push([world.scene.getActiveIndices()/3,world.scene.getActiveMeshes().length,world.scene.materials.length,world.engine._drawCalls.current-before])
      }
      return metrics})()''')
     snapshots.extend(stat)
   print('36 test routes completed. Max triangles, active nodes, materials, draw calls',list(map(max,zip(*snapshots))),flush=True)
   # Rehearse every phase with real movement/contacts. Reuse scene for identical routes.
   run('''window.playTrial=(test,hz,lag)=>{
     if(!route.long||seed!==test.index){
      seed=test.index;$('length').value='long';build()
     }
     t=0;player={x:0,z:0,fish:0,discount:0,jump:null,carrier:null,offset:0,direction:pi}
     for(const r of route.rows)if(r.prize)r.prize.taken=false
     start()
     const wait=secs=>{
      const n=Math.ceil(secs*hz)
      for(let i=0;i<n&&mode==='play';i++)step(secs/n)
     }
     // Shift the entire input stream by the latency, keeping key spacing fixed.
     wait(lag)
     for(const [key,secs] of test.inputs){
      if(key!=='wait')move(key)
      wait(secs)
      if(mode==='end')break
     }
     if(player.z!==route.goal||mode!=='end'||test.prizes&&(player.fish!==50||player.discount!==10))
      throw Error(JSON.stringify([test.index,test.delay,test.prizes,hz,lag,player.z,player.fish,player.discount,$('title').textContent]))
     return true
   }''')
   assert len(scripts)==468
   run('opt.motion=false')
   for i in range(36,len(scripts),24):
    assert run(json.dumps(scripts[i:i+24])+'.every(test=>[30,60].every(hz=>[0,.15].every(lag=>playTrial(test,hz,lag))))')
   print('864 four-stage replays + 864 with 150 ms latency passed',flush=True)
   run('opt.motion=true;seed=0;build();start()')
   # Simulate 10+5+3 wall seconds without advancing physics.
   assert run('''(()=>{
    started-=10000;pause()
    if($('clock').textContent!=='00:10'||started!==null)return false
    const real=performance.now.bind(performance),now=real()
    try{
     performance.now=()=>now+5000;clock()
     if($('clock').textContent!=='00:10')return false
     start();performance.now=()=>now+8000;clock()
     return $('clock').textContent==='00:13'&&t===0
    }finally{delete performance.now}
   })()''')
   assert run('''(()=>{
    const original=Object.getOwnPropertyDescriptor(document,'hidden')
    try{
     Object.defineProperty(document,'hidden',{configurable:true,value:true})
     document.dispatchEvent(new Event('visibilitychange'))
     return paused&&started===null
    }finally{delete document.hidden}
   })()''')
   print('clock, paused time, simulated hidden tab passed')
   run('''window.inspectRow=z=>{
    player.z=z;player.x=0;hud();camera(true)
    const before=world.engine._drawCalls.current;draw()
    return [world.scene.getActiveIndices()/3,world.scene.getActiveMeshes().length,world.scene.materials.length,world.engine._drawCalls.current-before]
   }''')
   metrics=[]
   for i in range(18):
    metrics.extend(run(f'''seed={i};build();start();Array.from({{length:stageCount}},(_,j)=>inspectRow(Math.floor((j+.5)*route.size)))'''))
   print('Stage samples max triangles, active nodes, materials, draw calls',list(map(max,zip(*metrics))),flush=True)
   for w,h in [(320,640),(360,800)]:
    size(w,h)
    run("world.resize();$('left').click();$('big').click();seed=0;menu()")
    assert run("document.documentElement.scrollWidth<=innerWidth&&$('menu').scrollWidth<=$('menu').clientWidth")
    shot('x5-menu-'+str(w))
    for idx,stage,label in [(0,0,'sun'),(0,2,'rain'),(14,1,'wind'),(16,1,'fog'),(17,2,'night')]:
     test=scripts[36+idx*24+1]
     # Render the actual reward path at a safe stop, using replay time for the clock.
     assert run('''(test=>{
      seed=test.index;build();start()
      const target='''+str(stage)+'''*route.size+5
      for(const [key,secs] of test.inputs){
       if(key!=='wait')move(key)
       for(let i=0,n=Math.ceil(60*secs);i<n;i++)step(secs/n)
       if(player.z>=target&&route.rows[player.z].type==='.')break
      }
      if(mode!=='play')return false
      for(let i=0;i<90;i++)step(1/60)
      elapsed=t*1000;started=null;camera(true);draw()
      return player.z>=target
     })('''+json.dumps(test)+')')
     assert run("['wallet','stage','clock','stamp'].every(id=>$(id).scrollWidth<=$(id).clientWidth)&&document.documentElement.scrollWidth<=innerWidth")
     run("$('fx').replaceChildren()")
     shot(f'x5-{label}-{w}')
     assert run('''(()=>{const s=route.size;inspectRow(s);inspectRow(s+1);inspectRow(s)
      const p=route.rows.find(r=>r.prize);p.prize.taken=true
      inspectRow(route.goal);inspectRow(p.z)
      return !p.prize.mesh.root.isEnabled()&&chunks.size<=8
     })()''')
    run("$('left').click();$('big').click()")
   # Consecutive frame times on software WebGL, excluding initial shader warm-up.
   for variant in ['quick','long']:
    print('SwiftShader frame p95 (ms)',variant,run('''(async variant=>{
     $('length').value=variant;seed=0;build();start()
     const times=[]
     let previous=performance.now()
     for(let j=0;j<110;j++){
      await new Promise(resolve=>requestAnimationFrame(resolve))
      const now=performance.now()
      if(j>=60)times.push(now-previous)
      tick(Math.min(.08,(now-previous)/1000))
      previous=now
     }
     return times.sort((a,b)=>a-b)[47]
    })('''+json.dumps(variant)+')'),flush=True)
   # Exercise the whole input, movement and rendering path on representative trips.
   for idx in [0,14,16]:
    test=scripts[36+idx*24+1]
    print('Rendered route',idx+1,run('''(async test=>{
     seed=test.index;build();start()
     const samples=[]
     for(const [key,secs] of test.inputs){
      if(key!=='wait')document.querySelector('[data-dir="'+key+'"]').dispatchEvent(new PointerEvent('pointerdown'))
      for(let i=0,n=Math.ceil(60*secs);i<n&&mode==='play';i++)step(secs/n)
      const before=performance.now()
      draw()
      await new Promise(resolve=>requestAnimationFrame(resolve))
      samples.push(performance.now()-before)
     }
     if(mode!=='end'||player.z!==route.goal||player.fish!==50||player.discount!==10)throw Error('rendered path failed')
     samples.sort((a,b)=>a-b)
     return [player.z,player.fish,player.discount,samples[Math.ceil(samples.length*.95)-1]]
    })('''+json.dumps(test)+')'),flush=True)
   assert run('''opt.sound=true;opt.motion=false;seed=0;build();start();inspectRow(34);pause();quiet();opt.sound=false;opt.motion=true;!ambient&&!voices.size''')
   run("$('length').value='quick'")
   for w,h in [(320,640),(360,800)]:
    size(w,h)
    print(run("seed=0;menu();$('big').checked=true;$('big').onchange({target:$('big')});[document.body.scrollWidth,document.documentElement.scrollWidth,$('menu').scrollWidth]"))
    assert run('document.body.scrollWidth<=innerWidth&&document.documentElement.scrollWidth<=innerWidth&&$("menu").scrollWidth<=innerWidth')
    run("start();player.z=7;camera(true);draw();$('big').checked=false;$('big').onchange({target:$('big')})")
    shot(f'phone-{w}')
   run("seed=0;build();start();player.z=13;camera(true);$('debug').click();draw()")
   shot('collision')
   run("$('debug').click();move('ArrowUp');step(.23);draw()")
   assert run("mode==='end'&&player.carrier===null")
   assert run("seed=0;build();start();player.z=13;t=1.64;move('ArrowUp');step(.23);mode==='play'&&player.z===14&&player.carrier!==null")
   assert run("step(.4);player.x>.35")
   assert run("move('ArrowUp');step(.24);player.z===15&&mode==='play'")
   print('raft miss, boarding, drift and landing passed')
   assert run("seed=0;build();start();player.z=4;move('ArrowUp');for(let i=0;i<27;i++)step(.016);player.z===4&&mode==='play'")
   assert run("player.z=10;player.x=2;move('ArrowUp');step(.25);mode==='end'&&player.fish===0")
   assert run("$('again').click();player.z===0&&t===0&&mode==='play'")
   assert run("pause();$('skip').click();mode==='end'&&player.discount===0&&player.fish===0")
   assert run("seed=0;build();start();player.z=8;player.x=cars(route.rows[8],.01)[0];step(.01);mode==='end'")
   assert run("seed=0;build();start();document.querySelector('[data-dir=ArrowUp]').dispatchEvent(new PointerEvent('pointerdown'));tick(.26);player.z===1")
   call('Input.dispatchKeyEvent',type='keyDown',key='ArrowUp',code='ArrowUp',windowsVirtualKeyCode=38)
   call('Input.dispatchKeyEvent',type='keyUp',key='ArrowUp',code='ArrowUp',windowsVirtualKeyCode=38)
   assert run("tick(.26);player.z===2")
   print('block, water, retry, skip, traffic, pointer and keyboard cases passed')
  if mode=='live':
   size(320,640);page('play.html')
   assert run("route.long&&route.goal===64&&$('clock').textContent==='00:00'")
   run("$('start').click()")
   time.sleep(10)
   ms=run("$('pause').click();duration()")
   assert 9900<=ms<=11000,ms
   time.sleep(5)
   assert run("duration()")==ms
   run("$('start').click()")
   time.sleep(3)
   print('Real time 10+5+3',run("$('pause').click();[$('clock').textContent,duration()]"))
   assert run('duration()>=12900&&duration()<14000')
   for idx in (0,14,16):
    assert run(f'''$('routes').value={idx};$('routes').dispatchEvent(new Event('change'))
      $('start').click();duration()<1000&&mode==='play'&&player.z===0''')
    call('Input.dispatchKeyEvent',type='keyDown',key='ArrowUp',code='ArrowUp',windowsVirtualKeyCode=38)
    call('Input.dispatchKeyEvent',type='keyUp',key='ArrowUp',code='ArrowUp',windowsVirtualKeyCode=38)
    time.sleep(.85)
    assert run("player.z===1&&mode==='play'")
    run("$('pause').click()")
   assert run('''$("length").value="quick";$("length").dispatchEvent(new Event("change"))
    !route.long&&route.goal===22&&duration()===0''')
   print('Live input on routes 01, 15, 17 and mode switching passed')
  if mode=='clip':
   size(360,800);page('play.html')
   run("world.engine.stopRenderLoop();$('length').value='quick';seed=0;build();start();player.z=13;player.fish=40;player.discount=10;route.rows.forEach(r=>{if(r.z<13&&r.prize)r.prize.taken=true});t=.65;camera(true);hud();draw()")
   proc=subprocess.Popen(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate','24','-vcodec','mjpeg','-i','-','-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',str(preview/'qua-be.mp4')],stdin=subprocess.PIPE)
   try:
    for j in range(90):
     if j in (22,50):run("move('ArrowUp')")
     if j in (63,75):run("move('ArrowLeft')")
     run("tick(1/24)")
     if j in (33,58,89):print(run('[mode,player.z,player.x,player.carrier,player.fish]'))
     proc.stdin.write(base64.b64decode(call('Page.captureScreenshot',format='jpeg',quality=96)['data']))
   finally:
    proc.stdin.close();assert proc.wait()==0
   assert run("mode==='play'&&player.z===15")
  if mode=='media':
   size(360,800);page('index.html')
   assert run('''(async()=>{
    for(const a of assets)for(const [v,m] of a.variants.entries()){
     if(m.triangles)continue
     show(a.id,v)
     if(m.seconds){
      const secs=await new Promise((resolve,reject)=>{const s=$('sound');s.onloadedmetadata=()=>resolve(s.duration);s.onerror=()=>reject(new Error(m.key));s.load()})
      if(Math.abs(secs-m.seconds)>.01)return false
     }else await $('art').decode()
    }
    return true})()''')
   for w,h in [(320,640),(360,800)]:
    size(w,h)
    assert run("show(64);document.documentElement.scrollWidth<=innerWidth")
   print('SVG, WAV and narrow gallery checks passed')
   call('Page.navigate',url=(P.parents[1]/'index.html').as_uri())
   time.sleep(1.2)
   for w,h in [(320,640),(360,800)]:
    size(w,h)
    pages=run("Object.keys(pages)")
    spans=[run("go("+json.dumps(k)+");[document.documentElement.scrollWidth,innerWidth]") for k in pages]
    print(w,[(p,x) for p,x in zip(pages,spans) if x[0]>x[1]])
    assert all(x[0]<=x[1] for x in spans)


  assert not errors
 finally:
  p.terminate();p.wait()
