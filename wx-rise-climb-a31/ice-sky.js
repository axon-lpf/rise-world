// Distant landmarks, in logical pixels. Both the sky and the collection
// use the same art. None of these coordinates are landing targets.
const {cap}=require('./route')
const ease=x=>{x=cap(x);return x*x*(3-2*x)}
module.exports=function iceSky(c){
 const {poly,oval,line}=require('./art')(c)
 function blend(g,...colors){
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
  return g
 }
 function light(x,y,r,color){
  const g=blend(c.createRadialGradient(x,y,0,x,y,r),color+'ef',color+'50',color+'00')
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
 }
 function comet(t){
  // Dust bends away from the much straighter ion tail. One nucleus.
  const sway=Math.sin(t*.48)*4
  for(let j=0;j<2;j++){
   const reach=j?133:174,bend=j?35+sway:-19+sway
   const tone=j?'#ffbc78':'#54dfff'
   const taper=blend(c.createLinearGradient(-reach,0,0,0),tone+'00',tone+'44',tone+'c8','#ffffea')
   for(const w of [1,.27]){
    c.beginPath();c.moveTo(1,-3*w)
    c.bezierCurveTo(-38,-8*w,-reach*.67,bend*.55-12*w,-reach,bend-10*w)
    c.lineTo(-reach,bend+10*w)
    c.bezierCurveTo(-reach*.72,bend*.55+9*w,-38,8*w,1,3*w)
    c.closePath();c.fillStyle=taper;c.fill()
   }
   for(let i=0;i<13;i++){
    const f=(t*.37+i*.381+j*.1)%1
    const y=bend*f*f+(3+10*f)*Math.sin(i*27+j*.91)
    oval(-reach*f,y,1.8-f,.98-f*.6,j?'#ffd78dc4':'#bbfaffb0')
   }
  }
  light(0,0,25,'#69dcff')
  oval(-2,0,10,6,'#9bf5ffae')
  oval(0,0,6,5,'#dcfffa');oval(2,-1,4,3,'#ffffec')
 }
 function jets(t,r){
  c.save();c.scale(r/50,r/50)
  c.rotate(-.64)
  // Each vent sits on the limb. Vapour fans out as the grains disperse.
  for(let i=-1;i<=1;i++){
   c.save();c.rotate(i*.121);c.translate(49,0);c.rotate(i*.18)
   const h=(i===0?78:i<0?48:60)+4*Math.sin(t*1.25+2*i)
   const mist=blend(c.createLinearGradient(0,0,h,0),'#ecffffed','#7de7ff8f','#65caff36','#7ffbff00')
   c.beginPath();c.moveTo(-2,-1)
   c.bezierCurveTo(14,-1,28,-6,h,-13);c.lineTo(h,11)
   c.bezierCurveTo(33,7,22,2,-2,2);c.closePath()
   c.fillStyle=mist;c.fill()
   for(let j=0;j<11;j++){
    const p=(t*(.31+.08*Math.sin(j*8))+j*.618+i*.2+1)%1
    const x=h*p,y=(1+p*p*12)*Math.sin(j*14+i*5)
    oval(x,y,1.6-p,1.05-.4*p,p>.78?'#ccedff69':'#eeffffdc')
   }
   light(0,0,9,'#8deeff')
   c.restore()
  }
  c.restore()
 }
 function cliff(t,p){
  // Dawn over Miranda. A low far scarp moves more slowly than the near rim.
  const sun=52-18*p,day=ease(p*1.5),rise=-9-14*day
  const haze=(y,b,...cols)=>blend(c.createLinearGradient(0,y,0,b),...cols)
  light(sun,rise,74,'#ffba89')
  oval(sun,rise,9,9,'#fff4c9')
  line(sun-48,rise+2,sun+39,rise+2,'#ffe7ba83',1)
  c.save();c.translate(9-15*p,0)
  const far=[-103,0,-42,-9,7,-8,23,-12,42,-11,55,-17,78,-13,91,-16,109,-24,123,-21,140,-28,189,-25,224,-12]
  poly([...far,226,44,-103,44],haze(-28,44,'#887eb4','#56679e','#263d7100'))
  poly([...far,201,-16,142,-21,110,-19,81,-11,56,-12,21,-9,0,-5,-43,-7],
   haze(-28,3,'#abd4fa','#ffcf9e','#cf95ac'))
  for(const [x,y,w] of [[60,-14,11],[79,-12,5],[115,-20,13],[145,-23,6],[161,-21,22]]){
   poly([x,y,x+w,y+1,x+w-10,13,x-8,21],haze(y,21,'#435687','#4d6a9900'))
  }
  c.restore()
  const basin=blend(c.createLinearGradient(sun,-14,sun+9,29),'#ffb887c9','#ffb78738','#9285d900')
  poly([sun-4,-13,sun+6,-13,sun+83,35,sun-77,35],basin)
  for(let i=0;i<8;i++){
   const x=sun+7*Math.sin(i*2.4+t*.14),y=i*3-9
   line(x-6-i*2,y,x+3+i*2,y,'#fff5cc55',.85)
  }
  c.save();c.translate(22-45*p,0)
  // Broken shelf seen obliquely, with the dark side falling into blue haze.
  const lip=[-253,0,-177,-9,-146,-19,-111,-17,-88,-28,-63,-24,-57,-28,-42,-26,-16,-36,2,-33,13,-29]
  const wall=haze(-33,52,'#677aaf','#324c82','#172f6094','#1e377000')
  poly([...lip,8,-21,11,-16,2,2,-1,22,-32,54,-254,55],wall)
  const dark=haze(-27,47,'#242555','#1f3971','#162e5d00')
  const frost=haze(-32,42,'#ebbabc','#7794ca','#4677aa00')
  const blue=haze(-36,47,'#a5e6ff','#5186ba','#2c549d00')
  poly([-181,-10,-147,-19,-153,4,-149,9,-173,49,-217,49],blue)
  poly([-147,-19,-120,-18,-133,2,-130,11,-151,44,-173,49],dark)
  poly([-112,-17,-88,-28,-103,18,-101,31,-126,51,-132,26],blue)
  poly([-87,-27,-63,-24,-87,18,-84,27,-109,45,-100,16],dark)
  poly([-57,-28,-42,-26,-49,-2,-56,5,-69,45,-81,47],frost)
  poly([-42,-26,-16,-36,-24,-10,-20,-4,-43,42,-70,51],dark)
  poly([-16,-36,2,-33,-3,-14,-11,-5,-28,41,-39,43,-18,-7,-23,-12],blue)
  poly([2,-33,13,-29,8,-21,11,-16,2,2,-1,22,-21,37,-10,-6,-3,-14],frost)
  poly([13,-29,8,-21,11,-16,2,2,5,-14,4,-20],'#ffd4a9')
  for(const [x,y,h] of [[-150,-15,21],[-100,-20,27],[-67,-23,12],[-43,-25,18],[-20,-30,17],[-8,-31,17]]){
   poly([x,y,x+3,y-1,x-5,y+h,x-3,y+h*.54],'#a6d8ff83')
  }
  const shelf=blend(c.createLinearGradient(-164,-31,13,-34),'#425b96','#82c3e4','#dbdeee','#ffdcad')
  poly([...lip,-22,-45,-58,-47,-73,-42,-95,-46,-132,-37,-162,-34,-191,-22,-255,-15],shelf)
  poly([-183,-13,-120,-33,-101,-31,-66,-40,-53,-38,-112,-20],'#526ba486')
  poly([-85,-28,-61,-37,-28,-38,-56,-31,-64,-25],'#3e619884')
  poly([-58,-47,-22,-45,13,-29,-12,-37,-23,-42,-39,-41],'#fff3d8')
  poly([...lip,-15,-32,-41,-21,-61,-22,-89,-24,-109,-15,-140,-14,-165,-8],'#e1ffffa8')
  line(-16,-35,11,-29,'#fff4c7',1.4)
  c.restore()
  const smoke=haze(0,56,'#70cbff00','#5bb3f13a','#6295ef00')
  poly([-230,3,-129,13,-84,8,-28,23,75,-2,209,9,221,56,-234,56],smoke)
 }
 function stamp(n){
  c.save()
  oval(0,0,34,34,'#102757')
  if(n===540){
   c.translate(2,7);c.scale(.66,.66);cliff(1,.56)
  }else{
   c.translate(16,3);c.rotate(-.51);c.scale(.37,.44);comet(1)
  }
  c.restore()
 }
 return {cliff,comet,jets,stamp}
}
