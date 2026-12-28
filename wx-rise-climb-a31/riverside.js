const {cap}=require('./route')
const bank=require('./riverbank')
const ease=x=>{x=cap(x);return x*x*(3-2*x)}
const frac=x=>x-Math.floor(x)
const mix=(a,b,p)=>a+(b-a)*p
const cream='#fff8d6',ink='#214966',gold='#ffcf65'
module.exports=function riverside(c,W,H,images,dawn){
 const {box,line,poly,oval,star}=require('./art')(c)
 const {cabin,glow}=require('./city-art')(c)
 const k=Math.min(W/390,H/770)
 let layer=null,last=0
 function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function wash(y,h,...stops){
  const v=c.createLinearGradient(0,y,0,y+h)
  stops.forEach((col,i)=>v.addColorStop(i/(stops.length-1),col))
  return v
 }
 function farBank(city){
  // Only the selected city's distant buildings are retained. Never cache moving water.
  if(last!==city){
   layer=null;last=city
   if(typeof wx!=='undefined'&&wx.createOffscreenCanvas){
    try{
     const cv=wx.createOffscreenCanvas({type:'2d',width:1840,height:360})
     const pen=cv.getContext('2d')
     pen.setTransform(2,0,0,2,920,360)
     bank(pen,city);layer=cv
    }catch(e){layer=null}
   }
  }
  if(layer)c.drawImage(layer,-460,-180,920,180)
  else{
   c.save();c.beginPath();c.rect(-460,-180,920,180);c.clip()
   bank(c,city);c.restore()
  }
 }
 function sky(city,t,n,horizon){
  const colors=city===1?['#198fe6','#59cbfb','#bceffb','#fff3ce']:
   city===2?['#2099d6','#75dada','#cdeddc','#fff5c6']:['#4179c4','#80c7ed','#ffe2c6','#ffb886']
  rect(0,0,W,H,wash(0,horizon,...colors))
  // Long cloud wisps cross behind the launch path.
  for(let i=0;i<7;i++){
   const u=frac(i*.281+.0045*t+i*.0013*t),x=u*(W+210*k)-105*k
   const y=H*(.19+.068*i+.047*ease(n/20))
   const w=k*(.75+.25*Math.sin(i*13))
   c.save();c.translate(x,y);c.scale(i%2?w:-w,w*(.66+.36*Math.cos(7*i)))
   c.globalAlpha=.5+.095*Math.sin(i)
   c.beginPath();c.moveTo(-75,2);c.quadraticCurveTo(-58,-7,-44,-5)
   c.bezierCurveTo(-36,-26,-13,-12,-15,-10)
   c.bezierCurveTo(-7,-39,32,-35,30,-11);c.quadraticCurveTo(47,-16,51,-4)
   c.lineTo(85,3);c.quadraticCurveTo(10,8,-75,2);c.fillStyle=wash(-34,43,'#fffdec','#fcfffd','#cbf4ff1f');c.fill()
   c.beginPath();c.moveTo(-15,-10);c.bezierCurveTo(-6,-39,31,-34,30,-11)
   c.bezierCurveTo(26,-28,11,-25,8,-20);c.quadraticCurveTo(-5,-22,-15,-10)
   c.fillStyle='#fffcee';c.fill()
   oval(2,5,46,1.3,'#fffdeb8c');oval(-46,9,29,.7,'#fffbee99')
   c.restore()
  }
  const dusk=ease((n-20)/10)
  if(dusk){
   c.save();c.globalAlpha=dusk
   rect(0,0,W,horizon,wash(0,horizon,'#424197','#9887caab','#ffae89','#ffcf8c'))
   c.restore()
  }
 }
 function water(city,t,wide,dusk){
  const colors=city===1?['#63cdd4','#1b9dcc','#1072a9']:
   city===2?['#91d8bb','#38b6ac','#197a92']:['#d3b898','#509ca3','#265b81']
  rect(-wide,0,2*wide,420,wash(0,176,...colors))
  if(dusk){
   c.save();c.globalAlpha*=dusk*.6
   rect(-wide,0,2*wide,420,wash(0,136,'#fdb37d','#537cb8','#344578'));c.restore()
  }
  for(let i=0;i<130;i++){
   const f=frac(i*.7296),x=2*(frac(i*.61803+t*.0017)-.5)*wide,y=2+f*f*210
   const power=Math.sin(t*2.1+i*1.85)
   rect(x,y,3+14*f+power*2,.75+f,power>.8?'#ffffefae':i%2?'#cfffea59':'#0a67812e')
  }
  // Ripples break up the vertical reflections beneath their own landmarks.
  for(let j=0;j<3;j++){
   const base=(city===1?[-22,63,-133]:city===2?[53,-94,148]:[-116,58,194])[j]
   for(let i=1;i<=19;i++){
    const p=i/20,x=base+Math.sin(t*1.5+i)*p*15,y=2+i*(j===0?3.9:2.4)
    rect(x-9,y,(20-p*10)*(1+Math.sin(t+j+i*3)*.42),1.8,
     i%4===1?(city===3?'#ffeaa275':'#ffffff80'):city===2?'#28746955':'#21548944')
   }
  }
 }
 function wake(t,w){
  oval(-2,2,w+9,3,'#10486461')
  for(let i=0;i<7;i++){
   const p=frac(i*.147+t*.57)
   c.save();c.globalAlpha*=1-p
   line(-w+5-46*p,3+9*p,-w+20-40*p,2+8*p,'#ffffeb',1.4);c.restore()
  }
  line(-w-6,1,w+4,1,'#f8ffe5',1.6)
 }
 function ferry(x,y,s,t){
  c.save();c.translate(x,y+Math.sin(2*t)*.9);c.scale(s,s)
  wake(t,40)
  poly([-42,-10,46,-10,33,0,-35,0],ink)
  poly([-41,-11,47,-12,40,-6,-39,-6],'#ff6b48')
  box(-33,-23,65,13,3,cream);box(-28,-32,48,10,2,'#fffefa')
  box(-36,-14,72,3,1,'#d19063');rect(-31,-25,56,2,'#d15745')
  for(let i=-4;i<=4;i++)box(i*7-3,-21,5.5,6,1,'#227494')
  for(let i=-4;i<3;i++)box(i*6-2,-30,4.8,5,1,'#286781')
  rect(-9,-39,8,7,ink);rect(-9,-37,8,3,'#fa5c47')
  line(11,-32,11,-45,ink,1.4)
  poly([11,-45,0,-44+Math.sin(t*6)*2,11,-39],'#fa5341')
  for(const x of [-28,28]){oval(x,-9,3,3,cream);oval(x,-9,1.7,1.7,ink)}
  c.restore()
 }
 function willow(x,y,s,t){
  c.save();c.translate(x,y);c.scale(s,s)
  c.beginPath();c.moveTo(25,-32);c.quadraticCurveTo(-20,-23,-97,8)
  c.lineWidth=4;c.strokeStyle='#385649';c.stroke()
  for(let j=0;j<12;j++){
   let px=3-j*8.5,py=-26+j*3
   for(let i=0;i<6+j%5;i++){
    const oldX=px,oldY=py
    px+=Math.sin(t*1.58+j*.38+i*.25)*1.65-1;py+=9.6
    line(oldX,oldY,px,py,'#58974f',.85)
    const side=i%2?1:-1
    poly([px,py-6,px+side*6,py,px+side*8,py+8,px+side*2,py+3],(i+j)%3?'#4d9e53':'#9ecc4c')
   }
  }
  c.restore()
 }
 function skiff(x,y,s,t){
  c.save();c.translate(x,y+Math.sin(t*2)*1.2);c.scale(s,s)
  wake(t,32)
  poly([-36,-9,-25,-6,27,-6,37,-10,30,-1,-27,0],'#663d34')
  line(-28,-6,28,-6,'#db9547',2)
  box(-11,-18,32,12,3,'#c77d38')
  for(let i=0;i<4;i++)box(-9+7.4*i,-16,5,8,1,'#fff3af')
  poly([-15,-16,-9,-23,16,-23,24,-16],'#164555')
  line(-10,-22,16,-22,'#46817c',2)
  line(-23,-17,-21,-7,'#234769',5);oval(-23,-19,3,3,'#cd8e53')
  poly([-30,-20,-23,-25,-16,-20],'#ffbc4d')
  const dx=12*Math.sin(t*2.2)
  line(-19,-15,-40+dx,4,'#77391f',1.7);line(-37+dx,3,-42+dx,6,'#76422a',3)
  c.restore()
 }
 function westLake(t,pan){
  // The causeway's piers share a single surface line, including the reflected arches.
  c.save();c.translate(-162-pan*40,18)
  for(let i=0;i<6;i++){
   const x=i*42
   c.beginPath();c.moveTo(x,0);c.lineTo(x,-13)
   c.bezierCurveTo(x+4,-35,x+37,-35,x+42,-13);c.lineTo(x+42,0);c.lineTo(x+37,0)
   c.bezierCurveTo(x+37,-24,x+5,-24,x+5,0);c.closePath();c.fillStyle='#467977';c.fill()
   c.beginPath();c.arc(x+21,0,20,Math.PI,2*Math.PI);c.lineWidth=4;c.strokeStyle='#d4d7ac';c.stroke()
   c.beginPath();c.arc(x+21,0,18,0,Math.PI);c.lineWidth=2.3;c.strokeStyle='#32757673';c.stroke()
   line(x,-25,x+42,-25,'#e8e3be',4)
   for(let j=0;j<4;j++)rect(x+j*10.5,-32,2,8,cream)
   line(x,-32,x+42,-32,cream,1.3)
  }
  for(const x of [0,252]){
   oval(x,0,27,5,'#326b52')
   for(let i=-1;i<=1;i++){line(x+i*12,0,x+i*12,-28,'#644a32',2);oval(x+i*12,-27,10,13,'#4b9862');oval(x+i*12,-34,9,8,'#96c456')}
  }
  c.restore()
  for(const [x,y] of [[87,58],[127,39],[151,72]]){
   const xx=x-pan*73
   oval(xx,y+2,10,2,'#12757185');oval(xx,y,8,1.8,cream)
   box(xx-5,y-5,10,5,1,'#516965')
   oval(xx,y-7,5.6,6,'#acb698');oval(xx,y-7,2,2,'#475d52')
   poly([xx-7,y-12,xx,y-17,xx+7,y-12],'#54665e');oval(xx,y-17,1.5,3,'#6f7766')
  }
  for(let i=-2;i<=2;i++){
   const x=336*(i+frac(t*.046+.675))-.5*336
   if(Math.abs(x)<440)skiff(x,87+pan*11,.94,t)
  }
 }
 function stilt(x,y,w,h,t,lit){
  rect(x-w/2,y-h,w,h,'#442f3a')
  for(let r=0;r<Math.floor(h/13);r++){
   const yy=y-h+r*13
   rect(x-w/2-1,yy+9,w+2,3,'#d26c37')
   for(let j=0;j<5;j++){
    const xx=x-w/2+3+(w-4)*j/5
    rect(xx,yy+1,4,7,(j+r)%3?'#ffb552':'#ffe796')
    if((j+r)%3===1)rect(xx,yy+4,4,1,'#a54d30')
    if(j===3&&r===0&&lit>0)glow(xx,yy+6,10*lit)
   }
  }
  for(const d of [-1,1]){
   rect(x+d*(w/2-1),y-h,2,h,'#fa8950')
   oval(x+d*(w/2+1),y-h+5,2.5,4,'#ff5231')
   line(x+d*(w/2-4),y-3,x+d*(w/2-4),y+5,'#542e33',2)
  }
  const l=w/2+6
  poly([x-l,y-h-6,x-l+6,y-h-3,x-9,y-h-11,x+9,y-h-11,x+l-6,y-h-3,x+l,y-h-6,x+l-3,y-h+1,x-l+3,y-h+1],'#1c3848')
  line(x-l+4,y-h+1,x+l-4,y-h+1,'#ffbc5d',1.5)
 }
 function mountain(t,pan,light){
  c.save();c.translate(42-pan*64,19)
  // Steel arch and rail deck use the same local origin as the train.
  for(let i=-2;i<=2;i++){
   const x=i*212
   c.beginPath();c.moveTo(x-106,0);c.quadraticCurveTo(x,-119,x+106,0)
   c.strokeStyle='#993e31';c.lineWidth=7;c.stroke();c.strokeStyle='#ff8250';c.lineWidth=3;c.stroke()
   for(let j=-5;j<=5;j++){
    const dx=j*18,y=-59.5*(1-(dx/106)**2)
    line(x+dx,y,x+dx,-43,'#b54136',1.8)
   }
   rect(x-112,-44,12,46,'#813839');rect(x-115,-6,18,8,'#5a6269')
  }
  rect(-490,-47,980,7,'#ae4339');rect(-490,-43,980,1.7,'#ffb062')
  const front=215-540*frac(t*.087+.17)
  for(let i=-1;i<=1;i++)for(let j=0;j<4;j++){
   const x=front+36*j+i*540
   if(Math.abs(x)>450)continue
   box(x,-59,35,12,3,'#fff5d5')
   rect(x,-51,35,2,'#1599aa')
   for(let k=0;k<5;k++)box(x+2+k*6.3,-57,5,5,1,k?'#3c5d73':ink)
  }
  line(-460,-47,460,-47,cream,1.7)
  c.restore()
  // Layers of warm hillside houses, descending to the stone embankment.
  c.save();c.translate(-184+pan*54,2)
  poly([-180,-50,28,-20,64,48,119,72,117,83,-190,132],'#26575c')
  for(let i=0;i<4;i++)rect(-168+i*22,46+i*13,198,10,'#257568')
  for(let i=0;i<21;i++){
   const x=-171+12*i,y=-32+23*Math.cos(i*.47)+i*2.3
   oval(x,y+14,15,24,'#1d5b5d');oval(x-3,y,11,10,'#328771');oval(x-7,y-4,7,6,'#6ea252')
  }
  for(const [x,y,w,h] of [[-78,53,41,52],[-43,46,32,67],[-8,22,39,83],[26,44,34,70],[51,59,33,54],[-5,79,36,46],[31,79,37,44],[66,80,33,47],[96,81,25,39]]){
   stilt(x,y,w,h,t,light)
  }
  line(-97,84,113,84,'#f8c16d',3);line(-92,88,108,88,'#602e31',5)
  for(let i=0;i<11;i++){
   const x=-64+i*16
   for(let j=0;j<6;j++)rect(x+Math.sin(t*1.72+i+j)*5,93+6*j,12-j,2,j%2?'#ffbb7088':'#6746386e')
  }
  c.restore()
  // Two separate cables. The hanger point follows the exact parabola.
  for(const dir of [-1,1]){
   const y0=-144+dir*13,y1=-166+dir*13,sag=61
   c.beginPath();c.moveTo(-410,y0);c.quadraticCurveTo(0,(y0+y1)/2+2*sag,410,y1)
   c.strokeStyle=dir<0?'#3b5772':'#263f57';c.lineWidth=dir<0?1.2:1.9;c.stroke()
   for(let i=-1;i<=1;i++){
    const x=358*(i+frac(t*dir*.071+(dir===1?.62:.23))-.5)
    if(Math.abs(x)>409)continue
    const u=(x+410)/820
    cabin(x,mix(y0,y1,u)+4*u*(1-u)*sag,dir<0?.63:1.06,dir<0)
   }
  }
 }
 function downtown(t,pan,light,age){
  c.save()
  if(age>=0&&age<5)c.globalAlpha*=1-ease(age/.8)*(1-ease((age-4)/1))
  for(let i=-2;i<=2;i++){
   const x=(i+frac(t*.073+.31)-.5)*316
   if(Math.abs(x)<430)ferry(x,74-pan*22,.87,t)
  }
  c.restore()
  const flash=.55+.45*Math.sin(t*3)
  glow(-22,-161,6+4*flash)
  if(light>0){
   c.save();c.globalAlpha*=light
   for(let i=0;i<43;i++){
    const x=-246+i*12
    rect(x,-5,3,2,cream)
    if(i%3===0)glow(x,-5,8+Math.sin(i+t)*2,'#ffbc55')
   }
   c.restore()
  }
 }
 // Leave room for the river through the opening in the existing streetscape.
 // The kitten's window and pigeon roost use this same foreground transform.
 function street(city,n,spot,t){
  const fall=ease((n-6)/12),scale=city===2?.51:.64
  const s=H/701*(scale-.12*ease(n/13)),bottom=H+fall*H*.28
  const x=W*spot.anchor-spot.window*s
  if(fall<1&&images.street?.complete&&images.street.width){
   c.save();c.translate(x,bottom-701*s);c.scale(s,s)
   c.beginPath()
   const edge=city===3?
    [1120,701,1120,263,1071,293,1026,328,1006,365,947,400,939,450,912,474,939,495,865,523,867,566,842,577,843,610,787,623,787,646,728,667,726,701]:
    [0,701,0,245,44,261,90,284,122,332,192,384,222,376,238,389,253,391,262,405,250,415,239,440,235,465,324,514,311,530,320,563,350,574,400,598,392,615,433,616,462,649,527,652,552,688,580,701]
   c.moveTo(edge[0],edge[1]);for(let i=2;i<edge.length;i+=2)c.lineTo(edge[i],edge[i+1])
   c.closePath();c.clip()
   c.drawImage(images.street,0,0,1120,701);c.restore()
  }
  if(city===2&&fall<1)willow(W,H*(.695+.45*fall),k,t)
  return {s,x,bottom,spot}
 }
 function draw(n,t,city,spot,age=-1){
  const pan=ease((n+2)/32),rise=ease((n-26)/23),dusk=ease((n-20)/10)
  const y=H*(.846-.056*ease(n/16)+.016*pan+.218*rise)
  const scale=k*(1.05-.24*pan-.18*rise)
  const panX=city===1?66-92*pan:city===2?17-94*pan:-9+47*pan
  sky(city,t,n,y)
  dawn.sun(city,age)
  c.save();c.translate(W*.5+panX*scale,y);c.scale(scale,scale)
  farBank(city)
  water(city,t,W/scale,dusk)
  if(city===1)downtown(t,pan,dusk,age)
  else if(city===2)westLake(t,pan)
  else {mountain(t,pan,dusk);dawn.rail(age,pan,n)}
  c.restore()
  if(city!==3)dawn.water(city,age,y,ferry)
  if(dusk){
   c.save();c.globalAlpha*=dusk
   rect(0,y-180*k,W,H-y+180*k,wash(y-180*k,220*k,'#ff996300','#ff775343','#7034794d'))
   c.restore()
  }
  return street(city,n,spot,t)
 }
 draw.release=()=>{last=0;layer=null}
 return draw
}
