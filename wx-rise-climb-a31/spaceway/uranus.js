// The near arc of the tilted rings is both the flight path and the visible rail.
const {smooth,clamp}=require('./model')
const {ribbon,cubic}=require('./flyby')
const {route}=require('../route')
const span=(t,a,b)=>smooth((t-a)/(b-a))
const mix=(x,y,f)=>x+(y-x)*f
const duration=2.3,angle=1.23,A=Math.cos(angle),B=Math.sin(angle)

// Advance the original shot on a longer visual clock. Only its original
// ticks count towards route time and the phase of the next moving pad.
exports.rate=(g,dt,sfx)=>{
 const j=g.jump,t=j.tilt
 if(t>=j.t){
  require('../magic').pausePads(g,dt)
  if(g.started)g.elapsed-=dt
 }
 if(t<.32&&t+dt>=.32)sfx('ring-rush',1.22,.55)
 if(t<1.06&&t+dt>=1.06)sfx('space-snap',1.32,.57,'light')
 if(t<1.77&&t+dt>=1.77)sfx('ring-exit',1.32,.44)
 j.tilt=t+dt
 return j.t/(duration-1e-9)
}

function view(W,H,u){
 const near=span(u,0,.46),out=span(u,.46,.995)
 const r=W*(.267+.213*near-.284*out)
 return {x:W*(.515-.075*near+.33*out),y:H*(.466+.13*near+.105*out),r}
}
function arc(p,a){
 const x=1.52*p.r*Math.cos(a),y=.46*p.r*Math.sin(a)
 return {x:p.x+A*x-B*y,y:p.y+B*x+A*y}
}
function location(W,H,n,g){
 const main=g&&!g.daily&&!g.sprint&&!g.tour
 if(main&&g.n===499&&g.phase==='air'&&g.jump.tilt!=null)return view(W,H,g.jump.tilt/duration)
 if(main&&g.n>=500){
  const f=g.phase==='air'&&g.jump.ok?smooth(g.jump.age/g.jump.t):0
  const d=g.n-500+f,r=.196*W/(1+.14*d)
  return {x:W*(.77+.016*d),y:H*(.701+.010*d),r,alpha:1-span(d,9,16)}
 }
 const a=span(n,468,499),b=span(n,500,519)
 return {x:W*(.66-.145*a+.255*b),y:H*(.43+.036*a+.247*b),r:W*(.1+.167*a-.184*b),
  alpha:span(n,470,482)*(1-b)}
}
exports.sky=(c,W,H,img,n,t,g)=>{
 const p=location(W,H,n,g),{x,y,r,alpha=1}=p
 if(!alpha)return
 const k=W/390
 c.save()
 c.translate(x,y)
 const air=c.createRadialGradient(0,0,r*.96,0,0,r*1.21)
 air.addColorStop(0,'#6bffffb0');air.addColorStop(.26,'#68edfe31');air.addColorStop(1,'#6cf4ff00')
 c.globalAlpha=alpha;c.fillStyle=air;c.fillRect(-1.22*r,-1.22*r,2.44*r,2.44*r)
 function rings(front){
  c.save();c.rotate(angle)
  for(const [d,w,color] of [[.85,.9,'#b7efff77'],[.93,1.4,'#58dfff80'],[.97,4,'#a3faff26'],[1,1.5,'#d0ffffef'],[1.03,.75,'#9ffefaaf'],[1.09,.7,'#bdceff88']]){
   c.beginPath();c.ellipse(0,0,1.52*r*d,.46*r*d,0,front?-Math.PI:0,front?0:Math.PI)
   c.strokeStyle=color;c.lineWidth=w*Math.min(k*1.55,r/102);c.stroke()
  }
  c.restore()
 }
 rings(false)
 c.save()
 c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.clip()
 if(img?.complete&&img.width){
  c.save();c.rotate(angle);c.drawImage(img,-1.044*r,-1.044*r,r*2.088,r*2.088);c.restore()
 }else{c.fillStyle='#72cfd0';c.fillRect(-r,-r,r*2,r*2)}
 const light=c.createRadialGradient(-.28*r,-.24*r,0,0,0,r)
 light.addColorStop(0,'#b3fffa1a');light.addColorStop(.75,'#27cbe935')
 light.addColorStop(.966,'#38e4fc55');light.addColorStop(1,'#bfffffc7')
 c.fillStyle=light;c.fillRect(-r,-r,r*2,r*2)
 c.rotate(angle);c.beginPath();c.ellipse(0,0,1.52*r,.412*r,0,-Math.PI,0)
 c.strokeStyle='#063d6457';c.lineWidth=r*.031;c.stroke()
 c.restore()
 rings(true)
 // The chips follow the same plane as the playable shard, with no flat lips.
 const ice=g?.jump?.tilt!=null&&g.phase==='air'?g.jump.tilt/duration:0
 const density=span(n,492,499)*(1-span(n,503,511))
 if(density)for(let i=0;i<21;i++){
  const a=-3.07-i*.065+.014*Math.sin(1.4*t+i)
  const q=arc(p,a),h=i%5===0?.065:.024+.019*Math.sin(i*3.31)
  const d=r*(1+.08*Math.sin(i*5)),w=h*d
  c.save()
  c.translate((q.x-x)*d/r,(q.y-y)*d/r)
  c.rotate(i*1.7+.2*t)
  c.globalAlpha=alpha*density*(.45+.49*span(ice,.15,.51))
  c.beginPath();c.moveTo(-w,0);c.lineTo(w*.44,-.48*w);c.lineTo(w,0);c.lineTo(-w*.3,w*.79)
  c.fillStyle='#4bbccd';c.fill()
  c.beginPath();c.moveTo(-w,0);c.lineTo(w*.44,-.48*w);c.lineTo(w*.15,w*.24)
  c.fillStyle='#d8ffff';c.fill()
  c.restore()
 }
 c.fillStyle='#f2ffff'
 for(let i=0;i<38;i++){
  const a=-Math.PI*((i*.618+t*.036)%1),q=arc(p,a)
  c.globalAlpha=alpha*Math.sin(-a)*(.59+.4*Math.sin(i+2*t))
  c.beginPath();c.arc(q.x-x,q.y-y,r*(i%6?.005:.011),0,Math.PI*2);c.fill()
 }
 c.restore()
 const {mark,shown}=require('../celestial')
 if(!ice)mark(c,x-r*.84,y-r*.32,-1,'天王星','URANUS',shown(n,475,499,3)+shown(n,499.1,509,2),-18)
}

