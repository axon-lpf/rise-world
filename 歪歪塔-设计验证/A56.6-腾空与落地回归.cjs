// node 歪歪塔-设计验证/A56.6-腾空与落地回归.cjs <A56.6.RC3> <A56.6.RC2>
const assert=require('node:assert/strict'),path=require('node:path')
const open=folder=>name=>require(path.resolve(folder,name))
const candidate=open(process.argv[2]),baseline=open(process.argv[3])
const air=candidate('aerial'),noop=()=>{}
const seedRandom=Math.random,clock=Date.now
function run(get,id,hz,offset=false){
 let seed=460,holdSeed=offset
 Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 const m=get('model'),seg=get('spaceway/segment'),om=get('spaceway/model'),r=get('route')
 const g=m.trial('A',0,id,1,id>0&&id<4?2:0)
 get('city').depart(g,true)
 let frames=0
 const steps=[],tricks=[],sounds=[],saves=[]
 const play=(...event)=>sounds.push([frames,...event])
 while(g.n<999){
  const n=g.n,rear=seg.inFlightSegment(g)
  const zone=rear?om.landingWindow(seg.sceneFor(g)):g.zone
  // Vary the finger timing independently of the game's random sequence.
  const delta=typeof offset==='number'?((holdSeed=Math.imul(1664525,holdSeed)+1013904223>>>0)/4294967296-.5)*1.28:
   offset?(n%2?1:-1)*.52:0
  const power=zone.center+delta*Math.min(zone.center-zone.lo,zone.hi-zone.center)
  const ms=Math.round(power*(rear?om.CHARGE_MS:r.duration))
  seg.begin(g);seg.charge(g,ms,play);seg.release(g,ms,play)
  if(g.phase==='ready'){
   assert(ms<(rear?om.MIN_PRESS_MS:r.minPress))
   steps.push([n,ms,'ignored'])
   continue
  }
  const j=rear?g.spaceway.jump:g.jump
  if(j.move){
   assert(j.ok&&n>=5&&n<990&&!j.thread&&!j.tilt&&!j.pass&&!j.step&&!j.nodes&&!j.glide&&!j.meteor)
   if(j.move==='split')assert(g.perfect>=3&&j.perfect)
   tricks.push([n,j.move])
  }
  let k=0,shown=0
  while(g.phase==='air'&&k++<hz*8){
   seg.tick(g,1/hz,play);frames++
   if(j.move&&g.phase==='air'){
    const t=j.age/(j.duration||j.t)
    if(t>.08&&t<.75)shown++
   }
  }
  if(j.move)assert(shown>=Math.floor(hz*.23),n+' not enough visible frames')
  assert.equal(g.n,n+1,'departure '+n+' / '+id)
  steps.push([g.n,ms,k,g.x,g.stars,g.perfectHits,g.hearts,g.spaceway?.z])
  g.time+=.4
  if(g.n%50===0||g.n===999)saves.push(JSON.stringify(get('progress').encode(g)))
 }
 return {steps,sounds,tricks,saves}
}
function compare(id,hz,offset=false){
 const a=run(baseline,id,hz,offset),b=run(candidate,id,hz,offset)
 for(const key of ['steps','sounds','saves'])assert.deepEqual(b[key],a[key],key+' city '+id)
 const counts={}
 for(const [n,name] of b.tricks)counts[name]=(counts[name]||0)+1
 const frequency=b.tricks.length/b.steps.filter(s=>s[2]!=='ignored').length
 assert(Math.abs(frequency-.5)<.01,'share of successful jumps '+frequency)
 let lastSpin=-10,previous=-10,streak=0,prior
 for(const [n,move] of b.tricks){
  streak=n===previous+1?streak+1:1
  assert(streak<=2,'three tricks in a row at '+n)
  if(streak===2)assert.notEqual(prior,move)
  if(air.rotates(move)){
   assert(n-lastSpin>=3,'rotations too close at '+n)
   lastSpin=n
  }
  previous=n;prior=move
 }
 if(!offset){
  assert(b.tricks[0][0]<10)
  for(const key of ['tuck','wheel','turn','split','stag','pike'])assert(counts[key])
  assert(b.tricks.some(([n,m])=>n===122&&m==='turn'))
 }
 console.log(JSON.stringify({id,hz,offset,previous:a.tricks.length,count:b.tricks.length,first:b.tricks[0],counts}))
 return b.tricks
}
function guard(){
 const m=candidate('model'),seg=candidate('spaceway/segment'),om=candidate('spaceway/model'),r=candidate('route')
 for(const n of [5,42,122,499,621]){
  const g=m.trial('A',n,0,1)
  const rear=seg.inFlightSegment(g),current=()=>rear?g.spaceway.jump:g.jump
  g.hearts=1
  seg.begin(g);seg.release(g,100,noop)
  assert(!current().ok&&!current().move)
  for(let k=0;k<120&&g.phase==='air';k++)seg.tick(g,1/30,noop)
  assert.equal(g.phase,'lost')
  m.retry(g,true,noop)
  const ms=rear?om.landingWindow(seg.sceneFor(g)).center*om.CHARGE_MS:
   (n===42?r.breeze(g).center:g.zone.center)*r.duration
  seg.begin(g);seg.release(g,ms,noop)
  assert(current().ok&&!current().move)
 }
 for(const prop of ['daily','sprint','tour','crossing','rift']){
  const j={ok:true,end:220,x:0,t:.78}
  air.launch({n:5,success:5,[prop]:{}},j,1)
  assert(!j.move)
 }
 for(let i=75;i<=100;i++)for(const phase of [air.action,air.spread,air.phase])assert.equal(phase(i/100),0)
 for(const p of [true,false])for(const f of [true,false]){
  assert.equal(air.finish(0,p,f),0)
  assert.equal(air.finish(.4,p,f),0)
 }
}
try{
 Date.now=()=>1800000000000
 const street=compare(0,30)
 for(let city=1;city<=8;city++)compare(city,30)
 for(const hz of [20,60])assert.deepEqual(compare(0,hz),street)
 for(let city=0;city<=8;city++)compare(city,30,true)
 for(let i=0;i<18;i++)compare(i%9,[24,30,60][i%3],10+i)
 guard()
 console.log('Identical inputs, outcomes, frame counts, save snapshots and audio events. Protection and recovery OK.')
}finally{Date.now=clock;Math.random=seedRandom}
