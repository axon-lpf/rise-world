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
for(const name of ['earth.jpg','moon.jpg','dust.jpg','mercury.jpg','venus.jpg','mars.jpg','jupiter.jpg','io.jpg','europa.jpg','uranus.jpg','neptune.jpg',...Array.from({length:7},(_,i)=>'rings'+i+'.png')]){
 const b=fs.readFileSync(path.join(dir,name))
 assert(b.length>1000)
 assert(name.endsWith('.png')?b.subarray(1,4).toString()==='PNG':b[0]===255&&b[1]===216)
}
console.log('OK: 18 local space textures, lazy loading, image failure fallback')
const solar=require('./wx-rise-world/solar')
assert.deepEqual(solar.route.map(r=>r[1]),['月球','水星','金星','火星','小行星带','木星','土星','天王星','海王星'])
for(const [n,name] of solar.route)assert.equal(solar.title(n),name)
for(const [i,[at]] of solar.route.entries()){
 const prev=i?solar.route[i-1][0]:100
 const far=solar.approach(i,at===400?379:at-Math.min(20,(at-prev)*.6))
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
assert(solar.approach(6,380).opacity>.4&&solar.approach(6,380).scale<.4)
assert(solar.approach(6,385).scale<solar.approach(6,395).scale)
assert.equal(solar.title(100),null)
assert.equal(solar.title(700),null)
console.log('OK: ordered solar encounters and route titles')

// Inspect drawing commands in logical sky coordinates without a GPU or clock.
const field=require('./wx-rise-world/starfield')
function sky(seed,H=720,top=153,bottom=249){
 const noop=()=>{}
 let positions,head
 const stack=[]
 const canvas={globalAlpha:1,beginPath:noop,moveTo:noop,lineTo:noop,closePath:noop,fill:noop,rotate:noop,scale:noop,bezierCurveTo:noop,
  createLinearGradient:()=>({addColorStop:noop}),
  arc(x,y){if(!head)positions.push([x,y,this.globalAlpha])},
  translate(x,y){head=[x,y*H/720]},
  save(){stack.push(this.globalAlpha)},restore(){this.globalAlpha=stack.pop()}}
 const draw=field(canvas,H,{top,bottom})
 return (t,n=200,look=false,elapsed=Infinity,extra={})=>{
  positions=[];head=null
  draw(n,{skySeed:seed,time:t,s:{phase:'ready'},...extra},look,elapsed)
  assert.equal(canvas.globalAlpha,1)
  return {positions,head}
 }
}
const fieldA=sky(42),initial=fieldA(0).positions
assert.deepEqual(initial,sky(42)(0).positions)
assert.notDeepEqual(initial,sky(43)(0).positions)
const later=fieldA(1).positions
assert.deepEqual(later,fieldA(1).positions)
assert.notDeepEqual(initial,later)
assert.notDeepEqual(later,fieldA(1,201).positions)
assert.deepEqual(later,fieldA(1,200,true).positions)
const speeds=initial.map(([x],i)=>Math.abs(later[i][0]-x)).filter(v=>v<10)
assert(Math.max(...speeds)>4*Math.min(...speeds))
for(const [H,top,bottom] of [[568,165,200],[720,153,249],[844,177,307]]){
 const frame=sky(200,H,top,bottom),starts=[]
 let active=false
 for(let i=0;i<1800;i++){
  const t=i/15,{head}=frame(t)
  if(head){
   assert(head[0]>0&&head[0]<360&&head[1]>=top&&head[1]<=bottom)
   if(!active)starts.push(t)
  }
  active=!!head
 }
 assert(starts.length>=8&&starts[0]>=4.5&&starts[0]<7.2)
 for(let j=1;j<starts.length;j++)assert(starts[j]-starts[j-1]>=7.99&&starts[j]-starts[j-1]<16.1)
}
const quiet=sky(200),view=sky(200)
let sawStreak=false
for(let i=0;i<240;i++){
 const t=i/15
 assert(!quiet(t,99).head)
 if(view(t,300,true,t).head)sawStreak=true
}
assert(sawStreak)
for(const [age,extra] of [[1,{}],[Infinity,{discoveryAt:6}],[Infinity,{s:{phase:'fall'}}]]){
 const draw=sky(200)
 draw(0)
 for(let i=0;i<120;i++){
  const t=i/20
  const block=extra.discoveryAt?{discoveryAt:t}:extra
  assert(!draw(t,200,false,age,block).head)
 }
}
console.log('OK: seeded star layers, camera movement, meteor cadence, short screens, scenery view and quiet periods')
// Real sky draw calls, including seven staggered streaks, two comet tails and
// the rotating corona. Observe geometry without exposing a gameplay cheat.
function sighting(seed,n,extra={},look=false){
 const noop=()=>{},alphas=[]
 let translations=0,curves=0,scales=0,opacity=0
 const ctx={
  globalAlpha:1,beginPath:noop,moveTo:noop,lineTo:noop,closePath:noop,fill:noop,rotate:noop,arc:noop,
  createLinearGradient:()=>({addColorStop:noop}),
  save(){alphas.push(this.globalAlpha)},restore(){this.globalAlpha=alphas.pop()},
  bezierCurveTo(){curves++},translate(){translations++;opacity=Math.max(opacity,this.globalAlpha)},scale(){scales++}
 }
 const draw=field(ctx,720,{width:360,top:153,bottom:249})
 for(let i=0;i<=100;i++){
  const time=i/10
  translations=scales=curves=opacity=0
  draw(n,{time,skySeed:seed,s:{phase:'ready'},...extra},look,Infinity)
  assert.equal(ctx.globalAlpha,1);assert.equal(alphas.length,0)
  if(curves||scales||translations>1)return {kind:curves?'comet':scales?'eclipse':'shower',opacity}
 }
 return null
}
for(const [seed,kind] of [[0,'shower'],[2,'eclipse'],[3,'comet']]){
 assert.equal(sighting(seed,325).kind,kind)
 assert.equal(sighting(seed,325,{hold:true}).kind,kind)
 assert(sighting(seed,325,{s:{phase:'air'}}).opacity<.34)
 for(const n of [299,400,500])assert.equal(sighting(seed,n),null)
 for(const extra of [{s:{phase:'fall'}},{s:{phase:'end'}},{panel:'starMap'}])assert.equal(sighting(seed,325,extra),null)
 assert.equal(sighting(seed,325,{panel:'skyReplay'},true),null)
}
console.log('OK: showers, comets, eclipses, focus dimming, quiet time and route boundaries')
