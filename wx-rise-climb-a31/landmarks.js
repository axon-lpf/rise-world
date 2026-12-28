// Adapted from wx-rise-world/events.js. The same illustrations are used
// on the route and in the five keepsakes, in local screen coordinates.
const art=require('./art')
const {cap}=require('./route')
const {active}=require('./journey')
const mood=require('./skymood')
const rock=require('./asteroid')
const ease=x=>{x=cap(x);return x*x*(3-2*x)}
module.exports=function landmarks(c,W,H){
 const shapes=art(c),{line,poly,star,oval,box}=shapes
 const white='#fffbed',ink='#183951',gold='#ffcf54'
 const scale=Math.min(W/390,H/805)
 function at(x,y,s,rot,draw){
  c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);draw();c.restore()
 }
 function arc(x,y,r,a,b,col,w){
  c.beginPath();c.arc(x,y,r,a,b);c.strokeStyle=col;c.lineWidth=w;c.stroke()
 }
 function kitten(x,y,t,s){
  at(x,y,s,.085*Math.cos(3*t),()=>{
   for(const [x,y,col] of [[-17,-24,'#ff906b'],[15,-25,'#46d6d2'],[0,-38,gold]]){
    line(x,y+14,x*.5,14,ink,1.25)
    oval(x,y,14,17,ink);oval(x,y,12.4,15.4,col)
    oval(x-4,y-6,3,5,'#fff9d4cb')
   }
   poly([-16,13,-15,-2,-5,5,5,5,15,-2,16,13],ink)
   poly([-14,13,-14,1,-5,7,5,7,14,1,14,13],'#ffe3b5')
   oval(0,16,17,13,ink);oval(0,16,15.4,11.4,'#ffe3b5')
   for(const side of [-1,1]){
    oval(side*6,14,1.7,Math.cos(t*3)>.982?.36:2.3,ink);oval(side*10,18,3,1.5,'#ff9762')
   }
   arc(0,17,2.6,.08,3,ink,1.35)
   box(-19,23,38,16,6,ink);box(-17,25,34,12,5,'#ed8851')
   line(-16,28,16,28,'#ffd580',3)
   oval(-10,23,4,3,white);oval(10,23,4,3,white)
  })
 }
 function bird(x,y,t,s,i){
  at(x,y,s,-.16,()=>{
   const h=16*Math.sin(11*t+i)
   poly([-12,1,-22,-4,-19,4,-5,4],'#adcede')
   poly([-6,-1,-12,h*.84,4,h*.48,7,1],'#94bacd')
   oval(0,1,11,4.4,ink);oval(0,0,10.7,4,white)
   oval(9,-3,4.3,4.3,white);oval(10,-4,.92,.92,ink)
   poly([12,-4,17,-2,12,-1],gold)
   poly([-2,1,-15,-h,-3,-h*.82,5,0],white)
   line(-15,-h,-6,-h*.6,'#bdd7ed',1.25)
  })
 }
 function copter(x,y,t,s){
  at(x,y,s,.06*Math.sin(t*2),()=>{
   const blade=47*Math.sin(t*33)
   line(-9,10,-15,21,ink,3);line(12,10,9,21,ink,3);line(-22,21,22,21,ink,3)
   poly([-21,-4,-50,-11,-56,-23,-62,-23,-57,-2,-20,6],ink)
   poly([-19,-2,-54,-10,-54,-4,-19,3],'#ff8664')
   at(-54,-8,1,t*24,()=>{line(-9,0,9,0,white,3);line(0,-9,0,9,white,3)})
   line(-3,-22,-3,-9,ink,4);oval(-3,-23,48,3,'#ffffff84')
   line(-3-blade,-23,-3+blade,-23,ink,2)
   oval(0,0,29,16,ink);oval(0,0,27,14,'#ff7752')
   poly([4,-13,16,-10,24,-5,26,2,5,2],'#a5f3fa');line(13,-9,19,-1,white,2)
   box(-13,-9,13,11,3,ink);box(-11,-7,9,7,2,'#92e7f4')
   line(-19,7,20,7,white,2);oval(23,7,3,3,gold)
   if(Math.cos(t*12)>0)star(-58,-22,6,'#ff5341')
  })
 }

 function ambient(g){
  if(g.phase==='won')return null
  const cycle=Math.floor(g.time/9)
  if(cycle<1||cycle%4!==1)return null
  const start=cycle*9
  if(g.time-start>3.5)return null
  const kind=mood.passing(g.n)
  if(!kind)return null
  return {ambient:true,kind,start}
 }

 function drawAmbient(kind,t,g){
  const u=ease(t/3.5),x=-70+(W+140)*u
  c.save();c.globalAlpha*=mood.focus(g)*.78*(1-ease((t-2.7)/.8))
  if(kind==='birds'){
   for(let i=0;i<4;i++){
    const bx=x+i*28-42,by=H*.28+i*12+Math.sin(t*4+i)*5
    line(bx-12,by,bx,by-7,'#fff7d2',2);line(bx,by-7,bx+12,by,'#fff7d2',2)
   }
  }else if(kind==='plane'){
   const y=H*.27+Math.sin(t*2.2)*H*.02
   line(x-70,y+7,x-12,y+2,'#fff8dc88',2);line(x-42,y+4,x-58,y-9,'#fff8dc',2)
   oval(x,y,18,5,'#f4f1d4');poly([x-3,y-2,x+16,y-17,x+10,y-1],'#d9e8e5');poly([x-3,y+2,x+16,y+12,x+9,y+3],'#d9e8e5')
   line(x+18,y+1,x+41,y-1,'#ffd17a',2)
  }else if(kind==='rocket'){
   const rx=W*.25+W*.6*u,ry=H*.62-H*.33*u
   c.save();c.translate(rx,ry);c.rotate(-.26)
   oval(0,0,14,32,'#e9f4f0');poly([-11,10,-25,23,-7,20],'#f5a04d');poly([11,10,25,23,7,20],'#f5a04d')
   oval(0,-8,8,8,'#67b9d1');poly([-7,22,0,42,7,22],'#ff8a52');poly([-4,24,0,37,4,24],'#fff0a0');c.restore()
  }else if(kind==='probe'){
   c.save();c.translate(x,H*(.28-.074*u));c.scale(scale,scale);c.rotate(-.28)
   line(-36,0,14,0,'#e0deeb',2)
   box(-18,-9,19,18,3,'#bb632c');box(-16,-9,14,13,2,'#ffca68')
   for(const v of [-1,1])line(-18,0,-31,18*v,'#d4dbfc',1.6)
   poly([4,0,16,-17,16,17],'#96adce')
   oval(16,0,6,17,'#effaff');oval(18,0,4,14,'#8ca9d8')
   line(18,0,29,0,'#ffe5b0');star(29,0,4+2*Math.sin(t*8),'#fff4bc')
   c.restore()
  }else if(kind==='ice'||kind==='rocks'){
   for(let i=-2;i<=2;i++){
    const px=x+37*i*scale,py=H*(.3-.09*u)+21*scale*Math.sin(i*4+t*.64)
    const r=(i===0?16:9-Math.abs(i))*scale
    if(kind==='ice')mood.crystal(c,shapes,px,py,r,i+t*.56)
    else rock(c,px,py,r,i+t*.45)
   }
  }else if(kind==='ship'){
   const sy=H*.31+Math.sin(t*1.7)*H*.03
   line(x-68,sy+18,x-18,sy+11,'#b8f2ff88',2);oval(x,sy,30,10,'#dceff3');poly([x-25,sy+2,x-5,sy-20,x+20,sy-6,x+27,sy+6,x-20,sy+8],'#8fd3e4');line(x-6,sy-7,x+15,sy-13,'#fff0b0',2);star(x+22,sy-18,5,'#fff5cf')
  }
  c.restore()
 }

 function play(g,street,actor){
  const encounterAge=g.encounter?g.time-g.encounter.start:Infinity
  const encounterActive=g.encounter&&encounterAge<(g.encounter.step===30?3.95:3.5)
  const event=encounterActive?g.encounter:active(g)||require('./lucky').kind(g)>=0?null:ambient(g)
  if(!event)return
  const t=g.time-event.start
  if(event.ambient){drawAmbient(event.kind,t,g);return}
  if(event.step!==30&&t>3.5)return
  c.save()
  if(event.step===30){
   const u=cap(t/3.9)
   const x=-38*scale+(W+118*scale)*(u+.076*Math.sin(u*Math.PI*2))
   const y=H*.342+9*Math.sin(t*1.9)
   // Let the aircraft recede while the sprout and its trail cross it.
   if(actor){
    const distance=Math.hypot(x-actor.x,y-actor.y+25*scale)
    c.globalAlpha=.10+.90*ease((distance/scale-25)/90)
   }
   if(u<1)copter(x,y,t,1.04*scale)
  }else if(event.step===3||event.step===10){
   // Keep the arrival visible during fast consecutive jumps, behind the player.
   const retreat=g.n>event.step ? .52 : g.phase==='air'||g.hold!==null ? .74 : 1
   c.globalAlpha=retreat*ease(t/.18)*(1-ease((t-2.52)/.98))
   if(event.step===3){
    const lift=ease(t/1.32)
    const x=street.x+street.s*street.spot.window+lift*W*(street.spot.anchor>.5?-.19:.19)+5*Math.sin(t*3)
    const y=street.bottom-street.s*street.spot.base-lift*H*.07+5*Math.sin(t*3.5)-H*.08*ease((t-1.98)/1.5)
    kitten(x,y,t,.89*scale)
   }else if(event.step===10){
    for(let i=0;i<6;i++){
     const u=cap((t-i*.085)/2.74)
     const dir=street.spot.anchor>.5?-1:1
     const x=street.x+street.s*(street.spot.roof-dir*21*i)+dir*W*1.08*u
     const y=street.bottom-street.s*(street.spot.tiles+6*i)-H*.17*ease(u)+scale*(16*Math.sin(5*u+i*1.8)+7*(i%2))
     c.save();c.translate(x,y);c.scale(dir,1)
     bird(0,0,t,.86*scale*(1+.18*(i%3)-.27*u),i)
     c.restore()
    }
   }
  }else{
   const a=ease(t/.18)*(1-ease((t-2.52)/.98))
   c.globalAlpha=mood.focus(g)*a*(g.n>event.step?.52:.82)
   const x=W*.58+Math.sin(t*1.4)*W*.06,y=H*.31+Math.sin(t*2.1)*H*.025
   if(event.step===120){
    oval(x,y,50*scale,50*scale,'#fff2c230');oval(x,y,35*scale,35*scale,'#d6d9d7')
    for(let i=0;i<5;i++)oval(x-20*scale+i*10*scale,y-7*scale+Math.sin(i)*15*scale,4*scale,3*scale,'#9399a4')
   }else if(event.step===160){
    for(let i=0;i<6;i++){line(x-75*scale+i*18*scale,y-40*scale+i*11*scale,x-10*scale+i*18*scale,y-22*scale+i*11*scale,'#fff1bf',2.5);star(x-10*scale+i*18*scale,y-22*scale+i*11*scale,4*scale,'#fff8d0')}
   }else if(event.step===240){
    for(let i=0;i<9;i++)rock(c,x+(i*20-82)*scale,y+(Math.sin(i*2)*15+29-i*7)*scale,(4+i%3*3)*scale,i*2+t*.58)
   }else if(event.step===300){
    // Jupiter is already in the scene. A single moving glint marks arrival.
    star(x,y,7*scale,white)
   }else if(event.step===360){
    line(x-92*scale,y-22*scale,x-14*scale,y-4*scale,'#fff1c7',3);line(x-76*scale,y+8*scale,x-8*scale,y+20*scale,'#fff1c7',2);star(x,y,10*scale,'#fff8d6')
   }else if(event.step===420){
    // The shared ring scene handles this arrival and its ice spray.
    star(x,y,6*scale,white)
   }else if(event.step===500){
    c.save();c.translate(x,y);c.rotate(.18);oval(0,0,74*scale,9*scale,'#a8f4ff88');c.restore();oval(x,y,47*scale,47*scale,'#74cfd2');line(x-18*scale,y-7*scale,x+20*scale,y+2*scale,'#d4ffff',2)
   }else if(event.step===540){
    for(let i=0;i<6;i++){const bx=x-64*scale+i*25*scale;poly([bx,y+38*scale,bx+14*scale,y-35*scale,bx+29*scale,y+38*scale],'#95d7e8');star(bx+14*scale,y-35*scale,4*scale,'#e6ffff')}
   }
  }
  c.restore()
 }
 const home=require('./home-world').makeWorld(c)
 function stamp(step,x,y,r,seed=1){
  at(x,y,r/32,0,()=>{
   const tint=step>=500?'#9aeaff':step>=360?'#d7ecff':step>=200?'#ffb18e':step>=120?'#d7c8a4':step===30?'#ffbb82':'#7dd5f1'
   oval(0,0,32,32,tint)
   c.beginPath();c.arc(0,0,32,0,2*Math.PI);c.clip()
   if(step>=900){
    oval(0,0,32,32,'#112551')
    home(0,0,step===900?27:21,seed||1,step,0,0,true)
    if(step===999)star(-18,-16,6,'#fff9bd')
    return
   }
   if(step===60){
    oval(0,-6,14,14,gold)
    for(let i=0;i<5;i++)oval(i*16-32,17+6*Math.cos(i*3),19,19,white)
   }
   if(step===100){
    oval(0,0,32,32,'#102250')
    oval(0,41,44,44,'#abfaff');oval(0,44,44,44,'#2183dd')
    star(-9,-14,7,white);star(13,-20,3,gold)
   }
   if(step===120){
    oval(0,0,27,27,'#d7d9d4');oval(-8,-7,5,4,'#9399a4');oval(9,7,4,3,'#9399a4');star(17,-15,4,gold)
   }
   if(step===160){
    line(-17,14,14,-11,white,3);line(-7,13,20,-3,'#fff1bf',2);star(16,-8,5,gold)
   }
   if(step===200){
    oval(0,0,28,28,'#a84e45');oval(-7,-9,21,20,'#c5684e');arc(0,0,25,Math.PI*1.12,Math.PI*1.84,'#ffd0a4',2)
   }
   if(step===240){
    for(let i=0;i<7;i++)oval(i*8-25,Math.sin(i)*9,4+i%3,4+i%3,'#d9e6f2')
   }
   if(step===300){
    oval(0,0,30,30,'#a96f55');for(let i=-2;i<=2;i++)oval(0,i*6,26,2.5,i%2?'#f3d3a5':'#7a4a4a');oval(-8,7,7,3,'#d87858')
   }
   if(step===360){line(-18,12,12,-8,white,3);line(-8,15,20,-1,'#fff1bf',2);star(17,-8,5,gold)}
   if(step===420){c.save();c.rotate(-.16);oval(0,0,29,6,'#d7efff');oval(0,0,20,3,'#fff2c8');c.restore()}
   if(step===500){c.save();c.rotate(.18);oval(0,0,28,4,'#a8f4ff');c.restore();oval(0,0,23,23,'#74cfd2');line(-12,-5,12,2,'#d4ffff',1.5)}
   if(step===540){for(let i=0;i<4;i++)poly([i*12-22,23,i*12-15,-20,i*12-8,23],'#95d7e8');star(-15,-20,4,gold)}
   if(step===600){oval(0,0,28,28,'#367bc0');oval(-5,-8,23,4,'#b9e7ff');oval(7,8,15,3,'#234f9b');star(-18,-16,4,white)}
   if(step===660){oval(0,0,14,14,'#fff5b4');for(let i=0;i<3;i++)arc(0,0,20+i*5,Math.PI*1.1,Math.PI*1.9,i%2?'#9feaff':'#ffcc74',1.5)}
   if(step===780){oval(0,0,28,28,'#65508d');oval(-6,-8,21,17,'#c47b78');oval(7,8,14,8,'#4b5b9b');star(-18,-16,4,white)}
   if(step===850){oval(0,0,28,28,'#7f6cad');c.save();c.rotate(-.22);oval(0,0,44,5,'#ffc9e3');c.restore();star(-18,-16,4,white)}
   if(step===3)kitten(0,6,.45,.69)
   if(step===10){
    oval(12,-12,10,10,'#fff3b3')
    poly([-40,25,-15,13,18,34,-40,34],'#e7774d')
    bird(0,0,.12,1.32,0)
   }
   if(step===30){
    oval(11,-11,12,12,'#fff6c0')
    for(const [i,h] of [25,37,28,46,32,24].entries()){
     const bx=i*11-32
     box(bx,32-h,11,51,1,i%2?'#275c78':'#4886a0')
     for(let j=0;j<3;j++)line(bx+3,37-h+j*7,bx+7,37-h+j*7,'#ffecac',2.5)
    }
    line(6,-14,6,-24,ink,2)
   }
  })
 }
 return {play,stamp,kitten}
}
