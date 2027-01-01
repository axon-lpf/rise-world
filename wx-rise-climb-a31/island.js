// Local ground coordinates are shared by the planet, arrival and print.
const {span}=require('./home-world')
const art=require('./art')
const pi=Math.PI,fract=x=>x-Math.floor(x)
const ink='#193155',ivory='#fff9c4'
module.exports=function island(c,light){
 const {oval,line,poly,star}=art(c)
 function ramp(y,h,...stops){
  const g=c.createLinearGradient(0,y,0,y+h)
  stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v))
  return g
 }
 function leaf(x,y,angle,w,color){
  c.save();c.translate(x,y);c.rotate(angle)
  c.beginPath();c.moveTo(0,0)
  c.bezierCurveTo(-w*.72,-w*.57,-w*.24,-w*.94,0,-w)
  c.bezierCurveTo(w*.41,-w*.85,w*.56,-w*.32,0,0)
  c.fillStyle=color;c.fill();c.restore()
 }
 function stone(x,y,r){
  poly([x-r,y,x-r*.61,y-r*.6,x+r*.2,y-r*.82,x+r,y,x+r*.37,y+r*.27,x-r*.57,y+r*.21],'#615f8c')
  poly([x-r,y,x-r*.61,y-r*.6,x+r*.2,y-r*.82,x-r*.19,y],'#b9bde4')
  poly([x-r*.61,y-r*.6,x+r*.2,y-r*.82,x+r*.46,y-r*.55,x-r*.18,y-r*.38],'#f3ddcb')
 }
 function ground(t,g){
  const moss=g[10]||0
  oval(0,7,166,26,ink)
  // A fractured basalt rim, with facets following the curved lip.
  for(let i=-8;i<=8;i++){
   const x=i*18.6,f=1-(i/9)**2,y=11+f*21,h=y+2+6*Math.cos(i*3)
   poly([x-15,2,x+15,2,x+12,y-5,x+4,h,x-10,y],ink)
   poly([x-12,3,x+11,4,x+10,y-6,x+3,h-3,x-9,y-2],i%2?'#47548a':'#53679e')
   poly([x+8,9,x+10,y-6,x+3,h-3,x-1,y-3,x-4,10],'#293d73')
   if(i%3===1||i===-5)poly([x-7,14,x,17,x-4,y-1],'#74c9e1')
  }
  oval(0,1,166,23,ink)
  oval(0,0,164,21,ramp(-19,38,'#d5c8d4','#938eb8','#535f92'))
  oval(-26,-3,124,12,'#d1c9e474')
  for(let i=0;i<23;i++){
   const a=i*2.4,r=fract(i*.413)
   oval(146*Math.cos(a)*r,15*Math.sin(a)*r,3+i%5,1+i%3*.52,i%2?'#5d669e8c':'#fff3da88')
  }
  for(const [x,y,r] of [[-142,-3,11],[-78,4,6],[20,-7,10],[96,-7,15],[126,2,11],[144,4,6]])stone(x,y,r)
  if(!moss)return
  // The grass spreads from the root of the same sprout, left to right.
  c.save()
  if(moss<1){
   c.beginPath();c.arc(-103,-4,279*moss,0,pi*2);c.clip()
  }
  oval(0,2,164,21,'#166c70')
  oval(0,-1,164,21,ramp(-21,40,'#95de75','#d6ee83','#7dca57'))
  oval(-22,-5,119,11,'#fff59870')
  for(let i=0;i<14;i++){
   const x=i*21-136,y=-14+9*(x/136)**2+Math.sin(i*2)*2
   oval(x,y,18,5+i%3,'#54b875')
   oval(x-1,y-2,16,4+i%3,'#9be370')
   for(let d=-1;d<=1;d++)leaf(x+4*d,y-2,.68*d+Math.sin(t*1.7+i)*.19,6+4*Math.cos(i*2+d),d?'#60c37b':'#b9f476')
  }
  for(let i=-9;i<=9;i++){
   const x=i*16.5,y=19-15*(i/9)**2
   oval(x,y,13,6+Math.sin(i*3),'#1f876e')
   oval(x-1,y-3,12,5+Math.sin(i*3),'#5fbe6c')
   oval(x-2,y-6,10,4,'#afe767')
   if(i%3===0){
    const bx=x+3*Math.sin(t*1.4+i),by=y+10+4*Math.sin(i)
    line(x,y,bx,by,'#289873',2)
    leaf(bx,by,-2.1,7,'#54cd81');leaf(bx,by+1,2.6,6,'#8ce178')
   }
  }
  for(let i=0;i<44;i++){
   const x=-149+fract(.618*i)*298,y=(fract(.3824*i+.231*i*i)-.48)*26*(1-x*x/26000)
   const wind=Math.sin(x*.043+t*2)
   line(x,y,x-2+wind,y-2-i%4,'#42976699',1.45)
   line(x,y,x+1.8+wind,y-3-i%3,'#fffeafa8',1.33)
  }
  c.restore()
 }
 function water(t,power){
  if(!power)return
  c.save();c.globalAlpha*=power
  c.translate(-12,0);c.scale(.12+.88*power,1)
  oval(0,3,29,8,'#408e65');oval(0,4,28,7,'#65e7ee')
  oval(0,4,24,5,'#30bbc9')
  for(let i=0;i<4;i++){
   const x=13*Math.sin(t*1.3+3*i),y=1+i*1.9
   line(x-6,y,x+4,y,'#fff9cb',1.2)
  }
  const stream=ramp(4,41,'#55f7ef','#3ebee5','#81eeff88','#b4fdff00')
  c.beginPath();c.moveTo(-18,6);c.quadraticCurveTo(-6,10,-17,44)
  c.lineTo(16,44);c.quadraticCurveTo(6,13,18,5)
  c.fillStyle=stream;c.fill()
  for(let i=0;i<9;i++){
   const v=fract(t*.86+i*.619),x=(i-4)*(2.6+v*.8),y=9+29*v*v
   c.save();c.globalAlpha*=1-v*v
   line(x,y,x+i%2,y+3+5*v,i%3?'#bfffff':'#ffffff',1.5)
   if(i%2)oval(x*1.52,23+v*19,1.45,1.45,'#89ebff')
   c.restore()
  }
  c.restore()
 }
 const {lantern}=require('./trim')(c)
 const leaves=[
  ['#197372','#2ca77c','#6bd687','#b1ef87','#efffa9','#278e6c','#d9fc88'],
  ['#973d72','#ce518e','#f886b8','#ffb9ca','#ffe5cd','#ed588d','#fff1d8'],
  ['#a73d2b','#e65c26','#ff9435','#ffc443','#fff29a','#df522e','#ffe979']
 ]
 function maple(x,y,s,r,color){
  c.save();c.translate(x,y);c.rotate(r);c.scale(s,s)
  poly([0,6,-6,2,-3,1,-7,-5,-2,-3,0,-10,2,-3,7,-5,4,1,6,2],color)
  line(0,7,0,-4,'#ffc577',1.1);c.restore()
 }
 function cherry(x,y,s){
  c.save();c.translate(x,y);c.scale(s,s)
  for(let i=0;i<5;i++){c.rotate(pi*.4);oval(0,-3.4,2.8,3.6,'#fff1ea')}
  oval(0,0,3,3,'#fc789e');oval(-1,-1,1.8,1.8,'#ffd75c')
  c.restore()
 }
 function sprout(t,g,plant=0,lights=0){
  const palette=leaves[plant]
  const bud=g[3]||0,branch=g[30]||0,tree=g[200]||0,lamps=g[420]||0
  c.save();c.translate(-103,-6)
  oval(1,3,17+11*branch,4,'#27375d58')
  if(bud<1){
   light(0,-4,17+3*Math.sin(t*2))
   oval(0,-4,9,7,ink);oval(0,-5,7,5,'#ffae51');oval(-2,-6,4,3,ivory)
  }
  if(!bud){c.restore();return}
  if(!tree){
   c.save();c.globalAlpha*=bud*(1-branch*.6)
   light(0,-20,28)
   for(let i=0;i<7;i++){
    const u=fract(t*.28+i*.618)
    star((i%2?1:-1)*(13+14*Math.sin(i*4+t*.65)),-39*u,2.9*Math.sin(u*pi),'#fff8c6')
   }
   c.restore()
  }
  const wind=Math.sin(t*1.7)
  c.scale(.12+.88*bud,.08+.92*bud)
  const h=21+19*branch+22*tree,wide=3+2*branch+6*tree
  const dx=2*wind+2*tree
  line(0,2,dx,-h,ink,wide+3);line(0,1,dx,-h,branch?'#995348':'#52ae53',wide)
  line(-wide*.28,0,dx-wide*.28,-h,'#f6b563',.25*wide)
  if(tree<1){
   c.save();c.translate(dx,-h+2);c.scale(1-tree*.65,1-tree*.65)
   for(const dir of [-1,1]){
    const angle=dir*(1.03+.09*wind)
    leaf(0,1,angle,22,ink);leaf(0,0,angle,19,plant?palette[2]:dir>0?'#adf371':'#58db83')
    leaf(0,0,angle-.11,13,plant?palette[4]:'#e4ff93')
   }
   c.restore()
  }
  if(branch){
   c.save();c.translate(dx,-h+15);c.scale(branch,branch)
   for(const dir of [-1,1]){
    const x=dir*(15+12*tree),y=-7-9*tree+dir*(2+wind)
    line(0,8,x,y,ink,5+tree*4);line(0,8,x,y,'#ae6951',3+tree*3)
    leaf(x,y,dir*.39,20,ink);leaf(x,y,dir*.39,17,plant?palette[3]:'#84e095')
    leaf(x,y,dir*1.28,20,ink);leaf(x,y,dir*1.28,17,plant?palette[2]:'#41c999')
    leaf(x*.53,7,-dir*.36,11,plant?palette[6]:'#c8f171')
   }
   c.restore()
  }
  if(tree){
   c.save();c.translate(dx,-h+5);c.scale(tree,tree*.93)
   const lobes=plant===2?[[-32,-6,19],[-9,-26,20],[18,-17,26],[32,6,20],[-10,5,33],[-4,-37,15]]:[[-30,-1,25],[-8,-10,32],[26,0,26],[4,10,26],[-13,-24,23],[17,-22,21]]
   for(const edge of [true,false])for(const [x,y,r] of lobes){
    const px=x+wind*1.7,py=y+Math.sin(x+t*1.8)*1.3
    if(edge){oval(px,py,r+3,r*.88+3,ink);continue}
    oval(px,py,r,r*.88,palette[0])
    oval(px-1,py-r*.17,r*.95,r*.72,palette[1])
    oval(px-4,py-r*.37,r*.77,r*.54,palette[2])
    oval(px-6,py-r*.61,r*.53,r*.31,palette[3])
    oval(px-11,py-r*.74,5,2.7,palette[4])
    for(let i=0;i<4;i++){
     const a=px+Math.sin(i*4+x)*r*.64,b=py+Math.cos(i*3+y)*r*.44
     if(plant===2)maple(a,b,.67+i*.12,i*2+wind*.23,palette[i%2?6:5])
     else if(plant===1&&i%2)cherry(a,b,.63+.32*Math.sin(x+i+t*.3))
     else leaf(a,b,-.8+i*.47,5,palette[i%2?6:5])
    }
   }
   if(plant)for(let i=0;i<12;i++){
    const p=fract(i*.611+t*.243),a=-44+i*8+25*p+8*Math.cos(t*2+i),b=p*79-14
    c.save();c.globalAlpha*=Math.sin(p*pi)
    if(plant===1)leaf(a,b,i+t*2,8,palette[i%2?4:3])
    else maple(a,b,.54,i+t,palette[i%2?2:6])
    c.restore()
   }
   if(lamps)for(const [x,y] of [[-42,20],[-22,34],[7,24],[34,29],[46,15]]){
    const bx=x+3*Math.sin(t*1.8+x),p=.82+.18*Math.cos(t*2+y)
    c.save();c.globalAlpha*=lamps
    line(x,y-15,bx,y,'#fff1a8',1.3);light(bx,y,16*p)
    lantern(lights,bx,y,t,p)
    c.restore()
   }
   c.restore()
  }
  c.restore()
 }
 const petals=['#ff8771','#fff8d5','#ffcc45','#fda6df','#b9aeff']
 let flowers=petals
 function flower(t,x,y,h,s,tone,p){
  if(!p)return
  c.save();c.translate(x,y);c.scale(s*p,s*p)
  const dx=Math.sin(t*2+x*.18)*3
  line(0,1,dx,-h,'#196d58',2.2)
  leaf(0,-3,-1,9,'#25a06a');leaf(0,-2,.93,8,'#2f9661')
  c.translate(dx,-h);c.rotate(dx*.07)
  if(c.globalAlpha===1&&typeof c.ellipse==='function'){
   c.beginPath()
   for(let j=0;j<5;j++){
    c.rotate(pi*.4);c.moveTo(3.1,-4);c.ellipse(0,-4,3.1,4.1,0,0,2*pi)
   }
   c.fillStyle=flowers[tone];c.fill()
  }else for(let j=0;j<5;j++){
   c.rotate(pi*.4);oval(0,-4,3.1,4.1,flowers[tone])
  }
  oval(0,0,3.4,3.4,'#e78b38');oval(-.6,-.6,2.65,2.65,'#fff074')
  c.restore()
 }
 function meadow(t,g,plant){
  flowers=plant===1?['#ff86a5','#fff5f4','#ff9fcd','#ffdee9','#fa6b9e']:
   plant===2?['#ffab34','#fffaa2','#ffdc64','#fd7539','#fff2b5']:petals
  const wave=g[600]||0
  const blooms=g[100]||0
  if(blooms){
   for(let i=0;i<8;i++){
    const x=i<4?94+i*13:-142+(i-4)*15
    flower(t,x,-4,16+5*(i%3),.84,i%5,span(blooms,i*.045,.68+i*.045))
   }
  }
  if(wave){
   for(let i=0;i<30;i++){
    const x=-150+i*10.3
    if(Math.abs(x+13)<18||Math.abs(x-53)<14)continue
    const p=span(wave,Math.abs(x)/315,.51+Math.abs(x)/315)
    const y=11-9*(x/150)**2+Math.sin(i*4)*3
    flower(t,x,y,10+i%4*2,.52+.21*fract(i*.357),i%5,p)
   }
   for(let i=0;i<9;i++){
    const u=fract(t*.11+i*.321),px=-143+i*35+9*Math.sin(t+i),py=-u*59
    c.save();c.globalAlpha*=Math.sin(u*pi)*wave
    leaf(px,py,t*1.8+i,5,flowers[i%5]);c.restore()
   }
  }
  flower(t,-32,3,18,1.08,0,g[60])
 }
 return {ground,sprout,water,meadow}
}
