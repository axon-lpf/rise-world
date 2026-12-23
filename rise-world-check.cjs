const assert=require('node:assert/strict'),fs=require('fs'),path=require('path')
global.WXWebAssembly={instantiate:(p,i)=>WebAssembly.instantiate(fs.readFileSync(path.join(__dirname,'wx-rise-world',p)),i)}
const R=require('./wx-rise-world/rapier'),play=require('./wx-rise-world/play')
const {height,horizon,station,nearby,stop,mapStop,stageAt}=require('./wx-rise-world/journey')
const {charge}=require('./wx-rise-world/sim')
function mock(){
 const noop=()=>{}
 const ctx={createLinearGradient:()=>({addColorStop:noop})}
 for(const method of ['arcTo','scale','save','restore','translate','rotate','fillText','beginPath','fill','moveTo','lineTo','arc','stroke','fillRect','clip','ellipse','bezierCurveTo','closePath'])ctx[method]=noop
 return ctx
}
const screen={ctx:mock(),W:360,H:720,safe:12,bottom:8}
function setup(seed,mem={},extra={}){
 let now=0
 const {screen:screenOverride,...platformExtra}=extra
 const sounds=[],buzzes=[]
 const g=play(R,screenOverride||screen,{seed,load:()=>mem,save:r=>Object.assign(mem,r),sfx:(name,rate,volume)=>sounds.push([now,name,rate,volume]),buzz:v=>buzzes.push(v),unlock(){},...platformExtra})
 function frame(ms=16){const until=now+ms;while(now<until)g.frame(now=Math.min(until,now+16))}
 g.frame(0)
 function tap(x,y){g.down(x,y,1,now);g.up(1,now);frame()}
 function shoot(ms,onHold){
  const s=g.state.s
  assert.equal(s.phase,'ready')
  if(ms==null){
   ms=150
   while(ms<1380&&s.velocity(charge(ms),s.shot.w).x*1.2<s.shot.d)ms+=2
  }
  g.down(180,660,1,now);frame(ms)
  if(onHold)onHold()
  g.up(1,now)
  const t=now
  while(now-t<4000&&!['ready','end'].includes(s.phase))frame()
  assert(['ready','end'].includes(s.phase),'no shot result')
  return now-t
 }
 return {m:g.state,frame,tap,shoot,sounds,buzzes,game:g,close(){g.state.s.world.free()}}
}
R.init().then(()=>{
 assert.equal(horizon(3),6.2);assert.equal(horizon(100),1133.2);assert.equal(horizon(110),null)
 assert.equal(mapStop(1)[2],'第一排楼房出现');assert.equal(mapStop(10)[2],'第一处城市地标')
 assert.equal(stageAt(3).name,'屋檐之上');assert.equal(stageAt(200).name,'火星赤境');assert.equal(stageAt(500).name,'天王星')
 assert(!stageAt(3).name.includes('重天'));assert(!stageAt(200).name.includes('重天'))
 assert.deepEqual([0,1,2,3,5,8,10,15,20,30,40,50,60,70,80,100,110].map(height),
 ['0 米','1 米','2 米','3 米','5 米','8 米','12 米','25 米','50 米','150 米','500 米','1.5 公里','5 公里','12 公里','35 公里','100 公里','星际旅程'])
 assert.equal(nearby(31.2,121.49),1);assert.equal(nearby(1,4),0)
 for(const [seed,seq] of [[4,[678,854,508,828,478,894,454,910]],[4,[653,900,396,815,360,1013,518,807,525]],[16,[773,766,452,751,469,1063,529,1146]],[6,[775,818,588,1039,640,976,652,1125]]]){
  const q=setup(seed);let ms
  for(const t of seq){q.frame(300);ms=q.shoot(t)}
  assert.equal(q.m.s.score,seq.length);assert(ms<3000)
  console.log('replay',seed,seq.length,ms)
  q.close()
 }
 // Recorded input timings cover both immediate toppling and the second
 // impact when a falling brick pushes an otherwise balanced stack over.
 for(const [seed,seq,result,cue] of [
  [1,[150],'力气小了','short'],[1,[1380],'飞过头了','over'],
  [1,[294],'左边滑落','slip'],[1,[870],'右边滑落','slip'],
  [4,[860,1024],'塔倒了','collapse'],
  [3,[828,1024,804,1080,724,1028],'塔倒了','collapse']
 ]){
  const q=setup(seed)
  for(const ms of seq){q.frame(300);q.shoot(ms)}
  assert.equal(q.m.s.reason,result)
  assert.deepEqual(q.sounds.map(e=>e[1]).filter(n=>['short','over','slip','collapse'].includes(n)),[cue])
  assert.equal(q.buzzes.filter(v=>v==='heavy').length,cue==='collapse'?1:0)
  q.close()
 }
 const muted=setup(4,{muted:true})
 for(const ms of [860,1024]){muted.frame(300);muted.shoot(ms)}
 assert.equal(muted.m.s.reason,'塔倒了')
 assert.deepEqual(muted.sounds,[]);muted.close()
 let stops=0
 const q=setup(4,{}, {stopSound(){stops++}})
 for(const ms of [678,854,508]){q.frame(300);q.shoot(ms)}
 assert.equal(q.m.chainMilestone,3);assert.equal(q.sounds.at(-1)[1],'arrival')
 // Release and landing are distinct. Third landing celebrates just once.
 assert.deepEqual(q.buzzes,['light','light','light','light','light','medium'])
 assert(q.m.stageFxUntil>q.m.time)
 const beforeMute=stops
 q.tap(30,36);assert(q.m.muted);assert.equal(stops,beforeMute+1)
 const afterMute=q.sounds.length
 q.frame(300);q.shoot(828,()=>assert(q.m.hold&&q.m.stageFxUntil>q.m.time))
 assert.equal(q.sounds.length,afterMute)
 assert.equal(q.m.stageFxUntil,0)
 q.tap(30,36);q.frame(300);q.shoot(478)
 assert.equal(q.sounds.at(-1)[1],'gift');assert.equal(q.m.chainMilestone,5)
 assert.equal(q.m.revives,1);assert.equal(q.m.goal,20)
 q.game.down(180,660,2,20000);q.game.pause();q.game.up(2,20900);q.frame()
 assert(!q.m.hold);assert.equal(q.m.s.phase,'ready');q.close()
 const mem={}
 let callback
 const {m,tap,frame,shoot,close}=setup(73,mem,{locate:cb=>{callback=cb}})
 tap(89,36);assert.equal(m.panel,'origin')
 tap(180,485);assert.equal(m.panel,'consent')
 tap(180,424);assert(m.pending);callback({latitude:31.22,longitude:121.46});frame()
 assert.equal(m.suggestion,1);tap(250,274);assert.equal(mem.city,1)
 assert(!JSON.stringify(mem).includes('31.22'))
 assert.equal(m.atmosphere.weather.id,require('./wx-rise-world/atmosphere').sample(1,m.atmosphereAt).weather.id)
 tap(89,36);tap(180,485);tap(180,424);tap(180,528)
 callback({latitude:23.13,longitude:113.26});frame()
 assert.equal(m.suggestion,0);assert.equal(m.panel,'')
 let deniedCallback,settingDone,opened=0
 const denied=setup(73,{}, {locate:cb=>{deniedCallback=cb},openSetting(done){opened++;settingDone=done}})
 denied.tap(89,36);denied.tap(180,485);denied.tap(180,424)
 deniedCallback(null,{errMsg:'authorize:fail auth deny'});denied.frame()
 assert.equal(denied.m.locationDenied,true)
 assert.match(denied.m.notice,/右上角.*设置.*位置信息/)
 assert.equal(denied.m.canOpenSetting,true)
 denied.tap(110,485);assert.equal(opened,1);settingDone(true);assert(denied.m.pending)
 deniedCallback({latitude:31.22,longitude:121.46});denied.frame();assert.equal(denied.m.locationDenied,false)
 denied.close()
 const cancel=setup(73,{}, {locate:cb=>{deniedCallback=cb},openSetting:done=>{settingDone=done}})
 cancel.tap(89,36);cancel.tap(180,485);cancel.tap(180,424)
 deniedCallback(null,{errMsg:'authorize:fail auth deny'});cancel.frame()
 cancel.tap(110,485);cancel.tap(180,528);settingDone(true);cancel.frame()
 assert(!cancel.m.pending);assert.equal(cancel.m.panel,'');cancel.close()
 for(let j=1;j<=7;j++){
  frame(300);shoot();assert.equal(m.level,j)
  if(j===3){
   tap(217,36);assert.equal(m.panel,'look')
   const pos=m.s.pieces[2].b.translation().x;frame(3000)
   assert.equal(m.s.pieces[2].b.translation().x,pos)
   tap(180,659);assert.equal(m.panel,'');assert(!m.hold)
  }
 }
 assert.equal(mem.best,7);assert.equal(mem.farthest,7)
 frame(300);shoot(150);assert.equal(m.s.phase,'end')
 tap(246,484);assert.equal(m.panel,'look')
 tap(180,659);assert.equal(m.panel,'');assert.equal(m.s.phase,'end')
 const atFailure=m.pts
 assert.equal(m.revives,1)
 tap(180,433);assert.equal(m.base,5);assert.equal(m.s.score,0)
 assert.equal(m.pts,atFailure);assert.equal(m.revives,0);assert.equal(m.earned,1)
 frame(300);shoot();assert.equal(m.level,6);assert.equal(mem.farthest,7);assert.equal(mem.best,7)
 tap(156,36);assert.equal(m.panel,'route');tap(180,460)
 assert.equal(m.base,0);assert.equal(m.level,0)
 close()
 const next=setup(73,mem);assert.equal(next.m.base,5);assert.equal(next.m.city,1);next.close()
 const welcome=setup(73,{farthest:3})
 for(let i=0;i<7;i++){welcome.frame(300);welcome.shoot()}
 assert.equal(welcome.m.level,10)
 assert.equal(welcome.sounds.at(-1)[1],'flock')
 assert.equal(welcome.m.chainTitle,'')
 welcome.close()
 for(const base of [0,3,...Array.from({length:29},(_,i)=>5+i*5),195,295,495,995,1995,4995]){
  const data={farthest:base,best:7}
  const q=setup(73,data)
  for(let j=0;j<5;j++){q.frame(300);q.shoot()}
  assert.equal(q.m.level,base+5)
  assert.equal(station(data.farthest),station(base+5))
  assert.equal(data.best,7)
  if(stageAt(base+5).at===base+5){
   assert.equal(q.sounds.at(-1)[1],stageAt(base+5).cue)
   assert.equal(q.m.revives,1)
   assert.equal(q.m.stageName,stageAt(base+5).name)
  }
  q.close()
 }
 // A revived challenge keeps its points. A fresh checkpoint run does not.
 function stack(q,n){
  for(let j=0;j<n;j++){q.frame(300);q.shoot();assert.equal(q.m.s.phase,'ready','shot '+j)}
 }
 function fail(q){q.frame(300);q.shoot(150);assert.equal(q.m.s.phase,'end')}
 // A sixth-shot collapse must leave five saved courses below the cap.
 // Only the next new brick should participate in physics after revival.
 const tower=setup(3)
 for(const ms of [828,1024,804,1080,724,1028]){tower.frame(300);tower.shoot(ms)}
 assert.equal(tower.m.s.reason,'塔倒了')
 assert.equal(tower.m.level,5);assert.equal(tower.m.revives,1)
 tower.tap(180,433)
 assert.equal(tower.m.base,5);assert.equal(tower.m.s.pieces.length,0)
 assert.equal(tower.m.pts,7);assert.equal(tower.m.revives,0)
 const drawTower=require('./wx-rise-world/render')
 function checkLift(saved){
  for(const [W,H,safe,bottom] of [[320,568,20,0],[360,720,24,8],[375,812,44,34],[430,932,59,34]]){
   const ctx=mock(),rects=[]
   let right,top
   ctx.beginPath=()=>{right=null}
   ctx.arcTo=(x,y,x2,y2)=>{if(right===null){right=x;top=y}}
   ctx.fill=()=>{if(right!==null)rects.push({right,top,color:ctx.fillStyle})}
   drawTower({ctx,W,H,safe,bottom}).draw(tower.m)
   const feet=rects.filter(r=>r.color==='#16364c'&&r.top>H*.6&&r.top<H-bottom-79)
   const foot=feet.at(-1)
   assert(foot&&foot.right>W*.71&&foot.top<H-bottom-100,'tower clears charge control')
   assert(feet.some(r=>r.right<W*.6&&Math.abs(r.top-foot.top)<.01),'spring and tower are level')
   const rows=rects.filter(r=>r.color==='#14385a39')
   assert.equal(rows.length,saved)
   assert(rows.every(r=>r.top<foot.top))
  }
 }
 checkLift(5)
 tower.frame(300);tower.shoot(660);tower.frame(700)
 assert.equal(tower.m.level,6);assert.equal(tower.m.s.pieces.length,1)
 checkLift(5)
 tower.close()
 let skyClock=12345
 const life=setup(73,{farthest:200},{now:()=>skyClock})
 life.tap(156,36);life.tap(180,460)
 const originalSky=life.m.skySeed
 skyClock+=10000
 stack(life,5);assert.equal(life.m.revives,1)
 fail(life);life.tap(180,433)
 assert.equal(life.m.skySeed,originalSky)
 assert.equal(life.m.base,5);assert.equal(life.m.farthest,200)
 assert.equal(life.m.goal-life.m.built,15)
 assert.equal(life.sounds.at(-1)[1],'revive')
 stack(life,5);assert.equal(life.m.revives,0)
 assert.equal(life.m.built,10);assert.equal(life.m.goal-life.m.built,10)
 fail(life);life.tap(180,433)
 assert.equal(life.m.level,10);assert.equal(life.m.built,0);assert.equal(life.m.farthest,200)
 assert.notEqual(life.m.skySeed,originalSky)
 fail(life);life.tap(114,484)
 assert.equal(life.m.level,0);assert.equal(life.m.pts,0);assert.equal(life.m.earned,0)
 life.close()
 // The second reward may fall on a non-chain brick after a revive.
 const saved={high:1}
 const carry=setup(73,saved)
 stack(carry,19)
 assert.equal(carry.m.goal-carry.m.built,1)
 const ground=carry.m.pts
 fail(carry);carry.tap(180,433)
 assert.equal(carry.m.level,15);assert.equal(carry.m.built,19)
 assert.equal(carry.m.pts,ground);assert.equal(carry.m.revives,0)
 stack(carry,1)
 assert.equal(carry.m.s.score,1);assert.equal(carry.m.built,20)
 assert.equal(carry.m.revives,1);assert.equal(carry.m.goal,undefined)
 assert.match(carry.m.msg,/累计 20/);assert.equal(carry.sounds.at(-1)[1],'gift')
 assert.equal(saved.high,ground);assert.equal(saved.runHigh,ground+1)
 assert(carry.sounds.some(s=>s[1]==='launch'&&s[3]<.5))
 carry.tap(217,36);carry.frame(600);carry.tap(180,659)
 fail(carry);carry.tap(180,433)
 stack(carry,5);assert.equal(carry.m.built,25);assert.equal(carry.m.earned,2)
 assert.equal(carry.m.revives,0);assert.equal(carry.m.goal,undefined)
 carry.close()
 const fresh=setup(73,saved)
 assert.equal(fresh.m.built,0);assert.equal(fresh.m.runHigh,saved.runHigh)
 assert.equal(fresh.m.pts,0);assert.equal(fresh.m.revives,0)
 fresh.close()
 const highCrash=setup(4,{farthest:200})
 for(const ms of [860,1024]){highCrash.frame(300);highCrash.shoot(ms)}
 assert.equal(highCrash.sounds.at(-1)[1],'collapse')
 assert.deepEqual(highCrash.buzzes,['light','light','light','heavy'])
 highCrash.close()
 const long=setup(73)
 stack(long,20);assert.equal(long.m.revives,2);assert.equal(long.m.goal,undefined)
 const notes=long.sounds.filter(s=>s[1]==='perfect').map(s=>Math.round(12*Math.log2(s[2])))
 assert.deepEqual(notes.slice(0,4),[0,4,7,9])
 const bank=long.m.pts
 for(const left of [1,0]){
  fail(long);long.tap(180,433)
  assert.equal(long.m.base,20);assert.equal(long.m.pts,bank)
  assert.equal(long.m.revives,left);assert.equal(long.m.streak,0)
 }
 long.close()
 const quiet=setup(73,{muted:true})
 stack(quiet,5);fail(quiet)
 quiet.tap(246,484);quiet.tap(180,659);quiet.tap(180,433)
 assert.equal(quiet.m.revives,0);assert.equal(quiet.m.level,5)
 assert.deepEqual(quiet.sounds,[]);quiet.close()
 const veteran={farthest:995}
 const birth=setup(73,veteran)
 stack(birth,5);assert(veteran.planet>0);const planet=veteran.planet
 birth.close()
 const unlock=setup(73,veteran)
 assert.equal(unlock.m.planet,planet);assert.equal(unlock.m.level,1000)
 assert.equal(unlock.m.revives,0);assert.equal(unlock.sounds.length,0)
 unlock.tap(217,36);assert.equal(unlock.sounds.at(-1)[1],'birth')
 unlock.tap(180,659);assert.equal(unlock.m.revives,0);unlock.close()
 for(const h of [3,10,30,60,100,150,200,300,500,1000,2000,5000]){
  const q=setup(73,{farthest:h},{preview:h})
  assert.equal(q.sounds.at(-1)[1],stageAt(h).cue)
  assert.equal(q.m.level,h);assert.equal(q.m.revives,0)
  q.frame(3950);assert.equal(q.m.s.score,0)
  q.close()
 }
 const render=require('./wx-rise-world/render')
 const test=setup(73)
 for(const [W,H] of [[320,568],[360,720],[390,844],[430,932]]){
  const menu={left:W-98,top:20,height:32},r=render({...screen,W,H,menu})
  for(const i of [...Array.from({length:146},(_,i)=>i),150,200,300,500,1000,2000,5000])for(const panel of ['','look']){
   Object.assign(test.m,{city:i%8,level:i,view:i,panel,stageName:stageAt(i).name});r.draw(test.m)
   assert(stop(i))
   if(!panel){
    const nav=Array.from({length:W},(_,x)=>r.hit(x,36))
    assert.equal(nav.includes('look'),i>=3)
    assert(!nav.slice(menu.left).some(Boolean))
   }
  }
  test.m.panel='';test.m.hold=true;r.draw(test.m)
  assert(!Array.from({length:W},(_,x)=>r.hit(x,36)).includes('look'));test.m.hold=false
 }
 test.close()
 console.log('OK: collapse, mute, perfect melody, 5/20 rewards, revives, planet persistence, 12 stage cues, location and checkpoints to 5000 on 4 screen sizes')
}).catch(e=>{console.error(e);process.exitCode=1})
