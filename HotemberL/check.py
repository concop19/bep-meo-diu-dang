"""Run local Chrome checks against an isolated temporary profile."""
import subprocess,tempfile,time,json,urllib.request,base64,os
from pathlib import Path
import websocket
import sys
sys.stdout.reconfigure(encoding='utf-8')
root=Path(__file__).resolve().parent
chrome=Path(os.environ['PROGRAMFILES'])/'Google/Chrome/Application/chrome.exe'
if '--edge' in sys.argv:
    chrome=Path(os.environ['PROGRAMFILES(X86)'])/'Microsoft/Edge/Application/msedge.exe'
with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as d:
    p=subprocess.Popen([str(chrome),'--headless','--disable-gpu','--disable-background-networking','--no-first-run','--user-data-dir='+d,'--remote-debugging-port=0','about:blank'],stderr=subprocess.DEVNULL)
    try:
        portfile=Path(d)/'DevToolsActivePort'
        for _ in range(100):
            if portfile.exists():break
            time.sleep(.1)
        port=portfile.read_text().splitlines()[0]
        tabs=json.load(urllib.request.urlopen('http://127.0.0.1:'+port+'/json'))
        ws=websocket.create_connection(next(t['webSocketDebuggerUrl'] for t in tabs if t['type']=='page'),suppress_origin=True,timeout=15)
        contexts={}
        def call(method,**args):
            ws.send(json.dumps(dict(method=method,id=1,params=args)))
            while True:
                res=json.loads(ws.recv())
                if res.get('method')=='Runtime.executionContextCreated':
                    ctx=res['params']['context']
                    if ctx['auxData']['isDefault']:contexts[ctx['auxData']['frameId']]=ctx['id']
                if res.get('method')=='Runtime.consoleAPICalled' and res['params']['type']=='error':
                    raise RuntimeError(str(res['params']['args'])[:600])
                if res.get('method')=='Runtime.exceptionThrown':
                    detail=res['params']['exceptionDetails']
                    raise RuntimeError(detail.get('exception',{}).get('description',str(detail)[:600]))
                if res.get('id')==1:return res['result']
        def run(js,**options):
            out=call('Runtime.evaluate',expression=js,returnByValue=True,**options)
            if 'exceptionDetails' in out:raise RuntimeError(out['result']['description'])
            return out['result'].get('value')
        def wait_for(expression, timeout=15):
            deadline=time.monotonic()+timeout
            while time.monotonic()<deadline:
                if run(expression):return
                time.sleep(.1)
            raise AssertionError('Timed out waiting for '+expression)
        def size(w,h):
            call('Emulation.setDeviceMetricsOverride',width=w,height=h,deviceScaleFactor=1,mobile=False)
        (root/'game-preview').mkdir(exist_ok=True)
        def shot(name):
            time.sleep(.48)
            if '--no-shots' in sys.argv:return
            (root/'game-preview'/(name+'.png')).write_bytes(base64.b64decode(call('Page.captureScreenshot')['data']))
        call('Runtime.enable')
        if '--table-art' in sys.argv:
            size(1040,1000)
            call('Page.navigate',url=(root/'assets/table/index.html').as_uri())
            wait_for("document.images.length===60&&[...document.images].every(i=>i.complete&&i.naturalWidth===144)")
            size(1040,run('document.documentElement.scrollHeight'))
            shot('table-art')
            print('60 SVGs rendered',flush=True)
            sys.exit(0)
        size(1300,870)
        call('Page.navigate',url=(root/'index.html').as_uri())
        ready="typeof newGame==='function' && typeof go==='function' && document.readyState==='complete'"
        wait_for(ready)

        if '--wash' in sys.argv:
            call('Emulation.setTouchEmulationEnabled',enabled=True)
            def swipe(*points,hold=0):
                matrix=run("Array.from(['a','d','e','f'],k=>$('washScene').getScreenCTM()[k])")
                a,d,x,y=matrix
                for j,(px,py) in enumerate(points):
                    call('Input.dispatchTouchEvent',type='touchMove' if j else 'touchStart',
                         touchPoints=[dict(x=x+a*px,y=y+d*py)])
                if hold:time.sleep(hold)
                call('Input.dispatchTouchEvent',type='touchEnd',touchPoints=[])
            for w,h in [(320,640),(360,800)]:
                size(w,h)
                run("finishIntro();closeSheet();clearInterval(patienceInterval)")
                run((root/'check_wash.js').read_text(encoding='utf8'))
                def stage(name):
                    assert run("db.wash?.stage")==name,run("db.wash")
                    assert run("['sheet','device','view'].every(id=>$(id).scrollWidth<=$(id).clientWidth+1)&&$('washScene').getBoundingClientRect().bottom<innerHeight")
                def tool(id):
                    x,y=run("(()=>{const b=document.querySelector('[data-tool="+id+"]').getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]})()")
                    call('Input.dispatchTouchEvent',type='touchStart',touchPoints=[dict(x=x,y=y)])
                    call('Input.dispatchTouchEvent',type='touchEnd',touchPoints=[])
                def scour(step,preview=False):
                    stage(step)
                    spots=run('db.wash.spots')
                    for k,(x,y,a,b) in enumerate(spots):
                        if run('db.wash?.stage')!=step:break
                        data=run(f'scrubState(db.wash)[{k}]')
                        if not data['active'] or data['done']:continue
                        span=a-2
                        points=[(x+span*(1 if j%2 else -1),y) for j in range(data['need']+1)]
                        if preview and k==0:
                            swipe((x,y),hold=.15)
                            swipe((x,y),(x+3,y),(x-2,y+2),(x,y))
                            assert run('db.wash.marks.length===0'),run('db.wash.marks')
                            run("window.rubMask=$('wcRub');window.rubStain=document.querySelector('[data-stain]')")
                            swipe(points[0],(x,y),points[1])
                            stage(step)
                            assert run("""rubMask===$('wcRub')&&rubStain.isConnected&&
                                rubMask.querySelectorAll('circle').length===db.wash.marks.filter(Boolean).length&&
                                $('wcShine').children.length===db.wash.gloss.length""")
                            assert run('Math.max(...db.wash.marks.map(n=>n||0).filter(Boolean))===1&&db.wash.gloss.length>0')
                            assert run(f'''wcDots(db.wash).every((d,i)=>!db.wash.marks[i]||
                                Math.hypot(Math.max(0,Math.abs(d.x-{x})-{span}),d.y-{y})<=scrubRadius(db.wash)+1)''')
                            if step=='mop':
                                assert run("$('wcWet').childElementCount===db.wash.wet.length&&db.wash.wet.length>0")
                            shot('polish-'+step+'-'+str(w))
                            points=points[1:]
                        swipe(*points)
                        if run('db.wash?.stage')==step:
                            assert run(f'scrubState(db.wash)[{k}].done'),run('[db.wash.stage,db.wash.marks,scrubState(db.wash)]')
                def clean_table(preview=False):
                    stage('sort')
                    while run('db.wash.items.length'):
                        x,y,dish=run('[db.wash.items[0].x,db.wash.items[0].y,db.wash.items[0].dish]')
                        swipe((x,y),(257 if dish else 83 if run('db.wash.n') else 170,356))
                    for step,pos in [('cloth',(85,354)),('soapTable',(255,354))]:
                        stage(step)
                        swipe(pos)
                        scour(step,preview and step=='cloth')
                stage('sort')
                shot('wash-sort-'+str(w))
                assert run("Object.keys(tableArt).length===60&&db.wash.items.every(o=>tableArt[o.art])")
                assert run("window.savedTable=JSON.stringify(db.wash.items);closeSheet();db=JSON.parse(localStorage.getItem(key));migrateDiner();toggleRealShift();JSON.stringify(db.wash.items)===savedTable")
                pair=run('db.wash.items.filter(o=>o.dish&&!o.utensil).map(o=>[o.x,o.y])')
                swipe(pair[0],(83,356))
                assert run('db.wash.items.length===6&&db.wash.items.filter(o=>o.utensil).length===2')
                spoon=run('db.wash.items.find(o=>o.utensil)')
                swipe((spoon['x'],spoon['y']),(83,356))
                assert run("db.wash.items.length===6")
                swipe(*pair)
                assert run('db.wash.combo===2&&db.wash.items.some(o=>o.pile?.length===1)')
                clean_table(True)
                stage('take')
                for i in range(2):
                    swipe((55,110),(170,285))
                    stage('soap')
                    swipe((46,342))
                    stage('scrub')
                    shot('wash-basin-'+str(w))
                    swipe((290,344))
                    swipe((125,259),(154,265))
                    assert run('db.wash.marks.length>0')
                    if i==0:
                        run("window.beforeRub=JSON.stringify(db.wash.marks);closeSheet();db=JSON.parse(localStorage.getItem(key));migrateDiner();toggleRealShift()")
                        assert run("beforeRub===JSON.stringify(db.wash.marks)&&!db.shift.active")
                        assert run("$('wcRub').querySelector('circle')!==null&&$('wcShine').children.length>0")
                        tool('sponge')
                    if i==0:shot('polish-scrub-'+str(w))
                    scour('scrub')
                    stage('rinse')
                    swipe((170,285),(170,141))
                    assert run("!db.wash.tap&&db.wash.stage==='rinse'")
                    swipe((170,51))
                    if i==0:shot('wash-rinse-'+str(w))
                    swipe((170,285),(170,146),hold=.85)
                    stage('rack')
                    swipe((170,285),(284,118))
                stage('cold')
                assert run("!db.wash.tap")
                tool('tap')
                for i in range(2):
                    swipe((282,115),(170,145),hold=.85)
                    stage('coldRack')
                    swipe((170,285),(54,120))
                stage('sweep')
                shot('wash-floor-'+str(w))
                tool('broom')
                x,y=run('[db.wash.dust[0].x,db.wash.dust[0].y]')
                direction=1 if x<170 else -1
                swipe((x,y),(x+direction*23,y))
                assert run('db.wash.dust.length===5')
                assert (run('db.wash.dust[0].x')-x)*direction>5
                for attempt in range(12):
                    if not run('db.wash.dust.length'):break
                    x,y=run('[db.wash.dust[0].x,db.wash.dust[0].y]')
                    swipe((x,y),(170,y),(170,417))
                stage('mop')
                tool('mop')
                scour('mop',True)
                stage('fan')
                run("window.oldWash=db.wash;window.oldMoney=db.currencies.fish;window.oldXP=db.cat.xp")
                swipe((170,49))
                stage('dry')
                shot('wash-dry-'+str(w))
                assert run("closeSheet();toggleRealShift();!db.shift.active&&db.wash.stage==='dry'&&db.currencies.fish===oldMoney")
                if w==360:
                    expires=run('db.wash.dryUntil')
                    cash,xp=run('[oldMoney,oldXP]')
                    call('Page.reload')
                    time.sleep(.7)
                    wait_for(ready)
                    run(f"clearInterval(patienceInterval);window.oldMoney={cash};window.oldXP={xp};window.oldWash=db.wash;toggleRealShift()")
                    assert run('db.wash.dryUntil')==expires
                wait_for("!!$('washPrize')",12)
                assert run("!db.wash&&!db.shift.active&&db.cleanNext&&db.currencies.fish===oldMoney+4&&db.cat.xp===oldXP+2")
                shot('wash-prize-'+str(w))
                assert run("washFinish(oldWash);db=JSON.parse(localStorage.getItem(key));migrateDiner();db.currencies.fish===oldMoney+4&&!db.wash&&!db.shift.active")
                assert run("closeSheet();toggleRealShift();document.querySelector('.menuSuggest').click();startMenuShift();db.shift.active&&db.shift.clean&&!db.cleanNext")
                for late in (True,False):
                    run("db=newGame();db.starterSpun=db.introSeen=true;db.wash=newWash(0);openWash('rush');window.takeCash=db.currencies.fish")
                    if late:run("db.wash.started=Date.now()-30000")
                    clean_table()
                    assert run("db.currencies.fish-takeCash")== (2 if late else 4),run("db.wash")
                run("db.wash=newWash(12,{0:8,2:4});openWash('rush')")
                shot('wash-busy-'+str(w))
                clean_table()
                assert run("db.wash.ti===1&&db.wash.tables[1].id===2")
                clean_table()
                stage('take')
                if w==360:
                    run('db.washLevel=4')
                    for i in range(12):
                        swipe((55,110),(170,285))
                        swipe((46,342))
                        tool('sponge')
                        stage('scrub')
                        assert run('scrubRadius(db.wash)===52&&scrubNeed(db.wash,1)===2')
                        scour('scrub')
                        swipe((170,51))
                        swipe((170,285),(170,146),hold=.48)
                        stage('rack')
                        swipe((170,285),(284,118))
                    stage('cold')
                    tool('tap')
                    for i in range(12):
                        swipe((282,115),(170,145),hold=.48)
                        stage('coldRack')
                        swipe((170,285),(54,120))
                    stage('sweep')
                    print('12 dishes before floor',run('[db.wash.done,db.wash.cold,washLeft(db.wash),washLimit(db.wash)]'),flush=True)
                print('wash',w,'ok',flush=True)
            sys.exit(0)

        if '--banh' in sys.argv:
            run("finishIntro();closeSheet();clearInterval(patienceInterval)")
            for w,h in [(320,640),(360,800)]:
                size(w,h)
                call('Emulation.setEmulatedMedia',features=[{'name':'prefers-reduced-motion','value':'no-preference'}])
                run("""db=newGame();db.starterSpun=db.introSeen=true;db.settings.motion=innerWidth>320;
                    db.completedShifts=2;db.menu=suggestMenu();db.shift=plannedShift(3,()=>.1);
                    db.shift.regular=[];db.fridgeGrams={};db.currencies.fish=0;
                    advanceShift(db.shift.partyAt+4);go('home');paintShiftHud();$('shiftHud').children[1].click()""")
                assert run("""['rig-head','rig-root','rig-body','rig-leg-l','rig-leg-r','rig-arm-l','rig-arm-r','rig-ear-l','rig-ear-r','rig-tail'].every(id=>$('banhPortrait').shadowRoot.getElementById(id))&&
                        !!$('munHelp')&&$('toast').hidden&&$('sheet').scrollWidth<=$('sheet').clientWidth+1""")
                assert run("!!$('banhPortrait').shadowRoot.getElementById('rig-head').getAnimations().length===db.settings.motion")
                shot('banh-loan-'+str(w))
                assert run("window.offered=quickQuote();document.querySelector('.quickBuy').click();db.mun.loan===offered.cost&&pendingOrders().every(o=>!Object.keys(o.short).length)")
                run("""db=newGame();db.introSeen=db.starterSpun=true;grant('fish');db.menu=['fish'];
                    db.fridgeGrams={};db.currencies.fish=500;go('market');document.querySelector('.quickStock').click()""")
                assert run("!!$('banhRig')&&$('sheet').scrollWidth<=$('sheet').clientWidth+1")
                shot('banh-market-'+str(w))
                assert run("document.querySelector('.banhTotal').textContent.includes('170%')")
                assert run("window.lineBefore=$('banhLine').textContent;$('banhRig').click();$('banhLine').textContent!==lineBefore")
                assert run("$('banhRig').click();$('banhLine').textContent.includes('70%')")
                assert run("document.querySelector('.banhCall footer button:last-child').click();db.currencies.fish===500&&!fridgeUsed()")
                assert run("showQuick();db.fridgeGrams.ca_tuoi=50;document.querySelector('.quickBuy').click();db.currencies.fish===500&&!!$('banhRig')")
                assert run("""window.offered=quickQuote();window.payButton=document.querySelector('.quickBuy');payButton.click();payButton.click();
                    offered.cost===Math.round(items.ca_tuoi.price*150/500*1.7)&&db.currencies.fish===500-offered.cost&&grams('ca_tuoi')===200""")
                print('Banh',w,'OK')
            sys.exit(0)
        if '--economy' in sys.argv:
            run("finishIntro();closeSheet()")
            for w,h in [(320,640),(360,800)]:
                size(w,h)
                print('economy',w,run((root/'check_economy.js').read_text(encoding='utf8')))
            sys.exit(0)
        if '--weather' in sys.argv:
            run("finishIntro();closeSheet();db.starterSpun=true;go('home')")
            for w,h in [(320,640),(360,800)]:
                size(w,h)
                print('weather',w,run((root/'check_weather.js').read_text(encoding='utf8')))
                wait_for("$('kitchen')?.dataset.ready==='1'")
                run("""$('kitchen').contentDocument.querySelector('[onclick="toggleWindow()"]').dispatchEvent(new MouseEvent('click'))""")
                wait_for("document.querySelectorAll('.skyDemand').length===6")
                assert run("$('sheet').scrollWidth<=$('sheet').clientWidth+1")
                before=run("save();[db.weather,db.weatherPicks]")
                run("window.beforeWeatherReload=true;location.reload()")
                wait_for("!window.beforeWeatherReload && "+ready)
                assert run("[db.weather,db.weatherPicks]")==before
            sys.exit(0)

        if '--river' in sys.argv:
            scripts=json.loads(subprocess.check_output(['node',str(root/'assets/market3d/test_routes.js'),'--json']))
            paths={t['index']:t['inputs'] for t in scripts if t['long'] and t['prizes'] and not t['delay']}
            run("finishIntro();closeSheet();db.starterSpun=true;go('fridge')")
            for w,h,motion,reduced in [(320,640,0,False),(360,800,1,True),(360,800,1,False)]:
                size(w,h)
                call('Emulation.setEmulatedMedia',features=[{'name':'prefers-reduced-motion','value':'reduce' if reduced else 'no-preference'}])
                previous=run("db.lastRiverRoute")
                if not motion:
                    run("clearInterval(patienceInterval);db.shift=plannedShift(1);db.shift.regular=[100];queue()[0]={guest:guests[0].id,recipe:'fish',place:[0,0],patienceMax:95,patienceLeft:95}")
                before=run("db.settings.motion="+str(motion)+";db.marketPassUntil=0;openMarket3D();db.currencies.fish")
                for _ in range(150):
                    frames=call('Page.getFrameTree')['frameTree'].get('childFrames',[])
                    if frames and 'play.html' in frames[0]['frame']['url']:
                        context=contexts.get(frames[0]['frame']['id'])
                        if context:
                            def game(js):return run(js,contextId=context)
                            if game('window.ready'):break
                    time.sleep(.2)
                else:raise AssertionError(frames)
                assert game("diner&&mode==='play'&&$('menu').hidden&&route.long&&route.goal===4*route.size&&$('routes').length===18&&$('stage').textContent==='Chặng 1/4'")
                index,goal=game('[seed,route.goal]')
                assert previous!=index and 64<=goal<=88
                wait_for(f"db.lastRiverRoute==={index}")
                assert game("document.documentElement.scrollWidth<=innerWidth&&$('wallet').scrollWidth<=$('wallet').clientWidth")
                assert game('opt.motion') == (bool(motion) and not reduced)
                shot('river-start-'+str(w))
                if not motion:
                    assert run("tickPatience();$('raceSec').textContent==='94s'&&$('market3dFrame').getBoundingClientRect().top>=$('raceHud').getBoundingClientRect().bottom")
                    game("move('ArrowUp');step(.24)")
                    shot('river-walk')
                    assert game("pause();!$('routes').offsetWidth&&!$('length').offsetWidth&&$('skip').offsetWidth>0")
                    game("$('skip').click()")
                elif reduced:
                    for reason in ['car','water','edge']:
                        assert game(f"player.fish=10;player.discount=10;finish('{reason}');$('back').hidden&&mode==='end'")
                        assert game(f"$('again').click();seed!=={index}&&mode==='play'&&player.z===0&&!player.fish&&!player.discount&&t===0")
                        index=game('seed')
                        wait_for(f"db.lastRiverRoute==={index}")
                    game("finish('car');$('alt').click()")
                else:
                    result=game('''(()=>{ t=0
                     for(const [key,secs] of '''+json.dumps(paths[index])+'''){
                      if(key!=='wait')move(key)
                      for(let i=0,n=Math.ceil(60*secs);i<n&&mode==='play';i++)step(secs/n)
                     }
                     return [mode,player.z,player.fish,player.discount]})()''')
                    assert result==['end',goal,50,10],result
                    shot('river-win')
                    game("$('again').click();$('again').click()")
                wait_for("route==='market'&&hasMarketPass()")
                if not motion:
                    run("queue()[0]=null;db.shift=makeShift()")
                gain=run('db.currencies.fish')-before
                assert gain==(result[2] if motion and not reduced else 0),gain
                assert run("db.vouchers.some(v=>v.code==='BRIDGE10'&&v.pct===.1)")==bool(gain)
                print('River',w,h,motion,reduced,gain,flush=True)
            sys.exit(0)
        # Seating fixtures exercise dine-in. Mixed orders have their own service check.
        run("window.realTakeaway=chooseTakeaway;chooseTakeaway=()=>false")
        fixture="window.fishFixture=()=>{db=newGame();db.starterSpun=true;db.introSeen=true;db.fridgeGrams={ca_tuoi:500};grant('fish');db.menu=['fish'];db.unlockedIngredients.push('rau_cu','ca_rot','tao','xoai');seatIndex=0;db.shift=plannedShift(1);db.shift.regular=[];queue()[0]={guest:guests[0].id,recipe:'fish',arrival:1,strikes:0,patienceLeft:75,patienceMax:75};db.shift.shown=1};fishFixture();go('orders')"
        if '--service' in sys.argv:
            run('finishIntro();closeSheet();'+fixture)
            for w,h in [(320,640),(360,800)]:
                size(w,h)
                print('service',w,run((root/'check_service.js').read_text(encoding='utf8')))
                wait_for("$('kitchen').contentDocument.querySelectorAll('#waitingGuests > g').length===4")
                assert run("document.querySelectorAll('.windowOrder').length===4")
                shot('service-'+str(w))
                run("db.counter.queue=[queue()[0]];go('home')")
                wait_for("!!$('kitchen').contentDocument.querySelector('#waitingGuests foreignObject svg')")
                assert run("document.querySelector('.windowOrder span')&&$('kitchen').contentDocument.querySelector('#waitingGuests g').getAttribute('transform')==='translate(35 374)'")
                shot('pickup-counter-'+str(w))
                run("chooseTakeaway=()=>true;for(let i=1;i<5;i++)assignOrder(i,guests[i]);chooseTakeaway=realTakeaway;go('home')")
                wait_for("$('kitchen').contentDocument.querySelectorAll('#waitingGuests > g').length===4")
                run("""document.querySelector('.windowOrder').click()
                    current().prep.cut=[200];current().prep.taste=guest(current().guest).taste.slice()
                    current().prep.stage=2;serve()""")
                wait_for("handoff&&!!document.querySelector('.mealFlight')")
                wait_for("!handoff&&!activeFlight&&!$('kitchen').dataset.walking")
                assert run("pickupOrders().length===4&&!pickupLine().length&&db.history[0].grade===2")
                assert run("document.querySelector('.mealReceipt').click();!!document.querySelector('.scoreReportCard')")
                run("closeSheet()")
            sys.exit(0)
        if '--fur' in sys.argv:
            size(360,800)
            run("finishIntro();closeSheet();clearInterval(patienceInterval);"+fixture)
            assert run('''(()=>{
              const original=JSON.stringify([cats,catsBack])
              for(const {id} of guests)for(const back of [false,true]){
                const variants=new Set()
                for(let i=0;i<6;i++)variants.add(JSON.stringify(guestAnimation(id,i,back)))
                if(variants.size!==6)throw Error(id+' '+back)
              }
              return original===JSON.stringify([cats,catsBack])
            })()''')
            assert run("assignOrder(0,guests[0])&&Number.isInteger(current().fur)")
            assert run("current().fur=5;go('orders');!!document.querySelector('.speaker [data-fur] svg')")
            run("save();window.beforeFurReload=true;location.reload()")
            wait_for("!window.beforeFurReload && "+ready)
            assert run("clearInterval(patienceInterval);current().fur===5&&counterDiners()[0].animation.nm===cats[current().guest].nm")
            assert run("admit(current());go('hall');!!document.querySelector('.hallGuest [data-fur] svg')")
            assert run("go('customers');!document.querySelector('#view [data-fur]')")
            size(720,720)
            run('''db.settings.motion=false;document.body.innerHTML='<main id="samples" style="display:grid;grid-template-columns:repeat(6,120px);background:#fff9ee"></main>';
                $('samples').innerHTML=guests.slice(0,6).map(g=>guestFurPalettes.map((_,i)=>icon(g.id,120,false,i)).join('')).join('')
                pets($('samples'))''')
            shot('guest-fur')
            print('18 guests x 6 coats x 2 views, reload and guest book passed')
            sys.exit(0)
        def swipe(i,a,b,preview=False,cancel=False):
            x,y,w,h=run(f"(()=>{{const el=$('block{i}').querySelector('svg');el.scrollIntoView({{block:'center'}});const r=el.getBoundingClientRect();return [r.left,r.top,r.width,r.height]}})()")
            def touch(kind,pt=None):
                call('Input.dispatchTouchEvent',type='touch'+kind,touchPoints=[] if not pt else [dict(x=x+w*pt[0]/320,y=y+h*pt[1]/144)])
            touch('Start',a)
            touch('Move',b)
            time.sleep(.1)
            assert run(f"$('block{i}').classList.contains('drawing')")
            if preview:
                assert run("!$('block0').classList.contains('separated')")
                shot('slice-drag')
            touch('Cancel' if cancel else 'End')
            time.sleep(.1)
        if '--closing' in sys.argv:
            run("finishIntro();closeSheet();clearInterval(patienceInterval);"+fixture)
            for w,h in [(320,640),(360,800)]:
                size(w,h)
                run("""fishFixture();db.settings.motion=false;db.counter.tables=[2,1,0,0,0,0]
                    db.fridgeGrams.ca_tuoi=1000
                    db.shift.regular=[db.shift.duration]
                    db.shift.elapsed=db.shift.duration-1
                    current().place=[0,0];current().patienceLeft=0.5
                    queue()[2]={...current(),place:[0,1],arrival:2,patienceLeft:1}
                    db.shift.shown=2;go('cook');current().prep.cut=[200];putInPot()
                    current().prep.taste=[3,1,2,0];window.pot=$('potScene');tickPatience()""")
                assert run("!db.shift.open&&db.shift.active&&hallOrders().length===2&&!shiftFinished()"),run("[db.shift.open,hallOrders().length,db.history.map(h=>h.reason)]")
                assert run("db.shift.shown===2&&pot.isConnected&&current().prep.stage===2&&current().prep.taste[0]===3")
                assert run("endRealShift();ringBell();db.shift.active&&db.shift.shown===2&&!db.history.length")
                run("for(let i=0;i<125;i++)tickPatience();save();db=JSON.parse(localStorage.getItem(key));migrateDiner();go('hall')")
                assert run("hallOrders().length===2&&!db.history.length&&!shiftFinished()&&$('view').scrollWidth<=$('view').clientWidth")
                shot('closing-hall-'+str(w))
                assert run("seatIndex=0;go('cook');serve();db.shift.served===1&&hallOrders().length===1&&!shiftFinished()")
                assert run("closeSheet();shiftPanel();$('shiftCards').querySelector('button').click();current()===queue()[2]&&route==='cook'")
                assert run("current().prep.cut=[200];putInPot();current().prep.taste=[3,1,2,0];serve();db.shift.served===2&&!shiftFinished()&&db.shift.eating.length===2")
                assert run("advanceShift(22);shiftFinished()")
                assert run("endRealShift();endRealShift();db.completedShifts===1&&!db.shift.active&&db.history.length===2")
                run("closeSheet();fishFixture();current().place=[0,0];current().patienceLeft=1;db.shift.regular=[100];go('hall');tickPatience()")
                assert run("!hallOrders().length&&db.history[0].reason==='timeout'")
                print('closing',w,'ok',flush=True)
            sys.exit(0)
        if '--cook-arrivals' in sys.argv:
            call('Emulation.setTouchEmulationEnabled',enabled=True)
            run("finishIntro();closeSheet();clearInterval(patienceInterval);"+fixture)
            def finger(kind,point=None):
                call('Input.dispatchTouchEvent',type='touch'+kind,touchPoints=[dict(x=point[0],y=point[1])] if point else [])
            def center(selector):
                return run(f"(()=>{{const r=document.querySelector('{selector}').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}})()")
            def tap_choice(side):
                finger('Start',center('.peekWays button[data-choice='+side+']'))
                finger('End')
                time.sleep(.12)
            def choose(dx,cancel=False):
                x,y=center('.peekFace')
                finger('Start',(x,y))
                finger('Move',(x+dx,y))
                finger('Cancel' if cancel else 'End')
                time.sleep(.1)
            for w,h in [(320,640),(360,800)]:
                size(w,h)
                run("fishFixture();db.settings.motion=innerWidth>320;db.counter.tables=[2,1,0,0,0,0];current().place=[0,0];db.shift.regular=[1,100];go('cook');window.cooking=current();window.board=document.querySelector('.woodBoard');board.scrollIntoView({block:'center'})")
                x,y=center('.woodBoard svg')
                dy=run("document.querySelector('.woodBoard svg').getBoundingClientRect().height/2-1")
                finger('Start',(x,y-dy))
                assert run("tickPatience();window.firstGuest=cookPeek.order;board.stroke!=null&&board.isConnected")
                finger('Move',(x,y+dy))
                finger('End')
                time.sleep(.15)
                shot('cook-arrival-'+str(w))
                assert run("current()===cooking&&current().prep.lines[0]&&$('view').scrollWidth===$('view').clientWidth")
                choose(-55,True)
                choose(8)
                assert run("!firstGuest.place&&queue().includes(firstGuest)")
                if w==320:tap_choice('right')
                else:choose(55)
                assert run("!!firstGuest.place&&current()===cooking&&board.isConnected")
                wait_for("!cookPeek")
                run("cooking.prep.cut[0]=200;putInPot();$('jar0').click();$('activePourer').scrollIntoView({block:'center'})")
                finger('Start',center('#activePourer'))
                run("notifyGuestArrival([queueGuest()]);window.secondGuest=cookPeek.order")
                time.sleep(.55)
                finger('End')
                assert run("current()===cooking&&cooking.prep.taste[0]>0")
                shot('pot-arrival-'+str(w))
                if w==320:tap_choice('left')
                else:choose(-60)
                assert run("!queue().includes(secondGuest)&&current()===cooking&&selectedJar===0")
                wait_for("!cookPeek")
                run("db.counter.tables[2]=1;window.potGuest=queueGuest();notifyGuestArrival([potGuest]);window.salt=cooking.prep.taste[0]")
                time.sleep(.3)
                tap_choice('right')
                assert run("!!potGuest.place&&current()===cooking&&selectedJar===0&&cooking.prep.taste[0]===salt"),run("[potGuest.place,selectedJar,cooking.prep.taste[0],salt,cookPeek?.node.innerText,freePlace(potGuest)]")
                wait_for("!cookPeek")
                run("window.partyGuest=queueGuest(true);window.lastGuest=queueGuest();notifyGuestArrival([partyGuest,lastGuest])")
                choose(-55)
                assert run("queue().includes(partyGuest)")
                wait_for("cookPeek?.order===lastGuest")
                choose(55)
                assert run("!lastGuest.place&&queue().includes(lastGuest)")
                wait_for("!cookPeek")
                run("notifyGuestArrival([lastGuest])")
                wait_for("!cookPeek",6)
                assert run("queue().includes(lastGuest)&&!lastGuest.place&&current()===cooking")
                assert run("notifyGuestArrival([lastGuest]);lastGuest.patienceLeft=1;tickPatience();!cookPeek&&!queue().includes(lastGuest)&&current()===cooking")
                assert run("notifyGuestArrival([partyGuest]);go('home');!cookPeek&&!document.querySelector('.cookPeek')")
                print('cook arrivals',w,'ok',flush=True)
            sys.exit(0)
        if '--chef' in sys.argv:
            run("finishIntro();closeSheet();db.starterSpun=true;go('home')")
            wait_for("$('kitchen').dataset.ready&&$('kitchen').contentWindow.eval('chefHome')")
            print('native',run("$('kitchen').contentWindow.eval(`[chefMotion,chefReduced.matches,state.animation]`)"))
            for w,h,mode in [(1300,870,None),(320,640,'reduce'),(360,800,'no-preference')]:
                if mode:call('Emulation.setEmulatedMedia',features=[{'name':'prefers-reduced-motion','value':mode}])
                size(w,h)
                run("go('home')")
                wait_for("$('kitchen').dataset.ready&&$('kitchen').contentWindow.eval('chefHome')")
                run("window.chefFrame=$('kitchen').contentWindow;window.catTest=code=>chefFrame.eval(code)")
                wait_for("catTest(`state.animation==='idle'`)")
                shot('chef-ready-'+str(w))
                run("window.chefPose=()=>catTest(`['rig-root','rig-head','rig-arm-r','rig-arm-l'].flatMap(id=>{const m=$(id).getScreenCTM();return [m.a,m.b,m.c,m.d,m.e,m.f]})`)")
                seen=[]
                for i in range(1,6):
                    run("window.prevMove=catTest('chefLastMove');window.beforeChef=chefPose()")
                    x,y=run("(()=>{const f=$('kitchen').getBoundingClientRect(),pt=new DOMPoint(0,-76).matrixTransform(chefFrame.document.getElementById('catPlacement').getScreenCTM());return [f.x+pt.x,f.y+pt.y]})()")
                    if w==360:
                        call('Input.dispatchTouchEvent',type='touchStart',touchPoints=[dict(x=x,y=y)])
                        call('Input.dispatchTouchEvent',type='touchEnd',touchPoints=[])
                        time.sleep(.08)
                    else:
                        for event in ['mousePressed','mouseReleased']:
                            call('Input.dispatchMouseEvent',type=event,x=x,y=y,button='left',clickCount=i)
                    assert run(f"route==='home'&&catTest('chefTaps')==={i}&&catTest('chefLastMove')!==prevMove"),(i,run("catTest('[chefTaps,chefLastMove,chefDragged]')"))
                    wait_for("chefPose().some((v,j)=>Math.abs(v-beforeChef[j])>6)",1)
                    seen.append(run("catTest('state.animation')"))
                    if run("catTest('chefReduced.matches')"):assert seen[-1] in ('paw','wave','groom')
                    if i in (3,5):
                        shot('chef-tap-'+str(i)+'-'+str(w))
                        assert run("catTest(`$('chefQuip').getBoundingClientRect().bottom<new DOMPoint(0,-155).matrixTransform($('catPlacement').getScreenCTM()).y`)")
                print('chef gestures',w,seen)
                assert run("catTest(`chefLastTap>0&&chefTaps===5`)")
                assert run("chefFrame.document.getElementById('chefQuip').textContent.includes('lo làm việc')")
                assert run("catTest(`chefLastTap=-Infinity;pokeChef();chefTaps===1`)")
                assert run("catTest(`setAnimation('idle');chefIdle();state.animation!=='idle'`)")
                assert run("catTest(`chefMotion=false;setAnimation('idle');pokeChef();state.animation==='idle'`)")
            run("go('home')")
            wait_for("$('kitchen').dataset.ready&&$('kitchen').contentWindow.eval('chefHome')")
            wait_for("$('kitchen').contentWindow.eval(`chefLastMove!=='wave'&&state.animation!=='idle'`)",27)
            sys.exit(0)
        if '--stall' in sys.argv:
            run("finishIntro();closeSheet();clearInterval(patienceInterval)")
            call('Emulation.setEmulatedMedia',features=[{'name':'prefers-reduced-motion','value':'no-preference'}])
            for w,h in [(320,640),(360,800),(1300,870)]:
                size(w,h)
                run("go('home');db=newGame();db.starterSpun=db.introSeen=true;db.currencies.fish=500;db.fridgeGrams={};marketCart={};marketTab='owned';query=catFilter='';go('market')")
                assert run("!!$('bearRig')&&!hasMarketPass()&&!document.querySelector('link[rel=manifest]')")
                shot('stall-locked-'+str(w))
                run("go('home');handleMarketBridge({type:'market_arrived',collectedFish:30,marketDiscount:.1})")
                wait_for("bearAnim==='wave'&&bearPose.armR< -65")
                shot('stall-welcome-'+str(w))
                assert run("$('view').scrollWidth<=$('view').clientWidth+1&&document.querySelector('.stallStock').scrollWidth<=document.querySelector('.stallStock').clientWidth+1")
                assert run("document.querySelector('.stepBtn.plus').click();cartTotals().gramsSum>0&&bearAnim==='pack'")
                shot('stall-cart-'+str(w))
                run("openMarketReceipt()")
                assert run("!!$('marketReceipt')&&cartTotals().pct===.1")
                assert run("window.order=cartTotals();checkoutCart();fridgeUsed()===order.gramsSum&&db.currencies.fish===530-order.finalCost&&!cartTotals().entries.length&&$('shade').hidden")
                run("document.querySelector('.stallTabs button:last-child').click()")
                run("$('toast').hidden=true")
                shot('stall-unlock-'+str(w))
                assert run("!!document.querySelector('.lockedIng')&&$('view').scrollWidth<=$('view').clientWidth+1")
                run("marketTab='owned';db.menu=Object.keys(db.recipes);db.shift=plannedShift(1);queue()[0]={recipe:db.menu[0],guest:guests[0].id,patienceLeft:46,patienceMax:90,short:{ca_tuoi:100}};go('market')")
                assert run("!!document.querySelector('.quickStock')&&!!$('raceSec')&&$('view').scrollWidth<=$('view').clientWidth+1")
                shot('stall-busy-'+str(w))
                run("db.marketPassUntil=Date.now()+150")
                wait_for("document.querySelector('.mktPayBtn').getAttribute('onclick')==='openMarket3D()'")
            sys.exit(0)
        if '--guidance' in sys.argv:
            run("finishIntro();closeSheet();clearInterval(patienceInterval)")
            for w,h in [(320,640),(360,800)]:
                size(w,h)
                def capture_guide(label):
                    run("$('toast').hidden=true")
                    assert run("[$('sheet'),$('briefBody')].filter(Boolean).every(e=>e.scrollWidth<=e.clientWidth+1)"),label
                    shot('guide-'+label+'-'+str(w))
                print('guidance',w,run((root/'check_guidance.js').read_text(encoding='utf8')))
                capture_guide('mun')
                assert run("go('market');unlockMarketIng(guideFixture.id);!!document.querySelector('.usageGuide')&&db.lastDiscovery===guideFixture.id")
                capture_guide('ingredient')
                assert run("document.querySelector('.usageGuide .cta').click();!!$('marketReceipt')&&marketCart[guideFixture.id]>0")
                assert run("checkoutCart();document.querySelector('.usageGuide .cta').click();draftMenu.includes(guideFixture.recipe)")
                capture_guide('relief')
                assert run("document.querySelector('.reliefCard').textContent.includes('60%')&&!!document.querySelector('.reliefHint')")
                assert run("document.querySelector('.rankNote [onclick*=showUnserved]').click();!!document.querySelector('.briefItem')")
                assert run("document.querySelector('.briefItem').click();!!document.querySelector('.usageGuide')")
                assert run("openShiftPrepCheck();toggleBrief(true);document.querySelector('.reliefCard .line').click();$('sheet').textContent.includes('Nhập bù theo gói')")
                assert run("$('sheet').querySelector('.cta').click();cartTotals().entries.length>0&&route==='market'")
                assert run("checkoutCart();menuRules().need===menuRules().target&&suggestMenu('newTypes').length>=3")
                run("closeSheet();go('market');db.fridgeGrams={[guideFixture.other]:fridgeCap()};marketCart={[guideFixture.id]:250};checkoutCart()")
                assert run("document.querySelector('.spaceCard').textContent.includes('250 g')")
                capture_guide('space')
                assert run("document.querySelector('.spaceCard .cta').click();document.querySelector('.sellBtn').click();document.querySelector('.liqOpts button').click();fridgeFree()===100&&!!document.querySelector('.liqWarn')")
                assert run("document.querySelector('.sellBtn').click();document.querySelectorAll('.liqOpts button')[1].click();fridgeFree()===350")
                assert run("$('sheet').querySelector('.cta').click();!!$('marketReceipt')&&marketCart[guideFixture.id]===250")
                assert run("checkoutCart();fridgeFree()===100&&grams(guideFixture.id)===250")
                assert run("db.menu=[guideFixture.recipe];db.fridgeGrams={[guideFixture.other]:fridgeCap()};window.q=quickQuote();buyQuick(q.cost,q.loan);!!document.querySelector('.spaceCard')")
                assert run("queue()[0]={recipe:guideFixture.recipe};availableGrams(guideFixture.other)<grams(guideFixture.other)&&liquidateIngredient(guideFixture.other,fridgeCap()).left===getDish(guideFixture.recipe).req[guideFixture.other]")
            sys.exit(0)
        if '--rotation' in sys.argv:
            run("finishIntro();closeSheet();clearInterval(patienceInterval)")
            for w,h in [(320,640),(360,800)]:
                size(w,h)
                print('rotation',w,run((root/'check_rotation.js').read_text(encoding='utf8')))
                shot('rotation-'+str(w))
            sys.exit(0)
        if '--brief' in sys.argv:
            run("finishIntro();closeSheet();clearInterval(patienceInterval)")
            for w,h in [(320,640),(360,800)]:
                size(w,h)
                run("db=newGame();db.starterSpun=db.introSeen=true;db.settings.motion=false;go('home');openShiftPrepCheck();$('toast').hidden=true")
                assert run("document.querySelector('.briefCover').offsetHeight>0&&$('menuRows').clientHeight>100")
                assert run("document.querySelector('.briefCover').textContent.includes(nextForgeGoal(4))")
                assert run("!$('briefBody').hidden")
                run("toggleBrief(false)")
                wait_for("Array.from(document.querySelectorAll('#menuRows img')).slice(0,6).every(img=>img.complete)",30)
                shot('shift-cover-'+str(w))
                run("document.querySelector('.briefCover').click()")
                assert run("!$('briefBody').hidden&&document.querySelectorAll('.briefItem').length===6&&$('briefBody').scrollWidth<=$('briefBody').clientWidth+1")
                assert run("$('menuFooter').inert&&document.elementFromPoint(innerWidth/2,innerHeight-18).closest('#briefBody')!==null")
                shot('shift-news-'+str(w))
                print('brief',w,run((root/'check_brief.js').read_text(encoding='utf8')))
                shot('target-dish-'+str(w))
            sys.exit(0)
        if '--menu' in sys.argv:
            run("finishIntro();claimStarterBox();clearInterval(patienceInterval)")
            for w,h in [(320,640),(360,800)]:
                size(w,h)
                run("db=newGame();db.starterSpun=db.introSeen=true;go('home');openShiftPrepCheck();$('toast').hidden=true")
                assert run("!draftMenu.length&&document.querySelectorAll('.menuPick').length===7")
                run("toggleBrief(false)")
                shot('menu-cover-'+str(w))
                for star in range(1,6):
                    assert run(f"$('menuRatings').children[{star}].click();document.querySelectorAll('.menuPick').length===Object.values(db.recipes).filter(r=>r.stars==={star}).length")
                run("filterMenu(0);document.querySelector('.menuPick').click()")
                assert run("draftMenu.length===1&&!!document.querySelector('.menuSlot')")
                run("document.querySelector('.menuSlot').click()")
                assert run("!draftMenu.length")
                run("for(let j=0;j<5;j++)document.querySelectorAll('.menuPick')[j].click();$('toast').hidden=true")
                assert run("draftMenu.length===4&&$('sheet').scrollWidth<=$('sheet').clientWidth+1&&$('menuRows').clientHeight>100")
                shot('menu-picked-'+str(w))
                assert run("document.querySelector('.startMenu').click();db.shift.active&&db.menu.length===4")
                run("db.shift=makeShift();db.served=350;db.counter.queue=[];db.rankFloor=4;Object.values(db.recipes).forEach((r,i)=>r.stars=i%5+1);openShiftPrepCheck();$('toast').hidden=true")
                assert run("menuLimit()===14&&$('menuPicks').children.length===14")
                run("toggleBrief(false)")
                for star in range(1,6):
                    assert run(f"filterMenu({star});document.querySelector('.menuPick').click();db.recipes[draftMenu.at(-1)].stars==={star}")
                assert run("filterMenu(0);document.querySelector('.menuSuggest').click();draftMenu.length===7&&$('menuRows').clientHeight>90")
                shot('menu-seven-'+str(w))
                assert run("document.querySelector('.menuClear').click();!draftMenu.length")
                assert run("document.querySelector('.menuTools button:nth-child(2)').click();draftMenu.join()===db.menu.join()")
            sys.exit(0)
        if '--whole-portion' in sys.argv:
            run('finishIntro();closeSheet();clearInterval(patienceInterval)')
            run(fixture)
            call('Emulation.setTouchEmulationEnabled',enabled=True)
            for w,h in [(320,640),(360,800)]:
                size(w,h)
                run("fishFixture();admit(current());grant('d_10131383');current().recipe='d_10131383';db.fridgeGrams={...getDish(current().recipe).req};go('cook');selectPrep(2);$('toast').hidden=true")
                assert run("grams('hanh_tim')===60&&!!$('directPrep2').querySelector('.ingSvg svg')&&$('view').scrollWidth<=$('view').clientWidth")
                shot('whole-portion-'+str(w))
                x,y=run("(()=>{const r=document.querySelector('.wholePortion .ingSvg').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()")
                call('Input.dispatchTouchEvent',type='touchStart',touchPoints=[dict(x=x,y=y)])
                call('Input.dispatchTouchEvent',type='touchEnd',touchPoints=[])
                wait_for("current().prep.cut[2]===60")
                assert run("grams('hanh_tim')===60&&$('toPotBtn').hidden&&document.querySelector('.wholePortion button').disabled")
                assert run("selectPrep(0);$('directPrep0').querySelector('button').click();selectPrep(1);$('directPrep1').querySelector('button').click();selectPrep(2);!!document.querySelector('.wholePortion button:disabled svg')&&!$('toPotBtn').hidden")
                shot('whole-ready-'+str(w))
                assert run("$('toPotBtn').click();current().prep.stage===2")
                print('whole portion',w,'ok',flush=True)
            sys.exit(0)
        if '--prep' in sys.argv:
            run('finishIntro();closeSheet();clearInterval(patienceInterval)')
            run(fixture)
            call('Emulation.setTouchEmulationEnabled',enabled=True)
            for w,h in [(320,640),(360,800)]:
                size(w,h)
                run("fishFixture();admit(current());$('toast').hidden=true;grant('salad');current().recipe='salad';gain('thit_bo',500);gain('rau_cai',500);go('cook')")
                assert run("!!$('dishWait')&&$('view').scrollWidth<=$('view').clientWidth")
                assert run("$('view').scrollHeight<=$('view').clientHeight+1")
                shot('prep-'+str(w))
                assert run("const clock"+str(w)+"=$('dishWait').textContent;tickPatience();tickPatience();$('dishWait').textContent!==clock"+str(w))
                swipe(0,(130,2),(130,142))
                assert run("!!document.querySelector('.cutResult.bad')&&!$('block1')")
                shot('cut-off-'+str(w))
                assert run("document.querySelector('.cutRetry').click();!current().prep.cut[0]&&!document.querySelector('.cutResult')")
                x=run("(()=>{for(let x=20;x<300;x++){if(Math.abs(measureCutSmart('thit_bo',[x,2,x,142],500,150)?.grams-150)<=2)return x}})()")
                swipe(0,(x,2),(x,142))
                assert run("!!document.querySelector('.cutResult.perfect')&&!$('block1')&&$('toPotBtn').hidden")
                shot('cut-perfect-'+str(w))
                assert run("document.querySelector('.cutResult').getBoundingClientRect().bottom<=document.querySelector('.prepTask').getBoundingClientRect().top")
                time.sleep(.65)
                assert run("!!$('block0')&&$('prepPrev').disabled&&!$('prepNext').disabled")
                assert run("$('prepNext').click();!!$('block1')&&$('prepNext').disabled")
                assert run("$('prepPrev').click();$('block0').classList.contains('separated')&&current().prep.cut[0]>0")
                run("$('prepNext').click()")
                shot('prep-next-'+str(w))
                assert run("document.querySelector('.backKitchen').click();route==='home'")
                run("go('cook')")
                wait_for("!!$('block1')")
                swipe(1,(105,142),(105,2))
                assert run("!!document.querySelector('#cutFeedback .cutResult')&&!$('toPotBtn').hidden&&!$('toPotBtn').disabled")
                assert run("$('toPotBtn').getBoundingClientRect().bottom<=innerHeight")
                shot('prep-done-'+str(w))
                assert run("$('toPotBtn').click();!!$('potScene')&&!!$('dishWait')")
                shot('prep-pot-'+str(w))
                assert run("$('view').scrollWidth<=$('view').clientWidth+1")
                assert run("document.querySelector('.backKitchen').click();route==='home'")
                run("fishFixture();admit(current());grant('salad');current().recipe='salad';db.shift.help=true;gain('thit_bo',500);gain('rau_cai',500);go('cook');$('directPrep0').querySelector('button').click()")
                time.sleep(.75)
                assert run("!!$('directPrep0')&&!$('directPrep1')")
                assert run("$('prepNext').click();!!$('directPrep1')")
                assert run("$('directPrep1').querySelector('button').click();!$('toPotBtn').hidden&&current().prep.cut.every(n=>n>0)")
            sys.exit(0)
        if '--journey' in sys.argv:
            run('chooseTakeaway=realTakeaway')
            import csv
            run("finishIntro();closeSheet();clearInterval(patienceInterval)")
            policy=(root/'check_journey.js').read_text(encoding='utf8')
            driver=(root/'check_season.js').read_text(encoding='utf8').replace('SPEED_FACTOR','journeyConfig.speed')
            run(policy+'\nfunction simulateJourney(journeyConfig){return '+driver+'\n}')
            def option(flag,default):
                return int(sys.argv[sys.argv.index(flag)+1]) if flag in sys.argv else default
            seeds=option('--seeds',12)
            shifts=option('--shifts',36)
            cases=[('delivery',1,0,0),('stock',1,0,.75),('weather',1,.8,.75),('explore',1,.8,.75),('explore',1.35,.8,.75),('explore',.75,.8,.75),('explore',1,.35,.45),('casual',1.35,.35,.45),('explore',1,.8,.75)]
            folder=root.parent/'output'/'journey-v2'
            folder.mkdir(parents=True,exist_ok=True)
            dest=folder/f'runs-{seeds}x{shifts}.csv'
            if '--long-journey' in sys.argv:
                dest=folder/(('guided-' if '--guided' in sys.argv else 'long-')+f'{seeds}x{shifts}.csv')
                cases=[cases[3]]
            if '--retry-blocked' in sys.argv:
                with dest.open(encoding='utf8') as f:
                    blocked={(int(r['case']),int(r['seed'])):int(r['blocked']) for r in csv.DictReader(f) if r['blocked']}
                report=[]
                with dest.open(encoding='utf8') as f:
                    records=list(csv.DictReader(f))
                combined=[r for r in records if not r['blocked']]
                for (case,seed),turn in blocked.items():
                    name,speed,read,visit=cases[case]
                    cfg=dict(case=case,policy=name,speed=speed,read=read,visit=visit,cross=.85,seed=seed,shifts=shifts,recover=True)
                    result=run('simulateJourney('+json.dumps(cfg)+')')
                    rows=result.pop('rows')
                    completed=len(rows)
                    cfg.pop('recover')
                    combined.extend({**cfg,**row,'blocked':result.get('blocked',''),'reason':result.get('reason','')} for row in rows)
                    report.append(dict(case=case,seed=seed,firstBlock=turn,completed=completed,**result))
                dest.with_suffix('.retry.json').write_text(json.dumps(report,indent=2),encoding='utf8')
                with dest.with_suffix('.recovered.csv').open('w',encoding='utf8',newline='') as f:
                    writer=csv.DictWriter(f,fieldnames=list(records[0]))
                    writer.writeheader()
                    writer.writerows(combined)
                print(len(report),'retested',sum(r['completed']==shifts for r in report),'finished')
                sys.exit(0)
            with dest.open('w',encoding='utf8',newline='') as f:
                writer=None
                for i in range(seeds):
                    for case,(name,speed,read,visit) in enumerate(cases):
                        cfg=dict(case=case,policy=name,speed=speed,read=read,visit=visit,cross=.85,seed=2741+i*104729,shifts=shifts)
                        if '--long-journey' in sys.argv:cfg.update(recover=True,guided='--guided' in sys.argv)
                        result=run('simulateJourney('+json.dumps(cfg)+')')
                        if result.get('blocked'):print('blocked',cfg,result['blocked'],result['reason'],flush=True)
                        for row in result['rows'] or [{}]:
                            record={**cfg,**row,'blocked':result.get('blocked',''),'reason':result.get('reason','')}
                            if writer is None:
                                writer=csv.DictWriter(f,fieldnames=list(record))
                                writer.writeheader()
                            writer.writerow(record)
                    print(i+1,seeds,flush=True)
                    f.flush()
            print(dest)
            sys.exit(0)
        if '--season' in sys.argv:
            run('chooseTakeaway=realTakeaway')
            run("finishIntro()")
            for speed in [1.35,-1.35,1,.75]:
                print('season',speed,run((root/'check_season.js').read_text(encoding='utf8').replace('SPEED_FACTOR',str(speed))))
            sys.exit(0)
        if '--balance' in sys.argv:
            run("finishIntro()")
            for w,h in [(320,640),(360,800)]:
                size(w,h)
                print('balance',w,run((root/'check_balance.js').read_text(encoding='utf8')))
            sys.exit(0)
        if '--starter' in sys.argv:
            call('Emulation.setEmulatedMedia',features=[{'name':'prefers-reduced-motion','value':'no-preference'}])
            run('finishIntro()')
            assert run("starterKits.length>=1000 && starterKits.every((_,i)=>{const kit=starterContents(i),stock={...kit.fridgeGrams},keys=Object.keys(kit.recipes);if(keys.length!==7||new Set(keys.map(k=>getDish(k).name)).size!==7||kit.unlockedIngredients.length!==4||Object.values(stock).reduce((a,b)=>a+b,0)>3500)return false;for(const k of keys)for(const [id,n] of Object.entries(getDish(k).req))stock[id]-=n;return Object.values(stock).every(x=>x===0)})")
            for w,h in [(320,640),(360,800)]:
                size(w,h)
                assert run("openStarterBox();document.querySelectorAll('.luckyBall').length===4&&$('sheet').scrollWidth<=$('sheet').clientWidth+1")
                shot('starter-draw-'+str(w))
                run("document.querySelector('.spinStarter').click()")
                assert run("!!document.querySelector('.rolling')")
                wait_for("!!document.querySelector('.cracked')")
                time.sleep(.32)
                shot('starter-open-'+str(w))
                wait_for("document.querySelectorAll('.bloom .dishBloom>div').length===7")
                time.sleep(.33)
                shot('starter-bloom-'+str(w))
                wait_for("!!$('luckyResults')")
                assert run("document.querySelectorAll('.starterDishRow').length===7&&document.querySelectorAll('.starterIngChip').length===4&&$('sheet').scrollWidth<=$('sheet').clientWidth+1")
                time.sleep(.6)
                shot('starter-rewards-'+str(w))
            print('PASS',run('starterKits.length'),'starter kits')
            sys.exit(0)
        if '--mun' in sys.argv:
            run("finishIntro()")
            for w,h in [(320,640),(360,800)]:
                size(w,h)
                print('Mun',w,run((root/'check_mun.js').read_text(encoding='utf8')))
                run("location.reload()")
                time.sleep(1)
                wait_for(ready)
                assert run("db.mun.shifts===5&&munPending()&&$('munDialog').open")
                time.sleep(1.3)
                assert run("(()=>{const b=$('munBill'),r=b.getBoundingClientRect();return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})()")
                shot('mun-due-'+str(w))
                assert run("db.currencies.fish===140&&!!$('munBill')")
                assert run("$('munBill').click();!munPending()&&db.mun.arrears===180&&db.currencies.fish===70")
                shot('mun-dust-'+str(w))
                assert run("munClose();db.mun=munNew();db.mun.shifts=4;db.currencies.fish=500;munEnd({served:1,fish:100});munOpen();$('munBill').click();db.currencies.fish===250")
                shot('mun-grin-'+str(w))
                wait_for("!$('munDialog').open")
                assert run("db.currencies.fish===250&&!munPending()")
            sys.exit(0)
        if '--lesson-preview' in sys.argv:
            size(360,800)
            run("db=newGame();db.ftue.done=true;go('doctor')")
            for course in ['gout','huyet_ap','tim_mach']:
                run(f"openExtraCourse('{course}','courseIntro')")
                shot('view-'+course+'-intro')
                run("openDoc('course')")
                shot('view-'+course)
                count=run('studyContext().count')
                for stage in range(count):
                    run(f"studyContext().t.done=Array.from({{length:{stage}}},(_,i)=>i);studyOpen({stage})")
                    if stage<count-2:run("studyTab(1)")
                    shot('view-'+course+str(stage))
                    if stage==count-2:
                        if course=='gout':
                            run('startStudyGame()')
                            shot('view-gout-game')
                        else:
                            run('studyTab(1)')
                            shot('view-'+course+'-detail')
            sys.exit(0)
        if '--academy' in sys.argv:
            size(320,640)
            run("db=newGame();db.ftue.done=true;go('doctor');document.querySelectorAll('.certCard')[1].click();studyOpen(0);studyTab(2);openExtraCourse('tim_mach');studyOpen(0);studyTab(1);location.reload()")
            for _ in range(100):
                time.sleep(.1)
                if run("typeof db==='object' && !!db.learn?.courses?.gout"): break
            assert run("db.learn.courses.gout.tab===2&&db.learn.courses.tim_mach.tab===1")
            for w,h in [(320,640),(360,800),(1300,870)]:
                size(w,h)
                assert run("db=newGame();go('market');$('view').scrollWidth<=$('view').clientWidth")
                print('academy',w,run((root/'check_academy.js').read_text(encoding='utf8')))
            sys.exit(0)
        # Opening Story Intro Cutscene E2E verification (bubble -> BOOM -> 4-scene video -> drop-in)
        assert run("introState.open===true && introState.stage==='bubble' && !$('introLayer').hidden")
        for iw,ih in [(320,640),(360,800)]:
            size(iw,ih)
            assert run("$('introLayer').scrollWidth<=$('introLayer').clientWidth+1 && document.documentElement.scrollWidth<=window.innerWidth")
        shot('intro-bubble')
        run("$('memoryBubble').click()")
        time.sleep(.55)
        wait_for("introState.stage==='storyboard'")
        assert run("!$('introLayer').querySelector('video')")
        for iw,ih in [(320,640),(360,800)]:
            size(iw,ih)
            run('turnComic(-introState.page)')
            for page in range(6):
                if page:run("$('comicNext').click()")
                assert run('introState.page')==page
                wait_for("Array.from($('comicArt').querySelectorAll('img')).every(x=>x.naturalWidth>0)")
                assert run("$('introLayer').scrollWidth<=$('introLayer').clientWidth+1 && $('introLayer').scrollHeight<=$('introLayer').clientHeight+1")
                if iw==360:shot('intro-comic-'+str(page+1))
        for x,end,page in [(60,265,4),(265,60,5)]:
            call('Input.dispatchTouchEvent',type='touchStart',touchPoints=[dict(x=x,y=250)])
            call('Input.dispatchTouchEvent',type='touchMove',touchPoints=[dict(x=end,y=250)])
            call('Input.dispatchTouchEvent',type='touchEnd',touchPoints=[])
            wait_for(f'introState.page==={page}')
        run("$('comicBack').click()")
        assert run("introState.page===4")
        run("$('comicNext').click();$('comicNext').click()")
        time.sleep(.35)
        assert run("db.introSeen===true && $('introLayer').hidden===true && route==='home'")
        assert run("document.querySelector('.spinStarter').click();document.querySelector('.spinStarter')?.click();document.querySelector('.claimStarter').click();!!$('menuPlanner')&&!draftMenu.length")
        run("closeSheet()")
        size(1300,870)
        run("replayIntro();document.querySelector('.introSkipBtn').click()")
        assert run("!introState.open && db.introSeen")
        if '--intro' in sys.argv:sys.exit(0)
        shot('desktop')
        size(360,800)
        shot('home')
        run("window.beforeDemo=JSON.stringify(db);document.querySelector('.openDemo').click()")
        def wait_service():
            for _ in range(100):
                if run("!$('kitchen').dataset.walking"):return
                time.sleep(.1)
            raise AssertionError('stuck service')
        wait_service()
        shot('demo')
        assert run("atCounter().length===2 && demo.line.length===8")
        assert run("document.querySelectorAll('.guestPick')[1].click();confirmDish();route==='home'&&demo.seated[0].guest===guests[2].id")
        time.sleep(1.6)
        run("go('hall')")
        shot('hall-first')
        for n in range(3):
            run('hallNext()')
            time.sleep(.55)
            run('confirmDish()')
            wait_service()
        time.sleep(1.6)
        assert run("demo.seated.length===4&&new Set(demo.seated.map(o=>o.place.join())).size===4")
        run("go('hall')")
        shot('hall-family')
        run("pickSeat(1);trialResponse(true)")
        shot('demo-happy')
        assert run("clearTrial();demo.happy===1&&demo.seated.length===3")
        run('hallNext()')
        time.sleep(.8)
        assert run("toggleOpen();atCounter().length===0")
        wait_service()
        assert run("toggleOpen();atCounter().length===2&&demo.line.length===4")
        wait_service()
        assert run("beforeDemo===JSON.stringify(db)")
        run("demo=null;go('home')")
        wait_for("$('kitchen').dataset.ready")
        run("window.firstKitchen=$('kitchen').contentDocument")
        assert run("document.querySelector('.shiftToggle').click();document.querySelector('.menuSuggest').click();document.querySelector('.startMenu').click();counterGuests().length===1&&!hallOrders().length")
        wait_service()
        assert run("document.querySelector('.requestBubble').click();!!document.querySelector('.declineTicket')")
        assert run("document.querySelector('.acceptTicket').click();route==='home'&&hallOrders().length===1")
        wait_service()
        assert run("firstKitchen===$('kitchen').contentDocument&&counterGuests().length===0")
        assert run("ringBell();counterGuests().length===1")
        wait_service()
        assert run("!!document.querySelector('.requestBubble')")
        assert run("document.querySelector('.orderCorner').click();document.querySelector('.kitchenTicket').click();route==='cook'&&current().place[0]===0")
        # Fixed two-fish fixture for the legacy slicing/stock touch assertions.
        run(fixture)
        assert run("$('bottom').children[1].click();route==='draw'&&$('bottom').children[1].matches('.active')&&!!$('gachaSvg')")
        assert run("document.querySelector('.drawTabs button:last-child').click();!!$('forgeSvg')")
        assert run("document.querySelector('.drawHead .pawBack').click();route==='orders'")
        assert run("admit(current());route==='home'&&!!current().place")
        run("go('hall')")
        time.sleep(1.6)
        shot('hall-real')
        assert run("current().place[0]===0&&route==='hall'")
        assert run("db.currencies.fish=900;tableOffer(3);$('sheet').querySelector('.cta').click();hallTables()[3]===1&&db.currencies.fish===700")
        assert run("grant('soup');gain('rau_cu',300);gain('ca_rot',200);db.menu=['soup'];queueGuest();hallNext();route==='orders'&&!current().place")
        assert run("admit(current());route==='home'&&current().place.join()==='0,1'")
        run("go('hall')")
        assert run("pickSeat(0);document.querySelector('.hallButtons button').click();route==='cook'&&current().guest===guests[0].id")
        call('Emulation.setTouchEmulationEnabled',enabled=True)
        def cut_fish():
            assert run("document.querySelector('.woodBoard').dataset.item==='ca_tuoi'&&!document.querySelector('.cut,input[type=range]')")
            x=run("(()=>{let a=20,b=295;for(let i=0;i<10;i++){const m=(a+b)/2;if(measureCut('ca_tuoi',[m,1,m,143],500)<200)a=m;else b=m}return b})()")
            swipe(0,(x,1),(x,143))
            assert run("Math.abs(current().prep.cut[0]-200)<=6&&!!current().prep.lines[0]")
        cut_fish()
        assert run("putInPot();current().prep.taste=[3,1,2,0];serve();route==='hall'&&hallOrders().length===1&&focusedDiner.place[1]===1")
        run("fishFixture();db.shift=makeShift();go('home')")
        assert run("$('bottom').lastElementChild.click();route==='shop' && $('bottom').lastElementChild.matches('.active') && !Object.hasOwn(pages,'history')")
        time.sleep(.8)
        print('catalog',run('[goods.length,new Set(goods.map(g=>g[3])).size,thumbs.length,thumbs.filter(x=>!x||x.includes("undefined")).length]'))
        assert run('thumbs.length===193&&new Set(goods.map(g=>g[3])).size===193&&thumbs[goods.findIndex(g=>g[3]==="harvest")].includes("#ffce48")')
        assert run("openHallDecor();$('stockGrid').children.length===9&&!document.querySelector('.preview').offsetHeight")
        assert run("document.querySelectorAll('.subcats button')[1].click();$('stockGrid').children[1].click();$('stockGrid').children.length===3&&db.look.hall_lamp==='hall_lamp_1'&&!owns('hall_lamp_2')")
        assert run("chooseGroup(0);!$('decorPreview').offsetHeight&&document.querySelector('.preview').offsetHeight>0")
        for tab,group in run('departments.flatMap(([,keys],i)=>Object.keys(keys).map(k=>[i,k]))'):
            assert run(f"chooseGroup({tab},'{group}');$('stockGrid').lastElementChild.click();goods[trial][2]==='{group}'&&$('stockGrid').children.length===catalog['{group}'].length")
            if group in ['medicine','chair','floor','prop','fridge']:shot('shop-'+group)
        assert run("db.currencies.fish=5000;chooseGroup(1,'medicine');$('stockGrid').lastElementChild.click();equip();db.look.medicine===goods[trial][3]&&db.owned.includes(db.look.medicine)")
        run("window.beforeShopReload=true;location.reload()")
        wait_for("!window.beforeShopReload && "+ready)
        assert run("db.look.medicine===catalog.medicine.at(-1).id")
        run(fixture.split(";fishFixture();")[0])
        run("go('shop');chooseGroup(0)")
        assert run("go('history');route==='shop' && location.hash==='#shop'")
        run("go('home')")
        run("chooseTakeaway=()=>false;db.starterSpun=true;toggleRealShift();document.querySelector('.menuSuggest').click();startMenuShift();queue().push(...[1,2].map(i=>({guest:guests[i].id,recipe:'soup',strikes:0})));queue()[1]={guest:guests[15].id,recipe:'fish',strikes:0};render()")
        shot('full-counter')
        wait_for("document.querySelector('iframe')?.contentDocument?.querySelectorAll('#waitingGuests > g').length>=4")
        print('guests',run("document.querySelector('iframe').contentDocument?.querySelectorAll('#waitingGuests foreignObject svg').length"))
        run("document.querySelector('iframe').contentDocument?.querySelectorAll('#waitingGuests > g')[3].onclick()")
        time.sleep(.2)
        assert run("route==='home'&&!!document.querySelector('.acceptTicket')")
        run("closeSheet();seatIndex=3;go('orders')")
        shot('orders-full')
        run("document.querySelector('#orderScene .after').click()")
        assert run("seatIndex===0")
        run("fishFixture();db.shift=makeShift();go('home')")
        for page in run('Object.keys(pages)'):
            print(page,run(f"go('{page}');document.querySelectorAll('button[onclick]').forEach(b=>new Function(b.getAttribute('onclick')));[$('view').scrollWidth,$('view').clientWidth]"))
            if page in ['orders','cook','shop','customers']:shot(page)
        run("go('fridge')")
        shot('fridge')
        assert run("document.querySelector('.fridgeTools button[onclick*=openMarket3D]').click();route==='river'&&$('shade').hidden&&!$('bottom').offsetHeight&&$('market3dFrame').offsetWidth===innerWidth&&$('market3dFrame').offsetHeight===innerHeight")
        run("document.querySelector('.riverBack').click()")
        wait_for("route==='fridge'&&!$('market3dFrame')&&$('bottom').offsetHeight>0")
        assert run("document.querySelectorAll('.bin').length===11 && new Set(bins.flatMap(b=>b.ids)).size===414")
        assert run("bins.every((b,i)=>{document.querySelector('.bin'+i).click();const expected=b.ids.filter(id=>grams(id)>0);return document.querySelectorAll('#binList .stockedRow').length===expected.length})")
        run("closeSheet();gain('tao',500);gain('xoai',500);document.querySelector('.bin7').click()")
        shot('fruit')
        size(320,640)
        assert run("$('sheet').scrollWidth<=$('sheet').clientWidth && $('view').scrollWidth<=$('view').clientWidth")
        size(360,800)
        assert run("$('itemSearch').value='xoai';listBin();visibleItems().join()==='xoai'")
        assert run("openEconomyModal();document.querySelectorAll('.ecoCard').length===4&&ensureLedger().length>=0")
        assert run("closeSheet();db.currencies.fish=5000;buyHallDecor('hall_lamp_2');db.look.hall_lamp==='hall_lamp_2'")
        assert run("go('draw');let beforeDraw=db.currencies.fish;roll('fish',BALANCE.draw,1);beforeDraw-db.currencies.fish===BALANCE.draw&&BALANCE.draw===130&&db.draws===1&&ensureUnlockedIngredients().length>=8")
        assert run("skipGachaSpin();closeSheet();switchDrawTab('forge');toggleForgeSlot('ca_tuoi');toggleForgeSlot('rau_cu');forgeCandidates(forgeSlots).length>0 && !!document.querySelector('.charge2 .catStand')")
        assert run("let fishBeforeForge=db.currencies.fish,spiceBeforeForge=db.currencies.spice;db.currencies.spice=0;forgeUseSpice=true;doForgeDish();db.currencies.fish===fishBeforeForge")
        run("forgeUseSpice=false;db.currencies.spice=spiceBeforeForge")
        assert run("recipeTab='ingredients';go('recipes');document.querySelectorAll('.ingBookCard').length>0")
        assert run("inspectDish('d_10668025');document.querySelectorAll('.cookStepRow').length===7")
        run("fishFixture();db.shift=makeShift();go('home')")
        time.sleep(3)
        run("window.beforePractice=JSON.stringify(db);go('practice')")
        swipe(0,(120,2),(120,70))
        assert run("!$('block0').classList.contains('separated')")
        swipe(0,(120,2),(120,142),cancel=True)
        assert run("!$('block0').classList.contains('separated')")
        time.sleep(3)
        for k in run('Object.keys(examples)'):
            run(f"sample='{k}';render()")
            swipe(0,(98,2),(184,142),k=='thit_heo')
            assert run("$('block0').classList.contains('separated')")
            shot('slice-'+k)
        swipe(0,(310,72),(10,72))
        assert run("document.querySelector('.portion').style.transform.includes('-9px')")
        assert run("beforePractice===JSON.stringify(db)")
        run("grant('salad');queue()[0].recipe='salad';gain('thit_bo',500);gain('rau_cai',500);go('cook')")
        swipe(0,(130,2),(130,142))
        assert run("putInPot();current().prep.stage===1")
        assert run("$('prepNext').click();!!$('block1')&&!$('block0')")
        swipe(1,(105,142),(105,2))
        assert run("current().prep.lines.length===2&&current().prep.cut.every(n=>n>0&&n<500&&n!==250)")
        assert run("putInPot();current().prep.stage===2")
        run("db=newGame()")
        for recipe in run("Object.keys(book)"):
            assert run(f"fishFixture();db.shift=makeShift();grant('{recipe}');queue()[0].recipe='{recipe}';for(const [id] of required(current()))db.fridgeGrams[id]=500;go('cook');document.querySelectorAll('.woodBoard,.directPrepCard').length===1&&document.querySelectorAll('.prepTab').length===required(current()).length&&!document.querySelector('.cut,input[type=range]')")
        run("fishFixture();db.shift=makeShift();go('cook')")
        shot('cook-fish')
        cut_fish()
        shot('cook-fish-cut')
        cooked=run("current().prep.cut[0]")
        run("putInPot()")
        assert run("!!$('potScene')&&!document.querySelector('meter')&&document.querySelectorAll('#potItems .potDropItem').length===1&&document.querySelectorAll('#spiceTray .spiceJar').length===5")
        shot('cook-pot-drop')
        def touch_jar(jar_id,hold_sec=0.04):
            x,y=run(f"(()=>{{const el=$('{jar_id}');el.scrollIntoView({{block:'center'}});const r=el.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}})()")
            call('Input.dispatchTouchEvent',type='touchStart',touchPoints=[dict(x=x,y=y)])
            time.sleep(hold_sec)
            if hold_sec>0.25:
                shot('cook-seasoning')
            call('Input.dispatchTouchEvent',type='touchEnd',touchPoints=[])
            time.sleep(.08)
        # Select jar0 (Muối) -> jar appears above pot -> tap/hold #activePourer to shake!
        run("$('jar0').click()")
        assert run("selectedJar===0 && !$('activePourer').hidden && current().prep.taste[0]===0")
        touch_jar('activePourer',0.05)
        assert run("current().prep.taste[0]===0.5")
        touch_jar('activePourer',0.55)
        assert run("current().prep.taste[0]>0.8")
        run("tasteBroth();$('jarWater').click()")
        touch_jar('activePourer',0.05)
        assert run("current().prep.waterUsed===1")
        run("current().prep.taste=[3,1,2,0];render();window.beforeCookReload=true;location.reload()")
        wait_for("!window.beforeCookReload && "+ready)
        assert run("current().prep.cut[0]") == cooked
        print(run("serve();[db.served,db.currencies,grams('ca_tuoi'),db.cat.xp]"))
        assert run(f"db.served===1&&grams('ca_tuoi')===500-{cooked}&&db.cat.xp===20")
        print(run("go('daily');checkin();dailyWin();let cash=db.currencies.fish;dailyWin();checkin();db.currencies.fish===cash"))
        assert run(f"go('market');db.currencies.fish=100;go('fridge');buy('ca_tuoi',500);const blocked=grams('ca_tuoi')===500-{cooked};grantMarketPass();buy('ca_tuoi',500);blocked&&grams('ca_tuoi')===1000-{cooked}&&db.currencies.fish===100-packPrice('ca_tuoi',500)")
        assert run("go('shop');trial=0;equip();db.currencies.fish===100-packPrice('ca_tuoi',500)&&!db.owned.includes('strawberry_apron')")
        print(run("go('doctor');for(let i=0;i<30;i++)answer(i,1);[db.certificates,queue()[1],JSON.stringify(db).length]"))
    finally:
        p.terminate()
        p.wait()

