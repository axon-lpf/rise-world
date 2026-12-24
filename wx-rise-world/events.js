// Draw behind the tower in screen space so map and illustrated modes get the
// same encounter. All motion is relative to arrival, never to device time.
const art=require('./art')
const {stageAt,encounterAt}=require('./journey')
const discoveries=require('./discoveries')
const {centerY}=require('./solar')
const tau=Math.PI*2
const clamp=x=>Math.min(1,Math.max(0,x))
const ease=x=>{x=clamp(x);return x*x*(3-2*x)}
const palettes=[
 ['#40c6a6','#a7f5ce','#126080'],['#9c8deb','#fccef9','#4b3889'],
 ['#ffaf60','#ffdf88','#b65055'],['#6261c6','#9ae7fb','#313171'],
 ['#f6868b','#ffe2b8','#972c6e'],['#399be3','#82eaff','#223987']
]
module.exports=function events(c,W,H,orbits){
 const {line,poly,star,oval,box,cloud}=art(c)
 const sky=require('./deep-sky')(c,orbits)
 const white='#fffbed',ink='#183951',gold='#ffcf54'
 function at(x,y,s,rot,draw){
  c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);draw();c.restore()
 }
 function arc(x,y,r,a,b,col,w){
  c.beginPath();c.arc(x,y,r,a,b);c.strokeStyle=col;c.lineWidth=w;c.stroke()
 }
 function balloon(t){
  at(39+82*ease(t/2)+10*Math.sin(2*t),89-84*ease(t/.87)-56*ease((t-2.1)/1.6)+4*Math.cos(t*4),.89,.09*Math.cos(3*t),()=>{
   for(const [x,y,col] of [[-17,-24,'#ff906b'],[15,-25,'#46d6d2'],[0,-38,gold]]){
    line(x,y+14,x*.5,14,ink,1.25)
    oval(x,y,14,17,ink);oval(x,y,12.4,15.4,col)
    oval(x-4,y-6,3,5,'#fff9d4cb')
   }
   poly([-16,13,-15,-2,-5,5,5,5,15,-2,16,13],ink)
   poly([-14,13,-14,1,-5,7,5,7,14,1,14,13],'#ffe3b5')
   oval(0,16,17,13,ink);oval(0,16,15.4,11.4,'#ffe3b5')
   for(const side of [-1,1]){
    oval(side*6,14,1.7,2.3,ink);oval(side*10,18,3,1.5,'#ff9762')
   }
   arc(0,17,2.6,.08,3,ink,1.35)
   box(-19,23,38,16,6,ink);box(-17,25,34,12,5,'#ed8851')
   line(-16,28,16,28,'#ffd580',3)
   oval(-10,23,4,3,white);oval(10,23,4,3,white)
  })
 }
 // These short visits share the landing cue with a chain or a heart.
 // Leave the right-hand landing column free for the next shot.
 function pinwheel(t){
  at(65+9*Math.sin(t*2),51-63*ease(t/.72)+4*Math.sin(t*3),1,.15*Math.sin(t*2),()=>{
   line(0,0,-9,64,ink,5);line(0,0,-9,64,'#f5b368',2.5)
   for(let i=0;i<4;i++)at(0,0,1,t*4+.35*Math.sin(4*t)+i*tau/4,()=>{
    poly([0,0,-7,-24,18,-29,22,-12,0,0],ink)
    poly([0,0,-5,-23,17,-27,20,-13],['#ff7856',gold,'#5ad8bb','#63b9fd'][i])
    poly([0,0,17,-27,20,-13],'#ffffffaa')
   })
   oval(0,0,6,6,ink);oval(0,0,4.4,4.4,white)
  })
 }
 function paperPlane(t){
  const u=t/3.65,x=-32+421*u,y=2+23*Math.cos(u*tau)
  for(let i=1;i<9;i++){
   const v=u-i*.028
   line(x-421*.028*i,2+23*Math.cos(v*tau),x-421*.028*i+5,2+23*Math.cos((v+.012)*tau),white,2)
  }
  at(x,y,1,-.32*Math.sin(u*tau),()=>{
   poly([-31,-17,33,0,-16,16,-13,4],ink)
   poly([-26,-14,26,0,-12,2],white)
   poly([-12,3,26,0,-15,13],'#598cb2')
   poly([-14,14,-5,5,28,0,0,15],ink)
   poly([-10,13,-4,6,21,2,0,13],'#fff7d8')
   line(-18,-9,-5,-6,'#ff7551',2.5)
  })
 }
 function kite(t){
  const x=62+32*t+13*Math.sin(3*t),y=12-30*ease(t)+8*Math.sin(4*t)
  let px=x,py=y
  for(let i=1;i<=8;i++){
   const dx=x-i*4+Math.sin(i*.8-5*t)*i*1.5,dy=y+9*i
   line(px,py,dx,dy,ink,1.4)
   if(i>3&&i%2===0)poly([dx-6,dy-4,dx+6,dy+4,dx+6,dy-4,dx-6,dy+4],i===6?gold:'#ff6248')
   px=dx;py=dy
  }
  at(x,y,1,.28+.21*Math.cos(3*t),()=>{
   poly([0,-25,25,-5,0,32,-25,-5],ink)
   poly([0,-22,22,-5,0,-5],'#ff725d');poly([0,-22,-22,-5,0,-5],gold)
   poly([-22,-5,0,-5,0,28],'#369ecb');poly([22,-5,0,-5,0,28],'#17b79a')
   line(0,-21,0,27,white,1.5);line(-21,-5,21,-5,white,1.5)
  })
 }
 function aerostat(t){
  at(52+25*t,39-64*ease(t/2.8),.83+.12*ease(t),.07*Math.sin(3*t),()=>{
   for(const i of [-1,1])line(i*14,11,i*7,37,ink,1.7)
   box(-10,34,20,14,4,ink);box(-8,36,16,10,3,'#db8142')
   line(-9,37,9,37,gold,3)
   poly([-26,5,26,5,10,26,-10,26],ink)
   oval(0,-8,31,31,ink);oval(0,-8,29,29,'#fa6d52')
   oval(0,-8,20,29,white);oval(0,-8,10,29,'#ff9058')
   box(-10,20,20,6,2,ink);box(-9,20,18,4,2,gold)
   oval(-14,-23,3,5,'#ffffffbf')
  })
 }
 function flock(t){
  for(let i=0;i<7;i++){
   const u=(t-i*.105)/2.95
   if(u<0||u>1)continue
   const y=83-110*ease(u*1.9)+(i%3)*20+9*Math.sin(u*7+i)
   at(-12+416*u+13*Math.cos(i*2),y,.66+.24*(i%3),-.18,()=>{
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
 }
 function flight(t){
  const u=clamp(t/3.65)
  at(-49+457*u+41*Math.sin(tau*u),6+10*Math.sin(u*8)-14*u,.91,.06*Math.sin(u*7),()=>{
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
 function sunrise(t,night){
  const x=130,y=7-18*ease(t)
  at(x,y,1,0,()=>{
   for(let i=-4;i<=4;i++){
    const a=i*.29+Math.sin(t*1.8)*.055
    poly([0,0,250*Math.sin(a-.071),250*Math.cos(a-.071),250*Math.sin(a+.071),250*Math.cos(a+.071)],night?'#b8ddff46':'#ffef9b4f')
   }
   for(let j=4;j>=1;j--)oval(0,0,20+j*11,20+j*11,night?'#b6d8f937':'#ffeb9b42')
   oval(0,0,22,22,night?'#edf4ff':'#fffcd4')
   if(night){oval(-7,3,5,5,'#d2dafa');oval(6,-9,3,3,'#d2dafa')}
  })
  for(let i=0;i<6;i++)cloud(x+(i%2?1:-1)*(24+i*13+140*ease(t/2)),26+i*7,1.22+i*.09,i%2?white:'#edfaff')
 }
 function meteors(t,count){
  for(let i=0;i<count;i++){
   const u=(t-i*.173)/(count===1?2.1:.93)
   if(u<0||u>1)continue
   const x=349+(i*73)%264-439*u,y=-111+i*39%148+249*u,r=count===1?11:3+i%4
   c.save();c.globalAlpha*=Math.sin(u*Math.PI)
   poly([x,y-r,x+162,y-94,x,y+r],'#78ceff4a')
   line(x,y,x+62,y-35,i%2?'#ffe39a':'#cfeeff',1.8)
   oval(x,y,r*1.3,r*1.3,'#ffedbc50');star(x,y,r*1.4,white)
   for(let k=0;k<5;k++)oval(x+11*k,y-6*k+Math.sin(k+i+t*12)*6,1.3,1.3,gold)
   c.restore()
  }
 }
 function vortex(t,gate,warp){
  const u=ease(t/1.22),x=gate?(warp?222:172):155
  at(x,-2,.11+.89*u,t*.18,()=>{
   if(gate){
    oval(0,0,59,59,'#191944b0')
    for(let i=0;i<8;i++){
     const a=i*tau/8+t*.42
     arc(0,0,62,a,a+.64,'#55d7fc4d',15);arc(0,0,62,a,a+.62,'#b1fff9',3)
     arc(0,0,49,-a,-a+.69,'#d795ff',2)
     star(Math.cos(a)*62,Math.sin(a)*62,5,gold)
    }
   }
   for(let i=0;i<52;i++){
    const q=(t*(warp?1.21:.58)+i*.387)%1,a=i*2.4+(gate?0:4*q+t)
    const r=(warp?158:gate?53:86)*q*q,dx=Math.cos(a),dy=Math.sin(a)*(gate?1:.55)
    line(dx*r,dy*r,dx*r*(warp?1.52:1.08),dy*r*(warp?1.52:1.08),i%3?'#8ee8ffb9':'#ffd999',.5+q*1.6)
   }
   star(0,0,9+15*Math.sin(u*Math.PI),white)
  })
 }
 function world(seed,t,look,u,deep){
  const x=look?(deep?100:180):112,y=look?47:4,s=(look&&!deep?1.42:.96)*(.075+.925*u)
  if(orbits&&orbits.giant(c,seed%7,x,y,46*s,-.26))return
  const [body,lit,night]=palettes[seed%6]
  at(look?(deep?100:180):112,look?47:4,(look&&!deep?1.42:.96)*(.075+.925*u),-.26,()=>{
   oval(0,0,56,56,body+'36');oval(0,0,50,50,body+'70')
   oval(0,0,46,46,lit);oval(1,1,44,44,body)
   c.save();c.beginPath();c.arc(1,1,44,0,tau);c.clip()
   for(let i=0;i<9;i++){
    const y=i*10-42,x=29*Math.sin(i*13+seed+t*.13)
    oval(x,y,19+seed%12,3+i%3,i%3?lit+'8a':night+'8a')
   }
   oval(28,25,43,49,night+'99');c.restore()
   c.save();c.scale(1,.235);arc(0,0,72,-.81,Math.PI+.81,'#fff9c3a6',6)
   arc(0,0,80,-.93,Math.PI+.92,lit,1.9);c.restore()
   const a=t*1.3,dx=77*Math.cos(a)
   if(Math.sin(a)>0||Math.abs(dx)>45)oval(dx,18*Math.sin(a),5,5,white)
  })
 }
 return function draw(m,look,cardBottom,map){
  const atTime=look?m.lookAt:m.eventAt
  const t=atTime==null?10:m.time-atTime
  const replay=m.panel==='skyReplay'
  const crossing=discoveries.crossing(m.level)
  const live=!replay&&!crossing&&t>=0&&t<3.85
  const discoveryTime=m.discoveryAt==null?10:m.time-m.discoveryAt
  const discover=(replay||!look)&&m.discoveryStep<300&&discoveryTime>=0&&discoveryTime<1.65
  if(!live&&!crossing&&m.level<1000&&!discover)return
  const baseline=look?H*.44:Math.max(H*.365,cardBottom+W/6)
  c.save();c.translate(0,baseline);c.scale(W/360,W/360)
  const focused=!look&&(m.hold||m.s.phase!=='ready')
  if(focused&&!(m.level>=440&&m.level<480||m.level>=540&&m.level<560))c.globalAlpha*=.54
  if(crossing){
   const age=look?t:discoveryTime
   const step=look?crossing.at:age<3.35?m.discoveryStep:m.level
   const y=(centerY(W,H,cardBottom,look)-baseline)*360/W
   at(look?180:111,y,1,0,()=>{
    if(!look&&m.base<step&&[340,360,460,480,560,580].includes(step)&&age<.48){
     const departure=ease(age/.48)
     c.save();c.globalAlpha*=1-departure
     c.translate(-64*departure,0);c.scale(1-.45*departure,1-.45*departure)
     sky.passage(step-20,10,m.time,false)
     c.restore()
    }
    sky.passage(step,age,m.time,look,focused)
   })
  }
  if(discover){
   const u=ease(discoveryTime/1.5)
   c.save();c.globalAlpha*=Math.min(1,discoveryTime*12)*(1-ease((discoveryTime-1.2)/.45))
   const x=55+u*230,y=-28-12*Math.sin(u*Math.PI)
   if(m.discoveryStep===220){
    oval(x,y,7,7,'#d3e8f5');oval(x+3,y+2,5,5,'#7084a1')
    line(x-24,y+3,x-9,y+1,'#ffe3a3',2)
   }else if(m.discoveryStep===240||m.discoveryStep===260){
    for(let i=0;i<12;i++){
     const dx=x-32+(i*17%65),dy=y-18+(i*13%39)
     poly([dx-3,dy,dx-1,dy-3,dx+4,dy-1,dx+2,dy+3],'#b6a396')
    }
   }else if(m.discoveryStep===280){
    const px=256-17*u,py=-16,r=8+7*Math.sin(Math.PI*u)
    if(!orbits||!orbits.globe(c,'jupiter.jpg',px,py,r))oval(px,py,r,r,'#bb9072')
    star(px-r*.7,py-r*.7,5,gold)
   }
   star(25+u*25,-42,4,gold);c.restore()
  }
  const height=(encounterAt(m.level)||stageAt(m.level)).at
  if(m.level>=1000&&m.planet)world(m.planet,m.time,look,height===1000?ease(t/1.3):1,m.level>=2000)
  if(live){
   c.globalAlpha*=ease(t/.18)*(1-ease((t-3.02)/.83))
   switch(height){
    case 3:balloon(t);break
    case 5:pinwheel(t);break
    case 10:flock(t);break
    case 15:paperPlane(t);break
    case 20:kite(t);break
    case 25:aerostat(t);break
    case 30:flight(t);break
    case 60:sunrise(t,m.atmosphere.period.id==='night');break
    case 100:if(map)meteors(t,1);break
    case 120:case 150:case 180:case 200:case 300:case 400:case 500:case 600:case 680:case 950:
     at(look?180:height===120?267:height===400?123:111,height<=600?(centerY(W,H,cardBottom,look)-baseline)*360/W:look?-27:-5,1,0,()=>{
      const u=ease(t/1.3)
      if(height===200){
       for(let i=0;i<12;i++){
        const a=i*2.4,r=26+u*55
        oval(Math.cos(a)*r,Math.sin(a)*r*.65,3,2,'#ffb47c')
       }
      }else if(height===300){
       // Let Jupiter's actual cloud texture show through the constellation.
       if(!look){
        for(let i=0;i<7;i++){
         const a=2.9+u*1.05+i*.075
         oval(79*Math.cos(a),79*Math.sin(a),1+i*.23,1+i*.23,'#ffe5b5cc')
        }
       }
      }else if(height===180){
       for(let i=0;i<4;i++){
        const y=-23+i*13
        line(-41+u*18,y,30+u*12,y-4,'#ffe1a87c',3)
       }
      }else if(height===400){
       sky.iceRing(t,look)
      }else if(height===500){
       const a=-1.27+Math.PI*.78*u
       c.save()
       if(!look)c.translate(0,16)
       c.rotate(-1.27)
       const x=89*Math.cos(a),y=28*Math.sin(a)
       if(Math.abs(x)>57||y>0){
        oval(x,y,9,9,'#abfaff29');star(x,y,5,'#ddfffa')
       }
       c.restore()
      }else if(height===600){
       // Brief trailing clouds catch the light on the windward limb.
       for(let i=0;i<4;i++){
        const a=-2.96+.25*i+u*.73
        arc(0,0,65+i*3,a,a+.75-u*.28,['#cbf7ffde','#8cccfbaa','#78baff73','#73eaff33'][i],2-i*.28)
       }
      }else if(height===950){
       c.save();c.scale(1,.34)
       arc(0,0,46+u*28,0,Math.PI,'#d4f4ffab',3)
       c.restore()
      }else{
       for(let i=0;i<3;i++)arc(0,0,39+i*7+u*18,-2.5,-.35,'#bfeaff'+['99','66','33'][i],2)
      }
     });break
    case 260:meteors(t,8);break
    case 750:vortex(t,false,false);break
    case 850:meteors(t,1);break
    case 2000:vortex(t,true,true);break
    case 5000:vortex(t,false,true);meteors(t,14);break
   }
  }
  c.restore()
 }
}