exports.fly=(c,screen,g,t,paint,pad,k,left,origin,here,target)=>{
 const {W,H}=screen,j=g.jump,u=clamp(j.tilt/duration)
 const start=left+j.x*k,end=left+j.end*k
 const fall=span(u,.63,.99)
 const radius=v=>k*(1-.14*span(v,0,.26)+.24*span(v,.27,.53)-.10*span(v,.69,.97))
 function point(v){
  v=clamp(v)
  const p=view(W,H,v),q=arc(p,-1.12-2.65*v)
  const rise=span(v,0,.21),out=span(v,.38,.62)
  const top=Math.max(.268*H,screen.safe+103+50*k)
  const x=mix(start,q.x,rise),y=mix(origin-25*k-H*.39*v,q.y,rise)
  const w=clamp((v-.56)/.44)
  const land=origin+(target.y-25)*k
  return {x:mix(x,mix(.306*W,end,smooth(w)),out),
   y:mix(y,cubic(top,top,land-.059*H,land,w),out)}
 }
 c.save()
 if(u<.22){
  c.globalAlpha=1-span(u,.045,.22)
  pad(t,{x:left+here.x*k,y:origin+here.y*k+H*.18*span(u,0,.24),w:here.w*k,stage:499},k,true)
 }
 // Keep one island in sight. At the crest it is still part of the far arc.
 const distant=span(u,0,.37)*(1-span(u,.47,.79))
 const shard=arc(view(W,H,Math.min(u,.46)),-3.97)
 const lit=1-span(u,0,.15)
 const size=k*(1-.71*distant)
 c.globalAlpha=1-.26*distant
 pad(t,{x:mix(left+target.x*k,shard.x,distant),y:mix(origin+target.y*k,shard.y,distant),
  w:target.w*size,stage:500,kind:route[500].kind,lit,tilt:1.13*distant},size)
 const q=point(u),s=radius(u)
 const roll=span(u,.304,.727),push=span(u,.14,.4)*(1-span(u,.42,.64))
 const alpha=span(u,0,.115)*(1-span(u,.57,.79))
 if(alpha)ribbon(c,u,.207,point,()=>0,k,alpha,push,'#60fbff')
 // A few flecks carry on along the tangent as the rider lets go.
 const drift=clamp((u-.399)/.328)
 if(drift>0&&drift<1){
  const a=point(.412)
  c.fillStyle='#deffff'
  for(let i=0;i<17;i++){
   const v=drift*(.55+(i*1.618%1)*.6)
   c.globalAlpha=Math.sin(drift*Math.PI)*.87
   c.beginPath()
   c.arc(a.x-v*W*(.35+.16*Math.cos(i*4)),a.y-H*v*(.187+.08*Math.sin(i*7)),
    k*(1.2+i%3*.62)*(1-drift*.5),0,Math.PI*2)
   c.fill()
  }
 }
 c.restore()
 c.save()
 c.translate(q.x,q.y);c.scale(s,s)
 const bank=-.43*span(u,0,.18)*(1-span(u,.25,.39))+.24*Math.sin(Math.PI*fall)
 const open=span(u,.604,.728)*(1-span(u,.794,.947))
 const brace=span(u,.814,.97)
 const reach=span(u,.02,.19)*(1-span(u,.25,.406))
 const extend=reach+span(u,.64,.76)*(1-span(u,.91,1))
 paint.hero(0,23-6*extend,t,-1,0,true,-.36*push+.39*brace,bank,true,false,null,false,undefined,1,
  u>.25&&(u<.786||u>.952)?'coast':'',roll===1?0:roll,1.19*reach-.43*brace,u,open,extend)
 c.restore()
}
