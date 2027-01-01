const {byId}=require('./city')
// The same little silhouettes appear on the river, at departure and in the garden.
module.exports=function cityArt(c){
 const {line,box,oval,star,poly}=require('./art')(c)
 const ink='#234763',ice='#cdffff',cream='#fff5cc',gold='#ffc253'
 function at(x,y,s,draw){
  c.save();c.translate(x,y);c.scale(s,s);draw();c.restore()
 }
 function glow(x,y,r,tint='#ffe981'){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,tint);g.addColorStop(.33,tint+'77');g.addColorStop(1,tint+'00')
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 function beacon(t){
  glow(0,-165,7+2*Math.sin(t*2),'#ffbb65')
  star(0,-165,3,cream)
 }
 function pearl(x,y,s,t){
  at(x,y,s,()=>{
   const steel='#375d86'
   line(0,-165,0,-120,steel,2)
   line(0,-149,0,-117,'#e97a70',3)
   for(const dx of [-7,0,7]){
    const u=dx*.43
    line(dx,0,u,-121,steel,4.3)
    line(dx-1,0,u-1,-121,'#def4f6',1.7)
   }
   for(const d of [-1,1]){
    line(d*25,0,0,-51,steel,6)
    line(d*26,0,0,-51,'#ffebd6',2)
   }
   for(let i=0;i<3;i++){
    const cy=-67-i*11
    oval(0,cy,8.5,4,steel);oval(-1,cy-1,7,2.2,'#d3859a')
    line(-8,cy,7,cy,cream,.9)
   }
   for(const [cy,r] of [[-42,21],[-111,14],[-136,5]]){
    const gr=c.createRadialGradient(-r*.46,cy-r*.53,0,0,cy,r)
    gr.addColorStop(0,'#fff7ca');gr.addColorStop(.32,'#ffaea0');gr.addColorStop(.7,'#e45873');gr.addColorStop(1,'#973e65')
    oval(0,cy,r+.9,r+.9,steel)
    c.beginPath();c.arc(0,cy,r,0,Math.PI*2);c.fillStyle=gr;c.fill()
    if(r>6){
     for(let i=-2;i<=2;i++)line(i*r*.35,cy-r*.75,i*r*.47,cy,'#fff8bd6e',.7)
     box(-r-1,cy-1,2*r+2,5,2,steel)
     for(let k=1;k<r*.62;k++)line(-r+k*3.1,cy,-r+k*3.1,cy+2,k%3?ice:gold,1.8)
     line(-r,cy+3,r,cy+3,'#f8c68d',1)
    }
   }
   if(t!==null)beacon(t)
  })
 }
 function pagoda(x,y,s,t){
  at(x,y,s,()=>{
   line(0,-101,0,-129,'#675449',2)
   for(let i=0;i<4;i++)oval(0,-114-i*3,4-i*.65,1.15,gold)
   for(let i=0;i<5;i++){
    const w=34-i*3.6,h=-i*20
    box(-w+10,h-22,2*w-20,22,1,'#934339')
    for(let j=-2;j<=2;j++){
     const xx=j*(w-12)*.38
     box(xx-(w-10)*.06,h-13,(w-10)*.12,9,.6,j%2?'#fbbb5c':'#ffe7a4')
    }
    line(0,h-16,0,h,'#e88c46',1.5)
    line(-w+6,h-3,w-6,h-3,'#633b37',3)
    line(-w+6,h-4,w-6,h-4,gold,1.2)
    const ridge=h-(i===4?34:27)
    poly([-w-2,h-22,-w+5,h-19,-w*.51,h-21,0,ridge,w*.51,h-21,w-5,h-19,w+2,h-22,w-2,h-15,0,h-13,-w+2,h-15],'#18485a')
    poly([-w,h-21,-w+7,h-19,0,ridge,w-7,h-19,w,h-21,w-5,h-17,0,h-16,-w+5,h-17],'#458484')
    line(-w+4,h-17,0,h-16,'#fbd697',1)
    for(const d of [-1,1])oval(d*(w-3),h-13,1.7,2.6,'#ff9451')
   }
   if(t!==null)glow(0,-128,6+Math.sin(t*2))
  })
 }
 function cabin(x,y,s,orange=false){
  at(x,y,s,()=>{
   line(0,0,0,12,ink,3)
   box(-7,-1,14,4,2,ink)
   box(-23,10,46,31,7,ink)
   box(-21,12,42,27,5,orange?'#f78d28':'#f3523e')
   box(-18,14,36,14,2,ink)
   for(let i=-1;i<=1;i++){
    box(i*11-4.5,16,9,10,1,'#70becf')
    poly([i*11-4,16,i*11+3,16,i*11-4,24],'#d1f8ed')
    oval(i*11+1,25,2,2,'#3c5c72')
   }
   box(-20,30,40,3,1,cream)
   oval(-15,36,2,1.3,gold);oval(15,36,2,1.3,gold)
  })
 }
 function lamp(id,x,y,s,t){
  const city=byId(id).scene
  at(x,y,s,()=>{
   if(city===1)pearl(0,0,.34,t)
   else if(city===2)pagoda(0,0,.4,t)
   else if(city===3){
    box(-3,-52,6,52,2,ink)
    line(-25,-48,25,-54,ink,3);line(-24,-49,24,-55,gold,1)
    const u=Math.sin(t*.88)
    cabin(u*6,-51-u*.72,.82)
   }else if(city===4){
    at(0,-25,1,()=>{
     oval(0,0,25,25,'#793d35');oval(0,0,21,21,'#318b99')
     c.rotate(t*.33)
     for(let i=0;i<10;i++){
      c.rotate(Math.PI/5)
      line(0,0,0,-21,cream,2.5);box(-4,-27,9,6,1,'#bd6135')
     }
     oval(0,0,6,6,gold)
    })
   }else if(city===5){
    box(-24,-27,48,25,2,'#ab3032')
    box(-8,-21,16,22,7,ink)
    for(const h of [-30,-47]){
     box(-16,h-13,32,13,1,'#933134')
     for(let j=-1;j<=1;j++)box(9*j-2,h-10,5,8,1,gold)
     poly([-28,h-7,-9,h-12,0,h-18,9,h-12,28,h-7,24,h-2,-24,h-2],ink)
     line(-22,h-2,22,h-2,cream,2)
    }
   }else if(city===6){
    for(const d of [-1,1])oval(d*17,-41,10,10,ink)
    oval(0,-24,24,22,ink);oval(0,-24,22,20,'#fffdf2')
    for(const d of [-1,1]){
     oval(11*d,-24,7,9,ink);oval(10*d,-26,2,2,'white')
    }
    oval(0,-15,4,3,ink)
   }else if(city===7){
    for(const d of [-1,1]){
     box(d*17-3,-45,6,45,1,'#963f31')
     for(let j=0;j<3;j++)line(d*17,-39,j*d*8,-13,'#fff7ce',2)
    }
    box(-31,-15,62,10,2,ink);line(-31,-14,31,-14,gold,4)
   }else if(city===8){
    poly([-32,0,-22,-40,-12,-35,-5,-50,14,-50,21,-30,32,0],'#227568')
    poly([-8,-37,8,-37,14,0,-15,0],'#eaffff')
    for(const x of [-5,2,7])line(x,-33,x,-11,'#55cdf0',3)
    oval(0,-4,20,6,'#fff')
   }else{
    line(0,0,0,-43,ink,4)
    box(-10,-41,20,23,5,ink);box(-7,-38,14,17,3,'#ffcd68')
    poly([-14,-40,0,-53,14,-40],ink);line(-10,-40,10,-40,cream,1.6)
   }
  })
 }
 function badge(id,x,y,t){
  const {scene:city,ink}=byId(id)
  c.save();c.translate(x,y)
  oval(0,0,20,20,'#ffebc1')
  oval(0,0,18.7,18.7,ink);c.clip()
  oval(9,-8,6,6,cream)
  if(city===3){
   line(-26,-5,26,-14,ink,1.4)
   const xx=2.8*Math.sin(t)
   cabin(xx,-9.5-xx*.173,.58)
  }else{
   lamp(id,0,14,.52,t)
   oval(0,18,21,5,'#237788')
  }
  c.restore()
 }
 function motion(id,x,y,t){
  if(id>2)return badge(id,x,y,t)
  at(x,y+14,.52*(id===1?.34:.4),()=>{
   if(id===1)beacon(t)
   else glow(0,-128,6+Math.sin(t*2))
  })
 }
 return {pearl,pagoda,cabin,glow,badge,lamp,motion}
}
