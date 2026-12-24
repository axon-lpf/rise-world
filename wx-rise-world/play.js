const {cities,station,nearby,stop,mapStop,stageAt,planetName,encounterAt}=require('./journey')
const atmosphere=require('./atmosphere')
const weather=require('./weather')
const discoveries=require('./discoveries')
const sightings=require('./sightings')
const {sim,charge}=require('./sim'),renderer=require('./render')
const chainAwards={3:'初露锋芒',5:'稳如泰山',10:'势如破竹',15:'行云流水',20:'登峰造极',30:'出神入化',50:'超凡入圣',100:'天选筑塔师'}
const chainSteps=Object.keys(chainAwards).map(Number)
const scale=[0,2,4,7,9,12]
// A four-bar phrase. Each perfect landing advances one beat, including
// landings which also unlock a checkpoint or a new region.
const phrase=[0,4,7,9,7,4,2,-3,0,4,7,12,9,7,4,2]
const reviveGoals=[5,20]
const pitch=semitones=>2**(semitones/12)
// A visual reference for the first three throws only. Estimate where the
// falling brick crosses the top plane. Never feed this estimate to fire().
function releaseZone(s,level){
 if(level>=3)return null
 const {w,d}=s.shot,v=s.velocity(0,w),g=s.gravity
 const seconds=(v.y+Math.sqrt(v.y*v.y-2*g*(s.launchOffset+s.h/2)))/g
 const range=(s.velocity(1,w).x-v.x)*seconds
 const tip=s.score?s.pieces[s.score-1].b.translation().x:0
 // Aim mostly at the foundation. A large left overhang can block the
 // next brick on its way up. Allow slightly for sliding after contact.
 const aim=(d+tip*.38-v.x*seconds)/range
 return {start:Math.max(0,aim-.047),end:Math.min(1,aim+.043)}
}
const detentNotes=[-4,-2,0,2,3,5,7,8,9]
module.exports=function play(R,screen,platform){
 const ui=renderer(screen),mem=platform.load()||{},earth=screen.earth
 const m={best:mem.best||0,high:mem.high||0,muted:!!mem.muted,time:0}
 const preview=Number.isInteger(platform.preview)&&platform.preview>=0
 m.preview=preview
 m.sightings=sightings.read(preview?null:mem.sightings)
 m.newSky=null
 m.runHigh=Math.max(m.high,mem.runHigh||0)
 m.haptics=mem.haptics!==false
 m.canVibrate=!!platform.canVibrate
 m.farthest=mem.farthest||0
 m.planet=Number.isInteger(mem.planet)&&mem.planet>0&&mem.planet<10000?mem.planet:0
 m.canLocate=typeof platform.locate==='function'
 m.canOpenSetting=typeof platform.openSetting==='function'
 m.canWatchAd=typeof platform.watchAd==='function'
 m.adUsed=false;m.adPending=false;m.adNotice=''
 m.city=cities[mem.city]?mem.city:0
 let request=0,adAttempt=0
 const weatherClient=weather.client(platform.weather,city=>{
  if(city===cities[m.city][0])refreshAtmosphere()
 })
 let finger=null,start,last=null,acc=0,notch=0,stopTension=null
 let nextPaint=0
 function releaseTension(){
  if(typeof stopTension==='function')stopTension()
  stopTension=null
 }
 function save(){m.unsaved=platform.save({best:m.best,high:m.high,runHigh:m.runHigh,muted:m.muted,
  haptics:m.haptics,city:m.city,farthest:m.farthest,planet:m.planet,
  ...(!preview&&{sightings:{...m.sightings}})})===false}
 function paint(){
  const id=ui.draw(m)
  if(!id||m.s.phase==='end'||m.s.phase==='fall')return
  if(m.panel&&m.panel!=='look'&&m.panel!=='skyWatch')return
  const height=m.panel==='skyWatch'?m.watchHeight:m.level
  const entry=sightings.entries.find(e=>e.id===id)
  if(!entry||!sightings.eligible(entry,height))return
  if(m.sightings[id]){
   if(m.panel==='skyWatch'){
    m.repeatSky=id
    m.skyNoticeUntil=m.time+3.2
   }
   return
  }
  m.sightings[id]=height
  m.repeatSky=null
  m.newSky=id
  m.skyNoticeUntil=m.time+3.2
  if(!preview)save()
 }
 function unlockPlanet(){
  if(m.planet||m.farthest<1000)return
  m.planet=1+Math.floor(Math.random()*9999)
  save()
 }
 function clock(){return typeof platform.now==='function'?platform.now():Date.now()}
 function refreshAtmosphere(){
  m.atmosphereAt=clock()
  const current=weatherClient.current(m.city?cities[m.city][0]:null,m.atmosphereAt)
  m.atmosphere=atmosphere.sample(m.city,m.atmosphereAt,m.weatherOverride||current)
 }
 // A new press must work immediately, even during the reward tail.
 let focusUntil=0
 function sound(name,rate=1,level=1){
  if(m.muted||!platform.sfx)return
  if(m.time<focusUntil){
   if(['press','charge','tension'].includes(name))level*=.7
   if(['launch','wind','drift','hit'].includes(name))level*=.38
  }
  return platform.sfx(name,rate,level)
 }
 function highlight(name,duration,rate=1){
  sound(name,rate)
  if(!m.muted)focusUntil=m.time+duration
 }
 function silence(){releaseTension();focusUntil=0;if(platform.stopSound)platform.stopSound()}
 function buzz(strength){if(m.haptics&&platform.buzz)platform.buzz(strength)}
 function reset(base=0,revive=false,ad=false){
  request++
  m.skyNoticeUntil=0
  nextPaint=0
  silence()
  const stage=stageAt(base)
  m.replayUntil=base<m.farthest?m.farthest:0
  if(!revive){
   m.revives=0;m.earned=0;m.pts=0;m.built=0;m.adUsed=false
   m.skySeed=clock()>>>0
  }
  else if(ad)m.adUsed=true
  else m.revives--
  m.adPending=false;m.adNotice=''
  Object.assign(m,{gift:false,goal:reviveGoals[m.earned],eventAt:null,lookAt:null,discoveryAt:null,discoveryStep:null,routeAt:null,reviveAt:revive?m.time:null})
  Object.assign(m,{base,level:base,view:base,panel:'',intro:base>0,pending:false,suggestion:0,notice:'',locationDenied:false,landed:false,
   stage:stage.id,stageName:stage.name,stageWelcome:stage.welcome,stageFxUntil:0,stageFxAt:0,fallAt:0,pendingSlip:false,chainMilestone:0,chainTitle:''})
  if(m.s)m.s.world.free()
  refreshAtmosphere()
  Object.assign(m,{s:sim(R,platform.seed),hold:false,q:0,msg:'',until:0,trail:[],saved:0,previous:m.best,
   combo:0,maxCombo:0,streak:0,cam:0,since:2,burst:null,shake:0,record:false})
  m.guide=releaseZone(m.s,base)
  m.hitAt=null
  finger=null;acc=0;last=null
  if(revive){highlight('revive',1.14);buzz('light')}
 }
 function celebrate(stage){
  m.stage=stage.id;m.stageName=stage.name
  m.stageWelcome=stage.at===1000?'你的 '+planetName(m.planet)+' 诞生了':stage.welcome
  if(stage.at===60&&m.atmosphere.period.id==='night')m.stageWelcome='云层散开，月光洒下来了'
  m.eventAt=m.stageFxAt=m.time
  m.stageFxUntil=m.time+2.2
  buzz('medium')
  highlight(stage.at===3&&m.chainTitle?'arrival':stage.cue,stage.at===3?1.56:1.9,stagePitch(stage.at))
 }
 function stagePitch(at){
  const semitones={120:-2,150:2,180:3,200:-2,260:-4,300:0,400:4,500:2,600:-3,680:-2,750:-3,850:2,950:5}
  return pitch(semitones[at]||0)
 }
 function panel(name){
  request++
  m.panel=name;m.pending=false;m.notice='';m.suggestion=0;m.locationDenied=false
  pause()
  if(name==='look'){
   m.stageFxUntil=0;m.eventAt=null;m.lookAt=m.time
   const stage=stageAt(m.level),visit=encounterAt(m.level)
   const crossing=discoveries.crossing(m.level)
   if(crossing)sound(crossing.sound)
   else if(stage.cue&&(!visit||visit.at===stage.at))sound(stage.cue,stagePitch(stage.at))
  }
 }
 function selectChapter(page){
  m.mapPage=page
  const unlocked=discoveries.progress(m.farthest,page)
  m.mapSelection=unlocked?unlocked-1:undefined
 }
 function locate(){
  if(m.pending)return
  const token=++request
  m.notice='正在获取位置…';m.pending=true;m.locationDenied=false
  function finish(value,error){
   if(token!==request)return
   request++
   m.pending=false
   const reason=String(error&&error.errMsg||'')
   const privacyError=/privacy/i.test(reason)
   const deniedError=!privacyError&&/auth deny|no permission|authorize|permission/i.test(reason)
   if(privacyError)m.notice='隐私授权未完成，请确认后台隐私指引已更新后重试'
   else if(deniedError){
    m.locationDenied=true
    m.notice='请在右上角“…”→设置中开启位置信息后重试'
   }
   if(earth){
    if(value&&earth.start(value.latitude,value.longitude,'附近',value.accuracy)){m.locationDenied=false;panel('');return}
    if(privacyError||deniedError)return
    if(/not supported|not exist/i.test(reason))m.notice='当前设备暂不支持附近定位，可先用上海示例'
    else if(/timeout/i.test(reason))m.notice='定位超时，请检查网络后重试'
    else m.notice=value?'当前位置超出卫星服务范围':'未获取位置，可手动选择主题（可重试）'
    return
   }
   if(privacyError||deniedError)return
   m.suggestion=value?nearby(value.latitude,value.longitude):0
   m.notice=m.suggestion?'附近有「'+cities[m.suggestion][0]+'」主题，请点选':value?'周边暂无主题，可手动选择':'暂时无法定位，可手动选择'
  }
  if(!platform.locate)return finish()
  try{platform.locate(finish)}catch(e){finish()}
 }
 function action(key){
  nextPaint=0
  if(m.adPending){
   if(!['cancelAd','again','restart','look'].includes(key))return
   adAttempt++;m.adPending=false;m.adNotice='已取消，可免费重开'
   if(platform.watchAd.cancel)platform.watchAd.cancel()
   if(key==='cancelAd')return
  }
  if(key==='mute'){m.muted=!m.muted;save();if(m.muted)silence();else sound('land');return}
  if(key==='haptics'&&m.canVibrate){m.haptics=!m.haptics;save();if(m.haptics)buzz('light');return}
  if(m.s.phase!=='ready'&&m.s.phase!=='end')return
  if(key==='origin'||key==='look'||key==='route'||key==='consent')return panel(key)
  if(key==='originLook')return panel('originLook')
  if(key==='backLook')return panel('look')
  if(key==='starMap'){
   selectChapter(discoveries.pageFor(m.level>=200?m.level:m.farthest))
   return panel('starMap')
  }
  if(key==='skyAlbum'){
   if(m.panel==='route')selectChapter(discoveries.pageFor(m.level>=200?m.level:m.farthest))
   m.newSky=m.repeatSky=null
   return panel('skyAlbum')
  }
  if(key==='skyWatch'&&m.farthest>=300){
   // Past the route, the player can still watch a live sky without
   // resetting the run, jumping to a checkpoint or replaying a reward.
   m.watchHeight=sightings.station(m.level,m.farthest)
   m.lookAt=m.time
   return panel('skyWatch')
  }
  if(key.startsWith('showSky-')){
   const entry=sightings.entries.find(e=>e.id===key.slice(8))
   if(!entry||!m.sightings[entry.id])return
   m.skyShow=entry.id
   m.lookAt=m.time
   panel('skyShow')
   sound(entry.sound,1,.73)
   return
  }
  if(key.startsWith('mapPage')){
   const page=Number(key.slice(7))
   if(Number.isInteger(page)&&discoveries.chapters[page])selectChapter(page)
   return
  }
  if(key==='returnMap')return panel('starMap')
  if(key==='replayNode'){
   const node=discoveries.chapters[m.mapPage].nodes[m.mapSelection]
   if(!node||node.at>m.farthest)return
   panel('skyReplay')
   m.lookAt=m.time
   sound(node.sound)
   return
  }
  if(key==='backRoute')return panel('route')
  if(key.startsWith('mapNode')){
   const i=Number(key.slice(7))
   if(Number.isInteger(i)&&i>=0&&i<discoveries.progress(m.farthest,m.mapPage))m.mapSelection=i
   return
  }
  if(key==='close')return panel('')
  if(key==='locate'){panel('origin');locate();return}
  if(key==='setting'){
   if(!platform.openSetting||m.pending)return
   const token=++request
   m.pending=true
   m.notice='请在设置中开启位置信息…'
   platform.openSetting(ok=>{
    if(token!==request)return
    m.pending=false
    if(ok){m.notice='已开启位置权限，正在重新获取…';locate()}
    else m.notice='还没有开启位置信息，可继续使用上海示例'
   })
   return
  }
  if(key==='demo'&&earth){
   panel('')
   earth.start(31.24158,121.49758,'上海示例')
   return
  }
  if(key==='retry'&&earth){
   if(earth.retry&&earth.retry()){m.notice='正在重新加载地图…';panel('');return}
   m.notice='无法重新加载地图，可先使用上海示例';return
  }
  if(key==='off'&&earth){earth.off();panel('');return}
  if(key.startsWith('city')){
   const city=Number(key.slice(4))
   if(cities[city]){if(earth&&earth.active)earth.off();m.city=city;refreshAtmosphere();save();panel('')}
   return
  }
  if(key==='again')return reset(0)
  if(key==='resume')return reset(station(m.farthest))
  if(key==='restart'&&m.s.phase==='end'&&m.level>=3)return reset(station(m.level))
  if(key==='revive'&&m.s.phase==='end'&&m.revives>0)return reset(station(m.level),true)
  if(key==='adRevive'&&m.s.phase==='end'&&m.level>=3&&m.pts>0&&!m.revives&&m.canWatchAd&&!m.adUsed){
   const ended=m.s,token=++adAttempt
   m.adPending=true;m.adNotice='正在加载视频…'
   function finish(ok){
    if(m.s!==ended||!m.adPending||adAttempt!==token)return
    nextPaint=0
    m.adPending=false
    if(ok===true&&m.s.phase==='end'&&!m.revives&&!m.adUsed)return reset(station(m.level),true,true)
    m.adNotice='未完成视频，可直接开新局'
   }
   try{Promise.resolve(platform.watchAd()).then(finish,()=>finish(false))}catch(e){finish(false)}
   return
  }
 }
 function down(x,y,id,now){
  if(finger!==null)return
  platform.unlock()
  const key=ui.hit(x,y)
  if(key)return action(key)
  if(m.panel||m.s.phase!=='ready')return
  m.intro=false
  // Keep rewards legible while charging the next brick. Clear before flight.
  if(!m.chainTitle&&m.streak<2)m.until=0
  finger=id;start=now;m.hold=true;m.q=notch=0
  m.pressAt=m.tickAt=m.time
  sound('press',.94)
  stopTension=sound('tension',1,.62)
 }
 function chargeNow(now){
  m.q=charge(now-start)
  // Short detents get closer together as the spring loads. Never replay
  // missed ticks after a slow frame, or repeat while held at full power.
  const n=Math.floor(9*Math.pow(m.q,1.1))
  if(n>notch){
   notch=n;m.tickAt=m.time
   sound('charge',pitch(detentNotes[n-1]),.65+.33*m.q)
  }
 }
 function up(id,now){
  if(!m.hold||id!==finger)return
  finger=null;m.hold=false;releaseTension()
  m.q=charge(now-start)
  if(now-start<145){m.msg='按住一会儿再松手';m.until=m.time+.85;m.q=0;return}
  m.stageFxUntil=0;m.until=0
  m.trail=[];m.hitAt=null;m.s.fire(m.q)
  sound('snap',.82+.36*m.q,.8+.2*Math.sqrt(m.q))
  buzz('light')
 }
 function pause(){silence();finger=null;m.hold=false;m.pendingSlip=false;m.q=0;last=null;acc=0;nextPaint=0}
 function success(){
  const s=m.s,r=s.last
  if(r.rescue)m.saved++
  if(r.offered)m.combo=r.star?m.combo+1:0
  m.streak=r.perfect?m.streak+1:0
  m.maxCombo=Math.max(m.maxCombo,m.combo)
  const bonus=r.star?Math.min(5,m.combo)*2:0
  const gain=1+bonus
  m.pts+=gain
  m.msg=r.star?(m.combo>1?'连星 × '+m.combo:'摘星')+'  +'+gain:r.rescue?'救回来了！':r.perfect?(m.streak>1?'连续完美 × '+m.streak:'完美！'):'接住了'
  m.burst={x:r.x,y:r.y,star:r.star,perfect:r.perfect||r.rescue}
  m.until=m.time+.74;m.since=0;m.q=0
  m.level=m.base+s.score
  m.guide=releaseZone(s,m.level)
  m.landed=station(m.level)===m.level
  m.record=!m.base&&m.previous>0&&s.score===m.previous+1
  if(m.record)m.msg='新高度！  '+s.score+' 块'
  if(m.landed)m.msg='观景台 · '+m.level+' 块'
  if(m.level<=10){
   const scene=earth&&earth.active?mapStop(m.level):stop(m.level)
   m.msg=scene[2]+(m.landed?' · 已到站':'')
  }
  if(m.level===100)m.msg='你抵达了太空边缘！'
  if(m.landed||m.level<=10)m.until=m.time+1.3
  const stage=stageAt(m.level),stageChanged=stage.id!==m.stage
  const visit=encounterAt(m.level)
  if(visit&&visit.at===m.level&&!stageChanged)m.eventAt=m.time
  if(m.level>m.farthest&&discoveries.chapters.some(ch=>ch.end===m.level))m.routeAt=m.time
  const discovery=m.level>m.farthest&&discoveries.at(m.level)
  const chainAward=chainAwards[s.score]||(s.score>100&&s.score%50===0?'星海筑塔师':'')
  // A run survives a revive. Streak and physics restart at the checkpoint.
  m.built++
  m.gift=m.built===m.goal
  if(m.gift){
   m.revives++
   m.goal=reviveGoals[++m.earned]
  }
  m.chainTitle=chainAward?s.score+' 连搭 · '+chainAward:''
  if(m.gift)m.chainTitle='累计 '+m.built+' 块 · 复活 +1'
  if(chainAward)m.chainMilestone=s.score
  if(!stageChanged&&(m.gift||chainAward)){
   m.msg=m.chainTitle;m.until=m.time+1.8
  }else if(!stageChanged&&m.streak>1){m.msg='连续完美 × '+m.streak;m.until=m.time+1.1}
  if(m.level>m.farthest||m.pts>m.runHigh||(!m.base&&(s.score>m.best||m.pts>m.high))){
   m.farthest=Math.max(m.farthest,m.level)
   m.runHigh=Math.max(m.runHigh,m.pts)
   if(!m.base){m.best=Math.max(m.best,s.score);m.high=Math.max(m.high,m.pts)}
   save()
  }
  unlockPlanet()
  if(discovery){
   m.discoveryAt=m.time;m.discoveryStep=discovery.at
   if(!stageChanged&&!m.gift&&!chainAward)m.until=m.time+1.5
  }
  const accent=stageChanged||discovery||m.gift||chainAward||m.record||r.star||r.rescue
  if(r.perfect&&!(stageChanged&&stage.at===100)){
   // Ease off the repeated chime over the second half of a long phrase.
   // Keep the spring, impact transient and milestone accents unchanged.
   const volume=1-.02*Math.min(8,Math.max(0,m.streak-8))
   sound('perfect',pitch(phrase[(m.streak-1)%phrase.length]),accent ? .24 : volume)
  }
  if(!stageChanged)buzz(m.gift?'medium':'light')
  // Only one fanfare per landing. A stage subsumes simultaneous bonuses.
  if(stageChanged)celebrate(stage)
  else if(discovery&&!m.gift)highlight(discovery.sound,.85)
  else if(m.gift)highlight('gift',1.04)
  else if(chainAward)sound('chain',pitch(s.score>100?scale[(s.score/50)%scale.length]-4:chainSteps.indexOf(s.score)-2))
  else if(m.record)sound('record')
  else if(r.star)sound('star',pitch(Math.min(5,m.combo)))
  else if(r.rescue)sound('rescue')
  else if(!r.perfect)sound('land',pitch([0,2,-3,4][s.score%4]))
 }
 function step(){
  const s=m.s,e=s.step()
  if(s.phase==='air'&&!s.impact){
   m.trail.push(s.active.b.translation());if(m.trail.length>25)m.trail.shift()
  }
  if(e==='launch')sound(m.level>=100?'drift':m.level>=30?'wind':'launch',.88+.24*s.shot.q,.83)
  if(e==='hit'){sound('hit',2.5/s.shot.w,.79);m.shake=.063;m.hitAt=m.time}
  if(e==='fall'){
   const collapse=s.reason==='塔倒了'
   silence()
   // Give a slipping block a few physics steps to reveal a collapse, so
   // closely spaced events don't trigger two haptics and cut off a clip.
   m.pendingSlip=s.reason.includes('滑落')
   if(!m.pendingSlip){
    const crash=s.score>=10?'collapseTall':'collapse'
    sound(collapse?crash:s.reason==='力气小了'?'short':s.reason==='飞过头了'?'over':'slip')
    buzz(collapse?'heavy':'light')
   }
   m.fallAt=m.time;m.stageFxUntil=0;m.eventAt=null;m.reviveAt=null;m.discoveryAt=null
   m.hold=false;finger=null;m.shake=collapse?.22:.12;m.until=0
  }
  if(e==='ok')success()
 }
 function frame(now){
  const dt=last==null?0:Math.min(.09,Math.max(0,(now-last)/1000))
  last=now;m.time+=dt
  if(Math.abs(clock()-m.atmosphereAt)>=30000)refreshAtmosphere()
  // The tower is stopped here. Keep the sky drifting behind menus without
  // redrawing the whole game on every display refresh. Inputs bypass the cap.
  const resting=m.panel?m.panel==='route'||m.panel==='starMap'||m.panel==='skyAlbum':m.s.phase==='end'
  if(resting&&m.time<nextPaint)return
  nextPaint=resting?m.time+.1:0
  if(m.panel||resting){paint();return}
  m.since+=dt
  m.view+=(m.level-m.view)*(1-Math.exp(-dt*6))
  if(m.level-m.view<.001)m.view=m.level
  if(m.hold)chargeNow(now)
  acc+=dt*(m.s.phase==='fall'?1.28:1.43)
  while(acc>=1/120){step();acc-=1/120}
  if(m.pendingSlip&&m.time-m.fallAt>=.075){
   m.pendingSlip=false;sound('slip');buzz('light')
  }
  if(m.s.phase!=='fall'&&m.s.phase!=='end')m.cam+=(m.s.top()-m.cam)*(1-Math.exp(-dt*9))
  m.shake*=Math.exp(-dt*14)
  paint()
 }
 if(preview)m.farthest=Math.max(m.farthest,platform.preview)
 unlockPlanet()
 reset(preview?platform.preview:station(m.farthest))
 if(preview&&m.level>0&&stageAt(m.level).at===m.level){
  platform.unlock();celebrate(stageAt(m.level))
 }
 if(preview&&discoveries.at(m.level)){
  m.discoveryAt=m.time;m.discoveryStep=m.level
  if(stageAt(m.level).at!==m.level){
   platform.unlock();highlight(discoveries.at(m.level).sound,.85)
  }
 }
 return {state:m,frame,down,up,pause,cancelLocation(){request++;m.pending=false}}
}
