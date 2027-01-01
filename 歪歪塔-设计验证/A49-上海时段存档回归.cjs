// Run with Node against A49 and A48.6. Both retain the version 2 route. For A47 use A48-上海时段存档回归.cjs.
const path=require('node:path'),assert=require('node:assert/strict')
const get=k=>require(path.resolve(process.argv[2]||path.join(__dirname,'../wx-rise-climb-a31'),k))
const city=get('city'),p=get('progress'),guard=get('guard'),m=get('model')
const old=process.argv[3]?k=>require(path.resolve(process.argv[3],k)):null
const slots=[3,3,3,3,3,0,0,0,0,0,1,1,1,1,1,1,1,2,2,2,3,3,3,3]
const no=()=>{},clock=Date.prototype.getHours
let hour=0,checkpoints=0
const storage=new Map()
const wx={getStorageSync:k=>structuredClone(storage.get(k)),setStorageSync:(k,v)=>storage.set(k,structuredClone(v))}
try{
 Date.prototype.getHours=()=>hour
 for(const [h,slot] of slots.entries()){
  hour=h
  assert.equal(city.daylight(),slot)
  const g=m.trial('A',0,1,1)
  city.depart(g,true)
  assert.equal(g.daylight,slot)
  assert(p.save(wx,g,true))
  const data=wx.getStorageSync(p.key)
  const control=m.trial('A',0,1,1)
  assert.deepEqual(Object.keys(data).filter(k=>!(k in p.encode(control))).sort(),['ascent','daylight','riverwalk','serial'])
  const backup=guard.pack(g)
  hour=(h+12)%24
  for(const a of [p.load(wx),p.restore(storage.get(p.key+'-checkpoint')),guard.unpack(backup)]){
   city.depart(a)
   assert.equal(a.daylight,slot)
   m.miss(a);m.retry(a,false,no)
   assert.equal(a.daylight,slot)
   assert.equal(p.restore(p.encode(a)).daylight,slot)
   checkpoints++
  }
  if(old){
   const from=old('progress').restore(data)
   assert(from&&from.city===1&&from.n===g.n)
   const read=old('guard').unpack(backup)
   assert(read&&read.city===1)
   const returning=guard.unpack(old('guard').pack(read))
   assert.equal(returning.daylight,slot);assert.equal(returning.ascent,2);assert.equal(read.ascent,2);assert.equal(from.ascent,2)
   city.depart(returning);assert.equal(returning.daylight,slot)
  }
  city.depart(g,true)
  assert.equal(g.daylight,slots[hour])
  for(const k of [0,2,3]){
   g.city=k
   assert(!('daylight' in p.encode(g)))
   city.depart(g,true)
   assert.equal(g.daylight,undefined)
  }
  const invalid=[null,'2',true,-1,4,2.4,{},undefined]
  for(const v of invalid){
   const back=p.restore({...data,daylight:v})
   assert.equal(back.daylight,undefined)
   city.depart(back)
   assert.equal(back.daylight,slots[hour])
  }
  for(const g of [get('daily').start(wx,new Date(2026,11,7)),get('sprint').start(wx,1,false)]){
   city.depart(g,true);assert.equal(g.daylight,undefined)
  }
 }
}finally{Date.prototype.getHours=clock}
console.log({hours:slots.length,checkpoints,legacyChecks:old?24:0,invalid:24*8})



