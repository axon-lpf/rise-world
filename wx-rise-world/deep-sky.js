// Sky-only effects. Coordinates are in a 360-wide, undistorted view.
// Textures are decoded once by orbits. No per-frame image reads or RNG.
const art=require('./art')
const tau=Math.PI*2
const limit=x=>Math.max(0,Math.min(1,x))
function ease(x){x=limit(x);return x*x*(3-2*x)}
module.exports=function deepSky(c,orbits){
 const {line,poly,star}=art(c)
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
 function passage(n,age,clock,look){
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
  }
 }
 return {passage,iceRing,comet,eclipse}
}
