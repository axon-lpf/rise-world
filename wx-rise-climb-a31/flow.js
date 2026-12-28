// Pure presentation: no timers, saved state or changes to the flight model.
const levels=[
 {n:3,title:'星火',a:'#ffc45c',b:'#fff5c1'},
 {n:5,title:'星轨',a:'#70ffef',b:'#fff29a'},
 {n:10,title:'星光爆发',a:'#ffae3c',b:'#fff492'},
 {n:20,title:'流星',a:'#ffad26',b:'#fff4a1'},
 {n:30,title:'极光',a:'#52ffee',b:'#da9aff'},
 {n:50,title:'星海',a:'#78ddff',b:'#ffb2eb'},
 {n:100,title:'星海传说',a:'#ffd164',b:'#fff7c2'}
]
function level(n){
 for(let j=levels.length-1;j>=0;j--)if(n>=levels[j].n)return levels[j]
}
const tau=2*Math.PI
function make(c,W,H){
 const {line,star,poly,box,label}=require('./art')(c)
 const k=Math.min(W/390,H/700)
 function wings(x,y,s,t){
  c.save();c.translate(x,y);c.scale(s,s)
  for(const sign of [-1,1]){
   c.save();c.scale(sign,1)
   for(let i=0;i<5;i++){
    const a=i*8,h=Math.sin(t*2+i*.34)*4
    const px=115-12*i,py=-37+a*1.55+h
    const light=c.createLinearGradient(21,0,px,py)
    light.addColorStop(0,'#ffd66b');light.addColorStop(.65,i%2?'#fff9cd':'#ffec92');light.addColorStop(1,'#fffefa66')
    c.beginPath();c.moveTo(20,3+i*2)
    c.quadraticCurveTo(51-i*4,1+a*.6,px,py)
    c.quadraticCurveTo(px-25,py+24,19,7+i*2)
    c.fillStyle=light;c.fill()
   }
   c.restore()
  }
  poly([-22,-12,-10,-4,0,-24,10,-4,22,-12,16,13,-16,13],'#ffad32')
  poly([-22,-12,-9,1,0,-23,9,1,22,-12,14,7,-14,7],'#fff39b')
  line(-15,14,15,14,'#fffad7',3)
  star(0,-4,7,'#ff784f');star(0,-25,6,'#fffadb')
  c.restore()
 }
 function sky(g,aurora){
  const n=g?.perfect
  if(!(n>=20)||g.phase==='lost'||g.phase==='won')return
  const t=g.time,age=t-g.landed,l=level(n)
  const first=n===l.n,peak=first?Math.max(0,1-age/3):0
  const subtle=g.hold!=null||g.phase==='air'
  c.save()
  c.globalAlpha*=subtle?.46:1
  // Keep the chain readable without washing out the planetary close-ups.
  if(g.n>=607&&g.n<=668)c.globalAlpha*=1-.91*Math.max(0,Math.min(1,(g.n-607)/8,(668-g.n)/6))
  if(n>=30&&(n<50||n===100)){
   c.save()
   c.globalAlpha*=.37+.61*peak
   c.translate(0,H*.064)
   c.scale(1,.91)
   aurora(t,!peak||subtle)
   c.restore()
  }
  if(n>=50){
   const cy=H*.31
   if(n!==100){
    const veil=c.createLinearGradient(0,0,0,H*.55)
    veil.addColorStop(0,'#04134416');veil.addColorStop(.5,'#33147899');veil.addColorStop(1,'#18315a00')
    c.fillStyle=veil;c.fillRect(0,0,W,H*.55)
   }
   c.save();c.translate(W/2,cy);c.rotate(-.19)
   if(n!==100){
    const mist=c.createLinearGradient(0,-62*k,0,62*k)
    mist.addColorStop(0,'#8277ff00');mist.addColorStop(.36,'#9e6aff5e')
    mist.addColorStop(.52,'#a6fcffa1');mist.addColorStop(.7,'#7baeff41');mist.addColorStop(1,'#508aff00')
    c.fillStyle=mist;c.fillRect(-W*.63,-62*k,W*1.26,124*k)
    if(!subtle)for(let i=0;i<68;i++){
     const x=W*(i*.618%1-.5)*1.16,y=45*k*Math.sin(i*53)*Math.cos(i*12)
     c.fillStyle=i%2?'#fff6bfaf':'#effaffaa'
     const d=k*(1.6+Math.sin(i+t*2));c.fillRect(x,y,d,d)
    }
   }
   let lastX,lastY
   for(let i=0;i<28;i+=subtle?2:1){
    const v=i/28,x=(v-.5)*W*1.25,y=Math.sin(7*v+t*.58)*17*k
    const h=Math.sin(i*17.3+t*.58)*24*k
    const size=(1.6+1.1*Math.cos(i+t*3))*(i%4===0?2:1)*k
    if(i%4===0){
     if(i)line(lastX,lastY,x,y+h,'#eeffff83',k)
     lastX=x;lastY=y+h
     star(x,y+h,size+7*k,'#88e7ff6c')
     star(x,y+h,size+3*k,'#ffffffcb')
    }
    star(x,y+h,size,i%2?l.a:l.b)
    if(i%4===0)star(x,y+h,size*.5,'white')
   }
   c.restore()
   if(n===100&&age<3.2&&!subtle){
    c.save()
    c.globalAlpha*=Math.min(1,age*5,(3.2-age)*2)
    wings(W/2,cy,k*(.7+.3*Math.min(1,age*3)),t)
    c.restore()
   }
  }
  for(let i=0;i<(n>=50?6:3);i++){
   const u=(t*.68+i*.383)%1,x=W*((i*.618+.28)%1+.18-u*.39),y=H*(.14+.31*u)
   c.save();c.globalAlpha*=Math.sin(Math.PI*u)*(.46+peak*.48)
   const grad=c.createLinearGradient(x,y,x+45*k,y-72*k)
   grad.addColorStop(0,i%2?l.a:l.b);grad.addColorStop(1,'#ffffff00')
   line(x,y,x+45*k,y-72*k,grad,3*k);star(x,y,5*k,'#fff9de')
   c.restore()
  }
  c.restore()
 }
 function orbit(g,x,y,s){
  const n=g.perfect
  if(!(n>=30)||g.phase==='lost'||g.phase==='won')return
  const l=level(n),age=g.time-g.landed
  c.save();c.translate(x,y);c.scale(s,s)
  if(age>=0&&age<.62&&g.phase==='ready'){
   c.save();c.scale(1,.24)
   for(let i=0;i<3;i++){
    const u=(age-i*.075)/.47
    if(u<0||u>1)continue
    c.globalAlpha=.86*(1-u)
    c.beginPath();c.arc(0,0,24+u*77,0,tau)
    c.strokeStyle=i%2?l.b:l.a;c.lineWidth=6-4*u;c.stroke()
   }
   c.restore()
  }
  if(n>=50){
   c.translate(0,-28);c.rotate(-.39)
   c.globalAlpha*=g.hold!=null?.5:.88
   c.save();c.scale(1,.36);c.beginPath();c.arc(0,0,53,0,tau)
   c.strokeStyle=l.a+'aa';c.lineWidth=2;c.stroke();c.restore()
   for(let i=0;i<5;i++){
    const a=g.time*2.35+tau*i/5
    const px=Math.cos(a)*53,py=Math.sin(a)*19
    line(px,py,Math.cos(a-.38)*53,Math.sin(a-.38)*19,i%2?l.a:l.b,1.6)
    star(px,py,6,i%2?l.a:l.b);star(px,py,3,'#fffdeb')
   }
  }
  c.restore()
 }
 function badge(g,x,y){
  if(g.phase!=='ready'||g.perfect<20)return false
  const l=level(g.perfect),age=g.time-g.landed
  if(!l||age>1.65||g.hold!=null)return false
  const full=g.perfect===l.n
    if(g.perfect>100&&g.perfect%50!==0&&!g.reward?.finale)return true
  if(!full&&g.perfect%10!==0&&!g.reward?.finale)return true
  const msg=g.reward?.finale?'星雨降临':age<1.1||!g.flare?l.title+' · 完美 '+g.perfect+' 连':'星光爆发 · 余 '+g.flare+' 跳'
  const w=full||g.perfect>=100?184:158
  const cx=Math.max(w/2+4,Math.min(W-w/2-4,x)),cy=Math.min(H-77,y+3)
  box(cx-w/2,cy-17,w,34,17,l.a)
  box(cx-w/2+1.5,cy-15.5,w-3,31,16,'#192249')
  label(msg,cx,cy,14,'#fff6cf')
  for(const d of [-1,1])star(cx+d*(w/2-13),cy,4+Math.sin(age*6),l.b)
  return true
 }
 return {sky,orbit,badge,wings}
}
module.exports={level,make}
