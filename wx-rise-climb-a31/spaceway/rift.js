// Commit exactly once behind the opaque tunnel, then reveal the destination.
const {span,makeWorld}=require('../home-world')
const orbit=require('./model')
const tau=2*Math.PI,fract=x=>x-Math.floor(x),mix=(a,b,t)=>a+(b-a)*t
const duration=4.9
const cover=t=>span(t,.24,.78)*(1-span(t,4.06,duration))
module.exports=function rift(c,{W,H,bottom,safe,dpr},images={}){
 const {label,oval,star,box,line}=require('../art')(c)
 const galaxy=require('./galaxy')(c,W,H,images)
 const world=makeWorld(c),m=W/2,k=W/390
 const available=g=>g.n===722&&g.phase==='ready'&&g.hold===null&&!g.tour&&!g.daily&&!g.sprint&&!g.riftSeen&&!g.rift
 function center(g){
  const s=g.spaceway,n=orbit.flightLevel(s.z,670),u=span(n,716,726)
  return {x:W*(.35-.17*u-.025*s.x),y:H*(.326+.022*Math.sin(u*Math.PI))}
 }
 function touch(g,x,y){
  if(g.rift){
   if(Math.abs(x-m)<62&&Math.abs(y-(H-bottom-42))<27)g.rift.age=Math.max(4.06,g.rift.age)
   return true
  }
  if(!available(g)||!g.spaceway)return false
  const p=center(g)
  if(Math.hypot(x-p.x,y-p.y)>W*.14&&!(Math.abs(x-m)<124&&Math.abs(y-(H-bottom-35))<25))return false
  g.rift={age:0,p,charging:true,power:0}
  return true
 }
 function charge(g,ms){
  const r=g.rift
  r.power=Math.min(1,ms/1000)
  r.deep=Math.abs(ms-600)<=75
 }
 function release(g,ms){
  charge(g,ms)
  const r=g.rift
  r.charging=false;r.to=r.deep?755:740
 }
 function tick(g,dt,fx){
  const r=g.rift,last=r.age
  if(r.charging)return false
  r.age+=dt
  if(last<1.65&&r.age>=1.65)fx('arrival',r.deep?1.14:.87,.58)
  let changed=false
  if(!r.done&&r.age>=4.06){
   r.done=true;changed=true
   g.flights.push(722);g.riftExit=r.to;g.taps++
   g.rail=0;g.remote=false;g.spaceway=null;g.spaceResume=null
   g.n=r.to-1;g.retryAt=-1;g.missPower=null
   g.jump={leap:r.to-722,end:require('../route').route[r.to].x,perfect:r.deep}
   require('../model').land(g,fx)
   g.jump=null
  }
  if(r.age>=duration)g.rift=null
  return changed
 }
 function glow(x,y,r,color){
  const v=c.createRadialGradient(x,y,0,x,y,r)
  v.addColorStop(0,color);v.addColorStop(1,color.slice(0,7)+'00')
  c.fillStyle=v;c.fillRect(x-r,y-r,r*2,r*2)
 }
 function arc(x,y,a,b,rot,start,end,col,width){
  c.beginPath();c.ellipse(x,y,a,b,rot,start,end)
  c.strokeStyle=col;c.lineWidth=width;c.stroke()
 }
 function invite(g){
  const p=center(g),t=g.time
  for(let j=0;j<3;j++){
   const a=j*tau/3+t*.8
   arc(p.x,p.y,W*.145,W*.145,0,a,a+.39,'#fff0b6',1.5)
   star(p.x+Math.cos(a)*W*.145,p.y+Math.sin(a)*W*.145,4,'#ffeaa6')
  }
  const y=H-bottom-35
  box(m-124,y-24,248,48,22,'#eed2ff')
  box(m-122,y-22,244,44,21,'#35245b')
  label('按住穿越 · 740 阶或 755 阶',m,y-8,15,'#fff1bf')
  label('金区到 755 阶 · 别处跳到 723 阶',m,y+10,12,'#d1edff')
 }
 function gauge(r){
  const y=H-bottom-38
  box(m-130,y-30,260,62,20,'#181335f5')
  label('松手到 '+(r.deep?755:740)+' 阶',m-40,y-10,15,r.deep?'#ffdc77':'#fff5fc')
  label(r.deep?'金区直达':r.power<.525?'金区到 755':'普通穿越',m+66,y-10,12,'#ffdf94')
  box(m-110,y+6,220,10,5,'#7364b9')
  box(m+5.5,y+6,33,10,5,'#ffce66')
  const x=m-110+220*r.power
  line(x,y+1,x,y+21,'white',3)
  glow(x,y+11,14,'#ffedaa')
 }
 function tunnel(t,f,light){
  const a=span(t,.36,1.5),speed=1-light*.86
  c.save();c.translate(m,H*.424)
  glow(0,0,W*.95,'#4122a8')
  glow(0,0,W*.51,'#e47698')
  oval(0,0,W*.143,W*.143,'#100929')
  c.globalAlpha*=speed
  for(let j=0;j<26;j++){
   const u=fract(j/26+t*.47),r=W*(.081+1.46*u**3)
   const x=W*.075*(1-u)*Math.sin(u*5+t*2),y=H*.054*Math.cos(u*3+t)*(1-u)
   const ang=j*2.4+t*1.4
   arc(x,y,r,r*.93,ang,0,tau,j%3?'#c7b5ff40':'#feac8d88',.8+u*3)
   arc(x,y,r,r*.93,ang,0,1.6,j%3?'#7aeaffaa':'#ffe0a4',1.6+u*3)
  }
  for(let j=0;j<174;j++){
   const u=fract(j*.618+t*(.32+.09*fract(j*.731))),r=W*(.13+u**3*1.6)
   const z=j*2.399+t*.51
   const tail=r*(1+(.18+.52*a)*u)
   line(Math.cos(z)*r,Math.sin(z)*r,Math.cos(z+.035)*tail,Math.sin(z+.035)*tail,j%3?'#abe6ffaa':'#fff1bc',.55+1.1*u)
  }
  c.restore()
 }
 function hidden(g,t,u){
  c.save();c.globalAlpha*=u
  const v=c.createLinearGradient(0,0,0,H)
  v.addColorStop(0,'#040727');v.addColorStop(.48,'#3a1b70');v.addColorStop(1,'#050c2e')
  c.fillStyle=v;c.fillRect(0,0,W,H)
  for(let j=0;j<240;j++){
   const x=fract(j*.618+t*.008)*W,y=fract(j*.373)*H
   if(j%13===0)star(x,y,2.4+Math.sin(j+t*2),'#fff1c2')
   else oval(x,y,.85,.85,'#d3e5ffbb')
  }
  const x=m+Math.sin(t)*W*.036,y=H*.395,r=W*(.123+.14*span(t,1.3,3.8))
  glow(x,y,r*2.63,'#ff8f94');glow(x-r*.5,y-r*.85,r*1.17,'#ffdf8c')
  for(let i=0;i<16;i++)arc(x,y,r*(1.72+i*.045),r*(.4+i*.016),-.31,Math.PI,tau,i%3?'#ffc48e87':'#fff5cc',1.4*k)
  world(x,y,r,g.city*71+31,1060,t,0,false)
  for(let i=0;i<16;i++)arc(x,y,r*(1.72+i*.045),r*(.4+i*.016),-.31,0,Math.PI,i%3?'#ffb987b0':'#ffefbe',1.4*k)
  const sx=x-r*.52,sy=y-r*.85
  glow(sx,sy,r*.78,'#fff4c9');star(sx,sy,r*.34,'white')
  const b=span(t,1.9,2.35)*(1-span(t,3.42,3.85))
  c.globalAlpha*=b
  if(!g.rift.deep){
  label('穿过事件视界',m,H*.166,23,'#fff1ce')
  label('跨越 '+(g.rift.to-722)+' 阶  ·  即将抵达 '+g.rift.to+' 阶',m,H*.166+32,14,'#c0ecff')
  }
  c.restore()
 }
 function draw(g,renderer){
  c.save();c.setTransform(dpr,0,0,dpr,0,0)
  if(!g.rift){if(available(g))invite(g);c.restore();return}
  if(g.rift.charging){gauge(g.rift);c.restore();return}
  const {age:t,p,deep}=g.rift
  const f=cover(t),light=span(t,1.22,1.96)*(1-span(t,3.55,4.2))
  c.save();c.globalAlpha*=f;c.fillStyle='#06031f';c.fillRect(0,0,W,H)
  if(!deep||t<2.55||t>3.82){
   if(light<1)tunnel(deep?t*1.16:t,f,light)
   if(light>0)hidden(g,t,light)
  }
  if(deep){
   // Fly through the original pair of stars without visiting or awarding 750.
   const bridge=span(t,2.03,2.55)*(1-span(t,3.82,4.16))
   if(bridge){
    c.save();c.globalAlpha*=bridge
    c.fillStyle='#090c2c';c.fillRect(0,0,W,H)
    galaxy(747+3*span(t,2.16,2.87)+2*span(t,3.1,3.85),t,1.3*Math.sin(t*2),false,true)
    c.restore()
   }
   c.save();c.globalAlpha*=1-bridge;c.translate(m,H*.395);c.rotate(-.32)
   for(let j=0;j<120;j++){
    const a=j*2.4+t*.7,r=W*(.25+.54*fract(j*.618+t*.32))
    const x=r*Math.cos(a),y=.34*r*Math.sin(a)
    line(x,y,x*1.09,y*1.09,j%3?'#86eeffab':'#fff5ce',1.5)
   }
   c.restore()
   if(t>2.05){
    c.save();c.globalAlpha*=span(t,2.05,2.48)*(1-span(t,3.65,3.96))
    c.shadowColor='#100b34';c.shadowBlur=5
    label('掠过鹊桥',m,H*.152,22,'#fff4cf')
    label('跨越 33 阶 · 即将抵达 755 阶',m,H*.152+27,14,'#d4edff')
    c.restore()
   }
   glow(m,H*.42,W*span(t,3.82,4.21)*1.3+1,'#dcfcff')
  }
  c.restore()
  const cam=orbit.pose(g.spaceway),foot=renderer.heroStand(cam,g.spaceway)
  const enter=span(t,0,.75),emerge=span(t,.72,1.76),back=span(t,4.05,duration)
  const sweep=deep?span(t,2,3)*(1-span(t,3.3,4.1)):0
  const x=mix(mix(mix(foot.x,p.x,enter),m+W*(.08+.11*sweep)*Math.sin(t*2),emerge),foot.x,back)
  const y=mix(mix(mix(foot.y,p.y,enter),H*(.74-.225*sweep)+Math.cos(t*3)*H*.024,emerge),foot.y,back)
  const w=mix(mix(mix(foot.w,W*.038,enter),W*.29,emerge),foot.w,back)
  renderer.drawHero(g.spaceway,{...cam,lean:Math.sin(t*4)*f*3,thrust:Math.sin(t/duration*Math.PI)*.5},{x,y,w},false,0)
  box(m-59,H-bottom-60,118,36,18,'#091632d9')
  label(g.rift.done?'抵达 '+g.rift.to+' 阶':'跳过动画',m,H-bottom-42,14,'#ffefcd')
  c.restore()
 }
 return {draw,touch,charge,release,tick,available}
}

module.exports.opaque=r=>!r.charging&&cover(r.age)===1
