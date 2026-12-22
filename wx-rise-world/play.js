const {cities,station,nearby,stop,mapStop,stageAt}=require('./journey')
const atmosphere=require('./atmosphere')
const {sim,charge}=require('./sim'),renderer=require('./render')
const chainAwards={3:'初露锋芒',5:'稳如泰山',10:'势如破竹',15:'行云流水',20:'登峰造极',30:'出神入化',50:'超凡入圣',100:'天选筑塔师'}
const chainNotes={3:[523,659,784],5:[392,523,659,784],10:[523,659,784,1047],15:[392,494,587,784,988],20:[523,659,784,1047,1319],30:[392,523,659,784,1047,1319],50:[523,659,784,1047,1319,1568],100:[659,784,988,1319,1568,1976]}
const welcomeNotes=[[392,523,659],[392,494,587,784],[440,554,659,880],[392,523,659,784,1047],[330,440,554,659,880],[262,392,523,659,784],[220,330,440,659,988],[196,294,392,587,880,1175],[164,247,329,523,784,1047],[146,220,293,440,659,988],[130,196,261,392,587,880],[110,165,220,330,494,740],[98,147,196,294,440,659]]
module.exports=function play(R,screen,platform){
 const ui=renderer(screen),mem=platform.load()||{},earth=screen.earth
 const m={best:mem.best||0,high:mem.high||0,muted:!!mem.muted,time:0}
 m.farthest=mem.farthest||0
 m.canLocate=typeof platform.locate==='function'
 m.canOpenSetting=typeof platform.openSetting==='function'
 m.city=cities[mem.city]?mem.city:0
 let request=0
 let finger=null,start,last=null,acc=0,notch=0
 function save(){m.unsaved=platform.save({best:m.best,high:m.high,muted:m.muted,city:m.city,farthest:m.farthest})===false}
 function clock(){return typeof platform.now==='function'?platform.now():Date.now()}
 function refreshAtmosphere(){m.atmosphere=atmosphere.sample(m.city,clock(),m.weatherOverride)}
 function sound(f,v=.09,d=.13,delay=0,k=1){if(!m.muted)platform.note(f,v,d,delay,k)}
 function melody(notes,v=.082,d=.18,gap=.06){notes.forEach((hz,i)=>sound(hz,v,d,i*(d+gap),1.045))}
 function welcome(stage){
  platform.buzz('medium')
  melody(welcomeNotes[stage.id%welcomeNotes.length],.135,.24,.07)
  melody([stage.id%2?659:523,stage.id%3?988:1047,stage.id%2?1319:1568],.11,.18,.055)
 }
 function chainSound(n){melody(chainNotes[n]||[523,659,784],.088,.16,.045)}
 function collapseSound(){
  platform.buzz('heavy')
  sound(220,.24,.2,0,.48);sound(147,.25,.28,.08,.42);sound(98,.24,.38,.18,.36)
  sound(61,.25,.62,.3,.3);sound(38,.2,.82,.44,.25)
 }
 function reset(base=0){
  request++
  const stage=stageAt(base)
  Object.assign(m,{base,level:base,view:base,panel:'',intro:base>0,pending:false,suggestion:0,notice:'',locationDenied:false,landed:false,
   stage:stage.id,stageName:stage.name,stageWelcome:stage.welcome,stageUntil:base>0?0:0,stageFxUntil:0,stageFxAt:0,collapseFxUntil:0,collapseFxAt:0,chainMilestone:0})
  if(m.s)m.s.world.free()
  refreshAtmosphere()
  Object.assign(m,{s:sim(R,platform.seed),hold:false,q:0,msg:'',until:0,trail:[],saved:0,previous:m.best,
   pts:0,combo:0,maxCombo:0,streak:0,cam:0,since:2,burst:null,shake:0,record:false})
  finger=null;acc=0
 }
 function panel(name){
  request++
  m.panel=name;m.pending=false;m.notice='';m.suggestion=0;m.locationDenied=false
  pause()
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
  if(key==='mute'){m.muted=!m.muted;save();sound(580);return}
  if(m.s.phase!=='ready'&&m.s.phase!=='end')return
  if(key==='origin'||key==='look'||key==='route'||key==='consent')return panel(key)
  if(key==='close')return panel('')
  if(key==='locate'){panel('origin');locate();return}
  if(key==='setting'){
   if(!platform.openSetting)return
   m.notice='请在设置中开启位置信息…'
   platform.openSetting(ok=>{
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
   if(cities[city]){if(earth&&earth.active)earth.off();m.city=city;save();panel('')}
   return
  }
  if(key==='again')return reset(0)
  if(key==='resume')return reset(station(m.farthest))
 }
 function down(x,y,id,now){
  if(finger!==null)return
  platform.unlock()
  const key=ui.hit(x,y)
  if(key)return action(key)
  if(m.panel||m.s.phase!=='ready')return
  m.intro=false
  finger=id;start=now;m.hold=true;m.q=notch=0
  sound(187,.08,.12,0,1.52)
 }
 function chargeNow(now){
  m.q=charge(now-start)
  const n=Math.floor(15*m.q**1.19)
  if(n>notch){
   notch=n
   const f=235+438*m.q
   sound(f,.048+m.q*.032,.112,0,.75);sound(f*2.21,.022,.06,0,.88)
  }
 }
 function up(id,now){
  if(!m.hold||id!==finger)return
  finger=null;m.hold=false;chargeNow(now)
  if(now-start<145){m.msg='按住一会儿再松手';m.until=m.time+.85;m.q=0;return}
  m.trail=[];m.s.fire(m.q);sound(260,.096,.115,0,.41);platform.buzz('light')
 }
 function pause(){finger=null;m.hold=false;m.q=0;last=null;acc=0}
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
  const chainAward=chainAwards[s.score]
  if(stageChanged){
   m.stage=stage.id;m.stageName=stage.name;m.stageWelcome=stage.welcome;m.stageUntil=m.time+3.4;m.stageFxAt=m.time;m.stageFxUntil=m.time+3.4
   m.msg=stage.welcome
  }else if(chainAward){
   m.chainMilestone=s.score;m.msg=s.score+'连搭 · '+chainAward;m.until=m.time+1.8
  }
  if(m.level>m.farthest||(!m.base&&(s.score>m.best||m.pts>m.high))){
   m.farthest=Math.max(m.farthest,m.level)
   if(!m.base){m.best=Math.max(m.best,s.score);m.high=Math.max(m.high,m.pts)}
   save()
  }
  if(stageChanged)welcome(stage)
  else if(chainAward)chainSound(s.score)
  else{
   const notes=m.record?[523,659,784,1047,1319]:r.star?[659,988,1319]:r.rescue?[440,554,659,880]:r.perfect?[523,784]:[392]
   notes.forEach((hz,i)=>sound(hz*(r.star?1+.043*Math.min(m.combo,5):1+.04*Math.min(m.streak,6)),.088,.23,.059*i))
  }
 }
 function step(){
  const s=m.s,e=s.step()
  if(s.phase==='air'&&!s.impact){
   m.trail.push(s.active.b.translation());if(m.trail.length>25)m.trail.shift()
  }
  if(e==='launch'){sound(305,.12,.24,0,2.12);sound(156,.12,.112,0,.52)}
  if(e==='hit'){sound(157,.15,.16,0,.47);sound(312,.066,.1,.024,.46);m.shake=.075;platform.buzz('light')}
  if(e==='fall'){
   const collapse=s.reason==='塔倒了'
   if(collapse){collapseSound();m.collapseFxAt=m.time;m.collapseFxUntil=m.time+1.45}
   else {sound(173,.18,.55,0,.29);platform.buzz('medium');m.collapseFxAt=m.time;m.collapseFxUntil=m.time+.95}
   m.hold=false;finger=null;m.shake=collapse?.22:.12;m.until=0
  }
  if(e==='ok')success()
 }
 function frame(now){
  const dt=last==null?0:Math.min(.09,Math.max(0,(now-last)/1000))
  last=now;m.time+=dt
  if(m.panel){ui.draw(m);return}
  m.since+=dt
  m.view+=(m.level-m.view)*(1-Math.exp(-dt*6))
  if(m.level-m.view<.001)m.view=m.level
  if(m.hold)chargeNow(now)
  acc+=dt*(m.s.phase==='fall'?1.28:1.43)
  while(acc>=1/120){step();acc-=1/120}
  if(m.s.phase!=='fall'&&m.s.phase!=='end')m.cam+=(m.s.top()-m.cam)*(1-Math.exp(-dt*9))
  m.shake*=Math.exp(-dt*14)
  if(!m.atmosphere||m.atmosphereAt==null||clock()-m.atmosphereAt>30000){m.atmosphereAt=clock();refreshAtmosphere()}
  ui.draw(m)
 }
 reset(station(m.farthest))
 return {state:m,frame,down,up,pause,cancelLocation(){request++;m.pending=false}}
}
