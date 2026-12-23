const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const dir=path.join(__dirname,'wx-rise-world/orbits')
const factory=require('./wx-rise-world/orbits')
const images={}
const pending=[]
const o=factory(()=>{const img={};pending.push(img);return img},name=>name)
let calls=0
const ctx={save(){},restore(){},beginPath(){},arc(){},clip(){},translate(){},rotate(){},drawImage(){calls++}}
assert.equal(o.globe(ctx,'earth.jpg',0,0,10),false)
pending[0].onload()
assert.equal(o.globe(ctx,'earth.jpg',0,0,10),true)
assert.equal(o.giant(ctx,3,0,0,10),false)
pending[1].onerror()
assert.equal(o.giant(ctx,3,0,0,10),false)
assert.equal(calls,1)
for(const name of ['earth.jpg','moon.jpg','dust.jpg','mercury.jpg','venus.jpg','mars.jpg','jupiter.jpg','uranus.jpg','neptune.jpg',...Array.from({length:7},(_,i)=>'rings'+i+'.png')]){
 const b=fs.readFileSync(path.join(dir,name))
 assert(b.length>1000)
 assert(name.endsWith('.png')?b.subarray(1,4).toString()==='PNG':b[0]===255&&b[1]===216)
}
console.log('OK: 16 local space textures, lazy loading, image failure fallback')
const solar=require('./wx-rise-world/solar')
assert.deepEqual(solar.route.map(r=>r[1]),['月球','水星','金星','火星','小行星带','木星','土星','天王星','海王星'])
for(const [n,name] of solar.route)assert.equal(solar.title(n),name)
for(const [i,[at]] of solar.route.entries()){
 const prev=i?solar.route[i-1][0]:100
 const far=solar.approach(i,at-Math.min(20,(at-prev)*.6))
 const next=solar.approach(i,at-1),mid=solar.approach(i,at-.5),here=solar.approach(i,at)
 assert.equal(far.opacity,0)
 assert(next.scale<.5&&next.opacity<.8)
 assert(mid.scale>next.scale&&mid.scale<here.scale)
 assert.equal(here.scale,1)
 assert.equal(here.opacity,1)
 if(i)assert.equal(solar.approach(i-1,at).opacity,0)
}
assert.equal(solar.approach(4,236).opacity,0)
assert(solar.approach(5,291).scale<.4)
assert.equal(solar.title(100),null)
assert.equal(solar.title(700),null)
console.log('OK: ordered solar encounters and route titles')
