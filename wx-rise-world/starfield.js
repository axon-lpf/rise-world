// Sky positions live in the same 360 x 720 space as the planetary backdrop.
// Only the sky owns this random stream. Drawing never advances gameplay RNG.
const tau=2*Math.PI
const colors=['#b6d9ff','#dcefff','#fff9eb','#ffdfb9']
const wrap=(x,span)=>((x%span)+span)%span
const {inRange:inDeepSky,entries,eligible}=require('./sightings')
function encounter(n,chance){
 if(!inDeepSky(n))return 'single'
 return chance<.12?'shower':chance<.19?'comet':chance<.25?'eclipse':n>=500&&chance<.30?'fireball':'single'
}
module.exports=function starfield(c,H,bounds){
 const {star,poly}=require('./art')(c)
 const sky=require('./deep-sky')(c)
 let seed,state,layers,meteor,next,rareAfter,previous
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
  next=null;meteor=null;rareAfter=0;previous=''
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
 function special(s,u){
  if(s.type==='shower'){
   for(const track of s.tracks){
    const phase=(u*s.duration-track.delay)/track.duration
    if(phase>0&&phase<1)streak(track,phase)
   }
   return
  }
  // Undo the different aspect ratios of the logical sky and game screen.
  c.save()
  if(s.type==='fireball'){
   const dy=.68*s.room
   c.translate(10+337*u,s.top+s.room*.14+dy*u)
   c.scale(1,2*W/H)
   sky.fireball(0,0,Math.atan2(dy*H,674*W),.72,u)
  }else if(s.type==='comet'){
   c.translate(368-399*u,s.top+s.room*(.15+.72*u))
   c.scale(1,2*W/H)
   c.globalAlpha*=Math.min(1,u*5,(1-u)*5)
   sky.comet(0,0,Math.PI-Math.atan2(.72*s.room*H,798*W),.65,u*s.duration)
  }else{
   c.translate(s.cx,s.top+s.room*.49);c.scale(1,2*W/H)
   sky.eclipse(0,0,Math.min(20,s.room*H/(6*W)),u)
  }
  c.restore()
 }
 // Staged replays use the same drawing primitives, but never schedule or
 // report a live encounter and never consume a random number.
 const replayTracks=Array.from({length:12},(_,i)=>({
  x:406-(i*89%219),y:161+(i*37%69),dx:-198,dy:104,
  duration:1.43+.13*(i%3),delay:i*.287,warm:i===4||i===8,length:84-i%3*13
 }))
 function replay(type,age){
  const t=age%5.6,u=Math.min(1,t/4.75)
  if(type==='shower'){
   for(const track of replayTracks){
    const phase=(t-track.delay)/track.duration
    if(phase>0&&phase<1)streak(track,phase)
   }
  }else if(type==='comet'){
   c.save();c.translate(382-465*u,184+137*u);c.scale(1,2*W/H)
   c.globalAlpha*=Math.min(1,u*6,(1-u)*6)
   sky.comet(0,0,Math.PI-Math.atan2(137*H,930*W),1.14,t)
   c.restore()
  }else if(type==='fireball'){
   const v=Math.min(1,t/4.25)
   c.save();c.translate(5+354*v,170+152*v);c.scale(1,2*W/H)
   sky.fireball(0,0,Math.atan2(152*H,708*W),1.32,v)
   c.restore()
  }else if(type==='eclipse'){
   c.save();c.translate(180,242);c.scale(1,2*W/H)
   sky.eclipse(0,0,Math.min(42,23*H/W),u);c.restore()
  }
 }
 const W=bounds.width||360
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
  if(m.panel==='skyShow'){replay(m.skyShow,t-m.lookAt);return}
  if(n<100){next=null;meteor=null;return}
  // Use the game clock so backgrounding never queues missed meteors.
  if(next===null)next=t+4.5+random()*2.5
  if(elapsed<3.85||m.panel==='skyReplay'||m.s.phase==='fall'||m.s.phase==='end'||(!look&&(m.panel||
    (m.discoveryAt!=null&&t-m.discoveryAt<(m.discoveryStep>=320?3.85:1.65))))){
   meteor=null
   next=Math.max(next,t+.65)
   return
  }
  if(t>=next){
   meteor=start(t,look)
   // Substitute a rare sighting for a regular meteor, never add a second
   // timer. Keep a quiet interval and avoid back-to-back repeats.
   if(meteor&&inDeepSky(n)&&t>=rareAfter){
    let type=encounter(n,random())
    // At the observatory, use the first eligible pass after the quiet
    // interval. The result can still be a previously collected sighting.
    if(m.panel==='skyWatch'&&(type==='single'||type===previous)){
     const choices=entries.filter(e=>eligible(e,n)&&e.id!==previous)
     type=choices[Math.floor(random()*choices.length)].id
    }
    if(type!=='single'&&type!==previous){
     previous=type;rareAfter=t+24
     const top=bounds.top*720/H,room=(look?282:bounds.bottom*720/H)-top
     Object.assign(meteor,{type,top,room,duration:type==='eclipse'?4.3:type==='fireball'?2.15:2.8,cx:look?266:282})
     if(type==='shower'){
      const {dx,dy}=meteor
      meteor.tracks=Array.from({length:7},(_,i)=>({
       x:(dx>0?8:352)+Math.sign(dx)*random()*90,y:top+random()*(room-dy),
       dx,dy,warm:i===4,delay:i*.258,duration:.64+random()*.5,length:35+random()*38
      }))
     }
    }
   }
   next=t+8+random()*8
  }
  if(meteor&&meteor.look!==look)meteor=null
  if(meteor){
   const u=(t-meteor.at)/meteor.duration
   if(u>=1||meteor.type&&!inDeepSky(n))meteor=null
   else if(u>0){
    // Dim single shooting stars too. The full sky stays visible in Look.
    if(!look&&(m.hold||m.s.phase!=='ready'))c.globalAlpha*=.24
    if(meteor.type)special(meteor,u)
    else streak(meteor,u)
    c.globalAlpha=alpha
    // A scheduled event can be interrupted before it is visible. Only
    // report the central, visible portion and report it once per pass.
    if(meteor.type&&!meteor.reported&&u>=.23&&u<=.78){
     meteor.reported=true
     return meteor.type
    }
   }
  }
 }
}
module.exports.encounter=encounter
