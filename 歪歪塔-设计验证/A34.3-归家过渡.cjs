const assert=require('assert/strict'),get=n=>require('../wx-rise-climb-a31/'+n)
const {createCanvas}=require('../.rise-qa/node_modules/@napi-rs/canvas')
for(const mode of ['on','absent','memory','draw']){
 const W=320,H=568,screen={W,H,dpr:3,safe:18}
 let buffers=0,blits=0
 global.wx=mode==='absent'?{}:{createOffscreenCanvas({width,height}){
  buffers++
  assert(width*height<805000)
  if(mode==='memory')throw Error('full')
  return createCanvas(width,height)
 }}
 const ctx=createCanvas(W,H).getContext('2d'),draw=ctx.drawImage.bind(ctx)
 ctx.drawImage=(...args)=>{blits++;if(mode==='draw')throw Error('unavailable');draw(...args)}
 const porch=get('spaceway/porch')(ctx,screen)
 const g=get('model').trial('A',990,2,1)
 Object.assign(g,{n:999,phase:'won',peak:999,reward:{},landed:0,homeSeed:76})
 for(let i=0;i<2;i++){
  g.reward={}
  for(let t of [0,.04,.13,.34,.98,1.12,1.4,1.63,3]){
   g.time=t
   porch(g,999,t,get('spaceway/home-sky').arrival(g))
   assert.equal(ctx.globalAlpha,1)
  }
 }
 assert.equal(buffers,mode==='absent'?0:2)
 assert.equal(blits,mode==='draw'?2:mode==='on'?8:0)
 console.log(mode,buffers,blits)
}
