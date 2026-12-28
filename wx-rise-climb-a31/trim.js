// Local coordinates match the eaves, branch tips and editor samples.
const ink='#192949',ivory='#fff8d7'
module.exports=function trim(c){
 const {line,oval,poly,star,box}=require('./art')(c)
 function lantern(mode,x,y,t,scale=1){
  c.save();c.translate(x,y);c.rotate(.16*Math.sin(t*2.5+x));c.scale(scale,scale)
  if(mode===1){
   line(0,2,0,13,'#f64342',3);line(0,8,0,13,'#ffd76a',1.4)
   box(-4,-9,8,17,2,'#ffb94a')
   oval(0,0,8.4,7.7,'#973151');oval(0,0,7.5,7,'#ff464e')
   oval(0,0,4.9,7,'#ff8749');oval(0,0,2.8,7,'#ffe592')
   line(-4,-6,4,-6,'#ffde73',1.2);line(-4,6,4,6,'#ffde73',1.2)
  }else if(mode===2){
   line(0,2,0,10,'#a2f3f4',1.3)
   poly([-2,8,2,8,3,16,-2,19],'#80efff')
   oval(0,-2,7,7.8,'#266698');oval(0,-2,6,7,'#3de0ed')
   oval(-1,-3,4,5,ivory)
   box(-8,2,16,3,1,'#aafffa');star(0,4,3.3,ivory)
  }else{
   star(0,0,7,'#ffb53c');star(0,0,4.8,ivory)
  }
  c.restore()
 }
 function roof(mode,base,t){
  if(!mode){
   poly([-52,-39,-4,-87,5,-87,52,-39,47,-33,38,-33,0,-68,-38,-33,-49,-33],ink)
   poly([-48,-38,0,-85,47,-38,39,-37,0,-73,-39,-37],base)
   line(-46,-39,0,-83,'#fff3be',3)
  }else if(mode===1){
   // Glazed ridge and curling tiles, with a gilt finial.
   poly([-43,-40,0,-84,43,-40],'#ffe4a5')
   for(const sign of [-1,1]){
    c.save();c.scale(sign,1)
    c.beginPath();c.moveTo(-5,-82);c.lineTo(0,-91)
    c.bezierCurveTo(22,-81,23,-51,60,-58)
    c.bezierCurveTo(53,-32,31,-30,0,-70);c.closePath()
    c.fillStyle='#206295';c.fill();c.strokeStyle=ink;c.lineWidth=4;c.stroke()
    c.beginPath();c.moveTo(0,-87);c.bezierCurveTo(22,-78,25,-48,58,-55)
    c.strokeStyle='#52e2ce';c.lineWidth=6;c.stroke()
    for(let i=0;i<7;i++){
     const u=i/7,x=4+48*u,y=-84+36*(1-(1-u)**2.1)-4*Math.sin(u*6)
     line(x,y,x-3,y+6,'#153f71',2)
    }
    for(let j=0;j<4;j++)oval(50-j*5,-45-j*.35,2.3,2.4,'#ffe494')
    oval(56,-56,4,4,'#ffbf55')
    c.restore()
   }
   oval(0,-91,6,6,'#e59044');star(0,-93,10,'#ffe49b');star(0,-94,5,ivory)
  }else{
   // A speckled cap, ivory gills and a living sprout.
   oval(0,-45,58,12,ink);oval(0,-45,55,9,'#ffde8f')
   for(let i=-5;i<=5;i++)line(i*8,-50,i*10,-40,'#e59857',2)
   c.beginPath();c.moveTo(-55,-45)
   c.bezierCurveTo(-63,-47,-45,-97,-2,-97)
   c.bezierCurveTo(34,-97,54,-71,56,-47)
   c.bezierCurveTo(32,-52,-24,-54,-55,-45)
   c.fillStyle='#e43e57';c.fill();c.strokeStyle=ink;c.lineWidth=4;c.stroke()
   oval(-8,-76,29,16,'#ff6861')
   for(const [x,y,r] of [[-39,-61,7],[-21,-79,8],[7,-70,10],[24,-82,5],[40,-62,6],[-10,-57,3]]){
    oval(x,y,r,r*.87,'#fff1bc');oval(x-2,y-1,r*.64,r*.62,ivory)
   }
   c.save();c.translate(-3,-95);c.rotate(.12*Math.sin(t*2))
   line(0,0,1,-9,ink,4)
   for(const d of [-1,1]){
    c.save();c.rotate(d*.56);oval(-d*11,-7,10,5,ink);oval(-d*11,-7,9,4,'#99e875');c.restore()
   }
   c.restore()
  }
 }
 return {roof,lantern}
}
