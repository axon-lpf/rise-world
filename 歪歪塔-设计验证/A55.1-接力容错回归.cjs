// node A55.1-接力容错回归.cjs <build> [previous-build]
const assert=require('node:assert/strict'),path=require('node:path')
function load(root){
 const get=k=>require(path.resolve(root,k))
 return {main:get('model'),flight:get('spaceway/segment'),orbit:get('spaceway/model'),rail:get('rail')}
}
const build=load(process.argv[2]),old=process.argv[3]?load(process.argv[3]):null
const {rail,orbit,flight}=build,noop=()=>{}
function setup(n,frac=0,mode='rail',which=0,version=build){
 const {main,flight,orbit}=version
 const g=main.trial('A',n,0,1)
 g.rail=3;g.reward={leap:2}
 assert(flight.begin(g))
 const s=flight.sceneFor(g)
 s.z+=frac*orbit.pathFor(s)[s.n].halfDepth
 g.remote=mode==='rail';g.relayAim=mode==='galaxy';g.moonChoice=which
 return {g,s}
}
function finish(g,to){
 for(let i=0;i<220&&g.phase==='air';i++)flight.tick(g,1/30,noop)
 assert.equal(g.phase,'ready')
 assert.equal(g.n,to)
}
const totals={sites:0,early:0,locked:0,perfect:0,galaxy:0,ordinary:0,lateBefore:0,lateNow:0}
for(let n=100;n<999;n++){
 if(!orbit.isFlight(n)||n===740||n===755||!rail.ready({n,rail:3}))continue
 totals.sites++
 for(const choice of n===920?[2,3]:[0])for(const frac of [-.95,0,.95]){
  const {g,s}=setup(n,frac,'rail',choice)
  const gate=rail.lockAt(g,s),d=choice||rail.step(n,g),aim=Math.round(rail.aim(g,s,d).center*orbit.CHARGE_MS)
  const events=[],fx=(...row)=>events.push(row)
  assert(gate>65&&gate<aim,[n,frac,gate,aim].join())
  flight.charge(g,gate-1,fx);flight.release(g,gate-1,fx)
  assert.equal(g.phase,'ready');assert.equal(g.rail,3);assert.equal(g.hold,null);assert.equal(g.taps,0)
  assert.equal(events.length,0);assert.equal(s.hold,null);totals.early++
  for(const ms of [gate,aim,aim+150,aim+220,2400]){
   const {g,s}=setup(n,frac,'rail',choice)
   events.length=0
   for(const t of [gate-1,gate,ms,ms])flight.charge(g,t,fx)
   assert.equal(events.length,1);assert.equal(events[0][0],'star');assert.equal(events[0][3],'light')
   flight.release(g,ms,noop)
   assert(s.jump?.ok&&s.jump.step===d,[n,frac,ms,d].join())
   // A very near departure from the front edge can already be precise at 150 ms.
   const error=ms-rail.aim(g,s,d).center*orbit.CHARGE_MS
   assert.equal(s.jump.perfect,Math.abs(error)*2.2/orbit.CHARGE_MS<=.09,[n,frac,ms,aim].join())
   if(ms===aim)totals.perfect++
   if(n!==920&&frac===0&&ms===aim+150&&old){
    const before=setup(n,0,'rail',0,old)
    old.flight.release(before.g,ms,noop)
    totals.lateBefore+=+(before.s.jump?.ok===false)
    totals.lateNow+=+(s.jump.ok===false)
   }
   finish(g,n+d);totals.locked++
  }
 }
 if(old)for(const ms of [105,300,400,550,700,900]){
  const jump=b=>{
   const {g,s}=setup(n,0,'ordinary',0,b)
   b.flight.charge(g,ms,noop);b.flight.release(g,ms,noop)
   return [s.jump?.ok,s.jump?.step,s.jump?.perfect,s.jump?.endZ]
  }
  assert.deepEqual(jump(build),jump(old));totals.ordinary++
 }
}
for(const n of [740,755])for(const ms of [64,65,220,413,414,511,512,564,616,617,800,1400,5000]){
 const {g,s}=setup(n,0,'galaxy')
 const events=[],fx=(...a)=>events.push(a)
 for(const t of [0,ms,ms])flight.charge(g,t,fx)
 assert.equal(events.length,ms>=512?1:0)
 flight.release(g,ms,noop)
 if(ms<65){assert.equal(g.phase,'ready');assert.equal(g.taps,0);continue}
 const d=ms>=512?12:ms>=414?8:5
 assert.equal(s.jump.step,d);assert.equal(s.jump.perfect,Math.abs(ms-564)<=52)
 finish(g,n+d);assert.equal(g.relays[n],d);totals.galaxy++
}
assert(totals.sites>280)
console.log('OK',totals)
// Exercise earned charges and round-trip each actual flight through storage.
const get=k=>require(path.resolve(process.argv[2],k))
const {main,flight:f,orbit:o}=build,p=get('progress')
for(const delay of [0,170,1100]){
 let g=main.trial('A',0,0,1);get('city').depart(g,true)
 let retries=0,checks=0
 while(g.n<999){
  const n=g.n,air=f.inFlightSegment(g),relay=n===740||n===755,ready=air&&rail.ready(g)&&!relay
  f.begin(g)
  const s=air?f.sceneFor(g):null
  if(relay)g.relayAim=true
  else if(ready){
   g.remote=true
   if(n===920)g.moonChoice=delay===170?3:2
   if(n%2===1){
    f.charge(g,90,noop);f.release(g,90,noop);assert.equal(g.phase,'ready')
    assert.equal(g.rail,3);assert.equal(g.n,n);retries++
    f.begin(g);g.remote=true
   }
  }
  const ms=relay?564+delay:ready?Math.round(rail.aim(g,s,g.moonChoice||undefined).center*940)+delay:air?Math.round(o.landingWindow(s).center*940):Math.round(g.zone.center*get('route').duration)
  f.charge(g,ms,noop);f.release(g,ms,noop)
  for(let i=0;g.phase==='air'&&i<300;i++)f.tick(g,1/30,noop)
  assert(g.n>n,[n,ms,g.phase].join())
  g.time+=.4
  if(ready||relay||g.n===999){
   const back=p.restore(p.encode(g))
   assert.equal(back?.n,g.n,[n,g.n,delay,g.rail,g.reward?.leap].join())
   assert.equal(back.stars,g.stars);checks++
  }
 }
 console.log({delay,checks,retries,flights:g.flights.length,n:g.n,misses:g.misses,stars:g.stars})
}
