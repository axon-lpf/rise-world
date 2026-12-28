// Static, far-shore artwork. The waterline is y=0 throughout.
module.exports=function skyline(c,city){
 const {box,poly,line,oval}=require('./art')(c)
 const {pearl,pagoda}=require('./city-art')(c)
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 const rand=i=>{const v=Math.sin(i*93.81+12.16)*8573;return v-Math.floor(v)}
 const light='#fff2ca'
 function grad(y,top,base){
  const g=c.createLinearGradient(0,-y,0,0)
  g.addColorStop(0,top);g.addColorStop(1,base);return g
 }
 function hills(depth,height,col){
  c.beginPath();c.moveTo(-480,1)
  for(let i=-80;i<=80;i++){
   const x=i*6
   const y=height*(.72+Math.sin(i*.145+depth*7)*.22+Math.sin(i*.39+depth)*.09+rand(depth+i)*.05)
   c.lineTo(x,-y)
  }
  c.lineTo(480,1);c.closePath();c.fillStyle=col;c.fill()
 }
 function blocks(y,step,min,max,tints,seed){
  for(let i=-Math.ceil(470/step);i<470/step;i++){
   const x=i*step,h=min+(max-min)*rand(i+seed),w=step*1.12
   const a=rand(i+seed+37)
   rect(x,y-h,w,h+1,tints[Math.floor(a*tints.length)])
   rect(x,y-h,w*.3,h,'#fffdea4e')
   rect(x,y-h,w,1.5,'#fff7dc9e')
   if(i%5===0)rect(x+w*.57,y-h-5,1,6,'#5982a1')
   for(let k=0;k<4&&k*6<h-5;k++){
    rect(x+w*.42,y-h+4+k*6,w*.37,1.4,k===i%3?'#ffefaa':'#c4f3ff8c')
   }
  }
 }
 function shanghai(){
  hills(1,41,grad(58,'#8ed1da','#b2e4df'))
  blocks(0,12,9,45,['#6eb6cf','#87cada','#67a6be'],31)
  // A curved silver facade with diagonal glass bands.
  c.save();c.translate(58,0)
  c.beginPath();c.moveTo(-19,0);c.bezierCurveTo(-17,-59,-7,-93,-13,-149)
  c.quadraticCurveTo(-5,-155,7,-150);c.bezierCurveTo(22,-92,15,-64,19,0);c.closePath()
  c.fillStyle=grad(151,'#337aa4','#4285a3');c.fill();c.clip()
  c.beginPath();c.moveTo(-11,-161);c.quadraticCurveTo(15,-88,-9,0);c.lineTo(-26,0);c.lineTo(-26,-161)
  c.fillStyle='#98d9e7';c.fill()
  for(let i=0;i<37;i++)line(-20,-i*4.4+5,19,-i*4.4-5,i%4?'#d4f5ff89':light,1)
  line(-11,-151,6,-152,light,4);c.restore()
  // Neighbouring high-rises share the same quay and perspective.
  poly([83,0,87,-133,111,-133,117,0],'#285990')
  poly([83,0,87,-133,98,-101,100,0],'#6db6dc')
  poly([90,-129,108,-129,104,-112,94,-112],'#c7edf0')
  for(let j=0;j<18;j++)line(87,-98+5*j,111,-98+5*j,'#9ad9e7a9',1)
  for(let i=0;i<9;i++){
   const w=26-2*i
   rect(25-w/2,-16-i*11,w,17,'#38658d')
   rect(25-w/2,-16-i*11,w*.43,16,'#97d3df')
   rect(25-w/2,-16-i*11,w,1.5,light)
  }
  line(25,-104,25,-118,'#507c92',2)
  for(const [x,h,w] of [[-117,83,22],[-94,67,16],[-72,59,20],[124,54,26],[153,91,21]]){
   poly([x,0,x,-h+6,x+w,-h,x+w,0],grad(h,'#326a9e','#79beca'))
   for(let j=3;j<w;j+=4)rect(x+j,-h+7,1.5,h-8,'#aee8ea')
   rect(x,-h+6,4,h-6,'#ffecbbac')
  }
  blocks(0,17,12,35,['#458fae','#5d99b9','#327b9c'],2)
  pearl(-22,-6,.94,0)
  // Low stone banks and the clock tower across the water.
  for(let i=0;i<7;i++){
   const x=-243+i*26,h=i===4?35:19+3*(i%3)
   rect(x,-h,26,h,i%2?'#d99972':'#eab488')
   rect(x,-h+3,26,h-9,'#815c54')
   for(let j=0;j<5;j++)rect(x+j*5,-h+3,2.5,h-8,'#ffe4ac')
   rect(x-1,-h-2,28,4,light)
   rect(x,-8,26,3,'#ffda8e')
  }
  rect(-145,-53,18,25,'#edbf85')
  poly([-148,-52,-143,-58,-136,-70,-129,-58,-124,-52],'#336577')
  oval(-136,-44,6,6,'#445b76');oval(-136,-44,5,5,light)
  line(-136,-44,-136,-47,'#4a5b65',1.2);line(-136,-44,-133,-42,'#4a5b65',1.1)
  for(let i=-45;i<=45;i++)oval(i*10,-5,7,5+rand(i)*4,i%3?'#2b877c':'#4b9d7e')
  rect(-460,-4,920,5,'#44647c');rect(-460,-4,920,2,light)
 }
 function grove(x,y,w,n,base){
  for(let j=0;j<n;j++){
   const px=x+w*j/n,r=4+rand(j+base)*8
   oval(px,y,r*1.2,r*1.08,j%3?'#166e65':'#275e59')
   oval(px-2,y-r*.34,r,r*.75,j%3?'#4c9a62':'#77b96a')
   oval(px-3,y-r*.75,r*.67,r*.32,j%2?'#a6cb64':'#78bf70')
  }
 }
 function lake(){
  hills(3,122,grad(146,'#7fbecc','#d8efe1'))
  hills(8,90,grad(107,'#55abb1','#bfebd2'))
  hills(6,59,grad(76,'#328487','#a0cc9e'))
  for(let i=0;i<14;i++){
   const x=rand(81+i)*900-450
   oval(x,-47-19*rand(i),24+rand(i+1)*41,1.6,'#fffeeb4f')
  }
  oval(44,7,135,35,'#206b60')
  grove(-42,-13,180,29,10)
  pagoda(52,-29,.86,0)
  grove(-5,-21,95,16,6)
  for(let i=0;i<6;i++){
   const x=-135+i*17,h=10+rand(i)*7
   rect(x,-h,17,h,'#fff2d8')
   rect(x+5,-h+5,5,h-3,'#356269')
   poly([x-2,-h+1,x+2,-h-5,x+14,-h-5,x+19,-h+1],'#325563')
  }
  grove(-463,-4,295,34,6);grove(105,-5,362,45,2)
  rect(-470,-3,940,5,'#266c61')
  rect(-470,-1,940,2,'#b9e884')
 }
 function mountain(){
  hills(1,136,grad(171,'#879eb3','#ffddb1'))
  hills(5,99,grad(126,'#697b98','#efbb92'))
  blocks(-7,15,21,86,['#7384a0','#698ca7','#5c7695'],51)
  blocks(-5,24,22,69,['#4e627e','#59728d','#437a8c'],3)
  for(const x of [17,40,63,86]){
   const h=x===17||x===86?89:112
   poly([x-10,0,x-5,-h,x+9,-h,x+10,0],'#43597a')
   for(let j=0;j<3;j++)line(x+j*4-5,0,x+j*4-2,-h,'#a6c6d2',2)
  }
  box(10,-94,88,13,6,'#2f536e');box(10,-94,88,5,2,'#ffd596')
  hills(4,32,grad(45,'#276265','#163e4b'))
  rect(-470,-3,940,5,'#486473')
 }
 if(city===1)shanghai()
 else if(city===2)lake()
 else mountain()
}
