const assert=require('node:assert/strict')
const get=k=>require('../wx-rise-climb-a31/'+k)
const m=get('model'),o=get('spaceway/model'),s=get('spaceway/segment'),view=get('spaceway/render')
const noop=()=>{},gradient=()=>({addColorStop:noop})
const ctx=new Proxy({globalAlpha:1,createRadialGradient:gradient,createLinearGradient:gradient,measureText:t=>({width:String(t).length*10})},{get:(o,k)=>k in o?o[k]:noop})
for(const [W,H,bottom] of [[320,568,0],[390,844,34],[430,932,34]]){
 const renderer=view.makeRenderer(ctx,{W,H,bottom,dpr:1,safe:30},{})
 let count=0
 for(let n=100;n<999;n++)if(o.isFlight(n)){
  const g=m.trial('A',n,2,1),z=s.sceneFor(g)
  g.time=5;g.rail=3
  const draw=()=>{ctx.globalAlpha=1;renderer.draw(s.sceneFor(g),g)}
  draw();s.begin(g);const ms=o.landingWindow(z).center*o.CHARGE_MS
  s.charge(g,ms,noop);draw();s.release(g,ms,noop)
  s.tick(g,.03,noop);draw()
  while(g.phase==='air')s.tick(g,1/30,noop)
  assert.equal(g.n,n+1)
  if(o.isFlight(g.n))draw()
  count++
 }
 assert.equal(count,480);console.log(W,count)
}
