// Sky-only effects. Coordinates are in a 360-wide, undistorted view.
// Textures are decoded once by orbits. No per-frame image reads or RNG.
const art=require('./art')
const tau=Math.PI*2
const limit=x=>Math.max(0,Math.min(1,x))
function ease(x){x=limit(x);return x*x*(3-2*x)}
module.exports=function deepSky(c,orbits){
 const {line,poly,star,oval}=art(c)
 function disc(x,y,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
 }
 function halo(x,y,r,color){
  const a=c.globalAlpha
  for(let i=4;i>=1;i--){
   c.globalAlpha=a*(.04+.19*(1-i/4))
   disc(x,y,r*i/4,color)
  }
  c.globalAlpha=a
 }
 // Sunlit dust fans away from a narrow blue ion tail.
 function comet(x,y,angle,size,t){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size)
  for(let i=0;i<2;i++){
   const col=i?'#ffe0b3':'#80ccff',len=i?102:146
   const g=c.createLinearGradient(-len,0,0,0)
   g.addColorStop(0,col+'00');g.addColorStop(.64,col+'5a');g.addColorStop(1,'#fffef8')
   const end=i?-.28*len:0,w=i?16:8
   for(const k of [1,.45,.14]){
    c.beginPath();c.moveTo(0,0)
    c.bezierCurveTo(-26,k*3,-.6*len,end*.42+k*w,-len,end+w*k)
    c.lineTo(-len,end-w*k)
    c.bezierCurveTo(-.6*len,end*.42-k*w,-25,-k*5,0,0)
    c.fillStyle=g;c.fill()
   }
  }
  const a=c.globalAlpha
  for(let i=0;i<14;i++){
   const q=(t*.92+i*.637)%1
   c.globalAlpha=a*(1-q)*.89
   disc(-q*83,q*(Math.sin(i*3)*12-8*q),.75+i%3*.22,i%2?'#e0f6ff':'#fff5d2')
  }
  c.globalAlpha=a
  halo(0,0,19,'#7bc4ff');halo(0,0,9,'#d3f5ff')
  disc(0,0,3.3,'#fffdf3')
  c.restore()
 }
 // A compact white-hot head breaks up into embers. Each fragment lags
 // behind it with its own velocity and a short fading tail.
 function fireball(x,y,angle,size,u){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size)
  const a=c.globalAlpha*ease(u*6)*(1-ease((u-.72)/.28))
  const burst=ease((u-.34)/.15)
  const flash=Math.exp(-(((u-.47)/.082)**2))
  const len=128*ease(u/.38)
  if(len>.1){
   const g=c.createLinearGradient(-len,0,0,0)
   g.addColorStop(0,'#ef5b2400');g.addColorStop(.6,'#ff782db3')
   g.addColorStop(.93,'#ffe197');g.addColorStop(1,'#fffdde')
   for(const w of [9,4,1.5]){
    c.globalAlpha=a*(w===9?.22:w===4?.73:1)
    poly([-len,0,-len*.3,-w,-3,-w*.42,2,0,-3,w*.42,-len*.3,w],g)
   }
  }
  if(burst>0)for(let i=0;i<16;i++){
   const v=Math.max(0,(u-.34)-.03*(i%4))
   const dx=-v*(54+188*(.5+.5*Math.sin(i*137)))
   const dy=v*(Math.sin(i*3.7)*51+9*v)
   c.globalAlpha=a*burst*(1-ease((v-.18)/.34))
   line(dx-v*28,dy*1.22,dx,dy,'#ff9a54',1.1)
   disc(dx,dy,1.15+(i%3)*.35,'#ffe9ac')
  }
  c.globalAlpha=a
  halo(0,0,14+flash*16,'#ff963b');halo(0,0,8+4*flash,'#ffdf7e')
  disc(0,0,3.25+flash*2,'#ffffe7')
  if(flash>.07)star(0,0,flash*13,'#fffbd9')
  c.restore()
 }
 function eclipse(x,y,r,u){
  c.save();c.translate(x,y);c.scale(r,r)
  c.globalAlpha*=ease(u*5)*ease((1-u)*5)
  if(c.createRadialGradient){
   const g=c.createRadialGradient(0,0,.94,0,0,2.15)
   g.addColorStop(0,'#ffecacdd');g.addColorStop(.13,'#ffbc6c61')
   g.addColorStop(.53,'#ff944922');g.addColorStop(1,'#ff904900')
   disc(0,0,2.15,g)
  }else halo(0,0,2.1,'#ffb461')
  const a=c.globalAlpha
  for(let i=0;i<32;i++){
   c.rotate(tau/32)
   c.globalAlpha=a*(.051+.033*Math.cos(i*7))
   poly([.85,-.06,1.38+.27*Math.sin(i*4+u*5),0,.85,.06],'#ffdd9c')
  }
  c.globalAlpha=a
  disc(0,0,1.04,'#ffb25c');disc(0,0,1,'#fff9d1')
  const offset=.83*(2*u-1)
  disc(offset,.12*offset,.98,'#08152b')
  const side=offset<0?1:-1
  halo(side*.94,.15,.49,'#fff3a9')
  c.restore()
 }
 function plume(t){
  c.save();c.translate(-.22,-.95);c.rotate(-.22);c.scale(1.45,1.6)
  const a=c.globalAlpha
  for(let j=0;j<3;j++){
   const u=(t*.46+j/3)%1
   c.globalAlpha=a*Math.sin(u*Math.PI)*.48
   const h=-.08-u*.40,w=.016+.22*u
   c.beginPath();c.moveTo(0,0)
   c.bezierCurveTo(-.02,h*.7,-w*.4,h,-w,h*.8)
   c.bezierCurveTo(-w,h*1.18,w,h*1.18,w,h*.8)
   c.bezierCurveTo(w*.4,h,.02,h*.7,0,0)
   c.fillStyle='#ffb667';c.fill()
  }
  // Individual grains rise, spread and fall back to the limb.
  for(let i=0;i<35;i++){
   const u=(t*.68+i*.618)%1
   const vx=.58*Math.sin(i*18.33),vy=.87+.32*Math.cos(i*1.85)
   const x=vx*u,y=-vy*u+.95*u*u
   if(y>0)continue
   c.globalAlpha=a*(1-u)*.91
   line(x,y,x-vx*.065,y+(vy-1.9*u)*.065,i%4?'#ffac54':'#fff1b6',.029)
  }
  c.globalAlpha=a
  halo(0,-.01,.18+.04*Math.sin(t*9),'#ff7d17')
  disc(0,0,.061,'#ffe693');disc(0,-.018,.034,'#ffffeb')
  c.restore()
 }
 function moon(ice,x,y,r,t,age){
  c.save();c.translate(x,y);c.scale(r,r)
  const name=ice?'europa.jpg':'io.jpg'
  if(!orbits||!orbits.globe(c,name,0,0,1)){
   const g=c.createLinearGradient(-.8,-.6,.8,.65)
   g.addColorStop(0,ice?'#eefaff':'#ffdb85')
   g.addColorStop(.54,ice?'#95afc9':'#ad6228');g.addColorStop(1,'#0d182c')
   disc(0,0,1,g)
  }
  if(ice){
   // A moving sliver of reflected light follows the curved, lit limb.
   const a=3.25+.4*(1+Math.sin(t*.73))+.38*ease(age/2)
   c.beginPath();c.arc(0,0,.992,a-.46,a+.48)
   c.strokeStyle='#cef4ff99';c.lineWidth=.031;c.stroke()
   halo(.981*Math.cos(a),.981*Math.sin(a),.29,'#c6f4ff')
   star(.981*Math.cos(a),.981*Math.sin(a),.095+.032*Math.sin(t*2),'#f2ffff')
  }else plume(t)
  c.restore()
 }
 function iceRing(t,look){
  c.save();c.rotate(-.28)
  const alpha=c.globalAlpha
  for(let i=0;i<45;i++){
   const u=(t*.57+i*.618)%1
   const a=i*2.4+.33*u
   if(Math.sin(a)<0&&Math.abs(Math.cos(a))<.62)continue
   const d=80+i%33+u*u*(look?127:82),x=d*Math.cos(a),y=(18+u*u*63)*Math.sin(a)
   c.globalAlpha=alpha*(1-u*u)*(.73+.26*Math.cos(i*4+u*8))
   const size=(.95+i%3*.74)*(1+u*2.6)
   if(i%4===0)star(x,y,size*1.2,'#fff5d6')
   else poly([x-size,y,x,y-size*.53,x+size*.57,y+size*.36,x-size*.4,y+size*.28],i%2?'#a8e2ff':'#fff5d6')
  }
  c.restore()
 }
 // Three belts follow the tilt of Saturn's rings. Nearby chunks have
 // greater apparent speed, a larger cross section and longer facets.
 function iceBelt(age,t,look){
  const rush=ease(age/.55)*(1-ease((age-2.35)/1.35))
  const strength=look?1:.22+.78*rush
  c.save();c.translate(look?0:12,look?76:47);c.rotate(-.28)
  const a=c.globalAlpha*strength,span=look?430:336
  for(let j=0;j<3;j++){
   const distance=1+j*.62
   const travel=(t*.086+.44*ease(age/3.65))*distance
   for(let i=0;i<27;i++){
    const u=(travel+i*.618+j*.36)%1
    const x=(u-.5)*span,y=(j-1)*16+8*Math.cos(i*16+j)+.00048*x*x
    const s=(.38+.63*(i%5)/4)*distance*(look?1.36:1)*(1+.44*rush)
    c.globalAlpha=a*ease(u*8)*ease((1-u)*8)*(.55+.37*Math.cos(i+u*4))
    if(j===0||i%3){
     line(x-s*1.9,y+.3,x,y,'#cde9ff',s*.61)
    }else{
     c.save();c.translate(x,y);c.rotate(i*4+t*.61);c.scale(s,s)
     poly([-2.4,-.1,-.56,-1.35,1.45,-1,2.2,.45,.46,1.6,-1.2,1.26],'#739cc8')
     poly([-2.4,-.1,-.56,-1.35,1.45,-1,.36,.47],'#effbff')
     poly([.36,.47,1.45,-1,2.2,.45,.46,1.6],'#c2e2ee')
     c.restore()
    }
   }
  }
  c.restore()
 }
 // Backlit particles spread from three separate vents at the south pole.
 function geysers(t){
  c.save();c.rotate(.43);c.translate(0,.94)
  const alpha=c.globalAlpha
  const mist=c.createLinearGradient(0,0,0,.97)
  mist.addColorStop(0,'#a6efff86');mist.addColorStop(.38,'#72c3eb34');mist.addColorStop(1,'#84d4ff00')
  for(const spread of [.54,.78,1.1]){
   c.beginPath();c.moveTo(-.22,0)
   c.bezierCurveTo(-.32,.32,-spread,.8,-spread,.98)
   c.lineTo(spread,.98);c.bezierCurveTo(spread,.67,.23,.24,.22,0)
   c.fillStyle=mist;c.fill()
  }
  for(let j=-1;j<=1;j++){
   c.save();c.translate(j*.15,-j*j*.016);c.rotate(-.31*j+.07*Math.sin(t*.69+j))
   const h=[.67,1.16,.89][j+1]*(.94+.13*Math.sin(2.2*t+j*2))
   const plume=c.createLinearGradient(0,0,0,h)
   plume.addColorStop(0,'#ebffffe5');plume.addColorStop(.2,'#a9eeff91')
   plume.addColorStop(.64,'#76cfff30');plume.addColorStop(1,'#9de2ff00')
   for(const w of [.24,.09]){
    c.beginPath();c.moveTo(-.03,0)
    c.bezierCurveTo(-.05,h*.32,-w*.66,h*.7,-w,h)
    c.lineTo(w,h);c.bezierCurveTo(w*.59,h*.7,.05,h*.3,.03,0)
    c.fillStyle=plume;c.fill()
   }
   for(let i=0;i<16;i++){
    const u=(t*(.42+.09*(i%4))+i*.618+j*.17+1)%1
    const x=u*(.37*Math.sin(i*5.2)+.08*Math.sin(u*3+i))
    const y=h*(1.6*u-.6*u*u)*(.87+.35*Math.cos(i*3))
    c.globalAlpha=alpha*(1-u)
    disc(x,y,.007+.006*(i%3),'#f0feff')
   }
   c.globalAlpha=alpha
   halo(0,.02,.18,'#88edff');disc(0,.014,.019,'#ffffff')
   c.restore()
  }
  c.restore()
 }
 function satellite(ice,age,t,look,focused){
  const f=ease(age/1.14)
  const r=(ice?36:43)*(look?1.58:1)*(.42+.58*f)
  const x=(look?55:53)+32*(1-f)+5*Math.sin(t*.33)
  const y=(look?29:ice?-4:12)+3*Math.sin(t*.52)-22*(1-f)
  c.save();c.globalAlpha*=ease(age/.42)
  c.translate(x,y);c.scale(r,r)
  // Aiming softens the highlights, but Saturn's rings must stay behind
  // the opaque moon. Shade the surface instead of making it translucent.
  const bodyAlpha=c.globalAlpha
  if(focused)c.globalAlpha*=.48
  if(!ice){
   // Soft atmospheric falloff on the illuminated side.
   const glow=c.createLinearGradient(.17,.15,-.8,-.7)
   glow.addColorStop(0,'#ffb56800');glow.addColorStop(.6,'#ffbf6399');glow.addColorStop(1,'#ffe9ac')
   const alpha=c.globalAlpha
   for(let j=0;j<6;j++){
    c.beginPath();c.arc(0,0,1+j*.022,0,tau)
    c.globalAlpha=alpha*(.66**j);c.lineWidth=.032;c.strokeStyle=glow;c.stroke()
   }
   c.globalAlpha=alpha
  }
  c.globalAlpha=bodyAlpha
  if(!orbits||!orbits.globe(c,ice?'enceladus.jpg':'titan.jpg',0,0,1)){
   const g=c.createLinearGradient(-.82,-.61,.87,.53)
   g.addColorStop(0,ice?'#f5fdff':'#ffeea9')
   g.addColorStop(.53,ice?'#8ab0c9':'#d58738');g.addColorStop(1,'#121832')
   disc(0,0,1,g)
  }
  if(focused){
   disc(0,0,1,'#0b193b75')
   c.globalAlpha*=.48
  }
  if(ice)geysers(t)
  else{
   const a=3.87+.46*Math.sin(.55*t)+.27*f
   halo(Math.cos(a),Math.sin(a),.38,'#ffc26d')
   c.beginPath();c.arc(0,0,1.015,a-.37,a+.37)
   c.lineWidth=.022;c.strokeStyle='#fff1c4bd';c.stroke()
  }
  c.restore()
 }
 function cliffMoon(t,age,look,focused){
  const f=ease(age/1.16)
  const r=(look?66:39)*(.39+.61*f)
  const x=(look?66:68)+41*(1-f)+5*Math.cos(.33*t)
  const y=(look?34:6)+4*Math.sin(.45*t)-36*(1-f)
  c.save();c.translate(x,y);c.rotate(.14*Math.sin(.21*t)-.29)
  c.globalAlpha*=ease(age/.37)
  if(!orbits||!orbits.globe(c,'miranda.jpg',0,0,r)){
   const g=c.createLinearGradient(-r,-r,r*.62,r*.64)
   g.addColorStop(0,'#fff3db');g.addColorStop(.52,'#a99280');g.addColorStop(1,'#101a31')
   disc(0,0,r,g)
   for(const d of [-.12,.01,.13]){
    line(-r*.66,r*(d+.31),-r*.1,r*d,'#514945',.1*r)
    line(-r*.66,r*(d+.26),-r*.1,r*(d-.05),'#dfd7c4',.044*r)
   }
  }
  if(focused)disc(0,0,r,'#081a3d75')
  c.restore()
 }
 // Gold insulation, an open truss and a dish with a moving feed arm.
 // Its slow roll is independent of the camera and the launch arc.
 function probe(t,age,look){
  const f=ease(age/1.85)
  const scale=(look?1.08:.67)*(.45+.55*f)
  const x=(look?51:68)+64*(1-f)+7*Math.sin(.36*t)
  const y=(look?48:-10)-58*(1-f)+4*Math.cos(.47*t)
  // Keep the long boom above the landing hint on short phones.
  const tilt=look?.28+.14*Math.sin(.57*t):.06+.08*Math.sin(.57*t)
  c.save();c.translate(x,y);c.scale(scale,scale);c.rotate(tilt)
  c.globalAlpha*=ease(age/.48)
  // The long boom and the gold electronics housing sit behind the reflector.
  for(const dy of [-3,3])line(8,6+dy,83,1+dy,'#98a9b6',1.5)
  for(let i=0;i<12;i++){
   const a=13+i*5.6,b=6-i*.37,off=i%2?2.8:-2.8
   line(a,b+off,a+5.6,b-off-.37,'#d2d5d5',1)
  }
  line(83,1,105,0,'#e4e7e9',1.1);oval(85,1,4,7,'#8195a6')
  line(4,8,20,48,'#d6dae2',2);line(11,8,24,47,'#8194a7',1)
  line(28,8,54,-27,'#d6dae2',1);line(54,-27,54,-38,'#e7d2a2',1)
  for(let i=0;i<7;i++)line(13+i*1.2,34+i*3.1,26+i*1.2,29+i*3.1,i%2?'#eed28f':'#6f5534',3.2)
  poly([-3,-13,19,-18,32,-8,29,15,9,20,-5,12],'#704222')
  poly([-3,-13,19,-18,32,-8,10,-3],'#ffe39d')
  poly([10,-3,32,-8,29,15,9,20],'#d58d39')
  for(let i=0;i<7;i++){
   const u=11+i*3
   line(u,-2-i*.71,u-1,17-i*.72,i%3?'#ffc968':'#855026',1.8)
  }
  line(14,12,27,9,'#363842',5);disc(25,9,1.5,'#bcfff8')
  c.save();c.translate(-6,-4);c.rotate(.34+.19*Math.sin(t*.66))
  const silver=c.createLinearGradient(-14,-26,12,26)
  silver.addColorStop(0,'#ffffee');silver.addColorStop(.48,'#dfedf6');silver.addColorStop(1,'#60758c')
  oval(-6,0,17,28,'#8195a6');oval(-12,0,13,29,'#f8fcfd')
  oval(-12,0,11.6,27.8,silver)
  for(const v of [-24,0,24])line(-13,v,-37,0,'#42576b',1.4)
  line(-35,0,-46,0,'#e1ba76',4.5)
  const phase=(age/2.55)%1
  const a=c.globalAlpha
  for(let i=0;i<3;i++){
   const u=phase*1.6-i*.22
   if(u<=0||u>=1)continue
   c.globalAlpha=a*Math.sin(Math.PI*u)*.76
   c.beginPath();c.arc(-46,0,9+u*31,Math.PI-.61,Math.PI+.61)
   c.lineWidth=1.5;c.strokeStyle='#8eefff';c.stroke()
  }
  c.globalAlpha=a
  if(phase<.32){halo(-45,0,10,'#85ffff');star(-45,0,4,'#f6ffff')}
  c.restore();c.restore()
 }
 function passage(n,age,clock,look,focused=false){
  if(n>=320&&n<360){
   const ice=n>=340,enter=ease(age/.82)
   const shift=Math.sin(clock*.34)
   const size=(look?63:34)*(ice?1.12:1)*(.52+.48*enter)
   const x=(look?61:68)+shift*8+(1-enter)*29
   const y=(look?36:26)+5*Math.sin(clock*.51)+(1-enter)*18
   c.save();c.globalAlpha*=ease(age/.38)
   moon(ice,x,y,size,clock,age)
   c.restore()
  }else if(n===360&&age<3.35){
   const u=age/3.35
   c.save();c.globalAlpha*=ease(u*6)*ease((1-u)*4)
   comet((look?201:265)-406*u,-75+132*u-21*Math.sin(Math.PI*u),2.77,look?1.42:1.05,age)
   c.restore()
  }else if(n===380&&age<2.75){
   const x=look?49:82
   c.save();c.globalAlpha*=Math.sin(Math.PI*age/2.75)
   halo(x,-45,18,'#ffcb89');star(x,-45,5,'#fff1c0')
   c.restore()
  }else if(n>=420&&n<440){
   iceBelt(age,clock,look)
  }else if(n>=440&&n<480){
   satellite(n>=460,age,clock,look,focused)
  }else if(n===480&&age<3.1){
   const u=age/3.1
   c.save();c.globalAlpha*=Math.sin(Math.PI*u)
   const x=look?75:95
   halo(x,-51,20,'#70ffff');star(x,-51,5,'#e4ffff')
   c.restore()
  }else if(n>=540&&n<560){
   cliffMoon(clock,age,look,focused)
  }else if(n>=560&&n<580){
   probe(clock,age,look)
  }else if(n>=580&&n<600&&age<3.2){
   const u=age/3.2
   c.save();c.globalAlpha*=Math.sin(Math.PI*u)
   const x=look?77:94
   halo(x,-50,22,'#70afff');star(x,-50,5,'#d9faff')
   c.restore()
  }
 }
 return {passage,iceRing,comet,eclipse,fireball}
}
