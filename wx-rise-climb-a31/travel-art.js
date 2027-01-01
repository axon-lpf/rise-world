// The same small travelling scenes are drawn behind the route and inside the album.
const mood=require('./skymood')
const art=require('./art')
const {active,surface,length,byKey}=require('./journey')
const {cap}=require('./route')
const {isFlight}=require('./spaceway/model')
const tau=Math.PI*2,gold='#ffdc82',milk='#fff9e7',blue='#66e5fb',ink='#173354',orange='#fc774a'
const ease=v=>{v=cap(v);return v*v*(3-2*v)}
module.exports=function travelArt(c){
 const {line,poly,oval,star,box,cloud,label}=art(c)
 function at(x,y,s,angle,draw){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(s,s);draw();c.restore()
 }
 function arc(x,y,r,a,b,color,w){
  c.beginPath();c.arc(x,y,r,a,b);c.lineWidth=w;c.strokeStyle=color;c.stroke()
 }
 function glow(x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color+'cd');g.addColorStop(.32,color+'55');g.addColorStop(1,color+'00')
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
 }
 function balloon(x,y,s,t,color){
  at(x,y,s,.09*Math.sin(t*2),()=>{
   line(-8,9,-4,24,ink,1);line(8,9,4,24,ink,1)
   box(-5,22,10,7,2,'#96502d');box(-6,21,12,3,1,gold)
   const shape=(w,col)=>{
    c.beginPath();c.moveTo(0,-24);c.bezierCurveTo(w*1.46,-24,w*1.2,1,5,15)
    c.lineTo(-5,15);c.bezierCurveTo(-w*1.2,1,-w*1.46,-24,0,-24)
    c.fillStyle=col;c.fill()
   }
   shape(20,color);shape(13,milk);shape(6,color)
   oval(-9,-14,3,4,'#ffffff8c')
   box(-6,13,12,4,2,ink)
  })
 }
 function bird(x,y,s,t){
  at(x,y,s,0,()=>{
   const wing=Math.sin(5*t)
   poly([-2,0,-9,-6*wing,-18,-12*wing,-10,-3*wing,2,3],ink)
   poly([0,1,5,-8*wing,15,-10*wing,8,-4*wing,2,3],milk)
   oval(0,1,6,1.8,'#254364')
   line(3,1,9,-2,milk,2);line(9,-2,12,-2,orange,1.7)
  })
 }
 function airplane(t){
  for(const d of [-1,1])line(-108,8*d,-13,6*d,'#fffaf3ad',2)
  poly([-25,1,-39,-19,-32,-19,-12,1],orange)
  poly([4,-1,-19,-27,-10,-27,20,-2],'#becfe7')
  oval(0,0,39,6,milk);box(17,-3,14,3,1.5,ink)
  for(let j=-4;j<=2;j++)oval(j*5,0,1.3,1.3,'#446485')
  poly([7,1,-20,24,-10,24,21,1],'#b2cfea')
  poly([-20,24,-15,19,-8,21,-10,24],orange)
  oval(-2,12,8,3,'#3081bb')
  star(-36,-18,2.5+Math.sin(t*7),milk)
 }
 function burst(x,y,s,u,col){
  const f=(u+2)%1
  c.save();c.globalAlpha*=1-ease((f-.48)/.52)
  for(let i=0;i<28;i++){
   const a=i*tau/28,d=(1-(1-f)**2)*s*(i%2?.73:1)
   const dx=Math.cos(a)*d,dy=Math.sin(a)*d
   const fall=f*f*s*.35
   line(x+dx*.72,y+dy*.72+fall*.52,x+dx,y+dy+fall,col,1.4)
   oval(x+dx,y+dy+fall,1.6,1.6,milk)
  }
  glow(x,y,21*(1-f),col)
  c.restore()
 }
 function wing(x,y,s){
  at(x,y,s,0,()=>{
   box(-22,-9,44,18,1,'#a8edfc')
   box(-21,-8,42,16,1,'#27609d')
   for(let i=-2;i<=2;i++)line(8*i,-8,8*i,8,'#6ebafe',1)
   line(-21,0,21,0,'#97d5ff',1);line(-21,-8,21,-8,milk,1.4)
  })
 }
 function station(t){
  line(-55,0,55,0,'#d9dff6',4)
  for(const d of [-1,1]){
   for(const k of [-1,1])wing(d*42,k*12,.9)
   box(d*10-7,-13,14,26,4,'#a0bedb')
   box(d*10-7,-13,14,6,3,milk)
  }
  box(-32,-6,64,12,5,'#dbe3e8');box(-32,2,64,4,2,'#778ca9')
  box(-5,-22,10,40,3,'#ffb045');oval(0,-19,8,4,milk)
  line(0,-21,0,-34,milk,1.7);star(0,-34,3+Math.sin(t*5),orange)
  oval(0,1,8,8,'#90acc5');oval(0,0,6,6,ink);oval(-1,-2,3,2,blue)
 }
 function cruiser(t,id){
  if(id==='liftOff'){
   at(0,0,1,1.06,()=>{
    poly([-8,5,-20,19,-6,19],orange);poly([8,5,20,19,6,19],orange)
    poly([-6,18,0,41+Math.sin(t*23)*5,6,18],orange)
    poly([-4,18,0,34,4,18],gold)
    glow(0,24,22,'#ff9137')
    oval(0,-5,10,23,milk);box(-9,1,18,17,4,'#dce2ea')
    poly([-8,-19,0,-34,8,-19],orange)
    box(-9,11,18,5,2,orange);oval(0,-6,6,6,ink);oval(0,-7,4,4,blue)
   })
  }else if(id==='station')station(t)
  else if(id==='probePass'){
   line(-35,0,30,0,milk,2)
   wing(-34,0,.76);wing(34,0,.76)
   box(-13,-12,26,24,4,'#d0812f');box(-12,-12,20,18,3,gold)
   line(0,0,0,-20,ink,3)
   at(1,-16,1,.43*Math.sin(t*1.6),()=>{
    c.beginPath();c.arc(0,-7,14,0,Math.PI);c.fillStyle=milk;c.fill()
    oval(0,-7,14,4,'#aab6da');line(0,-7,0,-19,milk,2);oval(0,-19,3,3,orange)
   })
   star(9,8,3+Math.sin(5*t),milk)
  }else if(id==='visitor'){
   glow(-30,5,26,'#77eaff')
   poly([-85,10,-20,0,-12,6],'#7eecff66')
   poly([-38,0,2,-8,42,1,3,10,-24,7],'#7797ca')
   poly([-38,0,-15,-13,38,0,-4,4],milk)
   oval(4,-7,16,9,ink);oval(4,-8,14,7,'#6cdef5')
   oval(9,-11,5,2,milk)
   line(-24,5,14,5,'#9affef',2)
   star(34,0,4+Math.sin(t*5),gold)
  }
 }
 function rover(t,mars){
  const metal=mars?'#ef932e':'#a9bfdc'
  oval(-1,1,32,4,'#1c243d88')
  for(let i=-1;i<=1;i++){
   const x=i*19
   line(x,-6,i*10,-17,ink,3)
   oval(x,-6,7,7,'#293449');oval(x,-6,4,4,'#9bb1cc')
   at(x,-6,1,t*4,()=>line(-3,0,3,0,ink,1.6))
  }
  box(-24,-23,46,11,3,metal);box(-21,-23,42,4,2,milk)
  line(11,-19,11,-36,metal,4);box(2,-41,21,10,3,'#eff5fa')
  for(const x of [9,18])oval(x,-36,3,3,ink)
  line(-12,-23,-21,-42,metal,2);star(-21,-42,3+Math.sin(t*6),gold)
  wing(-13,-26,.52)
 }
 function walker(t){
  const step=Math.sin(t*4)
  oval(0,1,17,3,'#15264582')
  box(-16,-34,9,22,3,'#8a9fc0')
  for(const d of [-1,1]){
   const foot=d*(5+4*step),base=-2-4*Math.max(0,d*Math.cos(t*4))
   line(d*4,-16,foot,base,'#dde8fa',7);line(foot-3,base,foot+5,base,ink,3)
  }
  box(-10,-33,21,21,6,milk);box(-6,-29,14,10,2,'#8398b2')
  line(-3,-26,3,-26,blue,2);line(-9,-29,-16,-15,milk,6)
  line(9,-29,18,-26,milk,6)
  line(18,-26,23+Math.sin(t*4)*3,-39,milk,6)
  oval(1,-43,14,14,'#d5e5f5');oval(4,-43,12,9,ink)
  oval(6,-44,9,6,'#e99141');oval(9,-47,4,1.6,milk)
 }
 function surfaceScene(id,w,h,p,t,scale,album){
  const mars=id==='vortex'||id==='marsBuggy'
  const y=h*(album?.8:.909),x=w*(album?.14+p*.72:.075+p*.236)
  const far=mars?'#be6c48':'#77819d',near=mars?'#853e34':'#444b65'
  const ridge=[0,h]
  for(let i=0;i<=36;i++)ridge.push(i*w/36,y-scale*(12+9*Math.sin(i*.51)+4*Math.cos(i*1.73)))
  const fill=c.createLinearGradient(0,y-32*scale,0,h)
  fill.addColorStop(0,mars?'#ffa76d':'#cbc9df');fill.addColorStop(.53,far);fill.addColorStop(1,near)
  poly([...ridge,w,h],fill)
  for(let i=0;i<18;i++){
   const u=(i*.618+1-p*.16)%1
   oval(u*w,y+(h-y)*(.2+.7*(i*.371%1)),(2+i%4*3)*scale,(1+i%2)*scale,near)
  }
  at(x,y+3*scale,scale*(album?1:.92),0,()=>{
   if(id==='astronaut')walker(t)
   else if(id==='vortex'){
    oval(0,1,29,4,'#79252c55')
    for(let i=0;i<29;i++){
     const r=4+i*1.15,y=-i*2.65,off=8*Math.sin(t*2+i*.09)
     oval(off,y,r,3.8,'#e784483b')
     const a=t*6+i*.52
     oval(off+Math.cos(a)*r*.79,y+Math.sin(a)*3,r*.45,1.7,i%3?'#ffbe75ad':'#ffeabbc8')
    }
   }else rover(t,mars)
  })
 }
 function skyScene(id,w,h,p,t,s,album){
  const x=w*(.02+.96*p),y=h*(album?.48:.31)
  if(id==='balloons'){
   for(const [i,dx,dy,size,col] of [[0,60,16,.68,'#f5963a'],[1,-68,-22,.79,'#785ecc'],[2,-3,6,1.25,'#f6524a']]){
    balloon(w*(.32+.35*p)+dx*s,y+(dy+34-66*p+6*Math.sin(t*2+i))*s,s*size,t+i,col)
   }
  }else if(id==='rainbow'){
   at(w*.51,y+30*s,s,-.09,()=>{
    const colors=['#fc6666','#ff9934','#ffdc48','#6dd796','#55d5f9','#ae8bff']
    colors.forEach((col,i)=>arc(0,32,132-i*6,Math.PI*1.085,Math.PI*1.915,col+'bb',6.3))
    for(let k=0;k<8;k++){
     const a=Math.PI*(1.09+.81*((p*.66+k*.137)%1))
     star(115*Math.cos(a),32+115*Math.sin(a),2+Math.sin(4*t+k)*1.8,milk)
    }
    cloud(-111,0,.66,milk);cloud(110,0,.76,'#fff5e3')
   })
  }else if(id==='wildGeese'){
   for(let i=-3;i<=3;i++)bird(x-Math.abs(i)*25*s,y+(i*13+Math.sin(t*1.6)*7)*s,s*(.96-.065*Math.abs(i)),t+i*.28)
  }else if(id==='airliner'){
   at(x,y+(26-48*p)*s,s*1.1,-.15,()=>airplane(t))
   cloud(w*.76,y+24*s,s*.55,'#ffffffb5')
  }else if(id==='sunHalo'){
   at(w*.62,y,s,0,()=>{
    glow(0,0,92,'#fff177')
    oval(0,0,20,20,'#fffcd4')
    for(let i=0;i<4;i++)arc(0,0,54+i*3+3*Math.sin(t*2),0,tau,['#ffb5a697','#ffe992bb','#d3fff8a9','#ffd4eda0'][i],3)
    for(let i=0;i<10;i++){
     const a=i*.628+t*.48
     star(59*Math.cos(a),59*Math.sin(a),i%2?3:5,milk)
    }
   })
  }else if(id==='fireworks'){
   for(const [i,k,col] of [[0,.25,'#fff09a'],[1,.73,'#ffabcc'],[2,.48,'#b8ffff']]){
    const cy=y+(i===1?23:-6)*s
    glow(w*k,cy,58*s,'#c64a51')
    burst(w*k,cy,(i===2?63:46)*s,t*.5+i*.28,col)
   }
  }else if(id==='formation'){
   for(let i=0;i<7;i++){
    const dx=x+(i-3)*w*.12,dy=y-(album?0:h*.045)-(dx-w*.5)*.24+Math.sin(i*.5+t)*7
    glow(dx,dy,18*s,'#4dc8fa')
    line(dx-25*s,dy+6*s,dx,dy,'#ade8fbc9',1.5)
    at(dx,dy,s*.51,-.24,()=>{
     wing(-14,0,.43);wing(14,0,.43);box(-6,-8,12,16,2,gold)
    })
    star(dx,dy,(5+2*Math.sin(t*5+i))*s,milk)
   }
  }else if(id==='twinComet'){
   const cy=y+s*(p-.5)*102
   at(x,cy,s,.37,()=>{
    for(let i=0;i<36;i++){
     const u=i/35
     oval(-u*118,-u*u*31,6+u*5,3+6*u,'#71dfff'+Math.round(140*(1-u)).toString(16).padStart(2,'0'))
     oval(-u*96,u*u*12,5,2+4*u,'#ffdc82'+Math.round(144*(1-u)).toString(16).padStart(2,'0'))
    }
    glow(0,0,32,'#6ff5ff');star(0,0,12+Math.sin(t*6)*3,milk)
   })
  }else if(id==='nova'){
   at(w*.36,y,s,0,()=>{
    const pulse=Math.sin(p*Math.PI)
    glow(0,0,105*pulse+1,'#9c84fc');glow(0,0,44*pulse+1,'#9efffa')
    arc(0,0,82*p,0,tau,'#9bdeff85',1.5)
    for(let i=0;i<32;i++){
     const a=i*2.4,d=p*(63+i%5*10)
     line(d*.6*Math.cos(a),d*.6*Math.sin(a),d*Math.cos(a),d*Math.sin(a),'#ede6ff96',1.2)
    }
    star(0,0,38*pulse,milk);oval(0,0,7,7,'#fff')
   })
  }else if(id==='ringLight'){
   // The live ring shares the planet's own projection in sky.js.
   at(w*.5,y,s,-.2,()=>{
    oval(0,0,40,40,'#347dcd');oval(-6,-10,30,22,'#5dc3d5')
    oval(-8,-17,18,7,'#f5d584')
    c.save();c.scale(1,.24);arc(0,0,81,0,tau,milk,6);c.restore()
    for(let i=0;i<8;i++)star(Math.cos(i*.79+t)*81,Math.sin(i*.79+t)*19,5,gold)
   })
  }else{
   const lift=id==='liftOff'
   at(x,y+(lift?(.5-p)*h*(album?.39:.22):Math.sin(t*1.42)*s*11),s*(id==='station'?.92:1.12),lift?0:-.17+.14*Math.sin(t),()=>cruiser(t,id))
  }
 }
 function scene(id,w,h,p,t,dir,album){
  const scale=album?Math.min(w/330,h/145):Math.min(w/390,h/780)
  c.save()
  if(dir<0){c.translate(w,0);c.scale(-1,1)}
  if(surface(id))surfaceScene(id,w,h,p,t,scale,album)
  else skyScene(id,w,h,p,t,scale,album)
  c.restore()
 }
 function live(g,w,h,level=g.n){
  const e=active(g)
  if(!e||e.id==='ringLight'||e.id==='sunHalo')return
  const t=g.time-e.start,p=t/length
  c.save()
  c.globalAlpha*=mood.focus(g)*ease(t/.7)*ease((length-t)/.85)*.94
  // Let the promised view take visual priority without changing event rewards.
  if(level>=617&&level<=652){
   const distance=Math.min(...[620,627,638,650].map(n=>Math.abs(n-level)))
   c.globalAlpha*=.16+.84*ease((distance-.9)/2.1)
  }
  if(e.n>=219&&e.n<240||e.n>=240&&isFlight(e.n)){
   // Keep passing craft above the jump. Fade them into the distance as
   // the sprout rises, including on short screens.
   const jump=e.n>=240?g.spaceway?.jump:g.jump
   const flight=g.phase==='air'&&jump?Math.sin(Math.PI*cap(jump.age/(jump.duration||jump.t))):0
   c.translate(0,-h*(e.n>=240?.082:.057))
   c.globalAlpha*=1-.66*flight*flight
  }
  if(g.city&&e.n>=20&&e.n<43&&['airliner','balloons','rainbow'].includes(e.id)){
   // Overhead silhouettes for the same collectible encounter.
   const s=Math.min(w/390,h/780)
   at(e.dir<0?w*(1-p):w*p,h*.29,s,0,()=>{
    if(e.id==='airliner'){
     c.rotate(-.22+(e.dir<0?Math.PI:0))
     line(-154,-12,0,-12,'#fff5db99',2);line(-154,12,0,12,'#fff5db99',2)
     poly([-25,-46,-17,-46,12,0,-17,46,-25,46,-15,0],milk)
     poly([-43,-14,-34,-14,-26,0,-34,14,-43,14,-38,0],orange)
     oval(0,0,44,7,milk);oval(32,0,5,6,ink)
    }else if(e.id==='balloons'){
     for(const [x,y,r,col] of [[-56,-22,19,gold],[54,-7,25,'#c085ee'],[0,28,34,orange]]){
      oval(x,y,r,r,col)
      for(let j=0;j<6;j++)arc(x,y,r*.62,j*1.047,j*1.047+.52,'#ffecb3a6',r*.74)
      oval(x,y,r*.27,r*.27,milk)
     }
    }else{
     c.translate(w*(.5-(e.dir<0?1-p:p))/s,0)
     ;['#ff8472','#ffc056','#fff6a1','#72ef93','#84e2fa','#ddadff'].forEach((v,j)=>arc(0,0,73-j*5,0,tau,v+'94',5.2))
     cloud(-39,42,.67,'#ffffffb0');cloud(45,-53,.48,'#ffffffb0')
    }
   })
  }else scene(e.id,w,h,p,t,e.dir,false)
  c.restore()
 }
 function marker(g,x,y){
  const e=active(g)
  if(!e||!e.fresh)return
  const t=g.time-e.start
  c.save()
  c.globalAlpha*=ease((t-.47)/.35)*ease((3.65-t)/.62)
  const title=e.id==='moonBuggy'?'月球车 · 月岩':byKey[e.id].title
  const width=34+title.length*11
  box(x-width,y,width,22,11,'#0a2c49d9')
  star(x-width+13,y+11,5+Math.sin(t*4),gold)
  label(title,x-width*.5+7,y+11,11,milk)
  c.restore()
 }
 function replay(id,w,h,t){
  const p=(t*.195+.32)%1
  c.save()
  c.globalAlpha*=.25+.75*ease(Math.min(p,1-p)/.13)
  scene(id,w,h,p,t,1,true)
  c.restore()
 }
 function badge(id,x,y,r){
  c.save()
  oval(x,y,r,r,'#234975');c.clip()
  c.translate(x-r,y-r)
  // Draw a cropped detail of the same illustration in the round stamp.
  c.scale(r/56,r/56)
  const cx=id==='nova'?119:id==='sunHalo'?205:165
  const cy=surface(id)?105:70
  c.translate(56-cx,56-cy)
  scene(id,330,145,.5,1,1,true)
  c.restore()
 }
 return {live,marker,replay,badge,probe:t=>cruiser(t,'probePass')}
}
