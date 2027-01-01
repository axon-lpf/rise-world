// node 歪歪塔-设计验证/A51.1-八城主线回归.cjs [game folder] [RC1 folder]
// Uses private JS maps only. No external accounts, devices or player saves.
const path=require('node:path'),assert=require('node:assert/strict'),fs=require('node:fs')
const root=path.resolve(process.argv[2]||path.join(__dirname,'../wx-rise-climb-a31'))
const get=k=>require(path.join(root,k))
const old=process.argv[3]?k=>require(path.resolve(process.argv[3],k)):null
let seed=460
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
const c=get('city'),p=get('progress'),guard=get('guard'),main=get('model'),flight=get('spaceway/segment')
const orbit=get('spaceway/model'),souvenirs=get('souvenirs'),visit=get('revisit')
const empty=()=>{},storage=new Map()
let writes=0,compare=0
const wx={getStorageSync:k=>structuredClone(storage.get(k)),setStorageSync(k,v){writes++;storage.set(k,structuredClone(v))}}
assert.equal(get('preview-start'),0)
assert.equal(get('project.config.json').appid,'wx3e3065ae28a94a11')
assert.deepEqual(c.cityChoices,[1,2,3,7,6,4,5,8,0])
assert.deepEqual(c.cityChoices.map(i=>c.byId(i).name),['上海','杭州','重庆','武汉','成都','兰州','西安','贵阳','当前街角'])
assert.deepEqual(c.reserved,[[9,'北京']])
assert.equal(new Set([...c.cityChoices,...c.reserved.map(([i])=>i)]).size,10)
assert.equal(p.load(wx).cityChosen,0)
const base=main.trial('A',0,3,1)
assert(p.save(wx,base,true))
const before=structuredClone(storage),n=writes
const bad=[...c.reserved.map(([i])=>i),-1,10,99,'2',1.1,null,undefined,true,NaN]
for(const id of bad){
 const g={...base,city:id}
 assert(!c.active(id)&&!c.legacy(id))
 assert.equal(c.byId(id).id,0)
 assert(!p.restore(p.encode(g)))
 assert.equal(p.save(wx,g,true),false)
 assert.throws(()=>guard.pack(g))
 assert.equal(get('migrate')(p.encode(g),x=>x),null)
 assert.equal(get('highlight')({getStorageSync:()=>({n:10,city:id,p:1,t:1,at:0})},{}).any(),false)
 assert.equal(writes,n);assert.deepEqual(storage,before)
}
for(let i=0;i<56;i++){
 const d=new Date(2026,10,1+i),a=get('daily').start(wx,d)
 const week=Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/604800000)
 assert.equal(a.city,week%4)
 if(old)assert.equal(a.city,old('daily').start(wx,d).city)
}
const result=[]
for(const id of c.cityChoices){
 storage.clear()
 seed=460
 let g=main.trial('A',0,id,1),stages=[0,8,10,30,52,100,420,799,920,999]
 c.depart(g,true)
 function check(){
  assert(p.save(wx,g,true))
  let back=p.load(wx)
  assert.equal(back.n,g.n);assert.equal(back.stars,g.stars);assert.equal(back.city,id);assert.equal(back.cityChosen,1)
  assert.equal(p.restore(storage.get(p.key+'-checkpoint')).city,id)
  const packed=guard.pack(g)
  assert.equal(guard.unpack(packed).city,id)
  if(old&&(id<4||['A51.1.RC1','A53.6.RC1'].includes(old('edition').version))){
   assert.equal(old('progress').key,p.key)
   const prev=old('progress').load(wx)
   assert.equal(prev.city,id);assert.equal(prev.n,g.n);assert.equal(prev.stars,g.stars)
   assert.deepEqual(old('progress').encode(prev),p.encode(back))
   assert.equal(old('guard').unpack(packed).city,id)
   const round=guard.unpack(old('guard').pack(prev))
   assert.deepEqual([round.city,round.n,round.stars],[id,g.n,g.stars]);compare++
  }
  if(g.n>=30)assert.equal(souvenirs.collection(back)[0].city,id)
  if(g.n>=100)for(const k of ['orbit','crown'])assert.equal(back.photos[k].city,id)
  if(g.n===999){
   assert.equal(back.photos.home.city,id)
   assert.equal(get('card').identity(back).city,id)
   const list=Object.values(back.memories)
   assert(list.length>0);assert(list.every(x=>x.city===id))
   const start=writes,tour=visit.launch(back,visit.plan(back,999))
   assert.equal(tour.tour.origin,id);assert(!p.save(wx,tour,true));assert.equal(start,writes)
   const d=structuredClone(storage.get(p.key));d.stampCity=9
   const first=Object.keys(d.memories)[0]
   d.memories[first].city=9;d.photos.orbit.city=9
   const clean=p.restore(d)
   assert(clean&&clean.stampCity==null)
   assert.notEqual(clean.memories[first]?.city,9)
   assert.notEqual(clean.photos.orbit?.city,9)
   assert.equal(clean.photos.home.city,id)
   result.push({city:c.byId(id).name,n:g.n,stars:g.stars,perfect:g.perfectHits,memories:list.length})
  }
 }
 check()
 while(g.n<999){
  const a=g.n
  const ms=flight.inFlightSegment(g)?orbit.landingWindow(flight.sceneFor(g)).center*orbit.CHARGE_MS:g.zone.center*get('route').duration
  flight.begin(g);flight.release(g,Math.round(ms),empty)
  for(let i=0;g.phase==='air'&&i<300;i++)flight.tick(g,1/30,empty)
  assert.equal(g.n,a+1);g.time+=.4
  if(stages.includes(g.n)||g.n<100&&id>=4){
   check()
   if(id>=4&&g.n<100){
    const copy=p.encode(g);delete copy.earth
    assert.equal(p.restore(copy),null)
    const reload=p.load(wx)
    assert.equal(reload.x,g.x)
    assert.deepEqual(reload.zone,g.zone)
    g=reload
   }
  }
 }
 assert.equal(g.phase,'won');assert.equal(g.misses,0)
}
const cfg=get('project.config.json')
for(const file of fs.readdirSync(root,{recursive:true}).filter(x=>x.endsWith('.js')))
 assert.doesNotMatch(fs.readFileSync(path.join(root,file),'utf8'),/getFuzzyLocation|getLocation|chooseLocation|onLocationChange|startLocationUpdate|scope\.userLocation/)
assert.doesNotMatch(JSON.stringify([cfg,get('game.json')]),/Location|地理位置/)
console.log(JSON.stringify({version:get('edition').version,bad:bad.length,compare,days:56,result}))
