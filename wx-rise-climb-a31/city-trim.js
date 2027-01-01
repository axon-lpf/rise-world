// Paint only the short front edge of the original cloud pad.
// The common top rail, width, compression, and target star stay in sprites/render.
module.exports=function cityTrim(c){
 const {box,line,poly,oval}=require('./art')(c)
 const butter='#fff0a9'
 const themes={
  1:['#233f6a','#2c577c','#86e5ec','#2dbabf'],
  2:['#116376','#39aaa9','#9deede','#4ac2ba'],
  3:['#592945','#9d3b38','#7fe5ce','#37b29c'],
  4:['#7b4235','#277278','#87e8cd','#40bcab'],
  5:['#551d31','#e14c2b','#91e5dd','#3fb7ae'],
  6:['#034d4b','#116755','#adf195','#50c383'],
  8:['#114d52','#239a77','#98f0bb','#33b886'],
  7:['#133d54','#17616b','#77eccd','#2cb8a9']
 }
 function leaf(x,y,w,h,color){
  c.beginPath();c.moveTo(x,y)
  c.quadraticCurveTo(x+w*.3,y+h*.62-4,x+w,y+h)
  c.quadraticCurveTo(x+w*.7,y+h*.38+4,x,y);c.fillStyle=color;c.fill()
 }
 function bamboo(a,step){
  // The drawing belongs to the step, including while the target becomes home.
  const shade='#8fda57',tip='#f4fb90'
  const d=step%2?1:-1
  c.save();c.scale(d,1)
  line(14-a,16,a-13,12,'#174c3a',6)
  line(14-a,16,a-13,12,'#7bb531',3.5)
  line(14-a,15,a-13,11,'#d5ea74',1.25)
  for(let i=-1;i<=1;i++){
   const x=(a-16)*i*.64,y=14-i*1.3
   line(x-1,y-2.4,x,y+2.4,'#487338',2.8)
   line(x+.5,y-2.4,x+1.5,y+2.4,'#ffe5a4',1.2)
  }
  leaf(-7,15,-16,-7,shade);leaf(-7,15,-13,4,tip)
  leaf(-3,15,8,-11,shade);leaf(0,14,17,-7,tip)
  leaf(1,14,15,6,shade)
  c.restore()
 }
 function waterfall(a,t){
  // Match the split falls to the river, preserving the common landing rail.
  box(4-a,9,2*a-8,10,5,'#51b9a1')
  for(const d of [-1,1]){
   c.save();c.scale(d,1)
   const x=d<0?23:18,y=d<0?4.5:6.5
   poly([5,18,x-10,y+6,x-5,y+5,x-2,y,x+3,y+1,x+6,y+6,a-4,13,a-8,19],'#145354')
   poly([x-10,y+8,x-5,y+5,x-2,y,x+3,y+1,x-1,y+3,x-2,y+7],'#76c764')
   poly([7,18,11,11,15,10,23,16,a-14,13,a-7,17,a-9,19],'#228364')
   line(14,18,a-12,18,'#5cceb1',1.5)
   c.restore()
  }
  oval(0,19,19,4,'#124e58');oval(-1,19,16,2.8,'#27b6a1')
  poly([-12,8,-9,6,9,6,12,9,9,12,12,18,-13,18,-9,13],'#156268')
  poly([-8,7,3,7,2,12,4,18,-12,18,-8,11],'#34c7bb')
  poly([-7,7,-2,7,-4,13,-5,18,-10,18,-7,12],'#c6f9df')
  poly([6,10,9,10,8,14,11,18,5,18],'#93ead7')
  line(-7,7,2,7,'#c1ffe0',1.8)
  line(6,10,9,10,'#d1ffdd',1.4)
  const f=(t*1.6)%1,y=8+7*f*f
  line(-1,y,-2,y+2.4,'#dcfff1',1.6)
  oval(-4,18,7,1.5,'#b3f5da');oval(8,18,4,1.2,'#92ead6')
 }
 function spray(x,y,w,age){
  const f=age/.39
  c.save();c.globalAlpha*=Math.min(1,(1-f)*2.6)
  for(const d of [-1,1])for(let j=0;j<3;j++){
   const h=j===1?31:j?13:20,r=(j===1?3.25:2.1)*(1-.34*f)
   const px=x+d*(w*.28+(14+10*j)*f+5*j),py=y-4-h*4*f*(1-f)
   c.save();c.translate(px,py);c.rotate(d*(.38+.28*j))
   oval(0,0,r+.72,r*1.44+.72,'#127f8c')
   oval(0,0,r,r*1.44,'#69e2cd')
   oval(-.65,-1,r*.56,r*.79,'#fff')
   c.restore()
  }
  c.restore()
 }
 function trim(city,a,goal,step,t){
  const metal=goal?'#ffbe55':'#7fe2d0'
  if(city===1){
   // A stepped Bund skyline and the two pearl spheres below the contact line.
   for(const d of [-1,1]){
    line(d*19,12,d*(a-7),12,'#ffcf78',2)
    line(d*18,16,d*(a-12),16,'#f8bc68',1.6)
   }
   box(-22,9,44,12,3,'#152f55')
   poly([-15,18,15,18,10,25,-10,25],'#152f55')
   poly([-20,18,-20,12,-16,12,-16,9,-13,9,-13,6,-10,6,-10,18],'#64cddb')
   poly([10,18,10,6,15,4,15,11,19,11,19,18],'#92e5eb')
   line(-13,11,-13,17,'#20436a',1.7);line(12,10,12,17,'#366f8b',1.7)
   for(const d of [-1,1])line(0,15,d*7.7,23,butter,2.2)
   box(-1,2.2,2,7,.7,'#a62950')
   line(0,8,0,23,'#ffea9a',2.2)
   for(const y of [7.7,16.4]){
    const r=y<10?2.45:4.5
    oval(0,y,r+.86,r+.77,'#412641')
    oval(0,y,r,r,'#e53664');oval(-.8,y-.9,r*.76,r*.67,'#ff7994')
    line(-r,y+.7,r,y+.7,'#ffd785',1.5)
    oval(-r*.37,y-r*.44,1,.87,'#fff6db')
   }
  }else if(city===2){
   // Leifeng Pagoda at sunset, reflected in the silk-green lake.
   box(4-a,9,2*a-8,11,5,'#1c6a80')
   oval(-7.8,12.9,10.4,10.4,'#ffae55');oval(-7.8,12.9,9.3,9.3,'#fff3ac')
   for(const d of [-1,1]){
    const edge=d*(a-5)
    c.beginPath();c.moveTo(edge,14)
    c.bezierCurveTo(d*(a-12),5,d*22,14,d*8,15)
    c.lineTo(edge,16);c.fillStyle='#94eac7';c.fill()
    c.beginPath();c.moveTo(edge,15)
    c.quadraticCurveTo(d*(a-15),10,d*9,17)
    c.lineTo(edge,17);c.fillStyle='#228b88';c.fill()
    line(d*13,17,d*(a-8),17,'#bbffea',1.6)
   }
   // Group the rooflines into three clear bands at phone size.
   line(0,3.2,0,6,'#864223',1.6)
   for(let i=0;i<3;i++){
    const w=8+i*3.6,y=6.6+i*5.5
    box(3.5-w,y,2*w-7,5,0,'#b33220')
    box(4.8-w,y+1.7,2*w-9.6,2.5,1,'#ffce74')
    c.beginPath();c.moveTo(-w,y-1.7)
    c.quadraticCurveTo(-w*.6,y+.4,0,y-2.8)
    c.quadraticCurveTo(w*.6,y+.4,w,y-1.7)
    c.lineTo(w-2,y+1.6);c.lineTo(2-w,y+1.6)
    c.closePath();c.fillStyle='#152c45';c.fill()
   }
   oval(0,22,18,2.6,'#14516a')
   line(-8,23,5,23,'#ffbc64',1.8)
  }else if(city===3){
   // Lacquered tile ends, caps of gold and paired lanterns.
   poly([-a,7,-a+13,11,a-13,11,a,7,a-5,16,0,20,-a+5,16],'#482844')
   for(let i=-2;i<=2;i++){
    const x=(a-13)*i/3
    box(x-3.6,10,7.2,5,2,'#b84636')
    line(x-2.5,11,x+2.5,11,'#ffc76b',1.6)
   }
   poly([-11,17,0,11,11,17,0,22],'#ffd16a')
   poly([-6,17,0,14,6,17,0,20],'#a53d38')
   for(const d of [-1,1]){
    const x=d*(a-13)
    line(x,15,x,23.4,'#e48731',2.6)
    oval(x,16.7,5.4,5.7,'#622842')
    oval(x,16.7,4.3,4.5,'#ff4b33')
    oval(x-.7,16.5,2.1,3.5,'#ffb436')
    line(x-2.4,12,x+2.4,12,'#ffd778',2)
    line(x-1.8,21,x+1.8,21,'#ffd778',1.6)
   }
  }else if(city===4){
   // Yellow River waterwheel, with the current worked into the rim.
   for(const d of [-1,1]){
    const r=a-13
    c.beginPath();c.moveTo(d*10,16)
    c.bezierCurveTo(d*(r*.56),5,d*(r*.74),23,d*(a-5),11)
    c.strokeStyle='#ffd480';c.lineWidth=3;c.stroke()
    line(d*13,18,d*(a-12),18,'#98efdd',1.7)
   }
   oval(0,13,11,11,'#462f3b')
   oval(0,13,9,9,'#f5ad48')
   oval(0,13,6.8,6.8,'#864535')
   for(let i=0;i<8;i++){
    const angle=i*Math.PI/4
    line(0,13,8*Math.cos(angle),13+8*Math.sin(angle),'#ffd782',1.7)
   }
   oval(0,13,3.2,3.2,'#643437');oval(0,13,1.7,1.7,butter)
  }else if(city===5){
   // Lacquer gates and a short line of gilded battlements.
   box(4-a,9,2*a-8,10,3,'#a7362a')
   for(const d of [-1,1]){
    const w=(a-16)/3
    for(let i=0;i<3;i++){
     const x=d*(12+w*(i+.5))
     box(x-w*.32,9,w*.64,5,1,'#ffc26c')
    }
    line(d*14,17,d*(a-9),17,'#d96935',2)
   }
   box(-12,7,24,15,1,'#7e242a')
   for(const r of [8,5.5]){
    c.beginPath();c.arc(0,17,r,Math.PI,2*Math.PI)
    c.lineTo(r,23);c.lineTo(-r,23)
    c.fillStyle=r===8?'#ffcf65':'#302139';c.fill()
   }
   poly([-17,4,-9,6,0,3,9,6,17,4,12,10,-12,10],'#36233d')
   line(-12,9,12,9,'#fff095',1.7)
   for(const d of [-1,1])line(0,4,d*11,7,'#ffb54f',1.8)
  }else if(city===6){
   line(7-a,19,a-7,19,'#edbe65',1.6)
   for(const d of [-1,1]){
    const x=d*(a-9)
    line(x-1,9,x+1,19,'#f1ab54',4)
    line(x,9,x+2,19,butter,1.5)
   }
   bamboo(a,step)
  }else if(city===8){
   waterfall(a,t)
  }else{
   // The paired bridge towers and two decks follow the river scene.
   const pier=a-14,iron='#173e52'
   box(4-a,9,2*a-8,11,4,iron)
   for(let i=0;i<4;i++){
    const x=-pier+i*pier/2
    line(x,17,x+pier/2,10,'#4db5ad',1.8)
    line(x,10,x+pier/2,17,'#8ddac2',1.8)
   }
   line(-pier,9,pier,9,metal,2.4)
   line(-pier,18,pier,18,'#c5ffe7',2)
   for(const d of [-1,1]){
    const x=d*pier
    box(x-6,7,12,14,1,iron)
    box(x-4,7,8,13,1,'#cc7745')
    for(const j of [-1,1])line(x+j*2,10,x+j*2,17,'#ffdd99',2.1)
    poly([x-9,7,x,2,x+9,7,x+6,9,x-6,9],iron)
    line(x-6,7,x+6,7,'#ffd079',1.8)
    line(x-6,20,x+6,20,'#ffe2a1',2.2)
   }
   line(-14,21,14,21,'#47bacb',1.6)
   line(-7,23.6,5,23.6,'#5dcddd',1.5)
  }
 }
 return {themes,trim,spray}
}
