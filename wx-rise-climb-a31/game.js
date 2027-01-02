const rail=require('./rail')
const daily=require('./daily')
const sprint=require('./sprint')
const crossing=require('./crossing')
const {trial,retry}=require('./model')
const {route}=require('./route')
const {collection}=require('./rewards')
const revisit=require('./revisit')
const spaceway=require('./spaceway/segment')
const {shouldWarm}=require('./spaceway/model')
const fx=require('./feedback')(wx)
const music=require('./listening')(wx,fx.options)
fx.options.listening=music.ui
const makeRenderer=require('./render')
const canvas=wx.createCanvas(),ctx=canvas.getContext('2d')
const info=wx.getWindowInfo?wx.getWindowInfo():wx.getSystemInfoSync()
let capsule
try{capsule=wx.getMenuButtonBoundingClientRect?.()}catch(e){}
const screen={capsule,W:info.windowWidth,H:info.windowHeight,dpr:Math.min(2,info.pixelRatio||1),safe:info.safeArea?info.safeArea.top:info.statusBarHeight||24,bottom:info.safeArea?Math.max(0,info.windowHeight-info.safeArea.bottom):0}
// Bound the backing surface on high-density screens. Use a lower ceiling only on known slow hardware.
let low=false
try{const level=wx.getDeviceInfo?.()?.benchmarkLevel;low=level>0&&level<=10}catch(e){}
screen.dpr=Math.min(screen.dpr,Math.max(1,Math.sqrt((low?720000:1500000)/(screen.W*screen.H))))
canvas.width=Math.floor(screen.W*screen.dpr);canvas.height=Math.floor(screen.H*screen.dpr)
const scenery=require('./scenery-assets')(wx)
const relay=require('./spaceway/relay')
const rift=require('./spaceway/rift')(ctx,screen,scenery.space)
const closet=require('./closet')(ctx,screen)
const menu=require('./pause-menu')(ctx,screen)
const dayView=daily.view(ctx,screen)
let album
const renderer=makeRenderer(canvas,ctx,scenery.side,screen)
const echo=require('./home-echo').receiver()
const paintEcho=require('./echo-art')(ctx,screen)
let stopEcho
function quietEcho(){
 echo.cancel()
 stopEcho?.()
 stopEcho=null
}
let friends,guard
const photos=renderer.gallery.photos
photos.bind(wx,canvas,scenery.photo)
let spaceRenderer,transitions,lastPanel
function getSpaceRenderer(){
 if(!spaceRenderer)spaceRenderer=require('./spaceway/render').makeRenderer(ctx,screen,scenery.space)
 return spaceRenderer
}
function createHandoffLayer(width,height){
 try{
  const off=wx.createOffscreenCanvas?.({type:'2d',width,height})
  if(off?.getContext('2d'))return off
 }catch(e){}
 const layer=wx.createCanvas()
 layer.width=width
 layer.height=height
 return layer
}
function getTransitions(){
 if(!transitions)transitions=require('./spaceway/handoff')(ctx,screen,renderer,getSpaceRenderer(),scenery.space,createHandoffLayer)
 return transitions
}
function exitScene(){
 const scene=spaceway.sceneFor(g)
 return {...scene,phase:'ready',hold:g.hold,pressAt:g.pressAt}
}
const {depart}=require('./city')
const {load,save,replaceBad}=require('./progress')
const PREVIEW_START=require('./preview-start')
let main=load(wx,PREVIEW_START)
if(!main.luck)main.luck=1+Math.floor(Math.random()*6)
function switchRun(next){
 quietEcho()
 main=g=next
 depart(g)
 if(!main.luck)main.luck=1
 selectedCity=null
}
let g=main
// The empty street is playable before committing a departure. Keep recovery
// and existing journeys on their own screens, including legacy zero saves.
let panel=PREVIEW_START===0&&(g.readIssue||g.restored)?'city':''
let changing=false,selectedCity=null,pressAt=0,finger=null,last=0,clock=0,hidden=false,animation=null

