// Sky positions live in the same 360 x 720 space as the planetary backdrop.
// Only the sky owns this random stream. Drawing never advances gameplay RNG.
const tau=2*Math.PI
const colors=['#b6d9ff','#dcefff','#fff9eb','#ffdfb9']
const wrap=(x,span)=>((x%span)+span)%span
module.exports=function starfield(c,H,bounds){
 const {star,poly}=require('./art')(c)
 let seed,state,layers,meteor,next
 function random(){
  state=(Math.imul(state,1664525)+1013904223)>>>0
  return state/4294967296
 }
 function begin(id){
  seed=id;state=id^0x87f121ed
  layers=[.32,1.05,2.65].map((depth,i)=>{
   const stars=[]
   for(let j=0;j<[85,47,17][i];j++){
    const tint=random()
    stars.push({x:random()*376,y:random()*736,r:.49+.31*i+random()*.39,
     color:colors[tint<.34?0:tint<.68?1:tint<.9?2:3],
     phase:random()*tau,speed:.63+random()*1.58,
     light:.42+.15*i+random()*.24,flare:i===2&&j<7})
   }
   return {depth,stars}
  })
  next=null;meteor=null
 }
 function disc(x,y,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
 }
 function start(t,look){
  // The entire track sits between the score and the apex of a normal shot.
  const top=bounds.top*720/H,room=(look?282:bounds.bottom*720/H)-top
  if(room<20)return null
  const dx=(random()<.5?-1:1)*Math.min(155+random()*100,room*2.8+48)
  const dy=Math.min(room*(.54+.42*random()),Math.abs(dx)*(.28+random()*.24))
  return {at:t,look,duration:.76+.37*random(),dx,dy,
   x:dx<0?346-random()*56:14+random()*56,y:top+random()*(room-dy),
   length:54+random()*42,warm:random()<.24}
 }
 function streak(s,u){
  const x=s.x+s.dx*u,y=s.y+s.dy*u
  const glow=Math.sin(Math.PI*u)**.7
  const len=Math.min(s.length,u*Math.hypot(s.dx,s.dy))
  const hue=s.warm?'#ffdaa0':'#a4deff'
  c.save();c.translate(x,y);c.rotate(Math.atan2(s.dy,s.dx))
  const alpha=c.globalAlpha*glow
  const g=c.createLinearGradient(-len,0,0,0)
  g.addColorStop(0,hue+'00');g.addColorStop(.65,hue+'90');g.addColorStop(1,'#ffffff')
  for(const w of [5,2.6,1.1]){
   c.globalAlpha=alpha*(w>4?.08:w>2?.28:1)
   poly([-len,0,-.39*len,-w*.7,0,-w,0,w,-.39*len,w*.7],g)
  }
  for(let i=0;i<4;i++){
   const a=(u*2.8+i*.25)%1
   c.globalAlpha=alpha*(1-a)*.73
   disc(-a*len*.68,(i%2?-1:1)*(1+a*(3+i)),.83-.38*a,hue)
  }
  const flare=1+.12*Math.sin(23*u)
  c.globalAlpha=alpha*.1;disc(0,0,7*flare,hue)
  c.globalAlpha=alpha*.31;disc(0,0,3.8*flare,hue)
  c.globalAlpha=alpha;disc(0,0,1.9*flare,'#fffefa')
  c.restore()
 }
 return function draw(n,m,look,elapsed){
  if(!layers||seed!==m.skySeed)begin(m.skySeed)
  const t=m.time,rise=Math.max(0,n-65),alpha=c.globalAlpha
  // Translate each layer as a whole to preserve small groups of stars.
  for(const {depth,stars} of layers){
   const dx=depth*(t*.87+rise*.54),dy=depth*(t*.25+rise*1.12)
   for(const p of stars){
    const x=wrap(p.x+dx,376)-8,y=wrap(p.y+dy,736)-8
    const wave=.5+.5*Math.sin(t*p.speed+p.phase)
    const light=alpha*p.light*(.59+.41*wave)
    c.globalAlpha=light
    disc(x,y,p.r,p.color)
    if(p.flare){
     c.globalAlpha=light*.16;disc(x,y,p.r*3.2,p.color)
     c.globalAlpha=light;star(x,y,p.r*(1.6+1.65*wave),p.color)
    }
   }
  }
  c.globalAlpha=alpha
  if(n<100){next=null;meteor=null;return}
  // Use the game clock so backgrounding never queues missed meteors.
  if(next===null)next=t+4.5+random()*2.5
  if(elapsed<3.85||(!look&&(m.panel||m.s.phase==='fall'||m.s.phase==='end'||
    (m.discoveryAt!=null&&t-m.discoveryAt<1.65)))){
   meteor=null
   next=Math.max(next,t+.65)
   return
  }
  if(t>=next){
   meteor=start(t,look)
   next=t+8+random()*8
  }
  if(meteor&&meteor.look!==look)meteor=null
  if(meteor){
   const u=(t-meteor.at)/meteor.duration
   if(u>=1)meteor=null
   else if(u>0)streak(meteor,u)
  }
 }
}
