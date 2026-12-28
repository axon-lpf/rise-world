const {makeWorld,span}=require('./home-world')
const {places}=require('./planet')
const art=require('./art')
const pi=Math.PI,tau=pi*2
const frac=x=>x-Math.floor(x)
const gold='#ffdb7f',mint='#87fff0',cream='#fff9d9'
const points=[[-66,31],[-48,40],[-28,32],[-11,56],[10,64],[33,62],[51,46],[72,32],[67,4],[48,-7],[31,4],[14,16],[-6,8],[-29,12],[-49,-1],[-62,-21],[-39,-37],[-15,-29],[5,-43],[32,-58],[52,-41]]
// Positions are fixed on the map. A late find never moves an earlier star.
const constellations=[[-126,-76],[-112,-100],[-89,-96],[-76,-122],[-49,-129],[-39,-151],
 [48,-132],[70,-117],[96,-119],[107,-86],[126,-82],[128,-57],
 [-131,-24],[-147,6],[-130,48],[134,52],[143,20],[134,-8]]
module.exports=function decorations(c){
 const {oval,poly,star,line}=art(c),world=makeWorld(c)
 const targets=[]
 function glow(x,y,r,tint){
  const gr=c.createRadialGradient(x,y,0,x,y,r)
  gr.addColorStop(0,tint);gr.addColorStop(.42,tint.slice(0,7)+'54');gr.addColorStop(1,tint.slice(0,7)+'00')
  c.fillStyle=gr;c.fillRect(x-r,y-r,2*r,2*r)
 }
 function chosen(x,y,t,col){
  c.save();c.translate(x,y);c.rotate(t*.44)
  for(let i=0;i<4;i++){
   c.beginPath();c.arc(0,0,9+.85*Math.sin(t*4),.2,1.19)
   c.strokeStyle=col;c.lineWidth=1.2;c.stroke();c.rotate(pi/2)
  }
  c.restore()
 }
 // A visit lights only the new stretch. Earlier lights stay on throughout.
 const arrivalTime=1.12
 function lampTime(i,count,first){
  if(first<0)return i*1.85/Math.max(7,count)
  return i<first?-1:arrivalTime+(i-first)*1.55/Math.max(7,count-first)
 }
 function lampMap(count,t,age,focus,mini=false,first=-1){
  c.save()
  c.beginPath();c.arc(0,0,99,0,tau);c.clip()
  const gradient=c.createLinearGradient(0,-100,0,94)
  gradient.addColorStop(0,'#17224e00');gradient.addColorStop(.52,'#14296567');gradient.addColorStop(1,'#130f4160')
  c.fillStyle=gradient;c.fillRect(-100,-100,200,200)
  for(let i=0;i<count;i++){
   const p=span(age-lampTime(i,count,first),0,.25)
   if(!p)break
   const [x,y]=points[i]
   if(i){
    const [ax,ay]=points[i-1],dx=x-ax,dy=y-ay
    const bx=ax+dx*p,by=ay+dy*p
    c.beginPath();c.moveTo(ax,ay)
    c.quadraticCurveTo(ax+(dx*.5+dy*.18)*p,ay+(dy*.5-dx*.18)*p,bx,by)
    c.lineWidth=3.8;c.strokeStyle='#f37b333d';c.stroke()
    c.lineWidth=1.1;c.strokeStyle='#ffec9ace';c.stroke()
   }
   c.save();c.globalAlpha*=p
   const f=focus===i,b=.86+.14*Math.sin(t*3+i*4),flame=1+1.2*(1-p)
   glow(x,y,(f?17:11)*flame,'#ffac28ec')
   if(!mini)for(let j=1;j<=6;j++){
    const a=j*2.4+i,d=3+5*frac(j*.671+i*.17)
    oval(x+Math.sin(a)*d,y+Math.cos(a)*d,.65,.58,j%2?'#ffbd4b':'#fff5a8')
   }
   oval(x,y,2.7*b,2.7*b,'#ffbf3f')
   star(x,y,(f?6.9:4.6)*b*flame,cream)
   oval(x,y,1.45,1.45,'#ffffff')
   if(!mini&&p>.5)targets.push([0,i,x,y])
   c.restore()
  }
  c.restore()
 }
 function crown(y,t,strength,focus=false){
  if(!strength)return
  c.save();c.translate(0,y+2*Math.sin(t*1.8));c.rotate(-.08)
  c.scale(.63+.37*strength,.63+.37*strength);c.globalAlpha*=strength
  glow(0,0,42,'#ffb434ac')
  oval(0,12,22,4,'#ffa34266')
  poly([-24,-9,-12,-1,0,-17,12,-1,24,-9,18,11,-18,11],'#b95432')
  poly([-24,-10,-11,-4,0,-19,11,-4,24,-10,17,7,-17,7],'#ffbd44')
  poly([-24,-10,-11,-4,-17,7],'#fff7a8')
  poly([0,-19,0,7,-11,-4],'#ffe57b')
  poly([11,-4,24,-10,17,7],'#ffdf64')
  line(-16,9,16,9,'#fff3a0',3.6)
  for(const x of [-24,0,24]){
   const y=x?-10:-18
   oval(x,y,3,3,'#ffcc4e');star(x,y,5,cream)
  }
  poly([-5,0,0,-7,5,0,0,6],cream);poly([-3,0,0,-4,3,0,0,4],'#e95d66')
  for(const i of [-1,1])star(33*i,-5+5*Math.sin(t*2+i),4,gold)
  if(focus)star(0,0,6+Math.sin(t*3)*2,'#ffffff')
  c.restore()
 }
 function curtain(t){
  for(let k=0;k<3;k++){
   const col=[mint,'#ac9aff','#7bb7ff'][k]
   const gr=c.createLinearGradient(0,-163,0,-26)
   gr.addColorStop(0,col+'00');gr.addColorStop(.53,col+'41');gr.addColorStop(1,col+'13')
   c.beginPath()
   for(let i=0;i<=90;i++){
    const x=-280+i*6.25,y=-73+13*Math.sin(x*.035+t*.61+k)+.0012*x*x+8*Math.cos(x*.069-t*.55)-k*10
    c.lineTo(x,y)
   }
   c.lineWidth=1.2;c.strokeStyle=col+'ad';c.stroke()
   c.lineTo(283,-180);c.lineTo(-280,-180);c.closePath();c.fillStyle=gr;c.fill()
   for(let i=0;i<90;i++){
    const x=-280+i*6.25,y=-73+13*Math.sin(x*.035+t*.61+k)+.0012*x*x+8*Math.cos(x*.069-t*.55)-k*10
    const h=18+42*frac(i*.837+k*.413)
    const v=c.createLinearGradient(x,y-h,x,y)
    v.addColorStop(0,col+'00');v.addColorStop(1,col+'39')
    line(x,y,x+13,y-h,v,1.22)
   }
  }
 }
 function shooting(t,tail){
  const p=frac(t*.19)
  c.save()
  c.globalAlpha*=Math.sin(pi*p)
  c.translate(194-p*420,-162+225*p);c.rotate(-.49)
  for(let i=0;i<(tail?3:1);i++){
   const gr=c.createLinearGradient(0,0,80,0)
   gr.addColorStop(0,[cream,mint,'#ff99df'][i]);gr.addColorStop(1,'#adfff900')
   poly([-1,0,85,i*5-5,70,i*5,0,2],gr)
  }
  star(0,0,6,cream);c.restore()
 }
 function orbit(t,ids,age,focus){
  if(!ids.length)return
  c.save();c.rotate(.16)
  c.beginPath();c.arc(0,0,114,-.54,pi+.54)
  c.lineWidth=.85;c.strokeStyle='#8efffa56';c.stroke()
  for(const i of ids){
   const a=-.43+[.2,.78,.33,.68,.44,.12,.88,.526,.025,.975][i]*(pi+.86)+.036*Math.sin(t*.63+i)
   const x=114*Math.cos(a),y=114*Math.sin(a),col=i===9?gold:mint
   if(age>.54+.085*i)targets.push([1,i,114*Math.cos(a+.16),114*Math.sin(a+.16)])
   c.save();c.translate(x,y);c.rotate(-.16)
   c.globalAlpha*=span(age,.35+.085*i,.7+.085*i)
   glow(0,0,13,i===9?'#ffc855cd':'#1effe2bc')
   oval(-1,3,3.35,2.46,col);line(1.4,3,1.4,-6,col,1.65)
   poly([1,-6,6,-4,5.8,-1,1,-3],col)
   if(focus===i)chosen(0,0,t,col)
   c.restore()
  }
  c.restore()
 }
 function delivery(scenery,first,seed,t,age){
  const [x,y]=points[first]
  const a=span(age,.04,.35)*(1-span(age,2,2.85))
  const sx=102,sy=-72
  c.save();c.globalAlpha*=a
  const bob=3*Math.sin(t*2.5)-14*span(age,1.6,2.85)
  glow(sx,sy+bob,41,'#ffe393a8')
  if(!first)scenery.kitten(sx,sy+bob,t,.8)
  else{
   oval(sx,sy+bob,22,22,gold)
   scenery.stamp(places[first],sx,sy+bob,20,seed)
  }
  c.restore()
  const u=(age-.32)/(arrivalTime-.32)
  if(u>0&&u<1.28){
   // Taper the trail along the same arc as its leading star.
   for(let i=18;i>=0;i--){
    const p=u-i*.015
    if(p<0||p>1)continue
    const px=sx+(x-sx)*p-60*p*(1-p),py=sy+23+(y-sy-23)*p-135*p*(1-p)
    const r=(1-i/19)*2.6
    if(!i){
     glow(px,py,20,'#ffb01def');star(px,py,9,gold);star(px,py,6,cream)
    }else oval(px,py,r,r,i%4?gold:cream)
   }
  }
  const p=span(age,arrivalTime-.04,arrivalTime+.83)
  if(p>0&&p<1){
   c.save();c.globalAlpha*=1-p
   glow(x,y,26+18*p,'#ffb535ff')
   c.beginPath();c.arc(x,y,4+26*p,0,tau);c.lineWidth=1.4;c.strokeStyle=gold;c.stroke()
   for(let j=0;j<7;j++){
    const theta=j*tau/7,d=5+Math.sqrt(p)*(j%2?24:34)
    star(x+Math.cos(theta)*d,y+Math.sin(theta)*d,3.5,cream)
   }
   star(x,y,12,cream);c.restore()
  }
 }
 // A colour in the cloud cover is the only hint of the garden before
 // the coastline is revealed. Keep its texture and the night side visible.
 function climate(g,t){
  if(!g?.[3])return
  const meadow=g[10]||0,tree=g[200]||0,bloom=g[600]||0
  c.save()
  c.beginPath();c.arc(0,0,98,0,tau);c.clip()
  const sky=c.createLinearGradient(-35,-92,28,82)
  sky.addColorStop(0,'#dffff348')
  sky.addColorStop(.3,'#2ef9cda8')
  sky.addColorStop(.71,'#03a5898c')
  sky.addColorStop(1,'#1d478300')
  c.save();c.globalAlpha*=.18*g[3]+.47*meadow+.35*tree
  c.fillStyle=sky;c.fillRect(-100,-100,200,200)
  c.restore()
  if(g[60]){
   c.globalAlpha*=.23*g[60]+.28*(g[100]||0)+.49*bloom
   const light=c.createRadialGradient(-52,-64,0,-52,-64,138)
   light.addColorStop(0,'#fffecfcb');light.addColorStop(.42,'#ffb3928c');light.addColorStop(1,'#ffade100')
   c.fillStyle=light;c.fillRect(-100,-100,200,200)
   for(let i=0;i<19;i++){
    const u=frac(i*.618+t*.018),x=-103+206*u,y=-52+26*Math.sin(i*8-u*2)
    c.beginPath();c.moveTo(x-20,y+3);c.quadraticCurveTo(x,y+9,x+18,y-5)
    c.strokeStyle=i%2?'#fff8d581':'#ffbcba77';c.lineWidth=i%3+1;c.stroke()
   }
  }
  c.restore()
 }
 function draw(state,t,age,category,index,elapsed,scenery,levels,sky){
  targets.length=0
  const {seed,peak,groups}=state
  const [lamps,songs,encounters,feats]=groups
  const id=groups[category][index],focus=k=>category===k?id:-1
  const ready=span(age,.15,1.12)
  c.save();c.globalAlpha*=ready
  if(feats.includes(4)&&(!sky||focus(3)===4)){
   c.save();c.globalAlpha*=focus(3)===4?1:.73;curtain(t);c.restore()
  }
  if(feats.includes(1))for(let i=1;i<=3;i++)shooting(t+i*1.47,false)
  if(feats.includes(2))shooting(t*.78,true)
  for(const i of encounters){
   const [x,y]=constellations[i],f=focus(2)===i
   if(ready>.5)targets.push([2,i,x,y])
   if(i%6&&encounters.includes(i-1))line(...constellations[i-1],x,y,'#b4e6ff75',.96)
   glow(x,y,f?19:9,'#a6baffba');star(x,y,(f?7:4)+Math.sin(t*2+i),cream)
   if(f)chosen(x,y,t,mint)
  }
  if(feats.includes(3))for(const side of [-1,1]){
   const a=t*.58+(side===1?0:pi)
   const x=Math.cos(a)*145,y=72*Math.sin(a)-x*.25
   const f=focus(3)===3
   glow(x,y,f?33:16,'#70faffde');star(x,y,f?11:6,cream);star(x-9,y+5,3,mint)
  }
  c.restore()
  const lit=feats.includes(0)
  if(lit){
   c.save();c.rotate(t*.45+(focus(3)===0?tau*span(elapsed,0,2):0))
   for(let i=1;i<=42;i++){
    c.rotate(-.017)
    const r=2.1-i*.044
    oval(102,0,r,r,'#ffca69')
   }
   glow(102,0,17,'#ffc95eff');star(102,0,6,cream)
   c.restore()
  }
  const first=state.arrival??-1,lightAge=state.skip?3:age
  world(0,0,100,seed,Math.max(900,peak),t,0,false,()=>{
   if(!seed)climate(levels,t)
   lampMap(lamps.length,t,lightAge,focus(0),false,first)
  })
  if(category===0&&id!=null&&lightAge>lampTime(id,lamps.length,first)+.18)chosen(...points[id],t,cream)
  orbit(t,songs,age,focus(1))
  if(first>=0&&age<2.85)delivery(scenery,first,seed,t,age)
  if(feats.includes(5)){
   crown(-119,t,span(age,.78,1.53),focus(3)===5)
   if(age>1)targets.push([3,5,0,-119])
  }
  if(category===3&&elapsed<2.6&&(id===1||id===2)){
   for(let j=0;j<(id===1?4:1);j++)shooting(elapsed*1.6+j*.36,id===2)
  }
 }
 return {draw,crown,lampMap,lampTime,glow,targets,points}
}