let menuRoute=''
let retryTap=null
let pendingPress=null
let storageWarning=false,glimpseTap=null
let lossFrame=-1
function saveRun(checkpoint=false){
 if(g.crossing||main.readIssue)return false
 if(save(wx,main,checkpoint)){storageWarning=false;return true}
 if(hidden||storageWarning||!wx.showToast)return
 storageWarning=true
 try{wx.showToast({title:'进度未保存，请检查本机空间',icon:'none'})}catch(e){}
}

function startRun(city){
 const keep=collection(g)
 Object.assign(g,trial('A',PREVIEW_START,city,1),keep,{recovered:false,luck:g.luck%6+1})
}

function travel(route){
 menuRoute=''
 fx.stop()
 const returning=!route&&g.tour?.fromPlanet
 g=route?revisit.launch(main,route):main
 panel=returning?'look':''
 if(returning){
  renderer.gallery.pick({planet:'open'},main)
  renderer.gallery.pick({planet:'souvenir',index:1},main)
 }
 fx.play('press',1,.55)
 music.tick(g,panel,0,!!returning)
}

// Keep the main journey intact while visiting another page from the pause sheet.
function pause(){
 pendingPress=glimpseTap=null
 menuRoute=''
 panel='menu'
 fx.stop()
 fx.play('press',1,.48)
 music.tick(g,panel,0)
}
function menuAction(key){
 if(!key)return
 if(panel==='audio'){
  if(key==='back')pause()
  else{
   fx.toggle(key)
   lastPanel=null
  }
  return
 }
 menuRoute=key
 if(key==='resume'){
  panel=menuRoute=''
  last=Date.now()
 }else if(key==='sound')panel='audio'
 else if(key==='home'||key==='swap'){
  changing=key==='swap'&&!!g.cityChosen
  selectedCity=null
  panel='city'
 }else if(key==='shelf'||key==='planet'){
  renderer.gallery.open(g,key)
  panel='look'
  if(key==='planet'){enterPlanet();return}
 }else if(key==='closet'){
  closet.open(main);panel='closet'
 }else if(key==='hub')panel='hub'
 fx.play('press',1,.5)
 music.tick(g,panel,0)
}

