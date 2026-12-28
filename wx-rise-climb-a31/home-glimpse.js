// Brief window into the island. Only a new high-water mark can start it.
const {stages}=require('./planet-growth')
const {makeWorld,span}=require('./home-world')
const {collection}=require('./souvenirs')
const {notice}=require('./rewards')
// Centre the detail that is changing, at a legible scale within the window.
const focus={
 3:[-103,1.04,48],10:[-89,.9,46],30:[-93,.78,53],
 60:[-38,1.19,47],100:[102,.64,46],200:[-102,.44,55],
 420:[-107,.46,56],600:[-16,.64,46],780:[-14,.49,42],
 900:[65,.48,55],935:[42,.77,37]
}
function current(g){
 if(!g.reward?.newLamp||!g.unseenLamp||g.tour||g.phase!=='ready'||g.hold!==null||!focus[g.n])return
 const age=g.time-g.landed-(g.n<=30?0:1.16)
 if(age<0||age>2.93)return
 return {age,opacity:span(age,-.07,.17)*(1-span(age,2.42,2.93))}
}
function glimpse(c,{W,H,safe,dpr},garden){
 const {box,oval,label,star}=require('./art')(c),world=makeWorld(c)
 const gifts=require('./souvenir-art')(c)
 function layout(n){
  const compact=n>=100&&H<740
  const w=compact?Math.min(W-102,256):Math.min(W-26,268)
  return {w,x:compact?12:(W-w)/2,y:compact?Math.max(40,safe+14)+37:safe+101,h:66}
 }
 function hit(g,px,py){
  if(!(current(g)?.opacity>.25))return false
  const {x,y,w,h}=layout(g.n)
  if(px<x||px>x+w||py<y||py>y+h)return false
  return px>=x+w-80&&py>=y+26?'button':'picture'
 }
 function draw(g){
  const frame=current(g)
  if(!frame)return
  const {age,opacity}=frame,n=g.n,t=g.time
  const {x,y,w,h}=layout(n)
  const [cx,k,base]=focus[n],p=span(age,.1,.87)
  const levels={}
  for(const e of stages)if(e.n<n)levels[e.n]=1
  levels[n]=p
  const event=stages.find(e=>e.n===n),style=g.homeStyle
  const tint=style.sky===1?'#e47984':style.sky===2?'#209c9b':'#3169b3'
  c.save();c.setTransform(dpr,0,0,dpr,0,0)
  c.globalAlpha*=opacity
  c.translate(x,y)
  const bg=c.createLinearGradient(0,0,140,h)
  bg.addColorStop(0,tint);bg.addColorStop(.78,'#173463');bg.addColorStop(1,'#10274b')
  box(0,0,w,h,21,'#ffe3a0')
  box(1.5,1.5,w-3,h-3,20,bg)
  c.save();c.clip()
  for(let i=0;i<10;i++)star(6+i*9,8+19*((i*17)%11)/10,1.4+Math.sin(t*3+i),'#ffe99e')
  world(n===100?31:69,24,n===100?21:17,g.homeSeed||0,n,t,0,true)
  const records=collection(g)
  c.save();c.translate(46-cx*k,base);c.scale(k,k)
  garden(t,g.homeSeed||0,age,null,levels,records,style)
  c.restore()
  if(n===30&&p>0)gifts.draw(0,records[0],76,29-12*(1-p),.28*p,t,true)
  const veil=c.createLinearGradient(78,0,116,0)
  veil.addColorStop(0,'#17346300');veil.addColorStop(.85,'#173463');veil.addColorStop(1,'#10274b')
  c.fillStyle=veil;c.fillRect(78,0,w-78,h)
  const a=span(age,0,.38),dx=46+(event.x-cx)*k,dy=base+event.y*k
  if(age<1.25){
   for(let j=0;j<8;j++){
    const f=Math.max(0,a-.034*j),r=(1-j/8)*(1-span(age,.55,1.1))
    const sx=74+(dx-74)*f,sy=6+(dy-6)*f*f
    if(j)oval(sx,sy,2*r,2*r,'#ffdf85')
    else star(sx,sy,8*r,'#fffbcb')
   }
  }
  c.restore()
  const tx=(w+94)/2,button=w-43
  const reward=n<=30?notice(g):null
  const narrow=w<258
  const heading=n===3?'你的星球亮起了第一盏灯':reward?.text||g.homeName||'我的星球'
  const gift=g.ribbon?.t===g.landed&&(n>=100||age>1.2)
  const grass=n===10
  const title=grass?event.title:gift?'获得'+require('./scarf').names[g.ribbon.i]:narrow?event.title:heading
  const detail=grass?(gift?'获得'+require('./scarf').names[g.ribbon.i]:
   g.reward.song?'乐章 · '+g.reward.song:'第 30 阶长成幼树'):narrow?'家园':event.title
  label(title,tx,20,Math.min(14,(w-104)/title.length),'#fff4cd')
  label(detail,(95+button-32)/2,44,Math.min(13,(button-132)/detail.length),'#e2fcff')
  box(button-31,31,62,26,13,'#94f3d9')
  label(grass||gift?'看星球':'去看看',button-4,44,13,'#133455')
  label('›',button+21,43,19,'#133455')
  c.restore()
 }
 return {hit,draw}
}
module.exports={current,glimpse}
