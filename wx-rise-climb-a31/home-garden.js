const {span,colours}=require('./home-world')
const art=require('./art')
module.exports=function garden(c){
 const {oval,line,poly,box,star}=art(c)
 const town=require('./city-art')(c)
 const {roof,lantern}=require('./trim')(c)
 let lights=0,night=1
 const ink='#1d3056'
 function light(x,y,r){
  if(!night)return
  const v=c.createRadialGradient(x,y,0,x,y,r)
  const color=['#ffbb60','#ff5738','#4cecfc'][lights]
  v.addColorStop(0,lights===2?'#bfffffeb':'#fff3a9eb');v.addColorStop(.24,color+'77');v.addColorStop(1,color+'00')
  c.save();c.globalAlpha*=night;c.fillStyle=v;c.fillRect(x-r,y-r,r*2,r*2);c.restore()
 }
 const island=require('./island')(c,light)
 const souvenirs=require('./souvenir-art')(c)
 function cottage(seed,t,on,style){
  const warm=on&&night<.4?'#93d8ea':on>.34?['#fff19a','#ffb550','#9bfffc'][lights]:'#7c6778'
  box(15,-76,13,42,3,ink);box(17,-73,9,27,1,'#c66c56')
  box(12,-79,19,8,2,ink);box(14,-77,15,4,1,'#ffc589')
  for(let i=0;i<4;i++){
   const p=(i/4+t*.32)%1
   c.save();c.globalAlpha*=on*(1-p)*.6
   oval(21+11*p+3*Math.sin(8*p+t),-82-p*37,4+8*p,3+6*p,'#ffeacc');c.restore()
  }
  box(-39,-49,78,53,7,ink);box(-36,-47,72,47,4,'#ffda91')
  box(18,-46,17,46,3,'#e59065')
  poly([-38,-43,-1,-80,37,-43],'#ffda91')
  for(let i=-35;i<=-6;i+=7)line(-35,i,34,i,'#c687553f',1.3)
  roof(style.roof,colours(seed)[4],t)
  oval(0,-49,10,10,ink);oval(0,-49,7,7,warm)
  box(-27,-32,24,36,10,ink);box(-24,-29,18,31,8,'#ac6249')
  oval(-15,-21,5,5,warm);oval(-10,-10,1.8,1.8,'#ffdf79')
  box(5,-31,24,22,4,ink);box(8,-28,18,16,2,warm)
  line(17,-28,17,-12,ink);line(8,-20,26,-20,ink)
  if(lights)for(const d of [-1,1]){
   const x=d*45
   line(x,-42,x,-28,'#ffda8c',1.5)
   light(x,-26,24)
   lantern(lights,x,-26,t,.93)
  }
  box(-32,-3,34,6,2,ink);line(-30,-2,0,-2,'#ffe1a3')
  if(on){
   c.save();c.globalAlpha*=on*(.92+.08*Math.sin(t*2))
   light(17,-20,34);light(0,-49,24);light(-15,-21,16);c.restore()
  }
 }
 function keepsake(city,t,p){
  // A small glazed lantern on the left bank. Its reflection follows the house lights.
  const power=night*p*(.91+.09*Math.cos(t*2.1))
  c.save();c.translate(-137,4);c.scale(.74,.74)
  oval(0,1,25,6,'#429857')
  light(0,-30,39*power+1)
  box(-22,-62,44,56,21,ink)
  box(-20,-60,40,55,20,power>.36?'#fff0aa':'#8ecaee')
  box(-20,-38,40,32,2,power>.36?'#ffdda0':'#74cbe7')
  town.lamp(city,0,-8,.8,t)
  box(-24,-10,48,10,4,ink)
  box(-21,-8,42,4,2,'#ffa952')
  oval(-2,-63,3,5,'#ffba43')
  line(-16,-38,-16,-25,'#ffffffcb',2)
  if(power){
   c.save();c.globalAlpha*=power
   town.glow(-2,-66,16)
   star(-2,-66,6,'#fffde6')
   star(18,-44,4+Math.sin(t*3),'#ffffef')
   c.restore()
  }
  c.restore()
 }
 return function draw(t,seed,age,origin,levels,records,style={},yard){
  lights=style.light||0;night=yard?yard.night:1
  // The final jump and the printed postcard always show the complete island.
  const bloom=levels?1:span(age,.14,.76)
  if(!bloom)return []
  const grow=span(age,.36,1.02),on=span(age,.8,1.55)
  const g=levels||{3:grow,10:1,30:grow,60:grow,100:grow,200:grow,420:on,600:grow,780:grow,900:grow,935:grow,999:on}
  c.save();c.globalAlpha*=bloom
  c.translate(-65*(1-bloom),0);c.scale(.35+.65*bloom,1)
  if(yard){c.save();c.scale(1,1.84)}
  island.ground(t,g)
  if(yard)c.restore()
  island.sprout(t,g,style.plant,lights)
  if(yard){c.save();c.scale(1,1.97)}
  island.water(t,g[780])
  if(yard)c.restore()
  if(g[900]&&lights){
   c.save();c.globalAlpha*=g[900]*(.42+.58*night)
   let px=-78,py=-66
   for(let i=1;i<=9;i++){
    const x=-78+i*13,y=-66+16*Math.sin(i*.36)+1.9*Math.sin(t*1.6+i*.32)
    line(px,py,x,y,'#ffedb2',1.2)
    if(i<9){
     light(x,y,13+4*Math.cos(i+t*2))
     oval(x,y,2.9,3.6,lights===1?'#ff8451':'#6afffa');oval(x-1,y,1.5,2,'#fff9cd')
    }
    px=x;py=y
   }
   c.restore()
  }
  if(g[900]){
   c.save();c.translate(66,-4);c.scale(g[900],g[900])
   cottage(seed,t,g[999]||0,style)
   c.restore()
  }
  if(g[935])for(let i=0;i<6;i++){
   const x=49-i*7.2,y=2+i*2.8,d=span(g[935],i*.094,.52+i*.094)
   oval(x,y,7*d,2.8*d,'#9d7158');oval(x,y-1,6.8*d,2.2*d,'#ffe2a1')
  }
  island.meadow(t,g,style.plant)
  const power=g[999]||0
  if(power&&origin!=null){
   c.save();c.globalAlpha*=power;keepsake(origin,t,power);c.restore()
  }
  const targets=records?souvenirs.onIsland(records,levels||g,t,age):[]
  if(power&&night)for(let i=0;i<25;i++){
   const p=(t*.17+i*.383)%1
   const x=151*Math.sin(i*2.37)+6*Math.cos(t+i),y=-p*(68+54*Math.cos(i*3))
   c.save();c.globalAlpha*=Math.sin(p*Math.PI)*power*night
   light(x,y,10);star(x,y,3,'#fffce4');c.restore()
  }
  c.restore()
  return targets
 }
}
