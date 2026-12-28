const {items}=require('./souvenirs')
const {byId}=require('./city')
const {span}=require('./home-world')
const tau=Math.PI*2,ink='#18264b',cream='#fff5ca'
module.exports=function souvenirArt(c){
 const {oval,box,line,poly,star,label}=require('./art')(c)
 const town=require('./city-art')(c)
 function stamp(city,t,small){
  const paper='#fff1c5'
  c.rotate(-.115)
  box(-58,-66,116,132,6,'#984c50')
  for(let j=-4;j<=4;j++)for(const sign of [-1,1]){
   oval(sign*53,j*14,8,6,paper)
   oval(j*12.4,sign*60,5.5,7.5,paper)
  }
  box(-55,-61,110,122,2,paper)
  box(-49,-55,98,110,2,'#b46047')
  box(-46,-52,92,104,1,paper)
  const sky=c.createLinearGradient(0,-48,0,28)
  sky.addColorStop(0,'#267aa5');sky.addColorStop(.64,'#6dd4d0');sky.addColorStop(1,'#ffcc86')
  box(-43,-49,86,79,1,sky)
  oval(19,-27,13,13,'#fff1ab')
  for(let i=-2;i<=2;i++){
   const x=i*13,y=2+7*Math.sin(i*4)
   poly([x-14,19,x-9,y,x+3,y-9,x+14,19],i%2?'#439192':'#368295')
  }
  box(-43,11,86,19,0,'#206d86')
  for(let j=0;j<12;j++){
   const x=29*Math.cos(j*4.3+t*.39),y=14+(j*7)%14
   line(x-7,y,x+8,y,'#fff7c596',1.1)
  }
  if(city!=null)town.lamp(city,0,18,city===3?1.24:1.04,t)
  else for(let i=0;i<3;i++){
   const x=i*19-20,y=-23+Math.sin(i*2)*8
   line(x-6,y,x,y+4,cream,2.4);line(x,y+4,x+6,y-1,cream,2.4)
  }
  if(small)line(-29,42,29,42,'#be5845',4)
  else{
   label(city==null?'出发':byId(city).name,0,41,15,'#743b38')
   for(const x of [-34,34])star(x,41,4.2,'#d96b42')
   c.save();c.rotate(.38);c.translate(34,-35)
   for(const r of [23,20]){
    c.beginPath();c.arc(0,0,r,0,tau);c.strokeStyle='#823046bd';c.lineWidth=1.3;c.stroke()
   }
   label('30',0,-2,18,'#863144');label('启程',0,11,8,'#863144')
   for(const y of [-7,0,7]){
    c.beginPath();c.moveTo(23,y);c.bezierCurveTo(36,y+6,40,y-6,52,y)
    c.strokeStyle='#913b4dce';c.lineWidth=1.65;c.stroke()
   }
   c.restore()
  }
 }
 function moon(t,small){
  const stones=[-63,14,-50,-26,-27,-53,13,-61,46,-38,63,-4,58,26,27,50,-15,54,-48,43]
  c.save()
  c.rotate(.042*Math.sin(t*.84))
  c.scale(1.06,1.06);poly(stones,ink)
  c.scale(1/1.06,1/1.06);poly(stones,'#716499')
  poly([-63,14,-50,-26,-27,-53,13,-61,46,-38,35,-13,1,24,-44,37],'#a09bd0')
  poly([-49,-27,-27,-53,13,-61,46,-38,7,-25,-22,-5,-63,14],'#e5dcff')
  poly([-49,-27,-27,-53,13,-61,5,-50,-28,-39],'#fff6e4')
  poly([35,-13,46,-38,63,-4,58,26,43,12],'#8e80bd')
  poly([-45,34,2,21,43,12,58,26,27,50,-15,54],'#554a88')
  for(const [x,y,r] of [[-20,-27,16],[24,-21,8],[-38,6,6],[14,23,14],[45,0,5],[-18,30,4],[-4,-48,4]]){
   if(small&&r<6)continue
   oval(x,y,r,r*.79,'#645887');oval(x,y+2,r*.89,r*.68,'#fff6e1')
   oval(x,y-1,r*.87,r*.63,'#4f4775');oval(x+2,y+1,r*.62,r*.36,'#887ebb')
  }
  const crack=[-56,29,-22,11,-10,13,3,-9,11,-7,24,-32,41,-39]
  for(let i=2;i<crack.length;i+=2){
   const [x,y,u,v]=crack.slice(i-2,i+2)
   line(x,y,u,v,'#53437a',7);line(x,y,u,v,'#ffc473',4.3);line(x,y,u,v,'#fff6bf',2)
  }
  const a=.5+.5*Math.sin(t*1.6)
  town.glow(1,-6,17+14*a,'#ffc471');star(1,-6,6+4*a,cream)
  if(!small)for(let i=0;i<12;i++)oval(-12+54*Math.sin(i*5)*.67,17+27*Math.cos(i*3),1.32,.86,'#e4d6ff')
  c.restore()
 }
 function ice(t,small){
  c.save();c.rotate(.14+.072*Math.sin(t*1.53))
  const gem=[0,-73,36,-22,33,28,1,73,-36,18,-31,-37]
  c.scale(1.12,1.09);poly(gem,ink);c.scale(1/1.12,1/1.09)
  poly(gem,'#c1fff9')
  poly([-31,-37,-5,-64,-10,-13,-35,18],'#93ebff')
  poly([0,-71,34,-22,6,-8,-10,-13],'#5fb3f3')
  poly([0,-71,6,-8,-10,-13],'#e5ffff')
  poly([34,-21,32,27,2,70,6,-8],'#396bd1')
  poly([-35,18,-10,-13,6,-8,2,70],'#2caadb')
  poly([-35,18,2,70,-6,17],'#9e88ff')
  poly([2,70,-6,17,6,-8,17,26],'#62f7ed')
  line(-26,-37,-10,-13,cream,2)
  line(-10,-13,6,-8,'#eefbff',2);line(6,-8,34,-21,'#fffce6',2)
  town.glow(-4,-3,32,'#c6fffd');star(-4,-3,10+3*Math.cos(t*2),'#ffffff')
  if(!small)for(let i=0;i<6;i++){
   const a=t*.42+i*1.04,x=64*Math.cos(a),y=41*Math.sin(a)-.32*x
   c.save();c.translate(x,y);c.rotate(a*2)
   poly([0,-7,4,2,0,7,-3,1],i%2?'#87edff':'#f6ecff');c.restore()
  }
  c.restore()
 }
 function draw(i,record,x,y,s,t,small){
  c.save();c.translate(x,y);c.scale(s,s)
  if(i===0)stamp(record?.city,t,small)
  else if(i===1)moon(t,small)
  else ice(t,small)
  c.restore()
 }
 function onIsland(records,levels,t,age=5){
  const hit=[]
  for(const [i,rec] of records.entries()){
   if(!rec)continue
   const {x,y,color}=items[i]
   const p=levels?(levels[[30,100,420][i]]||0):1
   if(p<=0)continue
   const u=span(age,.2,.91)
   const px=x+(i===2?2*Math.sin(t*1.3):0)
   const py=y+(i===1?0:1.3*Math.cos(t*1.5+i))-(1-p)*13
   c.save();c.globalAlpha*=p
   if(!i){
    line(x,0,x,y+12,ink,5);line(x,0,x,y+12,'#c28c63',2.5)
   }else if(i===1){
    oval(x,-3,18,4,'#2b7968');oval(x,-5,17,3,'#dbaf77')
   }else line(x,y-21,px,py,'#fff3b7',1.7)
   town.glow(px,py,25+6*Math.sin(t*2+i),color)
   draw(i,rec,px,py,[.254,.232,.213][i]*p*(1+.19*Math.sin(Math.PI*u)),t,true)
   const pulse=2*Math.sin(t*3+i)
   star(px+12,py-13,4.9+pulse,cream)
   c.restore()
   if(p>.48)hit.push({i,x:px,y:py})
  }
  return hit
 }
 return {draw,onIsland}
}
