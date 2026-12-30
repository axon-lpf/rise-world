// World coordinates are the playable top edge. The underside is decorative.
const {cap}=require('../route')
const strata=require('../strata')
const {fade}=require('./island')

// Only side-view surfaces change. The last rear-view island at 440 stays icy.
// Four rock tones, outline, then three tones for the playable lip.
const amber=['#ffdd9f','#ba7042','#86413d','#462239','#48273d','#fff1d4','#dca175','#925439']
const slate=['#e9f5ff','#998c95','#644e61','#362944','#372d52','#ffffff','#d4edff','#72a4dc']
const shale=['#c7f8f5','#648797','#495571','#222d53','#172e54','#ecffff','#9fe4eb','#5189a9']
const glass=['#b3fff9','#35cedc','#217298','#0f3a66','#15375d','#ebffff','#81f6eb','#3592c3']
const violet=['#b6edff','#798bff','#5650bf','#241e62','#28205e','#f0ffff','#a6dfff','#6461da']
const ocean=['#90faff','#498deb','#4141a8','#17296b','#19245e','#e6faff','#84eeff','#4076d4']
const surfaces=[]
function surface(n){
 if(surfaces[n])return surfaces[n]
 const frost=cap((n-459)/18),vein=cap((n-479)/20)
 const aurora=cap((n-515)/7),blue=cap((n-530)/10)
 const mix=(a,b,f)=>a.map((col,i)=>fade(col,b[i],f))
 const colors=n<440?glass:n===440?mix(glass,amber,.42):n<480?mix(amber,slate,frost):n<500?mix(slate,shale,vein)
  :n<530?mix(glass,violet,cap((n-509)/12)):mix(violet,ocean,blue)
 return surfaces[n]={colors,frost,vein,aurora,blue}
}
module.exports=c=>{
 const {poly,line,star}=require('../art')(c)
 function mineral(n,shape,frost,vein){
  const {k,h,tip,d}=shape,s=Math.sin(n*2.6)
  // Broken sandstone planes. Two thin, curved strata recall the rings.
  poly([-48,1,-14,9,tip-9,h,-44,h],'#45283c9c')
  poly([-14,9,9,9,tip,h,tip-9,h],'#ffe1b452')
  poly([9,9,43,3,tip+14,h,tip,h],'#3a223d8c')
  poly([41,2,30,25,tip,h,20,16],'#ffcc9264')
  if(k===2)poly([-8*d,27,-31*d,15,-16*d,37],'#ffeab473')
  c.save()
  c.scale(d,1)
  for(let j=0;j<2;j++){
   const y=9+(8+3*s)*j+2*s
   c.beginPath();c.moveTo(-46,y-3)
   c.bezierCurveTo(-13,y+11,19,y+4,46,y-8)
   c.bezierCurveTo(24,y+7,-12,y+16+3*s,-46,y-3)
   c.fillStyle=j?'#ffbb6899':'#ffe7a6e0';c.fill()
  }
  poly([-40,8,-21,18,-11,31,-24,20],'#45283ca1')
  poly([-26,16,-20,20,-15,29,-21,23],'#ffdd9bbd')
  poly([12,9,20,15,13,25,17,15],'#58283d8c')
  poly([16,12,35,8,29,20],'#ffd69477')
  if(frost){
   // Frost collects along the rim, leaving rock visible underneath.
   const y=10+frost*8+1.5*s
   c.save();c.globalAlpha*=.5+Math.min(.5,frost*1.7)
   poly([-51,-9,51,-9,49,8,29,y-3,22,y+4,8,y,2,y+4,-10,y+2,-17,y+6,-27,y,-39,y-2], '#6c9acc')
   poly([-51,-9,51,-9,49,6,29,y-6,22,y+1,8,y-2,3,y+2,-11,y-2,-18,y+3,-27,y-4,-39,y-3], '#c4e2ff')
   poly([-51,0,51,0,30,y-7,17,y-5,-3,y,-19,y-3,-30,y-4],'#f6ffff')
   poly([-21,9,-10,12,-18,y+3],'#85b5ee')
   poly([22,9,29,y-5,22,y+1],'#ffffff')
   c.restore()
  }
  if(vein){
   // Embedded crystals grow in the rock without changing its silhouette.
   const x=tip*d
   for(let i=0;i<2;i++){
    const a=i?-17+5*s:11+4*s,b=i?x-17:x+2
    const u=(i?6:8)+vein*(i?4:7),y=16+(h-14)*(i?.16+.38*vein:.29+.63*vein)
    poly([a-u,9,a+1,12,a+u,7,b,y],'#1682a2')
    poly([a-u,9,a+1,12,b,y],'#4ae4df')
    poly([a-u,9,a-u*.45,11,b,y],'#dcfffb')
    poly([a+1,12,a+u,7,a+u*.45,17,b,y],'#29b1bc')
    poly([a+1,12,a+u,7,a+u*.45,17],'#b5fff4')
   }
  }
  c.restore()
  poly([-50,0,-6,7,50,0,28,10,-6,14,-38,8],'#4028446b')
 }
 function crystal(n,{k,h,tip,d}){
  const s=Math.sin(n*2.6)
  poly([-50,0,-24,9,-15,43,-39,28],'#1468ab9c')
  poly([-40,4,-27,9,-32,23],'#d3ffffd9')
  poly([-28,8,tip-7,12,tip,h,-17,h*.72],'#e2ffff66')
  poly([tip-7,12,tip+12,11,tip,h],'#1255a073')
  poly([tip+12,11,38,5,22+s*6,h*.71,tip,h],'#11438177')
  poly([32,7,15,h*.76,tip,h,21,16],'#72dbff98')
  poly([34,7,27,21,21,16],'#d4ffff9c')
  poly([tip,h,9,h*.51,14,h*.61],'#a4f6fd88')
  poly([38,5,50,0,42,25,23,34],'#1d8eda')
  poly([22+s*6,h*.71,38,5,31,20],'#b6f5ffce')
  poly([-50,1,-7,10,49,0,36,8,-6,15,-43,9],'#1a629999')
  poly([-19,9,6,11,-5,16,-18,25],'#ccfff773')
  if(k===2){
   poly([-31*d,14,-8*d,27,-16*d,37],'#bcffff80')
   poly([-8*d,27,10*d,18,tip,h,-4*d,h-9],'#1b459b69')
   line(-8*d,27,tip,h,'#d4ffffa0',1.5)
  }
  for(let i=0;i<3;i++){
   const u=tip-14+i*5
   line(u,7,u+17,h+4,i===1?'#ecffffa1':'#9dffff68',i===1?2:1)
  }
 }
 function curtains(n,t,h,amount,blue){
  c.save()
  c.globalAlpha*=amount
  const shift=2*Math.sin(t*.55+n),end=h*.68+shift
  c.globalAlpha*=1-.72*blue
  const glow=c.createLinearGradient(0,6,0,h)
  glow.addColorStop(0,'#2534a933');glow.addColorStop(.48,'#854be6ac')
  glow.addColorStop(1,'#5525b5cc')
  c.fillStyle=glow;c.fillRect(-50,0,100,h)
  const ribbon=c.createLinearGradient(-38,0,38,0)
  ribbon.addColorStop(0,'#71c3ff');ribbon.addColorStop(.34,'#69fff2')
  ribbon.addColorStop(.68,'#e4a3ff');ribbon.addColorStop(1,'#8eb6ff')
  c.beginPath();c.moveTo(-45,11)
  c.bezierCurveTo(-14,12+shift,9,end+7,44,8)
  c.bezierCurveTo(16,end+18,-19,18+shift,-45,11)
  c.fillStyle=ribbon;c.fill()
  for(let i=-3;i<=3;i++){
   const x=i*9+shift+3*Math.sin(n+i*7),y=14+(end-12)*(.78-.07*i*i)
   poly([x-3,9,x+4,y,x+1,y+2,x-3,13],i<0?'#7ffffe70':'#f9d6ff73')
  }
  c.restore()
 }
 return function shard(n,x,y,w,t,target,age=-1,perfect=false,lit=1){
  const {colors,frost,vein,aurora,blue}=surface(n),deep=n===500
  const shape=strata(n),{h,tip,edge}=shape
  const fire=age<0?0:Math.sin(Math.PI*cap(age/(perfect?.53:.35))**.65)
  const hot=target?lit:fire
  c.save()
  c.translate(x,y);c.scale(w/100,deep?1:Math.min(w/100,1))
  const cold=c.createLinearGradient(-22,0,10,h)
  cold.addColorStop(0,colors[0]);cold.addColorStop(.38,colors[1])
  cold.addColorStop(.76,colors[2]);cold.addColorStop(1,colors[3])
  const hull=[-50,0,-39,-6,12,-8,38,-5,50,0,...edge]
  poly(hull,cold)
  c.strokeStyle=colors[4];c.lineJoin='round';c.lineWidth=2;c.stroke()
  c.save();c.clip()
  if(n>=440&&n<500)mineral(n,shape,frost,vein)
  else{
   crystal(n,shape)
   if(aurora)curtains(n,t,h,aurora,blue)
  }
  if(fire){
   const glow=c.createLinearGradient(-9,0,7,h)
   glow.addColorStop(0,'#fff7ad');glow.addColorStop(.6,'#ffaf45');glow.addColorStop(1,'#e86f3438')
   c.save();c.globalAlpha*=fire*.91;c.fillStyle=glow;c.fillRect(-51,-8,102,h+9)
   poly([-10,8,12,3,tip,h],'#fff8b6c7');c.restore()
  }
  c.restore()
  const rim=c.createLinearGradient(0,-7,0,10)
  rim.addColorStop(0,colors[5]);rim.addColorStop(.6,colors[6]);rim.addColorStop(1,colors[7])
  const face=[-50,0,-39,-6,12,-8,38,-5,50,0,34,7,-6,11,-34,7]
  poly(face,rim)
  if(hot){
   c.save();c.globalAlpha*=hot
   poly([-50,0,-39,-3,38,-3,50,0,34,5,-6,7,-34,5],'#ffda6b')
   poly([-50,0,-3,4,49,0,34,5,-6,7,-34,5],'#ef9330')
   c.restore()
  }
  line(-48,0,48,0,'#fffff0',2)
  line(-38,5,-8,9,'#fffce7ad',1)
  poly([-36,-2,-26,-5,5,-6,-12,-3],'#ffffffac')
  for(const d of [-1,1]){
   const b=44*d
   star(b,1,2+Math.sin(t*3+d)*1.1+fire*5,'#fffde2')
  }
  if(deep||n===510||n===520)star(-1,15,4+fire*3,'#fffed9')
  c.restore()
 }
}
