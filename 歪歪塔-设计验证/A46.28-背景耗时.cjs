// node A46.28-背景耗时.cjs <packed project> [other packed project]
// Background only, one 390 x 844 canvas. Include a synchronous pixel read.
const {createCanvas}=require(require.resolve('@napi-rs/canvas',{paths:[__dirname,require('path').resolve(__dirname,'../../.rise-qa')]}))
const fs=require('fs'),path=require('path')
const W=390,H=844,ids=[11,12,13,3,4,5,6,7,8]
global.wx={createOffscreenCanvas:({width,height})=>createCanvas(width,height)}
function test(dir){
 const get=k=>require(path.resolve(dir,k))
 const rows=[]
 for(const id of ids){
  const c=createCanvas(W,H).getContext('2d'),city=get('crossing')
  const view=city.view(c,{W,H,safe:47,bottom:34},get('sprites')(c))
  const main=get('ground')(c,W,H,{})
  const g=city.start(null,false,id>=10?7:id)
  function render(n,t){
   g.n=Math.floor(n);g.time=t
   const start=performance.now()
   if(id<10)view.place(g).scene(g,n)
   else main(n,t,id%10,-1,id===11?1:null)
   c.getImageData(0,0,1,1)
   return performance.now()-start
  }
  const times=[[],[]]
  for(let j=0;j<5;j++)render(13+j*1.75,j)
  for(let j=0;j<36;j++){
   const n=6.18+23.7*j/35
   times[1].push(render(n,j))
   render(n,j+.12)
   times[0].push(render(n,j+.17))
  }
  const [stationary,moving]=times.map(values=>{
   values.sort((a,b)=>a-b)
   return [.5,.95].map(q=>+values[Math.floor(q*values.length)].toFixed(2))
  })
  console.log(id,stationary,moving)
  rows.push({id,stationary,moving})
 }
 return rows
}
for(const root of process.argv.slice(2))console.log(path.basename(path.dirname(root)),JSON.stringify(test(root)))