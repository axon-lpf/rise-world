const a=require('assert/strict'),get=p=>require('../wx-rise-climb-a31/'+p)
const rail=get('rail'),relay=get('spaceway/relay'),o=get('spaceway/model'),segment=get('spaceway/segment'),m=get('model')
let text=[],cases=0
const ctx=new Proxy({fillText(t,x,y){text.push([t,x,y])},createRadialGradient(){return {addColorStop(){}}}},{get:(c,k)=>c[k]||(()=>{})})
for(const [W,H,bottom] of [[320,568,0],[390,844,34],[430,932,34]]){
 const screen={W,H,bottom,dpr:1},rift=get('spaceway/rift')(ctx,screen)
 for(const n of [163,165,167,722,740,755,767,770]){
  const g=m.trial('A',n,2,1),s=segment.sceneFor(g)
  const portal=n===722,river=relay.enabled(g)
  const inspect=to=>{
   const lines=text.filter(([v])=>/^松手到 /.test(v))
   a.deepEqual(lines,to?[[ '松手到 '+to+' 阶',W/2-40,H-bottom-48 ]]:[])
   cases++;text=[]
  }
  if(portal){
   a(rift.touch(g,W/2,H-bottom-35))
   for(const ms of [0,524,525,600,675,676,1000]){
    rift.charge(g,ms);rift.draw(g,{});inspect(ms>=525&&ms<=675?755:740)
   }
   continue
  }
  if(river){
   a(relay.select(g,W/2,H-bottom-38,screen));a(!relay.select(g,3,H-bottom-38,screen))
   g.relayAim=true
   for(const ms of [65,413,414,511,512,564,616,617,714,715,940]){
    g.hold=ms/940;relay.paint(ctx,g,screen)
    const j={n:s.n,x:s.x,z:s.z,jump:{}}
    relay.launch(g,j,o.pathFor(s),ms);inspect(n+j.jump.step)
   }
   continue
  }
  g.rail=3;g.remote=true
  a(rail.ready(g))
  for(let ms=65;ms<=940;ms++){
   g.hold=ms/940;rail.paint(ctx,g,s,W,H,bottom)
   const h={...s,phase:'ready',hold:0}
   o.release(h,ms);rail.launch(g,h)
   inspect(h.jump.ok?n+(h.jump.step||1):0)
  }
  g.hold=null;g.reward={leap:3,gain:11};g.time=g.landed=1
  rail.paint(ctx,g,s,W,H,bottom)
  a(text.some(([t])=>t.includes('别处跳到 '+(n+1))))
  text=[]
 }
}
console.log(cases,'release previews OK')
