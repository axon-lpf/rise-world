// All scenery is original vector illustration, in a 360 x 720 design frame.
const art=require('./art')
const cap=x=>Math.max(0,Math.min(1,x))
const ramp=(n,a,b)=>cap((n-a)/(b-a))
const mix=(a,b,f)=>a+(b-a)*f
function tint(a,b,f){
 const ch=i=>Math.round(mix((a>>i)&255,(b>>i)&255,f))
 return 'rgb('+ch(16)+','+ch(8)+','+ch(0)+')'
}
module.exports=function scenery(c,W,H,orbits,bounds){
 const {box,oval,line,poly,cloud,star}=art(c)
 const solar=require('./solar')(c,orbits,W,H)
 const interstellar=require('./interstellar')(c,orbits)
 const skyfield=require('./starfield')(c,H,bounds)
 let evening=false
 const navy='#264b62',milk='#fff9dd',peach='#ff8c63',leaf='#399c89'
 function at(x,y,s,fn,angle=0){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(s,s);fn();c.restore()
 }
 function fade(f,fn){if(f<=0)return;c.save();c.globalAlpha*=cap(f);fn();c.restore()}
 function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function curve(pts,col,w){
  c.beginPath();c.moveTo(pts[0],pts[1])
  for(let i=2;i<pts.length;i+=6)c.bezierCurveTo(...pts.slice(i,i+6))
  c.lineWidth=w;c.strokeStyle=col;c.stroke()
 }
 function lamp(x,y,t){
  const r=Math.sin(t*3)
  oval(x,y,13+2*r,13+2*r,'#ffcc4755');oval(x,y,7,7,'#ff9b23');oval(x,y,4,4,milk)
 }
 function bird(x,y,t,s=1){
  at(x,y,s,()=>{
   const h=5*Math.sin(t)
   curve([-10,-h,-6,-h-3,-1,-3,0,1,2,-3,5,-h-3,10,-h],navy,1.7)
  })
 }
 function tree(x,y,s){
  at(x,y,s,()=>{
   rect(-4,-66,8,66,'#997454')
   oval(0,-64,26,35,leaf);oval(-14,-50,15,18,leaf);oval(13,-55,21,20,leaf)
   oval(-6,-78,20,23,'#8ad095');oval(-17,-62,13,15,'#8ad095')
   line(0,-37,0,-69,'#568969',3);line(0,-44,13,-58,'#568969',3)
  })
 }
 function person(x,y,t,shirt){
  at(x,y,1,()=>{
   const stride=4*Math.sin(5*t)
   for(const i of [-1,1])line(0,-12,stride*i,0,navy,3)
   box(-5,-24,10,15,4,shirt)
   oval(0,-28,6,6,'#ffd19e');box(-7,-35,13,6,3,navy)
   line(-3,-21,-4-stride,-13,'#ffd19e',2)
  })
 }
 function car(x,y,s,col){
  at(x,y,s,()=>{
   oval(0,0,30,3,'#25465944')
   box(-19,-23,34,19,9,col)
   box(-15,-20,24,11,4,'#c2eff1');rect(-4,-21,3,10,col)
   box(-26,-13,53,12,5,col);box(20,-10,6,4,2,milk)
   for(let a of [-16,16]){oval(a,-2,5,5,navy);oval(a,-2,2,2,milk)}
  })
 }
 function dog(x,y,t,n){
  at(x,y,1.12,()=>{
   oval(0,2,19,3,'#223f5640')
   line(-7,-10,-14,-17+3*Math.sin(t*9),'#ce7e3b',4)
   for(let a of [-5,5])line(a,-8,a,0,'#ce7e3b',4)
   oval(0,-10,11,6,'#e99c48')
   at(9,-16,1,()=>{
    oval(0,0,8,8,'#ffbd60');oval(-6,0,4,7,'#ab643f');oval(6,2,5,4,milk)
    oval(3,-2,1.6,1.6,navy);oval(9,0,2,1.6,navy)
   },.12-.58*cap(n)+.14*Math.sin(t*2))
  })
 }
 function street(n,t,look,city){
  const y=look?444+1.6*n:562+24*n
  if(n<5||look){
   rect(0,y+73,360,120,'#e7d2a9');rect(0,y-13,360,22,'#f4dcae');rect(0,y+9,360,90,'#809caa')
   for(let j=0;j<8;j++)rect(j*55,y+34,28,3,'#fff5ce')
   tree(331,y-10,.78);person(284+(t*10)%108,y-4,t,'#fa8658')
   person(195-(t*8)%85,y-4,t+1,'#488bb6')
   car((t*29+40)%450-44,y+27,1.08,'#f57e5e')
   car(419-((t*53+155)%493),y+60,1.32,'#ffca59')
   dog(119,y+4,t,n)
  }
  if(n>17)return
  // The same facade recedes below the camera as the tower grows.
  at(-13,y,1,()=>{
   const plaster=['#ffc995','#ffc3a1','#ffe1a0','#ffb78a','#faf1d5','#ffbc9e','#edac86','#ffdeae'][city]
   rect(0,-245,101,245,plaster);rect(89,-245,12,245,'#eb9c77')
   for(let i=0;i<3;i++){
    const h=-66-55*i
    box(22,h-42,55,42,3,'#fff0ca');rect(26,h-38,47,37,evening?'#ffcd77':'#71b0b9')
    rect(48,h-38,3,37,'#e6f1ce');rect(27,h-36,6,32,'#9ad7d5')
    if(i===0&&n>2.4){
     const a=44+Math.sin(t*1.4)*4
     oval(a,h-7,11,7,'#e57943')
     poly([a-9,h-12,a-9,h-23,a-1,h-18,a+8,h-23,a+9,h-10],'#e57943')
     oval(a,h-13,9,8,'#f4934d')
     for(const j of [-1,1])oval(a+j*4,h-14,1.2,Math.sin(t*3)>.95?.3:1.6,navy)
     oval(a,h-10,2,1,milk)
    }else if(i===1&&n>3.65){
     curve([15,h-31,43,h-23,69,h-20,107,h-34],navy,1)
     for(let j=0;j<3;j++)at(29+j*26,h-27-j%2*2,.95,()=>{
      poly([-9,0,-5,-2,0,1,5,-2,11,0,13,7,8,8,7,17,-7,17,-7,8,-12,7],[milk,'#f37c63','#92d7de'][j])
     },Math.sin(t*2+j)*.17)
     for(let j=0;j<7;j++)rect(17+j*11,h-10,2,13,navy)
     rect(14,h-13,74,3,navy)
    }else if(i===2&&n>6.55){
     box(35,h-12,21,16,6,'#ef6555')
     oval(45,h-20,10,10,'#ffcf99');oval(44,h-27,10,5,navy)
     for(let j of [41,49])oval(j,h-20,1.2,1.5,navy)
     line(54,h-8,62+Math.sin(t*6)*4,h-22,'#ffcf99',5)
    }else{
     rect(26,h-38,47,14,milk);rect(26,h-23,47,3,milk)
     line(61,h-21,61,h-12,milk,1);oval(61,h-12,1.6,1.6,milk)
    }
    box(14,h,73,6,2,'#fff5d7')
   }
   rect(21,-45,57,45,'#4c929b');rect(47,-45,3,45,milk)
   for(let j=0;j<8;j++)box(13+10*j,-56,11,18,4,j%2?milk:'#f4775d')
   rect(0,-246,103,10,'#de8360');box(0,-252,106,8,2,milk)
   rect(25,-277,19,25,'#e79970');rect(22,-280,25,6,navy)
   line(80,-255,80,-291,navy,2);line(66,-284,91,-284,navy,2)
   lamp(86,-29,t)
   if(n>7.5&&n<9.1)for(let j=0;j<2;j++){
    oval(52+j*14,-257,6,4,milk);oval(56+j*14,-262,3,3,milk)
   }
  })
  tree(352,y-10,2.15)
 }
 function landmark(city,y,s){
  at(146,y,s,()=>{
   const col='#4a8fa4',accent='#ea8266'
   if(city===1){
    for(const i of [-1,1])line(0,-117,i*13,0,col,4)
    line(0,-155,0,0,col,4)
    for(const [h,r] of [[-38,16],[-105,10],[-135,4]]){
     oval(0,h,r,r,accent);rect(-r,h-2,2*r,3,milk)
    }
    poly([25,0,28,-98,46,-113,48,0],col);rect(32,-94,8,9,'#b6e3df')
   }else if(city===2){
    for(let i=-1;i<=1;i+=.4)curve([i*20,0,-i*14,-86,i*8,-61,-i*14,-121],col,2)
    line(3,-123,3,-163,col,3);rect(-12,-121,25,4,accent)
   }else if(city===4||city===6){
    const count=city===4?5:3
    for(let j=0;j<count;j++){
     const w=(city===4?27:40)-j*4,h=-j*19
     rect(-w+8,h-18,w*2-16,22,accent)
     for(let k=-1;k<=1;k++)rect(k*(w-12)-2,h-17,4,15,milk)
     poly([-w-4,h-24,-w+6,h-21,0,h-37,w-6,h-21,w+4,h-24,w-4,h-15,-w+4,h-15],navy)
    }
    line(0,-count*19-12,0,-count*19-32,col,2)
   }else if(city===5){
    rect(-4,-105,8,105,col);poly([-11,-72,-55,-17,-11,-17],milk)
    poly([4,-102,48,-17,4,-17],milk);poly([-55,-12,55,-12,36,0,-34,0],accent)
   }else if(city===7){
    poly([-21,0,-13,-104,0,-153,13,-104,21,0],col)
    line(0,-140,0,0,'#aee5df',3)
   }else{
    for(let j=0;j<4;j++)rect(-48+26*j,-80-j%2*29,21,110,col)
    box(-54,-78,114,10,4,city===3?accent:'#b4e3d8')
    if(city===3)line(-90,-105,129,-65,navy,2)
   }
  })
 }
 function river(n,t,city){
  const h=ramp(n,0,32),up=ramp(n,22,59)
  const y=523-100*h+115*up
  for(let j=0;j<9;j++)oval(j*53,y-24,72,60+Math.cos(j*7)*23+(city===3?51:0),'#94cfbd')
  for(let row=0;row<2;row++)for(let j=0;j<17;j++){
   const size=(30+(j*43+row*31)%72)*(1-.47*up)
   const x=j*24-22+row*12
   box(x,y-size-row*3,23,size+7,2,row?'#81b5bc':'#a4cbd1')
    if(row)for(let k=0;k<3;k++)rect(x+4,y-size+5+k*7,11,3,evening&&(j+k)%3?'#ffe69d':'#c2e2d9')
  }
  fade(city ? .46+.54*ramp(n,5,17) : ramp(n,8,17),()=>landmark(city,y,(.64+h*.57)*(1-.71*up)))
  const w=city===5?153:60+8*Math.sin(n/7)
  rect(0,y,360,240,'#60c2cb')
  for(let i=0;i<19;i++)rect((i*47+t*2)%380-12,y+4+(i*17)%w,14+i%5*6,2,'#ffffff65')
  if(city!==5){
   curve([-15,y+9,124,y+48,246,y-31,375,y+9],navy,1.3)
   for(let x of [65,294])rect(x,y-10,5,57,'#497f91')
   rect(0,y+19,360,6,'#f9d7a6')
  }
  at((t*9+124)%446-38,y+36,.67-up*.32,()=>{
   poly([-28,0,28,0,20,9,-18,9],milk);rect(-12,-10,24,10,peach);rect(-9,-8,16,4,milk)
   line(0,-10,0,-22,navy,1);line(-57,10,22,10,milk,1)
  })
  const land=y+w
  rect(0,land,360,240,'#97cfa2')
  for(let i=0;i<10;i++)tree(i*41,land+27,.31)
  for(let i=0;i<9;i++){
   const x=i*48-14,b=land+100+(i%3)*10+n*1.3
   const a=86+(i*43)%53
   rect(x,b-a,44,a,i%2?'#e7b595':'#88b5b7')
   rect(x,b-a,44,10,i%2?'#fff0cc':'#d3e2d3')
   for(let j=0;j<4;j++)rect(x+6,b-a+15+j*18,30,9,evening&&(i+j)%3?'#ffda88':'#6195a3')
  }
  if(n>=12)fade(ramp(n,12,19),()=>{
   rect(0,land+57,360,37,'#718e9f')
   for(let i=0;i<9;i++)rect(i*47,land+75,22,2,milk)
   car((t*42)%432-31,land+72,.53,peach);car(390-t*33%440,land+89,.49,milk)
  })
 }

 function valley(n){
  const d=(n-40)*4
  for(let i=0;i<3;i++){
   const y=322+d+58*i
   const col=['#85b7c7','#6aa9af','#70b7a2'][i]
   for(let j=0;j<6;j++){
    const x=-39+j*97+i*31
    poly([x-110,y+65,x,y-45-Math.sin(j*3+i)*37,x+116,y+65],col)
   }
   rect(0,y+63,360,250,col)
  }
  const p=[152,420+d,368,465+d,22,467+d,118,514+d,221,556+d,378,541+d,153,636+d]
  curve(p,'#ffe3a5',26);curve(p,'#64cfda',21)
  for(let j=0;j<23;j++)rect(32+(j*23)%82,488+d+(j*13)%33,7,7,milk)
 }
 function coast(n,t){
  const z=ramp(n,12,70)
  rect(0,0,360,720,'#9ed1aa')
  for(let i=0;i<11;i++){
   line(-30,i*78,400,i*78-102,'#f7deb0',6)
   line(i*56,-10,i*56-126,740,'#e8dcac',4)
  }
  for(let j=0;j<82;j++){
   const x=j*91%370,y=(j*213)%708,k=(1-z*.76)
   const w=(25+j%5*7)*k,h=(28+j%4*14)*k
   rect(x,y,w,h,'#7ca8a2');rect(x,y,w,h*.45,j%3?'#ffe4b9':'#eaa27e')
  }
  const d=[-44,184,113,239,368,109,258,304,184,429,15,469,276,742]
  const width=128-82*z
  curve(d,'#f6d2a0',width+10);curve(d,'#51b8c7',width);curve(d,'#77cfdb',width-14)
  for(const [x,y,r] of [[120,202,-.1],[190,387,-.81]])at(x,y,.8,()=>{
   rect(-119,-8,238,16,milk);rect(-119,-5,238,10,navy)
   for(let k=0;k<12;k++)rect(k*21-115,-1,9,2,milk)
   car((t*16)%183-90,-1,.32,peach)
  },r+Math.PI/2)
  if(n>27)for(let j=0;j<6;j++)cloud((j*103+t*3)%530-71,139+j*81,1.5,'#ffffffb8')
 }
 function planet(n,t,look,elapsed){
  const f=ramp(n,98,128),p=ramp(n,68,100),far=ramp(n,140,275)
  const distant=look?ramp(n,270,430):0
  const ease=f*f*f*(10+f*(-15+6*f))
  const shift=ramp(f,.52,1)
  const x=mix(182,look?180-121*distant:84,shift*shift*(3-2*shift))
  const r=(2400-1680*p)*Math.pow(((look?105-35*distant:56)*(1-.69*far))/(2400-1680*p),ease)
  const horizon=mix((look?238:398)+168*(1-p),look?265:181,ease)+far*(look?26:30)-89*distant
  const y=horizon+r
  const realistic=orbits&&orbits.globe(c,'earth.jpg',x,y,r)
  if(realistic){
   // Thin atmospheric scattering follows the limb, with the light on the left.
   c.save();c.beginPath();c.arc(x,y,r,Math.PI,Math.PI*2)
   c.lineWidth=Math.max(1,Math.min(7,r*.032));c.strokeStyle='#80caff8a';c.stroke();c.restore()
  }else{
  oval(x,y,r+19,r+19,'#59deff25');oval(x,y,r+7,r+7,'#89edff8a');oval(x,y,r+3,r+3,milk)
  const g=c.createLinearGradient(0,horizon,0,horizon+r*1.55)
  g.addColorStop(0,'#54d7e6');g.addColorStop(.53,'#226fbe');g.addColorStop(1,'#122755')
  oval(x,y,r,r,g)
  c.save();c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.clip()
  at(x,y-r,r/100,()=>{
   poly([-87,25,-40,19,-22,9,-10,11,-4,4,2,13,17,16,11,23,28,44,12,48,6,38,-21,45,-38,61,-73,46],'#55b69f')
   poly([-104,62,-40,71,-18,54,7,60,15,105,-9,119,-20,166,-54,147,-68,115,-104,104],'#64bfa1')
   poly([59,80,98,87,93,113,53,145,24,141,23,108],'#428e9a')
   curve([-5,7,-34,18,11,17,-12,28,-25,31,1,35,-1,59],'#4ba9cc',2.2)
   for(let j=0;j<21;j++){
    const a=(j*47+t*.32)%210-109,b=5+j*31%175
    curve([a,b,a+13,b-9,a+20,b+6,a+35,b-2],'#ffffffab',2+j%4)
   }
   oval(0,179,130,67,'#09295855')
  });c.restore()
  }
  if(n>98&&n<150&&elapsed<3.85){
   const a=ramp(elapsed,.35,1.37),sx=x-(1-a)*Math.min(116,r*.74)
   const sy=y-Math.sqrt(Math.max(0,r*r-(sx-x)**2))
   fade(a*(1-ramp(elapsed,2,3.8)),()=>{
    oval(sx,sy,54,8,'#fff0a673');oval(sx,sy,32,19,'#ffeda455')
    star(sx,sy,24+3*Math.sin(elapsed*6),milk)
    for(let i=1;i<=6;i++)oval(sx-i*19,sy-i*2,3+i%3,3+i%3,'#fffbc5b0')
   })
  }
  if(look){
   if(f<.92)lamp(x-r*.09,horizon+r*.19,t)
   else lamp(x,y-r-12,t)
  }
  if(n>131&&!look)fade(ramp(n,131,145)*(1-ramp(n,165,185)),()=>{
   if(orbits&&orbits.globe(c,'moon.jpg',291,201,42))return
   oval(291,201,42,42,'#e8ded1')
   for(const [u,v,w] of [[276,184,8],[287,217,10],[315,196,5]])oval(u,v,w,w,'#b1afbb')
  })
  if(n>145)fade(ramp(n,145,160)*(1-ramp(n,175,200)),()=>{
   at(look?289:183,look?206:269,.88,()=>{
    if(orbits&&orbits.giant(c,0,0,0,40,-.31))return
    oval(0,0,40,40,'#efa164')
    oval(0,-10,37,6,'#ffd59a')
    curve([-69,0,-69,18,69,18,69,0],milk,6)
   },-.31)
  })
 }
 function cosmic(n,t,look,elapsed){
  const nebula=ramp(n,140,185),ring=ramp(n,176,208),galaxy=ramp(n,255,318),gate=ramp(n,430,500)
  if(!orbits)fade(nebula,()=>{
   for(let i=0;i<14;i++){
    const x=(i*71+t*4)%430-35,y=104+(i*97)%430
    oval(x,y,28+14*Math.sin(i),18+9*Math.cos(i),'#b47bdf2b')
   }
  })
  fade(ring*(1-galaxy),()=>{
   const x=266+Math.sin(t*.22)*10,y=222+Math.cos(t*.16)*10,r=31+ring*18
   if(orbits&&orbits.giant(c,2,x,y,r,-.25))return
   oval(x,y,r+12,r+5,'#ffcf8a2a');c.save();c.translate(x,y);c.rotate(-.25)
   function arc(start){
    c.strokeStyle='#ffcf8acc';c.lineWidth=4;c.beginPath()
    c.save();c.scale(r+23,11);c.arc(0,0,1,start,start+Math.PI);c.restore();c.stroke()
   }
   arc(Math.PI);oval(0,0,r,r,'#e88978');oval(-7,-12,r*.55,r*.18,'#ffd39a');arc(0);c.restore()
  })
  fade(galaxy*(1-gate),()=>{
   at(look?245:211,look?452:235,1,()=>{
    for(let i=0;i<3;i++){
     c.beginPath()
     for(let j=0;j<48;j++){
      const r=j*2.26,a=i*2.094+t*.085+j*.103
      c.lineTo(Math.cos(a)*r,Math.sin(a)*r*.42)
     }
     for(const [w,col] of [[19,'#bd95fd22'],[7,'#98dafa44'],[2,'#fff7e499']]){
      c.strokeStyle=col;c.lineWidth=w;c.stroke()
     }
    }
    oval(0,0,23,12,'#fff4bd41');oval(0,0,10,6,'#fff4bd');star(0,0,12,milk)
   },-.34)
  })
  fade(gate*(1-ramp(n,915,1000))*ramp(elapsed,3.1,3.85),()=>{
   const x=look?180:208,y=look?308:243,r=look?101:62
   c.save();c.translate(x,y);c.rotate(t*.08);c.strokeStyle='#61e4e3b0';c.lineWidth=7;c.beginPath();c.arc(0,0,r,.2,Math.PI*1.82);c.stroke();c.strokeStyle='#c797ff8c';c.lineWidth=3;c.beginPath();c.arc(0,0,r-13,Math.PI*1.1,Math.PI*2.8);c.stroke();c.restore()
  })
 }
  function atmosphereOverlay(a,t){
   if(!a)return
   const id=a.period&&a.period.id,weather=a.weather||{}
   if(id==='dawn'||id==='dusk'){
    const g=c.createLinearGradient(0,0,0,720);g.addColorStop(0,id==='dawn'?'#ffb27a22':'#ef6f6f2c');g.addColorStop(1,id==='dawn'?'#ffdcae44':'#6b397f22')
    rect(0,0,360,720,g)
   }else if(id==='night')rect(0,0,360,720,'#08153c52')
   if(weather.cloud)for(let i=0;i<5;i++)cloud((i*97+t*2)%430-60,170+(i*83)%380,1.2+weather.cloud*.65,id==='night'?'#b9d5ff29':'#d9efff'+Math.round(35+weather.cloud*55).toString(16))
   if(weather.rain)for(let i=0;i<34;i++){
    const x=(i*67+t*90)%390-15,y=(i*43+t*220)%690
    line(x,y,x-5,y+16,'#b9e8ff99',1.4)
   }
   if(weather.snow)for(let i=0;i<28;i++){
    const x=(i*83+t*18)%390-15,y=(i*59+t*34)%690
    oval(x,y,2.4,2.4,'#fffde6cc')
   }
  }
 return function draw(n,m,look,elapsed){
  const {time:t,city,atmosphere,planet:planetSeed}=m
  let sighting
  c.save();c.scale(W/360,H/720)
  const period=atmosphere&&atmosphere.period.id
  evening=period==='night'||period==='dusk'
  const dusk=ramp(n,44,80),night=ramp(n,75,101)
  const g=c.createLinearGradient(0,0,0,720)
  const sky=period==='night'?[0x102057,0x465893,0x9975a0]:period==='dusk'?[0x999ada,0xffbf8a,0xffdfb5]:
   period==='dawn'?[0x88c5ed,0xffdbb3,0xffebbc]:[0x71d1fa,0xd4f4ec,0xffedbf]
  g.addColorStop(0,tint(sky[0],0x081836,dusk))
  g.addColorStop(.68,tint(sky[1],0x10366f,Math.max(dusk*.6,night)))
  g.addColorStop(1,tint(sky[2],0x30215d,night))
  rect(0,0,360,720,g)
  if(n>118&&orbits)fade(ramp(n,118,155)*.78,()=>{
   const u=t*.009+n*.004+(m.skySeed%360)*Math.PI/180
   orbits.draw(c,'dust.jpg',-23+21*Math.sin(u),-41+40*Math.cos(u*.72),406,802)
  })
  fade(period==='night'?1:ramp(n,65,94),()=>{
   if(n>130&&!orbits)fade(ramp(n,130,140),()=>{
    for(let i=0;i<16;i++)oval(28*i,615-i*31,83,75,'#d887de13')
   })
   sighting=skyfield(n,m,look,elapsed)
  })
  fade(1-ramp(n,54,59),()=>{
   if(period==='night'){
    oval(51,210,31,31,'#e4edff32');oval(51,210,20,20,'#fffadd')
    oval(43,204,4,4,'#e5ddc6');oval(56,218,6,6,'#e5ddc6')
   }else{
    const y=period==='day'?185:286
    oval(55,y,37,37,'#fffdd34f');oval(55,y,26,26,'#fff1a8')
   }
   for(let j=0;j<5;j++)cloud(j%2?330:17,220+(j*77+n*6)%327,.8+Math.sin(j)*.3,period==='night'?'#cddcff25':'#ffffffac')
  })
  if(n>67&&n<125)fade(ramp(n,67,80)*(1-ramp(n,110,125)),()=>planet(n,t,look,elapsed))
  if(n>=1000)fade(ramp(n,1000,1030),()=>cosmic(n,t,look,elapsed))
  if(n>108){
   if(m.panel==='skyShow')c.translate(0,92)
   solar(n,t,look,bounds.cardBottom,!look&&(m.hold||m.s.phase!=='ready'))
  }
  if(n>=640&&n<1000)interstellar(n,t,look,planetSeed)
  if(look&&n<10){
   river(n,t,city)
   at(-12,-30,1.24,()=>street(n,t,true,city))
  }else if(look){
   fade(1-ramp(n,67,80),()=>{
    coast(n,t)
   })
  }else{
   fade(ramp(n,36,46)*(1-ramp(n,53,62)),()=>valley(n))
   fade(1-ramp(n,36,46),()=>{
    river(n,t,city)
    if(n<18)fade(1-ramp(n,13,17),()=>street(n,t,false,city))
   })
   if(n>=9&&n<15&&elapsed>3.8)for(let i=0;i<5;i++){
    const f=cap((n-9)/3)
    bird(42+f*184+i*17,524-f*248+Math.sin(t+i)*13-i*17,t*6+i,.7)
   }
  }
  if(n>=35&&n<=80)fade(ramp(n,43,59)*(1-ramp(n,69,80))*(look ? .12 : 1),()=>{
   for(let j=0;j<17;j++){
    const y=391+(j%5)*76+Math.sin(j)*36+Math.abs(n-58)*3
    cloud(((j*71+t*5)%582)-111,y,2.26,j%2?'#dbf6ffe0':'#fffef2da')
   }
   if(n>61)at((t*26)%476-62,258+20*Math.sin(t/4),.78,()=>{
    poly([-43,-4,-49,-23,-39,-23,-26,-6,34,-6,51,1,31,6,-32,6],milk)
    poly([-24,-32,-16,-32,10,-4,-5,-4,-30,24,-15,24,13,2],'#ff9e6c')
    for(let i=0;i<5;i++)oval(12+i*5,-1,1.6,1.6,navy)
   },-.15)
  })
  if(look&&n>=10&&n<76)lamp(88,353,t)
  fade(1-ramp(n,40,60),()=>atmosphereOverlay(atmosphere,t))
  c.restore()
  return sighting
 }
}
