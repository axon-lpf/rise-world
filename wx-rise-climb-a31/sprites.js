const {silk,worn}=require('./scarf')
const padColors={
 normal:['#06858c','#19b9aa','#79efca','#3dd3ae'],
 ghost:['#8dd9ef93','#d8fbff7a','#bdeeff','#e5fbff'],
 saved:['#b97638','#f7ab48','#ffdb76','#efaf48'],
 target:['#ba751f','#ffc84c','#fff0a6','#eeb33b']
}
module.exports=function sprites(c){
 const {box,oval,line,poly,star:spark}=require('./art')(c)
 const tau=Math.PI*2,ink='#213f57',cream='#fff9df'
 function local(x,y,s,fn,r=0){
  c.save();c.translate(x,y);if(r)c.rotate(r);if(s!==1)c.scale(s,s);fn();c.restore()
 }
 function tone(y,h,...cols){
  const g=c.createLinearGradient(0,y,0,y+h)
  cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g
 }
 function curve(col,w,x,y,a,b,u,v,X,Y){
  c.beginPath();c.moveTo(x,y);c.bezierCurveTo(a,b,u,v,X,Y)
  c.lineWidth=w;c.strokeStyle=col;c.stroke()
 }
 function star(x,y,r,t=0){
  local(x,y,r/20,()=>{
   const g=c.createRadialGradient(0,0,4,0,0,33)
   g.addColorStop(0,'#fffac299');g.addColorStop(1,'#fff79500')
   c.beginPath();c.arc(0,0,33,0,tau);c.fillStyle=g;c.fill()
   c.beginPath()
   for(let i=0;i<10;i++){
    const a=i*tau/10-Math.PI/2,l=i%2?10.8:19
    c.lineTo(Math.cos(a)*l,Math.sin(a)*l)
   }
   c.closePath()
   c.lineWidth=6;c.strokeStyle=cream;c.stroke()
   c.lineWidth=3;c.strokeStyle='#d3791d';c.stroke()
   c.fillStyle=tone(-16,33,'#fff573','#ffcf2c','#ff9d1a');c.fill()
   poly([-15,-4,-5,-5,0,-16,0,0],'#fffca0')
   poly([-11,14,0,0,10,13,0,10],'#ffb71a')
   spark(-5,-5,3,'#fff')
   spark(21,-14,3.3+Math.sin(5*t)*1.5,cream)
   spark(-23,9,3+Math.cos(4*t),cream)
  },Math.sin(2*t)*.1)
 }
 function puff(x,y,k){
  local(x,y,k,()=>{
   oval(0,0,26,5,'#c5f0fb')
   oval(-10,-3,11,6,'#f9ffff');oval(1,-6,12,10,'#fff')
   oval(13,-2,9,5,'#f3fdff')
   oval(0,0,25,3,'#eafaff')
  })
 }
 function hero(x,y,t,dir,load,flying,bounce,spin,happy,fall,pose,ghost,index=worn.get(c)||0,suit=0,mood='',roll=0,stride=0,progress=0,open=0,extend=0,split=0,stick=0,edge=0,move){
   const [main,shade,trim]=silk[ghost?0:index]
  const blink=Math.sin(2.6*t+.43*Math.sin(t*2))>.986&&!flying
  const tuck=Math.sin(Math.PI*roll)
  const flight=Math.sin(Math.PI*progress),reach=flight*Math.max(0,stride)
  const brace=progress>.72?Math.sin(Math.PI*(progress-.72)/.28):0
  const bend=stride?flight*flight*Math.max(0,-stride)+.58*brace:0
  const footX=12+4*reach-2*bend+4*open+27*split+4*stick,footY=20-5*bend+open*2+10*extend-9*split
  const stag=move==='stag'?split:0,pike=move==='pike'?split:0
  const squash=tuck*.12+load*.43+bounce*.19-(flying?.08:0)+stick*(edge?.035:.065)+.16*pike
  const boot=d=>footY+(flying?d*(3+2*reach)*(1-split):0)-(edge&&d!==edge?10*stick:0)+
   (d<0?18:-5)*stag+(d<0?21:12)*pike
  const leg=d=>d*(footX+(edge&&d!==edge?15*stick:0))+(d<0?13:-1)*stag+(d<0?65:3)*pike
  local(x,y,1,()=>{
   c.scale(dir,1)
   c.translate(0,-23*(1-squash))
   if(pose){
    c.translate(0,pose.sit*5-pose.up+Math.sin(t*2.9)*.65)
    c.rotate(pose.step*.056-pose.look*.21+pose.wave*.074*Math.sin(t*10))
   }
   c.rotate(dir*spin+tau*roll)
   c.scale(1+squash*.6,1-squash+(flying?0:.017*Math.sin(t*4)))
   if(suit){
    c.save();c.globalAlpha*=suit
    if(flying&&!fall&&mood!=='coast')for(const d of [-1,1]){
     const j=8+3*Math.sin(t*24+d)
     poly([d*18,13,d*25,13,d*23,19+j,d*20,19+j*.63],'#56dcffac')
     poly([d*19,13,d*24,13,d*22,22+j*.4],'#eeffff')
    }
    box(-27,-5,54,24,8,ink);box(-25,-3,50,19,7,'#acc6ed')
    oval(0,-10,31,33,'#112e55');oval(0,-10,29,31,tone(-41,62,'#ffffff','#9be8ff','#547ba7'))
    oval(0,-10,26,29,tone(-39,58,'#3577ab','#192c55','#376991'))
    c.restore()
   }
   // Little boots, scarf tails and arms pivot with the body.
   const wave=(flying?5:2.6)*Math.sin(t*10)+load*6+(flying?(split?Math.sin(spin):spin)*dir*16:0)-tuck*13-6*stick-9*split
   for(const sign of [-1,1]){
    if(pose){
     const x=sign*(11+4*pose.sit)+pose.sit*4+sign*pose.step*6
     const y=21-5*Math.max(0,pose.lift*sign)-pose.sit*4
     oval(x,y,7,4.8,ink);oval(x,y-.6,5,2.9,'#d77c39')
     continue
    }
    if(tuck)continue
    const hx=leg(sign),hy=boot(sign)
    if(split||stick&&edge&&sign!==edge){
     const knee=sign*(13+13*split+8*stick)+(sign<0?36*pike+16*stag:0)
     const py=17+2*split-6*stick+(sign<0?15:0)*stag+10*pike
     curve(ink,10,sign*10,15,knee,py,knee,py,hx,hy)
     curve(suit?'#e2f6ff':'#ffbf37',6,sign*10,15,knee,py,knee,py,hx,hy)
    }else if(extend||stick){
     line(sign*10,15,hx,hy,ink,11)
     line(sign*10,15,hx,hy,suit?'#e2f6ff':'#ffbf37',7)
    }
    if(split||edge&&sign!==edge){
     local(hx,hy,1,()=>{
      oval(0,0,6,4,ink);oval(0,-.7,4,2.5,'#d07734')
     },-sign*(.87*split+.72*stick))
    }else{
     oval(hx,hy,6,4,ink);oval(hx,hy-.7,4,2.5,'#d07734')
    }
   }
   if(suit){
    c.save();c.globalAlpha*=suit
    for(const d of [-1,1]){
     if(tuck)continue
     const h=boot(d)-1,x=leg(d)
     box(x-7,h-5,14,10,4,ink);box(x-5,h-4,10,7,3,'#ff9f47')
     box(x-5,h-4,10,3,1.5,'#f3ffff')
    }
    c.restore()
   }
   curve(ink,10,-18,10,-31,13,-30,3,-44,5+wave)
   curve(ghost?'#396aff':main,6,-18,10,-31,13,-30,3,-44,5+wave)
   curve(ink,8,-20,12,-29,14,-28,12,-35,17+wave*.5)
   curve(shade,4,-20,12,-29,14,-28,12,-35,17+wave*.5)
   box(-25,-24,50,44,13,ink)
   box(-22.6,-21.6,45.2,39.2,11,ghost?'#1684ff':'#ef9325')
   box(-22.5,-21.5,45,34.5,11,ghost?'#49e8ff':tone(-21,35,'#ffe46b','#ffcf32','#ffb42a'))
   curve('#fff7b9',3,-18,-12,-17,-19,-14,-18,-8,-18)
   oval(-3,-18,1.6,1.5,'#fff7b9')
   if(suit){
    c.save();c.globalAlpha*=suit
    box(-23,9,46,12,6,ink);box(-20,10,40,9,4,'#ebf9ff')
    c.restore()
   }
   box(-23,11,46,9,5,ink);box(-21,12,42,5,3,main)
   line(-17,13,-7,13,trim,1.5)
   if(index&&!ghost){
    for(let i=0;i<3;i++)spark(-43+i*4,5+wave*(1-i*.3),2.6-i*.4,trim)
    for(let i=-1;i<=1;i++)spark(10*i,14.5,i?2:3.6,index===5?shade:trim)
    if(index===4)for(let i=-1;i<=1;i++)spark(-5+i*12,-46+Math.abs(i)*6+2*Math.sin(t*4+i),4,main)
    if(index===6){oval(-15,14,4,4,shade);spark(-15,14,4,trim)}
   }
   for(const sign of [-1,1]){
    const ex=sign*9+3
    const gaze=pose?pose.look*6:load?2.4*load:mood==='sky'?3:fall?-1.7:!load&&!flying?2.3*Math.max(0,Math.sin(t*1.7)):0
    oval(sign*14+2,4,4,2.5,'#ff8661')
    if(pose?.sleep)curve(ink,2.4,ex-4,-3,ex-2,1,ex+2,1,ex+4,-3)
    else if(blink||happy||load>.85)curve(ink,2.4,ex-3,-1,ex-1.6,-5,ex+2,-5,ex+3,-1)
    else{
     oval(ex,-3-gaze,2.7,4.4,ink)
     oval(ex+.7,-4.8-gaze,1,1.4,'white')
    }
    if(pose){
     const arm=sign===1?pose.wave:0
     const px=sign*(22-pose.sit*6)+arm*(6+3*Math.sin(t*16))-pose.step*sign*4
     const py=8+pose.sit*3-arm*(20+2*Math.sin(t*16))-pose.step*sign*4
     line(sign*21,7,px,py,ink,8);line(sign*21,7,px,py,'#ffbd2f',4.6)
     oval(px,py,5.7,6.5,ink);oval(px,py-.5,3.8,4.6,'#ffda51')
     continue
    }
    const waveHome=mood==='home'&&sign===1,balance=mood==='balance'
    const handX=sign*(balance?31:waveHome?27+3*Math.sin(t*13):22+9*reach+14*open+15*split+(edge?15:12)*stick)-sign*6*tuck-6*stag+(sign<0?37:-4)*pike
    const handY=waveHome?-8+3*Math.cos(t*13):balance?1:8-(flying?10:load*4)+16*tuck-5*reach+6*bend-6*open-15*split-(edge?10-11*sign*edge:21)*stick+(sign<0?24:-12)*stag+(sign<0?39:24)*pike
    if(waveHome||balance||tuck||reach||open||split||stick){
     line(sign*20,8,handX,handY,ink,8);line(sign*20,8,handX,handY,'#ffbe43',4)
    }
    local(handX,handY,1,()=>{
     oval(0,0,5.3,6.4,ink);oval(0,-.8,3.4,4.6,suit?'#f6fcff':'#ffcb39')
    },sign*(flying?-.6:.6))
   }
   if(tuck){
    for(const d of [-1,1]){
     const px=d*(12-4*tuck+open*5)+4*tuck,py=20+d*3-8*tuck+open*2+10*extend
     if(suit){
      line(d*10,15,px,py,ink,11);line(d*10,15,px,py,'#dbf7ff',8)
     }
     oval(px,py,6,4.5,ink);oval(px+1,py-.5,4,2.8,'#ff9446')
     if(suit)box(px-4,py-3,8,2,1,'#f3ffff')
    }
   }
   if(pose?.sleep)oval(3,4,2,1.8+Math.sin(t*2.9)*.86,ink)
   else if(pose?.look>.5)oval(3,0,2.7,3.4,ink)
   else if(fall)oval(3,5,3,3.8,ink)
   else if(flying||happy){
    box(-1,1,9,8,4,ink);oval(3.4,6,2.6,1.6,'#ff8171')
   }else curve(ink,2.2,-.6,2,1,6,5,6,7,2)
   local(-9,-23,1,()=>{
    curve(ink,2.4,0,0,0,-7,2,-9,3,-12)
    for(const sign of [-1,1])local(sign*6,-9,1,()=>{
     oval(0,0,8,4.6,ink);oval(0,0,6.3,2.9,sign===1?'#88df73':'#60c889')
    },-sign*.57)
   },Math.sin(t*5)*.13-(flying?.35:0)-load*.35+(mood==='sky'?.24*Math.sin(t*9):0))
   if(suit){
    c.save();c.globalAlpha*=suit
    c.beginPath();c.ellipse(0,-10,28.2,31,0,0,Math.PI*2)
    c.lineWidth=1.6;c.strokeStyle='#dcfaff';c.stroke()
    c.fillStyle=tone(-41,64,'#bffbff63','#80edff00','#92d6fa17');c.fill()
    curve('#ffffffed',2.6,-23,-23,-20,-31,-15,-34,-11,-36)
    curve('#bbf9ff',1.7,23,-25,28,-15,27,-7,25,-3)
    for(const d of [-1,1]){
     box(d*28-4,-14,8,14,3,ink);box(d*28-3,-13,6,11,3,'#f8ffff')
     line(d*28,-10,d*28,-6,'#399fbf',2)
    }
    poly([-5,15,0,11,5,15,0,19],ink);poly([-3,15,0,12,3,15,0,18],'#91ffff')
    if(tuck)for(const d of [-1,1]){
     const x=d*12,y=21-6*tuck
     oval(x,y,6*tuck,6*tuck,ink)
     oval(x,y,4.6*tuck,4.6*tuck,'#e6ffff')
    }
    c.restore()
   }
  })
 }
 const {themes,trim,spray}=require('./city-trim')(c)
 function pad(x,y,w,kind,t,look=false,city=0,step=0){
  const glass=kind==='ghost',next=kind==='target'
  const colors=padColors[kind]||padColors.normal
  const skin=!look&&(next||kind==='normal')&&themes[city]
  const [base,front]=skin||colors
  const [,,top,rim]=next?colors:skin||colors
  const h=look?3:0
  local(x,y,1,()=>{
   if(!look){
    puff(-w*.34,20+Math.sin(t*2),.62)
    puff(w*.23,23+Math.cos(t*2),.85)
    puff(2,24,.6)
   }
   const a=w/2
   box(-a,-6,w,28-h,9,glass?'#f9ffff':ink)
   box(-a+2,-4,w-4,24-h,7,base)
   box(-a+3,1,w-6,14,5,front)
   box(-a,-6,w,16,8,glass?'#fff':ink)
   box(-a+2,-4,w-4,12,6,top)
   line(-a+8,-2,a-8,-2,next?'#fff8d9':cream,2)
   line(-a+9,5,a-9,5,rim,1.5)
   if(skin){trim(city,a,next,step,t);return}
   for(const sign of [-1,1]){
    oval(sign*(a-9),13,1.8,1.8,glass?'white':'#124961')
    line(sign*(a-19),0,sign*(a-14),0,cream,1.4)
   }
   if(!look){
    poly([-9,10,0,2,9,10,0,18],glass?'#ffffffe0':ink)
    poly([-6,10,0,5,6,10,0,15],next?'#ffcf42':'#fff5ae')
    poly([-5,10,0,6,0,10],'white')
   }
  })
 }
 return {star,hero,pad,spray,local,spark,curve,puff}
}
module.exports.padColors=padColors