function frame(){
 animation=null
 if(hidden)return
 const now=Date.now()
 const dt=last?Math.min(.05,Math.max(0,(now-last)/1000)):0
 last=now
 const paused=panel==='menu'||panel==='audio'
 // Only the resting sprout moves while the menu is open.
 if(paused&&lastPanel===panel){
  if(panel==='menu')menu.tick(main,dt)
  animation=requestAnimationFrame(frame)
  return
 }
 if(lastPanel==='menu')menu.release()
 if(!paused)clock+=dt
 require('./scarf').worn.set(ctx,main.scarf||0)
 const race=g.sprint||g.daily
 if(g.daily&&!race.done&&race.end!==null&&now>=race.end){
  race.left=0;touchCancel();daily.finish(wx,g)
 }
 if(race&&!race.done&&race.end!==null){
  race.left=Math.max(0,race.end-now)
  if(!race.left){
   touchCancel()
   sprint.finish(wx,g)
   fx.play(race.high?'arrival':'star',1,.55)
  }
 }
 if(!panel&&!race?.done){
  if(g.rift?.charging)rift.charge(g,now-pressAt)
  else if(finger!==null){
   const held=now-pressAt
   spaceway.charge(g,held,fx.play)
   fx.holdSpace(held)
  }
  const flying=g.phase==='air'
  if(g.rift){
   if(rift.tick(g,dt,fx.play)){music.land(g);saveRun(true)}
  }
  else spaceway.tick(g,dt,fx.play)
  if(flying&&g.phase!=='air'){
   if(g.phase!=='lost')music.land(g)
   if(race)require('./again').record(g)
   if(g.daily){
    if(g.phase==='lost'||g.success===20)daily.finish(wx,g)
   }else if(race){
    if(g.phase==='ready')sprint.land(g,now)
    race.longest=Math.max(race.longest,g.perfect)
    if(g.phase==='lost')sprint.finish(wx,g)
   }else if(g.crossing)crossing.landed(g)
   else if(!g.tour)saveRun()
   else if(revisit.bank(main,g))saveRun(true)
   const press=pendingPress
   pendingPress=null
   // Charge from touchdown only. Air time never contributes to the next jump.
   if(press&&!(g.crossing&&g.n>=g.crossing.end)&&!race?.done&&now-press.at<=100.001&&g.phase==='ready')startCharge(press.id,now,null)
  }
  if(g.tour&&revisit.ended(g))panel='report'
 }
 music.tick(g,panel,dt,panel==='look'&&(renderer.gallery.personal.active()||photos.active()),friends?.song())
 if(!g.crossing)scenery.warm(g.n,panel==='city',g.city)
 // The main loss screen has a frozen game clock. Keep audio and input live.
 const staticLoss=!panel&&g===main&&!race&&!g.tour&&!g.crossing&&g.phase==='lost'
 if(staticLoss&&lossFrame===scenery.revision){
  animation=requestAnimationFrame(frame)
  return
 }
 lossFrame=staticLoss?scenery.revision:-1
 if(shouldWarm(g.n))getSpaceRenderer()
 if(panel!=='city'&&lastPanel==='city'){
  if(g.n>=52)releaseCity()
  else renderer.releaseTiles()
 }
 lastPanel=panel
 // The side/flight dissolve requires a full-size layer only while crossing.
 if(transitions&&!(spaceway.turning(g)||spaceway.leaving(g)))transitions=null
 if(panel==='closet')closet.draw(main,clock)
 else if(panel==='album'||g.daily?.done){
  dayView.draw(album||g,clock,!!album)
 }else if(panel==='report'){
  renderer.gallery.report(g,clock)
 }else if(panel==='friends'){
  friends.draw(clock)
 }else if(panel==='guard'){
  guard.draw(g,clock)
 }else if(panel==='city'||panel==='hub'||panel==='cityLab'){
  renderer.draw(g,panel,clock,{selectedCity,changing,menuRoute})
 }else if(panel==='look'){
  renderer.overview(g,fx.options,clock)
 }else if(spaceway.turning(g)){
  getTransitions().drawHandoff(g,clock)
 }else if(spaceway.leaving(g)){
  getTransitions().drawExit(g,clock,exitScene())
 }else if(spaceway.atFlightExit(g)){
  const view=renderer.turnLayout(g)
  getSpaceRenderer().draw(exitScene(),g,view.target,music.ui)
  if(require('./spaceway/flights')(g.n)?.approach(g))renderer.drawOrbitStar(clock,view.target,view.scale)
  else renderer.drawTurnPad(clock,view.target,view.scale)
 }else if(spaceway.inFlightSegment(g)){
  getSpaceRenderer().draw(spaceway.sceneFor(g),g,null,music.ui)
  if(g.phase==='lost')renderer.lossPanel(g)
 }else renderer.draw(g,panel,clock,fx.options,require('./spaceway/flights')(g.n)?.rear(g)?getSpaceRenderer():null)
 if(!panel&&g===main)closet.toast(g)
 if(!g.crossing)photos.capture(g,panel)
 if(g.daily&&!race.done)dayView.draw(g,clock)
 const dawn=g.encounter?.step===10?g.time-g.encounter.start:6
 const river=relay.enabled(g)&&g.phase!=='lost'&&!g.rift
 const guide=river||rail.canBank(g)||rail.enabled(g)&&g.rail===3||g.reward?.leap&&g.time-g.landed<1.2
 if(!g.crossing&&!guide&&!g.rift&&!rift.available(g)&&!race&&!panel&&g.hold===null&&!(g.ribbon?.t===g.landed&&g.time-g.landed<2.1)&&music.ui.mix>0&&dawn>4&&!renderer.opening.guiding(g))
  renderer.nowPlaying({...music.ui,mix:music.ui.mix*Math.min(1,dawn-4)})
 if(g.crossing){
  if(g.phase==='ready'&&g.n<g.crossing.end)renderer.opening.coach(g)
 }else if(!race&&!panel){
  if(!guide&&!g.rift&&!rift.available(g))renderer.recovery.draw(g,music.ui.mix)
  if(!guide||!g.remote)renderer.opening.coach(g)
  if(river)relay.paint(ctx,g,screen)
  else if(guide)rail.paint(ctx,g,g.spaceway,screen.W,screen.H,screen.bottom)
  renderer.glimpse.draw(g)
  const signal=echo.tick(g)
  if(signal){
   paintEcho(g,signal)
   if(signal.ring&&!fx.options.muted&&!fx.options.musicMuted&&music.ui.mix>0)
    stopEcho=fx.play('echo',signal.art[3],.21)
  }
 }
 if(!panel&&(g.rift||rift.available(g)))rift.draw(g,getSpaceRenderer())
 if(paused)menu.draw(main,panel==='audio',fx.options)
 animation=requestAnimationFrame(frame)
}
function enterPlanet(fromGlimpse=false){
 if(panel!=='look'){panel='look';renderer.gallery.open(g)}
 renderer.gallery.pick({planet:'open',fromGlimpse,fromMenu:menuRoute==='planet'},g)
 if(g.unseenLamp){g.unseenLamp=0;saveRun(true)}
 fx.play('star',1,.34)
 music.tick(g,panel,0,true)
}
function touchStart(e){
 if(hidden||finger!==null||e.touches?.length>1)return
 const t=(e.changedTouches&&e.changedTouches[0])||(e.touches&&e.touches[0])
 if(!t)return
 if(panel==='menu'||panel==='audio'){
  menuAction(menu.hit(t.clientX,t.clientY,panel==='audio'))
  return
 }
 if(retryTap){
  const prev=retryTap;retryTap=null
  if(!panel&&Date.now()-prev.time<100&&Math.hypot(t.clientX-prev.x,t.clientY-prev.y)<24)return
 }
 if(!panel&&(g.n===722||g.rift)){
  const entering=!g.rift
  if(rift.touch(g,t.clientX,t.clientY)){if(entering){finger=t.identifier;pressAt=Date.now();fx.play('space-snap',.72,.68,'light')}return}
 }
 if(!panel&&g.phase==='air'&&g.n<99&&!g.tour&&!g.daily&&!g.sprint?.done&&g.jump?.ok&&t.clientY>screen.safe+180){
  if(!pendingPress)pendingPress={id:t.identifier,at:Date.now()}
  return
 }
 if(panel==='friends'){
  music.touch()
  if(friends.tap(t.clientX,t.clientY))panel='look'
  return
 }
 if(panel==='closet'){
  const pick=closet.hit(main,t.clientX,t.clientY)
  if(pick==='back'){
   if(menuRoute==='closet')pause()
   else panel='look'
  }
  else if(Number.isInteger(pick)){
   const old=main.scarf
   main.scarf=pick
   if(saveRun(true))fx.play('star',1,.52)
   else main.scarf=old
  }
  return
 }
 if(panel==='guard'){if(guard.tap(t.clientX,t.clientY))panel='city';return}
 const orbitInput=!panel&&(spaceway.inFlightSegment(g)||spaceway.atFlightExit(g))&&g.phase!=='lost'
 const hit=album||g.daily?dayView.hit(album||g,t.clientX,t.clientY,!!album):panel==='report'?renderer.gallery.reportHit(t.clientX,t.clientY):orbitInput
  ? getSpaceRenderer().hit(t.clientX,t.clientY,spaceway.atFlightExit(g)?exitScene():spaceway.sceneFor(g),g)
  : renderer.hit(t.clientX,t.clientY,g,panel,panel==='city'?{selectedCity,changing,menuRoute}:fx.options)
 if(hit==null)return
 quietEcho()
 const now=Date.now()
 fx.unlock()
 music.touch()
 if(hit==='menu'||hit==='backMenu'||
    (hit==='closeHub'&&menuRoute==='hub')||(hit==='cancelSwap'&&menuRoute==='swap')){
  changing=false;selectedCity=null
  pause();return
 }
 if(hit==='cityLab'){panel='cityLab';fx.play('press',1,.5);return}
 const labCity=panel==='cityLab'&&hit.startsWith('try')?Number(hit.slice(3)):0
 if(labCity||hit==='crossing'||g.crossing&&hit!=='jump'){
  pendingPress=glimpseTap=null
  fx.stop()
  if(hit==='leaveCross'){
   g=main;panel='cityLab'
  }else if(hit==='stand'){
   retry(g,true,fx.play)
   retryTap={time:now,x:t.clientX,y:t.clientY}
  }else{
   g=crossing.start(hit==='crossing'||labCity?null:g,hit==='other',labCity)
   panel=''
  }
  fx.play('press',1,.55);music.tick(g,panel,0)
  return
 }
 if(hit==='detail'){const r=g.daily||g.sprint;r.detail=!r.detail;fx.play('press',1,.4);return}
 if(hit==='album'){album=daily.start(wx);panel='album';return}
 if(hit==='backPlanet'){album=null;panel='look';return}
 if(hit==='daily'){
  if(album)menuRoute=''
  album=null;fx.stop();g=daily.start(wx);panel='';fx.play('press',1,.55);music.tick(g,panel,0);return
 }
 if(hit==='ghost'){pendingPress=null;sprint.toggle(wx,g.sprint);return}
 if(hit==='hub'||hit==='closeHub'){panel=hit==='hub'?'hub':'city';fx.play('press',1,.5);return}
 if(hit==='boost'||hit==='sprint'||hit==='leave'){
  fx.stop()
  if(hit==='leave'&&menuRoute==='hub'&&!(g.sprint||g.daily)?.done){
   g=main;pause();return
  }
  if(hit==='leave')menuRoute=''
  g=hit==='leave'?main:sprint.start(wx,main.city,hit==='boost')
  panel=g===main?'city':''
  fx.play('press',1,.55)
  music.tick(g,panel,0)
  return
 }
 if(hit==='home'||hit.planet==='open'){
  enterPlanet()
  if(hit==='home')renderer.gallery.pick({planet:'yard',direct:true},g)
  return
 }
 if(panel==='report'){
  travel(hit==='again'?g.tour:null)
  return
 }
 if(g.tour&&hit==='look'){
  travel(null)
  return
 }
 if(g.tour&&hit!=='jump')return
 if(panel==='city'){
  if(hit==='reload'||hit==='reset'){
   const fresh=hit==='reset'&&trial('A',0,0,0)
   if(fresh&&!replaceBad(wx,fresh)){
    changing=false
    try{wx.showToast?.({title:'未替换，请重新读取',icon:'none'})}catch(e){}
    return
   }
   main=g=fresh||load(wx,PREVIEW_START)
   if(!main.luck)main.luck=1+Math.floor(Math.random()*6)
   changing=false;selectedCity=null
   if(g.readIssue)try{wx.showToast?.({title:'仍无法读取，进度已保护',icon:'none'})}catch(e){}
   return
  }
  if(hit==='swap'||hit==='cancelSwap'){
   changing=hit==='swap';selectedCity=null;fx.play('press',1,.5);return
  }
  if(hit==='guard'){
   if(!guard)guard=require('./guard')(wx,ctx,screen,switchRun)
   guard.open();panel='guard';return
  }
  if(hit==='resumeCity'){
   depart(g)
   selectedCity=null;panel='';g.recovered=false
  }else if(hit==='startCity'){
   if(selectedCity===null)return
   changing=false;startRun(selectedCity);depart(g,true)
   selectedCity=null;panel='';saveRun()
  }else if(hit.startsWith('city')){
   const city=Number(hit.slice(4))
   if(!require('./city').active(city))return
   if(g.cityChosen)selectedCity=city
   else{g.city=city;g.cityChosen=1;depart(g,true);panel='';saveRun()}
  }else return
  fx.play('press',1,.6)
  if(!panel)menuRoute=''
  music.tick(g,panel,0)
  return
 }
 if(panel==='look'){
  if(hit.planet==='back'&&menuRoute==='planet'){
   renderer.gallery.personal.close();pause();return
  }
  if(hit==='closet'){closet.open(main);panel='closet';fx.play('press',1,.4);return}
  if(hit==='friends'){
   if(!friends)friends=require('./friends')(ctx,screen,fx)
   friends.open(g);panel='friends';return
  }
  if(hit.revisit!=null){
   const route=revisit.plan(main,hit.revisit)
   if(route){
    if(hit.fromPlanet)route.fromPlanet=true
    saveRun(true);travel(route)
   }
   return
  }
  if(hit==='continue'){photos.close();menuRoute=panel='';fx.play('press',1,.5)}
  else if(hit==='chooseCity'){panel='city';selectedCity=null}
  else if(hit==='favorite'){
   photos.favorite(main,()=>saveRun(true));fx.play('star',1,.42)
  }else if(hit==='typeName')renderer.gallery.personal.typeName(wx)
  else if(hit==='saveStyle'){
   if(renderer.gallery.personal.saveStyle(g,()=>saveRun(true)))fx.play('star',1,.49)
  }else if(hit==='saveName'){
   if(renderer.gallery.personal.saveName(g)){saveRun(true);fx.play('star',1,.45)}
  }else if(typeof hit==='object'){
   const song=renderer.gallery.pick(hit,g)
   if(Number.isInteger(song))music.action(song)
   if(hit.planet==='replay')fx.play('star',1,.34)
   if(hit.planet==='life')fx.play(['hello','sky','stars'].includes(hit.kind)?'star':'press',hit.kind==='hello'?1.14:1,.27)
   if(['open','select','card','choose','section','moment'].includes(hit.photo)||['expand','yard','leaveYard','souvenir','dress','swatch','resetStyle','tabStyle'].includes(hit.planet))fx.play('press',1,.4)
  }
  else if(typeof hit==='number'||hit==='music'||hit==='prevTrack'||hit==='nextTrack')music.action(hit)
  else fx.toggle(hit)
  music.tick(g,panel,0)
  return
 }
 if(hit==='pickCity'){menuRoute='';panel='city';selectedCity=null;changing=false;fx.play('press',1,.5);music.tick(g,panel,0);return}
 if(hit==='look'){menuRoute='';panel='look';renderer.gallery.open(g);music.tick(g,panel,0);return}
 if(hit==='reel'){renderer.summit.action(g);fx.play('press',1,.4);return}
 if(hit==='depart'){menuRoute='';changing=true;panel='city';selectedCity=null;music.tick(g,panel,0);return}
 if(hit==='restart'||hit==='revive'){
  fx.stop()
  pendingPress=null;retryTap={time:now,x:t.clientX,y:t.clientY}
  retry(g,hit==='revive',fx.play)
  saveRun(true)
  music.tick(g,panel,0)
  return
 }
 if(hit==='jump'){
  const preview=!g.crossing&&!g.daily&&!g.sprint&&renderer.glimpse.hit(g,t.clientX,t.clientY)
  if(preview==='button'){enterPlanet(true);return}
  const starStart=relay.select(g,t.clientX,t.clientY,screen)
  const choice=rail.pickMoon(g,screen.W,screen.H,screen.bottom,t.clientX,t.clientY)
  const railStart=!relay.enabled(g)&&rail.ready(g)&&rail.select(g,spaceway.sceneFor(g),screen.W,screen.H,t.clientX,t.clientY)
  startCharge(t.identifier,now,preview?{x:t.clientX,y:t.clientY}:null)
  if(starStart&&g.hold!==null){g.relayAim=true;g.guideActive=false}
  if((railStart||choice)&&g.hold!==null){
   g.remote=true;g.guideActive=false
   if(g.n===920)g.moonChoice=choice||rail.moonPad(g,spaceway.sceneFor(g),screen.W,screen.H,t.clientX,t.clientY)
   if(g.beam||choice)g.lightTap={x:t.clientX,y:t.clientY}
  }
  else if(choice===null&&g.hold!==null)g.lightTap={gap:true,x:t.clientX,y:t.clientY}
  else if(g.hold!==null&&!preview&&rail.canLight(g))rail.markLight(g,spaceway.sceneFor(g),screen.W,screen.H,t.clientX,t.clientY)
  else if(g.hold!==null&&!preview&&!starStart&&(rail.spring(g)||g.beam))rail.tapIsland(g,spaceway.sceneFor(g),screen.W,screen.H,t.clientX,t.clientY)
  if(g.hold!==null&&!preview&&rail.wave(g))rail.markWave(g,spaceway.sceneFor(g),screen.W,screen.H,t.clientX,t.clientY)
 }
}
function startCharge(id,now,tap){
  if(!spaceway.begin(g))return
  glimpseTap=tap
  if(g.daily&&g.daily.end===null)g.daily.end=now+45000
  if(g.sprint&&g.sprint.end===null){g.sprint.start=now;g.sprint.end=now+g.sprint.left}
  finger=id
  pressAt=now
  music.tick(g,panel,0)
  fx.press(spaceway.inFlightSegment(g),!!route[g.n].kind||spaceway.atFlightExit(g))
}
function touchEnd(e){
 if(pendingPress&&Array.from(e.changedTouches||[]).some(t=>t.identifier===pendingPress.id))pendingPress=null
 const t=Array.from(e.changedTouches||[]).find(t=>t.identifier===finger)
 if(finger===null||!t)return
 const elapsed=Date.now()-pressAt
 const tap=glimpseTap
 glimpseTap=null
 finger=null
 if(g.rift?.charging){rift.release(g,elapsed);return}
 fx.relax()
 // A hold that starts on the window still charges from the initial contact.
 if(tap&&elapsed<150&&Math.hypot(tap.x-t.clientX,tap.y-t.clientY)<16){
  spaceway.cancel(g)
  enterPlanet(true)
  return
 }
 if(g.sprint&&!g.sprint.boost){g.sprint.ms=elapsed;g.sprint.release=pressAt+elapsed+30000-g.sprint.end}
 trackFoot(t)
 spaceway.release(g,elapsed,fx.play)
 if(g===main&&!g.cityChosen&&g.phase==='air'){
  g.cityChosen=1
  depart(g,true)
 }
}
function touchCancel(e){
 pendingPress=null
 if(e?.changedTouches?.length&&!Array.from(e.changedTouches).some(t=>t.identifier===finger))return
 finger=null
 glimpseTap=null
 if(g.rift?.charging)g.rift=null
 spaceway.cancel(g)
 fx.relax()
}
function trackFoot(t){
 const k=g.footTap||g.lightTap
 if(k&&t&&Math.hypot(k.x-t.clientX,k.y-t.clientY)>26)k.moved=true
}
wx.onTouchMove?.(e=>{
 if(g.footTap||g.lightTap)trackFoot(Array.from(e.changedTouches||e.touches||[]).find(t=>t.identifier===finger))
})
wx.onTouchStart(touchStart)
wx.onTouchEnd(touchEnd)
wx.onTouchCancel(touchCancel)
function releaseCity(){
 require('./vista').release(ctx)
 renderer.releaseTiles()
}
function releaseGraphics(){
 lossFrame=-1
 menu.release()
 releaseCity()
 transitions=null
 require('./spaceway/saturn').release()
 fx.trim()
}
wx.onMemoryWarning?.(releaseGraphics)
wx.onHide(()=>{
 releaseGraphics()
 quietEcho()
 photos.cancel()
 photos.flush()
 hidden=true
 music.hide()
 touchCancel()
 if(panel==='friends')friends.hide()
 else if(panel!=='cityLab'&&!g.crossing&&!g.daily&&!g.sprint&&g.cityChosen)saveRun(true)
 fx.stop()
 if(animation!==null&&typeof cancelAnimationFrame==='function'){
  cancelAnimationFrame(animation)
  animation=null
 }
})
wx.onShow(()=>{
 if(!hidden)return
 hidden=false
 if(panel==='menu'||panel==='audio')lastPanel=null
 music.show()
 last=0
 if(animation===null)frame()
})
frame()
console.info(require('./edition').description+' · 预览起点 '+PREVIEW_START+' 阶')
