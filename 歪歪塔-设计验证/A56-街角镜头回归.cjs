// node A56-街角镜头回归.cjs <baseline> <candidate>
const path=require('node:path'),assert=require('node:assert/strict')
const {createCanvas,loadImage}=require(require.resolve('@napi-rs/canvas',{paths:[__dirname,path.resolve(__dirname,'../../.rise-qa')]}))
const dirs=process.argv.slice(2).map(s=>path.resolve(s))
assert.equal(dirs.length,2)
global.wx={createOffscreenCanvas:({width,height})=>createCanvas(width,height)}
const timing=!!process.env.TIMING
async function run(W,H,dpr){
 const w=Math.floor(W*dpr),h=Math.floor(H*dpr),images={}
 const contexts=dirs.map(dir=>{
  const ctx=createCanvas(w,h).getContext('2d')
  ctx.setTransform(dpr,0,0,dpr,0,0)
  const draw=require(path.join(dir,'ground'))(ctx,W,H,images,{},dpr)
  return (level,t)=>{
   const start=performance.now()
   ctx.clearRect(0,0,W,H)
   draw(level,t,0)
   ctx.getImageData(0,0,1,1)
   return [performance.now()-start,timing?null:Buffer.from(ctx.getImageData(0,0,w,h).data.buffer)]
  }
 })
 let n=0
 const times=[[],[]]
 function step(level){
  const frames=[]
  for(const i of [n%2,1-n%2]){
   const [ms,pixels]=contexts[i](level,n/30)
   frames[i]=pixels
   if(timing&&n>=10)times[i].push(ms)
  }
  if(!timing)assert(frames[0].equals(frames[1]),'level '+level+' frame '+n+' W '+w)
  n++
 }
 if(!timing){step(0);step(1);step(11)}
 images.street=await loadImage(path.join(dirs[0],'assets/street.jpg'))
 if(!timing)step(12)
 images.bay=await loadImage(path.join(dirs[0],'assets/bay.jpg'))
 if(timing){
  for(let j=0;j<190;j++)step((j%90+.5)/9)
 }else{
  for(const level of [0,.001,.123,.99,1,1.07,2.5,4.12,5.7,8,9.99,10,10.1,11,11.95,12,14.5,15,16.999,17,18,30,45,51]){
   step(level);step(level);step(level)
  }
 }
 console.log(w,h,n,timing?times.map(a=>{
  a.sort((x,y)=>x-y)
  return [a.reduce((x,y)=>x+y)/a.length,a[Math.floor(a.length/2)],a[Math.ceil(a.length*.95)-1]].map(v=>+v.toFixed(3))
 }):'RGBA identical')
}
;(async()=>{
 for(const [w,h,d] of timing?[[390,844,2],[390,844,Math.sqrt(720000/390/844)]]:[[390,844,2],[390,844,Math.sqrt(720000/390/844)],[320,568,1],[430,932,1.875],[768,820,1]])await run(w,h,d)
})().catch(e=>{console.error(e);process.exitCode=1})
