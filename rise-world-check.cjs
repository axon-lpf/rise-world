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
 const g=play(R,screenOverride||screen,{seed,load:()=>mem,save:r=>Object.assign(mem,r),note(){},buzz(){},unlock(){},...platformExtra})
 function frame(ms=16){const until=now+ms;while(now<until)g.frame(now=Math.min(until,now+16))}
 g.frame(0)
 function tap(x,y){g.down(x,y,1,now);g.up(1,now);frame()}
 function shoot(ms){
  const s=g.state.s
  assert.equal(s.phase,'ready')
  if(ms==null){
   ms=150
   while(ms<1380&&s.velocity(charge(ms),s.shot.w).x*1.2<s.shot.d)ms+=2
  }
  g.down(180,660,1,now);frame(ms);g.up(1,now)
  const t=now
  while(now-t<4000&&!['ready','end'].includes(s.phase))frame()
  assert(['ready','end'].includes(s.phase),'no shot result')
  return now-t
 }
 return {m:g.state,frame,tap,shoot,close(){g.state.s.world.free()}}
}
R.init().then(()=>{
 assert.equal(horizon(3),6.2);assert.equal(horizon(100),1133.2);assert.equal(horizon(110),null)
 assert.equal(mapStop(1)[2],'第一排楼房出现');assert.equal(mapStop(10)[2],'第一处城市地标')
 assert.equal(stageAt(3).name,'屋檐之上');assert.equal(stageAt(200).name,'星海漫游');assert.equal(stageAt(500).name,'天外回望')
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
 const mem={}
 let callback
 const {m,tap,frame,shoot,close}=setup(73,mem,{locate:cb=>{callback=cb}})
 tap(89,36);assert.equal(m.panel,'origin')
 tap(180,485);assert.equal(m.panel,'consent')
 tap(180,424);assert(m.pending);callback({latitude:31.22,longitude:121.46});frame()
 assert.equal(m.suggestion,1);tap(250,274);assert.equal(mem.city,1)
 assert(!JSON.stringify(mem).includes('31.22'))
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
 for(let j=1;j<=7;j++){
  frame(300);shoot();assert.equal(m.level,j)
  if(j===3){
   tap(309,127);assert.equal(m.panel,'look')
   const pos=m.s.pieces[2].b.translation().x;frame(3000)
   assert.equal(m.s.pieces[2].b.translation().x,pos)
   tap(180,659);assert.equal(m.panel,'');assert(!m.hold)
  }
 }
 assert.equal(mem.best,7);assert.equal(mem.farthest,7)
 frame(300);shoot(150);assert.equal(m.s.phase,'end')
 tap(180,433);assert.equal(m.base,5);assert.equal(m.s.score,0)
 frame(300);shoot();assert.equal(m.level,6);assert.equal(mem.farthest,7);assert.equal(mem.best,7)
 tap(156,36);assert.equal(m.panel,'route');tap(180,460)
 assert.equal(m.base,0);assert.equal(m.level,0)
 close()
 const next=setup(73,mem);assert.equal(next.m.base,5);assert.equal(next.m.city,1);next.close()
 for(const base of [0,3,...Array.from({length:28},(_,i)=>5+i*5)]){
  const data={farthest:base,best:7}
  const q=setup(73,data)
  for(let j=0;j<5;j++){q.frame(300);q.shoot()}
  assert.equal(q.m.level,base+5)
  assert.equal(station(data.farthest),station(base+5))
  assert.equal(data.best,7)
  q.close()
 }
 const render=require('./wx-rise-world/render')
 const test=setup(73)
 for(const [W,H] of [[320,568],[390,844]]){
  const r=render({...screen,W,H})
  for(let i=0;i<=145;i++)for(const panel of ['','look']){
   Object.assign(test.m,{city:i%8,level:i,view:i,panel});r.draw(test.m)
   assert(stop(i))
  }
 }
 test.close()
 console.log('OK: checkpoints, restart, freeze, city, privacy fallback, 0-145 and two screen sizes')
}).catch(e=>{console.error(e);process.exitCode=1})
