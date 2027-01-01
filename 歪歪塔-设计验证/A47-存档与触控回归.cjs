// Run with node from the project root. No developer tools or player storage.
const assert=require('node:assert/strict')
const get=k=>require(require('node:path').resolve(process.argv[2],k))
const progress=get('progress'),rail=get('rail'),model=get('model'),flight=get('spaceway/segment'),orbit=get('spaceway/model')
const K=progress.key,B=K+'-checkpoint',old=K.replace('-999-','-1200-'),noop=()=>{}
function device(){
 const data=new Map(),fail=new Set(),full=new Set(),writes=[]
 const wx={getStorageSync(k){if(fail.has(k))throw Error('unavailable');return structuredClone(data.get(k))},
  setStorageSync(k,v){if(full.has(k))throw Error('full');writes.push(k);data.set(k,structuredClone(v))}}
 return {wx,data,fail,full,writes}
}
const newer=model.trial('A',0,2,1),other=model.trial('A',0,1,1)
const first={...progress.encode(newer),serial:88},second={...progress.encode(other),serial:56}
const legacy=require('../../wx-rise-climb/progress').encode(require('../../wx-rise-climb/model').trial('A',0,3,1))
for(const missing of [[K],[B],[K,B],[old],[old+'-checkpoint']]){
 const {wx,data,fail,writes}=device()
 if(!missing[0].startsWith(old)){data.set(K,first);data.set(B,second)}
 data.set(old,legacy)
 const before=structuredClone(data)
 missing.forEach(k=>fail.add(k))
 for(let i=0;i<3;i++){
  const g=progress.load(wx)
  assert.equal(g.readIssue,'read')
  assert(!progress.save(wx,g,true));assert(!progress.save(wx,other,true))
  assert(!progress.replaceBad(wx,other))
  assert.deepEqual(data,before);assert.equal(writes.length,0)
 }
 fail.clear()
 const g=progress.load(wx)
 assert(!g.readIssue)
 assert.equal(g.city,data.has(B)&&before.has(K)?2:3)
 assert.deepEqual(data.get(old),legacy)
}
for(const k of [K,B]){
 const {wx,data,full}=device()
 data.set(K,first);data.set(B,second)
 assert.equal(progress.load(wx).city,2)
 full.add(k);assert(progress.save(wx,other,true))
 assert.equal(progress.load(wx).city,1)
}
for(const mode of ['conflict','full','replace','read']){
 const {wx,data,full,fail,writes}=device()
 data.set(K,{...first,stars:999});data.set(B,'{')
 assert.equal(progress.load(wx).readIssue,'bad')
 if(mode==='conflict')data.set(B,first)
 if(mode==='read')fail.add(B)
 if(mode==='full'){full.add(K);full.add(B)}
 const before=structuredClone(data)
 assert.equal(progress.replaceBad(wx,other),mode==='replace')
 if(mode!=='replace'){assert.deepEqual(data,before);assert.equal(writes.length,0)}
 else assert.equal(progress.load(wx).city,1)
}
console.log('Read interruption / migration lock / damaged slots / single-slot persistence OK')
const sums={label:0,rim:0,moon:0,move:0,near:0,buttons:0,hold:0}
for(const [W,H,bottom] of [[320,568,0],[390,844,34],[430,932,34]])
for(const n of [615,696,920])
for(const frac of [-.99,-.5,0,.5,.99]){
 const g=model.trial('A',n,2,1);g.rail=3;g.beam=n===696
 const s=flight.sceneFor(g)
 s.z+=frac*orbit.pathFor(s)[s.n].halfDepth
 const p=rail.points(g,s,W,H,true)
 const texts=[]
 const c=new Proxy({fillText:(t,x,y)=>texts.push([t,x,y])},{get:(o,k)=>o[k]??noop})
 rail.paint(c,g,s,W,H,bottom)
 function simulate(x,y,ms,moved=false){
  const b=structuredClone(g),scene=flight.sceneFor(b),choice=rail.pickMoon(b,W,H,bottom,x,y)
  const remote=rail.select(b,scene,W,H,x,y)
  assert(flight.begin(b))
  if(remote||choice){
   b.remote=true
   if(choice)b.moonChoice=choice
   if(b.beam||choice)b.lightTap={x,y}
  }else if(choice===null)b.lightTap={x,y,gap:true}
  else if(b.beam)rail.tapIsland(b,scene,W,H,x,y)
  if(rail.wave(b))rail.markWave(b,scene,W,H,x,y)
  if(moved)(b.lightTap||b.footTap).moved=true
  flight.release(b,ms,noop)
  return {b,j:scene.jump}
 }
 const standing=r=>{assert(!r.j);assert.equal(r.b.phase,'ready');assert.equal(r.b.rail,3);assert.equal(r.b.taps,0);assert.equal(r.b.hold,null);assert(!r.b.lightTap)}
 const near=p.pad(1),regular=Math.round(orbit.landingWindow(s).center*orbit.CHARGE_MS)
 const ordinary=simulate(near.x,near.y,regular)
 assert(ordinary.j.ok&&!ordinary.j.step);sums.near++
 if(n===615){
  const [,x,y]=texts.find(row=>row[0]==='618 阶')
  for(let dx=-38;dx<=38;dx+=2)for(let dy=-12;dy<=12;dy+=2){
   const r=simulate(x-8+dx,y+dy,105)
   assert(r.j?.ok&&r.j.step===3&&!r.j.perfect,'label '+[W,frac,dx,dy]);sums.label++
  }
  standing(simulate(x-8,y-8,105,true));sums.move++
  const peak=simulate(p.far.x,p.far.y,105)
  assert(peak.j.ok&&peak.j.perfect)
  const long=simulate(x-8,y-8,regular)
  assert(long.j.ok&&!long.j.step);sums.hold++
 }else if(n===696){
  for(let i=0;i<72;i++){
   const x=p.far.x+W*.082*Math.cos(i*Math.PI/36),y=p.far.y+W*.038*Math.sin(i*Math.PI/36)
   const r=simulate(x,y,105)
   assert(r.j?.ok&&r.j.step===4,'ring '+[W,frac,i]);sums.rim++
  }
  standing(simulate(p.far.x+W*.078,p.far.y,105,true));sums.move++
 }else{
  const y=H-Math.max(10,bottom)-32
  for(let dx=-4;dx<=4;dx++)for(const dy of [-23,-10,0,10,23]){
   standing(simulate(W/2+dx,y+dy,105));sums.moon++
  }
  for(const dx of [-117,-61,-5,5,61,117]){
   const d=dx<0?2:3
   const r=simulate(W/2+dx,y,Math.round(rail.aim(g,s,d).center*940))
   assert(r.j.ok&&r.j.step===d);sums.buttons++
  }
  standing(simulate(W/2,y,regular,true));sums.move++
  const ordinary=simulate(W/2,y,regular)
  assert(ordinary.j.ok&&!ordinary.j.step);sums.hold++
 }
}
console.log('Contact probes',sums)

