// Isolated check. Run node 歪歪塔-设计验证/A46.2-过江六跳回归.cjs [build] [A46.1 directory]
const assert=require('node:assert/strict'),path=require('node:path')
const get=k=>require(path.resolve(process.argv[2]||path.join(__dirname,'../wx-rise-climb-a31'),k))
const cross=get('crossing'),rt=get('route'),m=get('model'),p=get('progress'),empty=()=>{}
const baseline=JSON.stringify(rt.route)
const original=process.argv[3]?require(path.resolve(process.argv[3],'route')):rt
const tuned=!/^A46\.2a?$/.test(get('edition').version)
const layouts=[[235,78,296,152,314,75],tuned?[303,175,306,58,238,75]:[316,156,291,82,244,75]]
function trial(id){
 const a=cross.start()
 return a.crossing.lane===id?a:cross.start(a,true)
}
function jump(g,ms){
 const start=g.n
 assert(m.begin(g));m.charge(g,ms,empty);m.release(g,ms,empty)
 const end=g.jump.end
 assert(Math.abs(rt.point(g.jump,g.jump.t).x-end)<.00001)
 for(let i=0;i<180&&g.phase==='air';i++)m.tick(g,1/30,empty)
 assert(g.phase==='lost'||g.n===start+1)
 cross.landed(g)
 return g.phase!=='lost'
}
const hold=g=>Math.round(g.zone.center*rt.duration)
const time=[],x=[]
for(let id=0;id<2;id++){
 const g=trial(id),ms=[],points=[]
 assert(!p.save({setStorageSync(){assert.fail('trial write')}},g,true))
 assert.throws(()=>get('guard').pack(g))
 for(let i=0;i<rt.route.length;i++){
  const pad=rt.padAt(g,i),old=original.route[i]
  assert.deepEqual(pad,i>=11&&i<=16?{...old,width:old.width+(tuned&&id===1&&i===14?6:0),x:layouts[id][i-11]}:old)
 }
 while(g.n<17){
  const n=g.n,goal=rt.padAt(g,n+1),dt=hold(g)
  if(n>=10&&n<=15){ms.push(dt);points.push(goal.x)}
  for(const q of [g.zone.lo+.0001,g.zone.center,g.zone.hi-.0001]){
   const s=rt.shot(n,g.x,q,g);assert(s.ok);assert(Math.abs(s.end-goal.x-s.delta)<1e-8)
  }
  assert(jump(g,dt));assert(g.reward.perfect)
 }
 assert.equal(g.crossing.perfect,6);assert.equal(g.crossing.miss,0);assert(!m.begin(g))
 assert.deepEqual(points,layouts[id])
 assert.deepEqual(ms.map((d,i)=>d>600?i+11:0).filter(Boolean),id?[11,14]:[13,16])
 const next=cross.start(g,true)
 assert.equal(next.crossing.lane,1-id)
 assert.equal(next.n,8)
 assert.deepEqual(next.crossing.results[id],{perfect:6,miss:0})
 time.push(ms);x.push(points)
}
for(const id of [0,1]){
 const g=trial(id)
 while(g.n<10)assert(jump(g,hold(g)))
 assert.equal(jump(g,time[1-id][0]),false)
 assert.equal(g.loss,id?'差一点就到了':'跳远了')
 for(let step=10;step<17;step++){
  if(step!==10)assert(!jump(g,80))
  const h=g.hearts
  m.retry(g,true,empty);assert.equal(g.n,step);assert.equal(g.hearts,h)
  assert.equal(g.phase,'ready');assert.equal(g.x,rt.padAt(g,step).x)
  assert.equal(g.retryAt,step)
  if(step===16){
   const z=get('recovery').aim(g);assert(z.other)
   assert(jump(g,Math.round(z.other.center*rt.duration)))
   assert(g.alt&&g.reward.prize===4)
  }else assert(jump(g,hold(g)))
 }
 assert.equal(g.crossing.miss,7)
}
let seed=462
const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
const inputs=Array.from({length:500},()=>Array.from({length:6},()=>random()*2-1))
const rates={}
for(const error of [100,140,160,180]){
 rates[error]=[0,1].map(id=>{
  let passed=0
  for(const input of inputs){
   const g=trial(id)
   while(g.n<17){
    const drift=(input[g.n-10]||0)*error
    if(!jump(g,Math.max(rt.minPress,Math.round(g.zone.center*rt.duration+drift))))break
   }
   if(g.n===17)passed++
  }
  return passed
 })
}
assert.deepEqual(rates[100],[500,500])
assert.equal(JSON.stringify(rt.route),baseline)
const fixed=[]
for(let ms=80;ms<=rt.duration;ms++){
 const g=trial(1)
 while(g.n<16&&jump(g,g.n<10?hold(g):ms)){}
 if(g.n===16)fixed.push(ms)
}
if(tuned){
 assert.equal(fixed.length,0)
 const g=trial(1)
 while(g.n<16&&jump(g,g.n<10?hold(g):time[1][(g.n-10)%3])){}
 assert(g.n<16)
}
console.log(JSON.stringify({x,time,fixed:fixed.length,totals:time.map(a=>a.reduce((v,w)=>v+w,0)),rates}))
