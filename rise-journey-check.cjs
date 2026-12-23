// Exercise the real input path and rendered labels, without a device or save file.
const assert=require('node:assert/strict'),fs=require('node:fs')
const head=fs.readFileSync(__dirname+'/rise-world-check.cjs','utf8').split('R.init().then(')[0]
const {R,setup,mock,charge}=Function('require','__dirname',head+';return {R,setup,mock,charge}')(require,__dirname)
const {destination,station,encounterAt}=require('./wx-rise-world/journey')
const render=require('./wx-rise-world/render')
function labels(m,W=360,H=720){
 const ctx=mock(),texts=[]
 ctx.fillText=text=>texts.push(String(text))
 const ui=render({ctx,W,H,safe:20,bottom:8})
 ui.draw(m)
 return {text:texts.join('|'),hit:ui.hit}
}
function stack(q,count){
 for(let i=0;i<count;i++){
  q.frame(300);q.shoot()
  assert.equal(q.m.s.phase,'ready')
 }
}
async function run(){
 await R.init()
 for(let n=0;n<=5010;n++){
  const goal=destination(n,n)
  assert(goal.at>n&&goal.at-station(n)<=20)
  assert.deepEqual(goal,destination(station(n),n))
 }
 assert.equal(destination(219,220).at,220)
 assert.notEqual(destination(219,220).name,'火星卫星')
 assert.equal(destination(299,299).at,300)
 const preview=setup(61,{}, {preview:200})
 preview.frame(300);preview.shoot(150)
 assert.match(labels(preview.m).text,/从 200 块开新局/)
 preview.tap(180,433)
 assert.equal(preview.m.level,200)
 preview.close()
 // Exercise all combinations of the leading edge, middle and trailing edge
 // of the guide on a layout that previously clipped the third brick.
 for(let trial=0;trial<27;trial++){
  const q=setup(61)
  let pattern=trial
  for(let j=1;j<=3;j++){
   q.frame(300)
   const {start,end}=q.m.guide
   const index=pattern%3
   pattern=Math.floor(pattern/3)
   let ms=145
   while(ms<1380&&charge(ms)<start+(end-start)*index/2)ms++
   if(index===2)ms--
   q.shoot(ms,()=>assert.match(labels(q.m).text,/松手！/))
   assert.equal(q.m.level,j,'green zone pattern '+trial)
  }
  assert.equal(q.m.guide,null)
  q.close()
 }
 const names=new Map([[3,'气球小猫'],[5,'小风车'],[10,'屋顶鸽群'],[15,'纸飞机'],[20,'彩色风筝'],[25,'热气球'],[30,'直升机']])
 const run=setup(73)
 for(let i=1;i<=30;i++){
  const {m}=run
  run.frame(300)
  const prior=run.buzzes.length
  if(i<=3)assert.match(labels(m).text,/气球小猫|遇见小猫/)
  // Keep the 30-throw physics replay independent of tuning the guide.
  run.shoot(null,()=>{if(i<=3)assert.match(labels(m).text,/松手！/)})
  assert.equal(m.level,i)
  assert.equal(m.guide==null,i>=3)
  assert.equal(run.buzzes.length-prior,2)
  if(names.has(i)){
   assert.equal(destination(i-1,i-1).name,names.get(i))
   assert.equal(m.eventAt,m.time)
   if(i<30)assert.equal(encounterAt(i).name,names.get(i))
   assert.equal(m.stageFxUntil>m.time,[3,10,30].includes(i))
  }
 }
 assert.equal(run.m.revives,2)
 run.close()
 for(const [base,count] of [[0,2],[0,9],[215,4],[210,9],[290,9],[310,9],[335,4],[350,9],[375,4],[390,9]]){
  const q=setup(73,{farthest:base})
  stack(q,count)
  const {m}=q,n=m.level,goal=destination(n,n),from=station(n)
  assert.equal(goal.at,n+1)
  assert.match(labels(m).text,/再搭 1 块/)
  q.frame(300);q.shoot(150)
  assert.equal(m.s.phase,'end')
  const pts=m.pts,heart=m.revives>0
  for(const [W,H] of [[320,568],[360,720],[375,812],[430,932]]){
   const {text,hit}=labels(m,W,H)
   assert(text.includes('刚才离'+goal.name+'只差 1 块'),text)
   assert(text.includes('还要搭 '+(goal.at-from)+' 块'),text)
   assert.equal(hit(W/2,(20+H-8)/2+71),heart?'revive':from?'restart':'again')
  }
  if(from){q.tap(245,484);assert.equal(m.panel,'look');q.tap(180,659);assert.equal(m.s.phase,'end')}
  q.tap(180,433);q.frame(1450)
  assert.equal(m.level,from);assert.equal(m.s.score,0)
  assert.equal(m.pts,heart?pts:0);assert.equal(m.built,heart?count:0)
  assert(labels(m).text.includes(goal.name)||from===0)
  q.close()
 }
 const ad=setup(73,{farthest:215},{watchAd:async()=>true})
 stack(ad,4);ad.frame(300);ad.shoot(150)
 assert.match(labels(ad.m).text,/还要搭 5 块.*看完视频.*免费重开/)
 ad.tap(180,427);await Promise.resolve()
 assert.equal(ad.m.level,215);assert.equal(ad.m.built,4)
 ad.close()
 console.log('OK: guide, 30 throws, 7 encounters, 4 screen sizes, near misses, heart, free and video retries')
}
run().catch(e=>{console.error(e);process.exitCode=1})
