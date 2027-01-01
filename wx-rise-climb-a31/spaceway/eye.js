// All deflection is in sky coordinates. The camera and landing model stay inert.
const {span}=require('../home-world')
const tau=Math.PI*2
const strength=n=>span(n,716,720)*(1-span(n,723,726))
const center=(n,pan,W,H)=>{
 const u=span(n,716,726)
 return {x:W*(.35-.17*u-.025*pan),y:H*(.326+.022*Math.sin(u*Math.PI))}
}
const fract=x=>x-Math.floor(x)
module.exports=function eye(c,W,H){
 const {oval,star}=require('./art')(c)
 function mist(rx,ry,col){
  c.save();c.scale(rx,ry)
  const g=c.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
 }
 function stroke(col,width){
  c.strokeStyle=col;c.lineWidth=width;c.stroke()
 }
 return function paint(n,t,pan,origin){
  const p=strength(n)
  if(!p)return
  const u=span(n,716,726),r=Math.min(.128*W,.068*H)*(.39+.79*span(n,716,721)+.034*Math.cos(t*2.8))*(1-.82*span(n,723,726))
  c.save()
  c.translate(origin.x,origin.y)
  c.rotate(-.26+.085*u)
  c.scale(r/50,r/50)
  c.globalAlpha*=span(p,0,.19)
  mist(202,156,'#07051fff')
  mist(143,122,'#802151c4')
  // Inward drift stays in sky space, behind the landing decks.
  for(let i=0;i<12;i++){
   const f=fract(t*.225+i*.618),a=i*2.4+f*f*2.6
   const d=193-131*f,x=d*Math.cos(a),y=d*Math.sin(a)*.69
   const size=(3+i%5)*Math.sin(f*Math.PI)*p
   c.save();c.translate(x,y);c.rotate(a+f*4);c.scale(size,size)
   c.beginPath();c.moveTo(-1,0);c.lineTo(-.4,-.62);c.lineTo(.94,-.18);c.lineTo(.55,.56);c.closePath()
   c.fillStyle='#493568';c.fill()
   c.beginPath();c.moveTo(-1,0);c.lineTo(-.4,-.62);c.lineTo(.94,-.18);c.closePath()
   c.fillStyle=f>.58?'#ffc078':'#c197ff';c.fill();c.restore()
  }
  // Background stars stretch tangentially before the disc has come into view.
  for(let i=1;i<58;i++){
   const a=i*2.4+t*.032,d=58+fract(i*.618+n*.027)*107
   const length=.005+.31*Math.pow(58/d,4)*p*(.2+fract(i*.73))
   c.beginPath();c.arc(0,0,d,a,a+length)
   stroke(i%4?'#c2d5ff9a':'#ffcb91aa',.6+fract(i*.27))
   if(i%13===0)star(d*Math.cos(a),d*Math.sin(a),2,'#ffe6c8')
  }
  // Thin curved trails accelerate with the same phase as the incoming grains.
  c.save();c.lineCap='round'
  for(let i=0;i<15;i++){
   const f=fract(t*(.23+.032*(i%4))+.618*i)
   c.save()
   c.globalAlpha*=p*Math.sin(Math.PI*f)
   const tint=i%3?'#a5dfff':'#ffd780'
   let x,y
   c.beginPath()
   for(let j=0;j<=6;j++){
    const v=f-(6-j)*.011
    const a=2.4*i+v*1.45+v*v*2.82,d=57+209*(1-v)**1.68
    x=d*Math.cos(a);y=d*Math.sin(a)*.89
    if(!j)c.moveTo(x,y);else c.lineTo(x,y)
   }
   stroke(tint+'2e',2.7);stroke(tint+'b3',.8)
   oval(x,y,1.5,1.5,'#fffad8');c.restore()
  }
  c.restore()
  // Spiral inward faster as debris nears the photon ring.
  for(let j=0;j<24;j++){
   const f=fract(t*(.18+(j%4)*.024)+j*.618)
   const radius=53+174*(1-f)**1.6
   const a=2.4*j+f*1.7+f**4*2.9
   const dx=radius*Math.cos(a),dy=radius*Math.sin(a)*.76
   if(dx*dx+dy*dy<61*61)continue
   c.save();c.translate(dx,dy);c.rotate(a+f*3)
   c.globalAlpha*=Math.sin(Math.PI*f)*p
   const size=1.5+(j%5)
   c.fillStyle='#a691bd';c.beginPath();c.moveTo(-size,0);c.lineTo(0,-size*.8);c.lineTo(size*.65,0);c.lineTo(-size*.2,size*.62);c.fill()
   c.fillStyle='#ffd086';c.fillRect(-size*.6,-size*.38,size*.8,1.1);c.restore()
  }
  if(n<=717){c.restore();return}
  c.globalAlpha*=span(n,717,718.6)
  mist(136,91,'#ff5419')
  mist(184,24,'#ff9c28')
  // The far side is lensed into a high arch and a fainter inverted image.
  const rim=c.createLinearGradient(-86,0,86,0)
  rim.addColorStop(0,'#ff531b29');rim.addColorStop(.27,'#ffeb9a')
  rim.addColorStop(.65,'#ff9146');rim.addColorStop(1,'#bc24172b')
  for(const side of [1,-1]){
   for(let j=17;j>=0;j--){
    const f=j/17,h=(56+f*f*45)*(side===1?1:.82),w=78+f*60
    c.beginPath();c.moveTo(-w,0)
    c.bezierCurveTo(-w*.39,0,-w*.68,-side*h,0,-side*h)
    c.bezierCurveTo(w*.68,-side*h,w*.39,0,w,0)
    c.save();c.globalAlpha*=(1-f)*(.8+.2*Math.cos(j*2.3+t*.64))
    stroke(j<3?'#fffadd':rim,3.25+f*3.6);c.restore()
   }
  }
  for(const [radius,width,color] of [[49,14,'#ff6b3080'],[48,6,'#ffa446'],[47,2,'#fffcd8']]){
   c.beginPath();c.arc(0,0,radius,0,tau);stroke(color,width)
  }
  oval(0,0,46.5,46.5,'#05030d')
  for(let j=0;j<27;j++){
   const a=3.45+fract(j*.382+t*.086)*2.48
   c.beginPath();c.arc(0,0,54+fract(j*.713)*22,a,a+.076+fract(j*.71)*.25)
   stroke(j%2?'#fff1b75e':'#ff963d67',.91)
  }
  const band=c.createLinearGradient(-188,0,188,0)
  ;[[0,'#ff561300'],[.14,'#ff762687'],[.31,'#ffcc75'],[.39,'#fffae6'],[.6,'#ffd98f'],[.83,'#ff77298a'],[1,'#ff551900']].forEach(([a,b])=>band.addColorStop(a,b))
  for(let i=0;i<21;i++){
   const f=i/20,y=3+f*23,w=110+f*78
   c.beginPath();c.moveTo(-w,-y*.29)
   c.bezierCurveTo(-w*.58,y*1.32,w*.58,y*1.32,w,-y*.29)
   c.save();c.globalAlpha*=(1-f*f)*(.60+.35*Math.sin(i*2.12+t*1.2))
   stroke(band,2.35);c.restore()
  }
  for(let j=0;j<98;j++){
   const f=fract(j*.347),a=t*(.96-.55*f)+j*2.4
   const x=Math.cos(a)*(83+f*82),y=(4+f*19)*Math.sin(a)
   if(y<0&&Math.abs(x)<58)continue
   oval(x,y,3+f*4.2,.57,j%4?'#fff5bb99':'#ff8523aa')
  }
  c.translate(-53,7);mist(43,13,'#ffffcc');mist(13,32,'#ffde8470')
  c.restore()
  require('../celestial').mark(c,origin.x+.71*r,origin.y-.92*r,1,'黑洞','BLACK HOLE',span(n,717,718.8)*(1-span(n,723,725)),-21)
 }
}
module.exports.strength=strength
module.exports.center=center
