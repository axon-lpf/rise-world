// Each window is contained in one rear-view segment. Never skip a checkpoint.
const orbit=require('./spaceway/model')
const {stops,scenes,visits}=require('./route')
const windows=[[160,195],[240,300],[420,440],[600,640],[670,715],[740,780],[790,860],[900,940],[950,975]]
const start=n=>windows.find(([a,b])=>n>=a&&n<b)?.[0]
function step(n){
 if(n===42||n===722)return 3
 if(start(n)==null)return 1
 for(let d=1;d<=3;d++){
  const k=n+d
  if(stops.includes(k)||scenes[k]||visits[k]||k===167||k===175||k===254||k===266)return d
 }
 return 3
}
function valid(d){
 const list=d.flights??[],power=d.rail??0
 if(!Array.isArray(list)||list.length>200||!Number.isInteger(power*2)||power<0||power>3)return false
 if(d.riftExit!=null&&(![740,755].includes(d.riftExit)||!list.includes(722)))return false
 if(d.relays!=null&&(typeof d.relays!=='object'||Array.isArray(d.relays)||Object.keys(d.relays).some(k=>!['740','755'].includes(k)||!list.includes(+k)||![5,8,12].includes(d.relays[k]))))return false
 const c=d.carry
 const base=c?require('./stages')(c.n):d.from
 if(c&&(!['n','from','success','hits','extra','rail','prizes','stars'].every(k=>Number.isSafeInteger(c[k])&&c[k]>=0)||
  c.n<600||c.n>1200||base>d.n||base<d.from||c.rail%4||c.success+c.rail/4!==c.n-c.from||
  c.hits>c.success||c.hits>d.perfectHits||d.perfectHits-c.hits>d.success-c.success||
  c.extra>(d.extra||0)||c.extra%2||c.extra>2*Math.max(0,c.hits-10)||c.prizes>20000||
  c.stars!==c.success+c.rail+2*c.hits+c.extra+c.prizes))return false
 let cursor=base,extra=0,previous=-1
 const credit=n=>previous>=0&&start(n)!=null&&start(previous)===start(n)?3:0
 for(const n of list){
  if(!Number.isInteger(n)||(n===42||n===722||d.relays?.[n]?n<cursor:n<Math.max(cursor,start(n))+3-credit(n))||step(n)<2)return false
  previous=n;cursor=n===722&&d.riftExit?d.riftExit:n+(d.relays?.[n]||step(n))
  extra+=cursor-n-1
 }
 const bonus=d.railBonus??0
 if(!Number.isInteger(bonus)||bonus<0||bonus>extra*4||bonus%4)return false
 if(power&&(d.loss||(d.n===722?power!==3:start(d.n)==null||d.n<Math.max(cursor,start(d.n))+power-credit(d.n))))return false
 return (!list.length||d.n>=cursor)&&d.success-(c?c.success:0)+extra===d.n-base
}
const enabled=(g,n=g.n)=>(start(n)!=null||n===722&&g.rail===3)&&!g.tour&&!g.daily&&!g.sprint
const carries=(g,n)=>enabled(g,n)&&start(n)!==n
const ready=g=>enabled(g)&&g.rail===3&&step(g.n)>1
function points(g,s,W,H){
 const cam=require('./spaceway/height-test').attach(orbit.pose(s),s),path=orbit.pathFor(s)
 const project=require('./spaceway/render').project
 const pad=k=>{const p=path[s.n+k];return project(p.x,p.z,cam,W,H,cam.deck?.(p.index))}
 const d=step(g.n),far=pad(d),foot=project(s.x,s.z,cam,W,H)
 const dir=foot.x<W/2?1:-1
 const near={x:foot.x+dir*W*.285,y:foot.y-H*.052}
 if(cam.terrace){
  const aim=pad(1)
  if(require('./spaceway/height-test').config.style===12){
   // Reserve the outer margin for the shortcut, outside the active island.
   near.x=dir>0?W-35:35
   near.y=foot.y+([163,167].includes(g.n)?H*.093:g.n===161?H*.155:H*.015)
  }else
  if(Math.abs(aim.x-near.x)<W*.27&&near.y-aim.y<W*.13+30)near.y=foot.y+H*.036
 }
 return {near,far,foot,pad,d}
}
function select(g,s,W,H,x,y){
 if(!ready(g))return false
 const {near,far,pad,d}=points(g,s,W,H)
 if(Math.hypot(x-near.x,y-near.y)<=25)return true
 const dist=p=>Math.hypot(x-p.x,(y-p.y)*1.25)
 return dist(far)<=Math.min(28,W*.071)&&[1,2,3].every(k=>k===d||s.n+k>=orbit.pathFor(s).length||dist(far)+4<dist(pad(k)))
}
function launch(g,s){
 if(!g.remote||!ready(g))return
 const j=s.jump,z=orbit.landingWindow(s)
 if(Math.abs(j.power-z.center)*orbit.CHARGE_MS>70)return
 const d=step(g.n),p=orbit.pathFor(s)[s.n+d]
 Object.assign(j,{ok:true,step:d,targetX:p.x,targetZ:p.z,endZ:p.z,touchdown:{x:p.x,z:p.z},duration:d===2?1.02:1.16})
}
function finish(g,d,relay=false){
 if(!enabled(g)&&!d){g.rail=0;return}
 if(d){g.reward.leap=d;g.rail=g.reward.perfect?3:relay?0:2}
 else if(g.rail!==3)g.rail=Math.min(3,(g.rail||0)+(g.reward.perfect?1:.5))
 if(!carries(g,g.n))g.rail=0
 if(g.rail!==3)delete g.railIntroAt
 else if(ready(g)&&g.railIntroAt==null)g.railIntroAt=g.n
}
function paint(c,g,s,W,H,bottom){
 if((!enabled(g)&&!g.reward?.leap)||g.phase==='lost')return
 const {box,line,oval,label,star}=require('./art')(c),m=W/2,y=H-Math.max(10,bottom)-29
 const cyan='#88fff8',gold='#ffe192'
 function hint(msg,col=cyan){box(m-117,y-17,234,34,17,'#0a2248f5');label(msg,m,y,14,col)}
 if(g.phase==='air'){
  if(s.jump?.step)hint('星轨飞跃  ·  飞往 '+(g.n+s.jump.step)+' 阶')
  return
 }
 const landed=g.hold===null&&g.reward?.leap&&g.time-g.landed<1.2
 if(landed&&!ready(g)){
  hint('跨 '+g.reward.leap+' 阶  ★ +'+g.reward.gain+(g.rail===2?' · 保留两格星轨':' · 第 '+g.n+' 阶'),gold)
  return
 }
 if(g.rail!==3||g.hold!==null&&!g.remote)return 
 if(!ready(g)){if(g.hold===null)hint(carries(g,g.n+1)?'先落在 '+(g.n+1)+' 阶 · 保留星轨':'跳到 '+(g.n+1)+' 阶 · 本段结束');return}
 const {near,far,d}=points(g,s,W,H)
 const t=g.time
 c.save()
 for(let i=0;i<23;i++){
  const f=(i+(t*3)%1)/23
  const x=near.x+(far.x-near.x)*f+(near.x<m?-1:1)*Math.sin(f*Math.PI)*W*.16
  oval(x,near.y+(far.y-near.y)*f,i%5?1.6:3,i%5?1.6:3,i%5?cyan:'white')
 }
 c.strokeStyle=cyan;c.lineWidth=2
 c.beginPath();c.ellipse(far.x,far.y,W*.082,W*.038,0,0,Math.PI*2);c.stroke()
 const tx=Math.max(42,Math.min(W-42,far.x)),ty=far.y-W*.04-15
 box(tx-38,ty-12,76,24,12,'#123868')
 star(tx-25,ty,7,gold);label((g.n+d)+' 阶',tx+8,ty,14,cyan)
 oval(near.x,near.y,25+Math.sin(t*4),25+Math.sin(t*4),cyan)
 oval(near.x,near.y,22,22,'#123868');star(near.x,near.y-6,8,gold)
 label(g.reward?.leap?'接力':'飞跃',near.x,near.y+9,13,'#ffffff')
 if(g.hold===null){
  if(g.n!==722&&g.railIntroAt!=null&&g.railIntroAt!==g.n&&!g.reward?.leap)return
  hint(g.n===722?'引力星轨 · 按住飞跃到 725 阶':'按住'+(g.reward?.leap?'接力':'飞跃')+'到 '+(g.n+d)+' · 别处跳到 '+(g.n+1))
 }
 else{
  const z=orbit.landingWindow(s),power=g.hold
  const ok=Math.abs(power-z.center)*orbit.CHARGE_MS<=70
  const next=g.n+d,again=carries(g,next)&&step(next)>1
  const x=m-100,cy=H-bottom-38
  box(m-114,cy-25,228,48,16,'#0b203ffa')
  const nearOK=power>=z.lo&&power<=z.hi
  const msg=ok||nearOK?'松手到 '+(g.n+(ok?d:1))+' 阶':power<z.center?'再按一会儿':'蓄力过长'
  label(msg,m-40,cy-10,15,ok&&Math.abs(power-z.center)<=8.18/200?gold:cyan)
  label(ok?(again?'金心可接力':'金心完美'):power<z.center?'青区飞跃':nearOK?'近台':'',m+66,cy-10,12,gold)
  box(x,cy+4,200,8,4,'#485a76')
  box(x+200*z.center-14.89,cy+4,29.78,8,3,cyan)
  box(x+200*z.center-8.18,cy+4,16.36,8,2,gold)
  line(x+power*200,cy+1,x+power*200,cy+15,'white',3)
 }
 c.restore()
}
module.exports={windows,paint,select,points,launch,finish,enabled,ready,step,valid}





