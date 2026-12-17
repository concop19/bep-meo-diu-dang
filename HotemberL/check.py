"""Run local Chrome checks against an isolated temporary profile."""
import subprocess,tempfile,time,json,urllib.request,base64,os
from pathlib import Path
import websocket
import sys
sys.stdout.reconfigure(encoding='utf-8')
root=Path(__file__).resolve().parent
chrome=Path(os.environ['PROGRAMFILES'])/'Google/Chrome/Application/chrome.exe'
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
        def call(method,**args):
            ws.send(json.dumps(dict(method=method,id=1,params=args)))
            while True:
                res=json.loads(ws.recv())
                if res.get('method')=='Runtime.exceptionThrown':
                    detail=res['params']['exceptionDetails']
                    raise RuntimeError(detail.get('exception',{}).get('description',str(detail)[:600]))
                if res.get('id')==1:return res['result']
        def run(js):
            out=call('Runtime.evaluate',expression=js,returnByValue=True)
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
        size(1300,870)
        call('Page.navigate',url=(root/'index.html').as_uri())
        ready="typeof newGame==='function' && typeof go==='function' && document.readyState==='complete'"
        wait_for(ready)

        if '--river' in sys.argv:
            size(360,800)
            for motion,reduced in [(1,False),(0,False),(1,True)]:
                call('Emulation.setEmulatedMedia',features=[{'name':'prefers-reduced-motion','value':'reduce' if reduced else 'no-preference'}])
                call('Page.navigate',url=(root/'market3d.html').as_uri()+'?motion='+str(motion))
                wait_for("window.__marketGame?.metrics().frames>8",30)
                assert run("__marketGame.motion") == (bool(motion) and not reduced)
                
                before=run("__marketGame.scene.player.mesh.position.x")
                call('Input.dispatchKeyEvent',type='keyDown',key='ArrowUp',code='ArrowUp',windowsVirtualKeyCode=38)
                time.sleep(.1)
                call('Input.dispatchKeyEvent',type='keyUp',key='ArrowUp',code='ArrowUp',windowsVirtualKeyCode=38)
                wait_for("!!__marketGame.scene.player.landTime",20)
                assert run("Number.isFinite(__marketGame.scene.followTarget.x)")
                after=run("__marketGame.scene.player.mesh.position.x+0")
                assert after is not None and after>before
                print('river',motion,reduced,before,after,run("__marketGame.metrics()"))
            sys.exit(0)
        if '--season' in sys.argv:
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
            run('finishIntro()')
            assert run("starterKits.length>=1000 && starterKits.every((_,i)=>{const kit=starterContents(i),stock={...kit.fridgeGrams},keys=Object.keys(kit.recipes);if(keys.length!==7||new Set(keys.map(k=>getDish(k).name)).size!==7||kit.unlockedIngredients.length!==4||Object.values(stock).reduce((a,b)=>a+b,0)>3500)return false;for(const k of keys)for(const [id,n] of Object.entries(getDish(k).req))stock[id]-=n;return Object.values(stock).every(x=>x===0)})")
            for w,h in [(320,640),(360,800)]:
                size(w,h)
                assert run("openStarterBox();document.querySelector('.spinStarter').click();document.querySelectorAll('.starterDishRow').length===7&&document.querySelectorAll('.starterIngChip').length===4&&$('sheet').scrollWidth<=$('sheet').clientWidth+1")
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
                shot('mun-due-'+str(w))
                assert run("munClose();!munPending()&&db.mun.arrears===180")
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
        assert run("(introState.stage==='video'||introState.stage==='storyboard') && document.querySelectorAll('.introSeg').length===4")
        run("seekIntroScene(1)")
        time.sleep(.35)
        assert run("introState.sceneIdx===1 && $('introSceneBadge').textContent.includes('Cháo Nghêu')")
        assert run("$('introLayer').scrollWidth<=$('introLayer').clientWidth+1")
        shot('intro-video')
        run("onIntroEnded()")
        time.sleep(.2)
        assert run("introState.stage==='ended' && !$('introEndOverlay').hidden")
        shot('intro-end')
        run("finishIntro()")
        time.sleep(.35)
        assert run("db.introSeen===true && $('introLayer').hidden===true && route==='home'")
        assert run("document.querySelector('.spinStarter').click();document.querySelector('.claimStarter').click();!!document.querySelector('.startMenu')")
        run("closeSheet()")
        size(1300,870)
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
        assert run("document.querySelector('.shiftToggle').click();document.querySelector('.startMenu').click();counterGuests().length===1&&!hallOrders().length")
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
        fixture="window.fishFixture=()=>{db=newGame();db.starterSpun=true;db.introSeen=true;db.fridgeGrams={ca_tuoi:500};grant('fish');db.menu=['fish'];db.unlockedIngredients.push('rau_cu','ca_rot','tao','xoai');seatIndex=0;db.shift=plannedShift(1);db.shift.regular=[];queue()[0]={guest:guests[0].id,recipe:'fish',arrival:1,strikes:0,patienceLeft:75,patienceMax:75};db.shift.shown=1};fishFixture();go('orders')"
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
        def cut_fish():
            assert run("document.querySelector('.woodBoard').dataset.item==='ca_tuoi'&&!document.querySelector('.cut,input[type=range]')")
            x=run("(()=>{let a=20,b=295;for(let i=0;i<10;i++){const m=(a+b)/2;if(measureCut('ca_tuoi',[m,1,m,143],500)<200)a=m;else b=m}return b})()")
            swipe(0,(x,1),(x,143))
            assert run("Math.abs(current().prep.cut[0]-200)<=6&&!!current().prep.lines[0]")
        cut_fish()
        assert run("putInPot();current().prep.taste=[3,1,2,0];serve();route==='home'&&hallOrders().length===1&&focusedDiner.place[1]===1")
        run("fishFixture();db.shift=makeShift();go('home')")
        assert run("$('bottom').lastElementChild.click();route==='shop' && $('bottom').lastElementChild.matches('.active') && !Object.hasOwn(pages,'history')")
        time.sleep(.8)
        print('catalog',run('[goods.length,new Set(goods.map(g=>g[3])).size,thumbs.length,thumbs.filter(x=>!x||x.includes("undefined")).length]'))
        assert run('thumbs.length===192&&new Set(goods.map(g=>g[3])).size===192')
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
        run("db.starterSpun=true;toggleRealShift();startMenuShift();queue().push(...[1,2].map(i=>({guest:guests[i].id,recipe:'soup',strikes:0})));queue()[1]={guest:guests[15].id,recipe:'fish',strikes:0};render()")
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
        assert run("go('draw');let beforeDraw=db.currencies.fish;roll('fish',260,1);beforeDraw-db.currencies.fish===260&&db.draws===1&&ensureUnlockedIngredients().length>=8")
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
        swipe(1,(105,142),(105,2))
        assert run("current().prep.lines.length===2&&current().prep.cut.every(n=>n>0&&n<500&&n!==250)")
        assert run("putInPot();current().prep.stage===2")
        run("db=newGame()")
        for recipe in run("Object.keys(book)"):
            assert run(f"fishFixture();db.shift=makeShift();grant('{recipe}');queue()[0].recipe='{recipe}';for(const [id] of required(current()))db.fridgeGrams[id]=500;go('cook');document.querySelectorAll('.woodBoard').length===required(current()).length&&!document.querySelector('.cut,input[type=range]')")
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
        run("current().prep.taste=[3,1,2,0];render();location.reload()")
        time.sleep(1)
        assert run("current().prep.cut[0]") == cooked
        print(run("serve();[db.served,db.currencies,grams('ca_tuoi'),db.cat.xp]"))
        assert run(f"db.served===1&&grams('ca_tuoi')===500-{cooked}&&db.cat.xp===20")
        print(run("go('daily');checkin();dailyWin();let cash=db.currencies.fish;dailyWin();checkin();db.currencies.fish===cash"))
        assert run(f"go('market');db.currencies.fish=0;go('fridge');advance();buy('ca_tuoi',500);const blocked=grams('ca_tuoi')===500-{cooked};grantMarketPass();buy('ca_tuoi',500);blocked&&grams('ca_tuoi')===1000-{cooked}&&db.currencies.fish===100-packPrice('ca_tuoi',500)")
        assert run("go('shop');trial=0;equip();db.currencies.fish===100-packPrice('ca_tuoi',500)&&!db.owned.includes('strawberry_apron')")
        print(run("go('doctor');for(let i=0;i<30;i++)answer(i,1);[db.certificates,queue()[1],JSON.stringify(db).length]"))
    finally:
        p.terminate()
        p.wait()

