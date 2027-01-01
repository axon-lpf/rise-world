// node A50-城市交替耗时.cjs <A49.6> <A50.3>
// Background only, one 390 x 844 canvas. Include a synchronous pixel read.
const {createCanvas}=require(require.resolve('@napi-rs/canvas',{paths:[__dirname,require('path').resolve(__dirname,'../../.rise-qa')]}))
const fs=require('fs'),path=require('path')
const W=390,H=844,ids=[13,12]
global.wx={createOffscreenCanvas:({width,height})=>createCanvas(width,height)}
const dirs=process.argv.slice(2),rows=[]
for(const city of ids){
 const pair=dirs.map(dir=>{
 const get=k=>require(path.resolve(dir,k))
 const c=createCanvas(W,H).getContext('2d'),draw=get('ground')(c,W,H,{})
 const {skyLevel}=get('render')(c.canvas,c,{},{W,H,safe:47,bottom:34,dpr:1})
 const id=city-10
 const M=get('model'),g=M.trial('A',0,id,1)
 get('city').depart(g,true)
 const shots=[]
 while(g.n<30){
  const ms=Math.round(g.zone.center*get('route').duration)
  M.begin(g);M.charge(g,ms,()=>{});M.release(g,ms,()=>{})
  const j={...g.jump},n=g.n
  while(g.phase==='air')M.tick(g,1/60,()=>{})
  for(const dt of [-.10,-.04,0,.04,.10,.16]){
   const level=skyLevel(dt<0?{city:id,phase:'air',time:6,n,landed:5,jump:{...j,age:j.t+dt}}:{city:id,phase:'ready',time:6+dt,n:n+1,landed:6})
   shots.push(level)
  }
 }
 return i=>{const start=performance.now();draw(shots[i],i/30,id,-1,1);c.getImageData(0,0,1,1);return performance.now()-start}
 })
 for(let i=0;i<12;i++){pair[0](i);pair[1](i)}
 const samples=[[],[]],delta=[]
 for(let i=0;i<180;i++){
  for(const k of i%2?[0,1]:[1,0])samples[k].push(pair[k](i))
  delta.push(samples[1][i]-samples[0][i])
 }
 const q=a=>{a.sort((x,y)=>x-y);return [.5,.95].map(p=>+a[Math.floor(a.length*p)].toFixed(2))}
 rows.push({city,n:180,old:q(samples[0]),now:q(samples[1]),delta:q(delta)})
}
console.log(JSON.stringify(rows))