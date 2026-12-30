const {smooth,clamp}=require('./model')
const mix=(a,b,u)=>a+(b-a)*u
const span=(s,a,b)=>smooth((s-a)/(b-a))
const tau=2*Math.PI
const {route}=require('../route')

// A course starts on a flight exit. Each lane is one existing landing,
// including the last island, which turns back into the side view.
exports.create=function create(spec){
 const {stage,lanes,enter,lapTime,arcTime,rearExit,sideExit,placement}=spec
 const last=stage+lanes.length
 const enabled=g=>!g.daily&&!g.sprint&&course.mode!=='off'
 const behind=g=>enabled(g)&&course.mode==='wake'
 const course={
  stage,last,placement,mode:'wake',
  approach:g=>g.n===stage&&behind(g),
  rear:g=>g.n>stage&&g.n<last&&behind(g),
  departed:g=>g.n===last&&behind(g),
  launch(g){
   if(g.n!==stage||!enabled(g)||!g.jump.ok)return
   const rear=behind(g),lap=rear||course.mode==='orbit'
   const end=enter+(lap?lapTime:arcTime)
   // Leave the underlying shot, score and save format untouched.
   g.jump.pass={end,total:end+(rear?rearExit:sideExit),lap,rear}
  },
  wake,
  draw:draw.bind(null,spec,wake)
 }
 let trail
 function wake(c,screen,g,orbit,side,out){
  if(!trail)trail=require('./wake')(stage+1,lanes)
  trail(c,screen,g,orbit,side,out)
 }
 return course
}

// Cross the ejection cue on exactly one simulation step, even on a slow frame.
exports.rate=function rate(j,dt,sfx){
 const p=j.pass,rate=j.t/p.total
 if(j.age/rate<p.end&&j.age/rate+dt>=p.end)sfx('space-snap',1.14,.53,'light')
 return rate
}
exports.cubic=cubic
exports.ribbon=ribbon
function ribbon(c,s,tail,point,size,k,age,boost,tint){
 // Leave the orbital path behind as a fading, depth-scaled ribbon.
 for(let i=37;i>=0;i--){
  const t=s-tail*i/38
  if(t<=0)continue
  const a=point(t),b=point(t-tail/38),f=1-i/38
  c.globalAlpha=age*f*f*.87
  c.lineCap='round'
  c.beginPath()
  c.moveTo(a.x,a.y-size(t)*.27)
  c.lineTo(b.x,b.y-size(t-tail/38)*.27)
  c.strokeStyle=tint
  c.lineWidth=(10+boost*7)*k*f;c.stroke()
  c.lineWidth=3*k*f;c.strokeStyle='#fffdea';c.stroke()
  if(i%4===1){
   c.fillStyle=i%3?'#ffdc7e':'#85f2ff'
   c.beginPath();c.arc(a.x+Math.sin(31*t)*10*k,a.y-size(t)*.27+Math.cos(21*t)*13*k,(2+boost)*k,0,tau);c.fill()
  }
 }
}
function cubic(a,b,c,d,u){
 const v=1-u
 return v*v*v*a+3*v*u*(v*b+u*c)+u*u*u*d
}
function draw(spec,wake,c,screen,g,time,side,orbit,scene,camera,standing,view){
 const {W,H}=screen,j=g.jump
 if(!j.ok){
  const t=j.age/j.t,over=j.delta>0,h=standing.y+j.squeeze*W*.095
  const dx=view.target.x-standing.x+j.delta*view.scale
  const x=standing.x+dx*t*(over ? .68+.32*t:1)
  const y=mix(h,view.target.y,t)+H*t*(.77*(t-1)+(over?0:.15))
  orbit.drawHero(scene,{...camera,lean:(over?1:-1)*smooth(t),jet:1-smooth(t*1.5)},
   {x,y,w:mix(standing.w,.232*W,smooth(t))},false,j.squeeze*(1-smooth(t/.19)))
  return
 }
 const {end,total,lap,rear}=j.pass
 const k=view.scale,s=j.age/j.t*total
 const {enter,ring,stage,lanes}=spec
 const {start}=ring,finish=ring.finish+(lap?tau:0)
 const footY=standing.y+j.squeeze*W*.095
 // The projected ellipse tilts around the limb. Keep the horizon still.
 function onRing(a){
  return {x:W*(ring.x+ring.rx*Math.cos(a)),y:H*ring.y+W*(ring.ry*Math.sin(a)+ring.tilt*Math.cos(a))}
 }
 const from=onRing(start),to=onRing(finish)
 const destX=rear?W*(.5+.28*.67*(lanes[0]+(j.end-route[stage+1].x)*.004)):W*.5+(j.end-195)*k
 const destY=rear?H*.75:view.target.y-k*2
 function point(t){
  if(t<enter){
   const u=clamp(t/enter)
   return {x:cubic(standing.x,standing.x-W*.044,from.x+.046*W,from.x,u),
    y:cubic(footY,footY-H*.095,from.y+.125*W,from.y,u)}
  }
  if(t<end){
   const u=(t-enter)/(end-enter)
   return onRing(mix(start,finish,u-(rear ? .046*(1-smooth((u-.58)/.42)):.054)*Math.sin(u*tau)))
  }
  const u=clamp((t-end)/(total-end))
  if(rear)return {x:cubic(to.x,to.x+.32*W,destX+.12*W,destX,u),y:cubic(to.y,to.y-.09*W,destY-.29*H,destY,u)}
  return {x:cubic(to.x,to.x+.235*W,destX-(destX-to.x)*.12,destX,u),
   y:cubic(to.y,to.y-.102*W,destY-.37*W,destY,u)}
 }
 const q=point(s),rise=span(s,0,enter),out=span(s,end,total)
 const size=t=>{
  const depth=clamp((point(t).y-H*ring.y)/(W*ring.ry),-1,1)
  return mix(mix(standing.w,(59+12*depth)*k,span(t,0,enter)),rear?.377*W:85*k,span(t,end,total))
 }
 const boost=span(s,end-.13,end+.08)*(1-span(s,end+.18,total))
 const blue='#85f2ff',gold='#ffdc7e'
 const age=span(s,.01,.22)*(1-span(s,total-.14,total))
 if(rear&&s>end)wake(c,screen,g,orbit,null,out)
 c.save()
 const light=span(s,.17,.46)*(1-out)
 const x=q.x,y=q.y-size(s)*.32,r=(48+boost*(rear&&j.perfect?41:33))*k
 const glow=c.createRadialGradient(x,y,0,x,y,r)
 glow.addColorStop(0,boost>.28?'#8affffd4':'#ffca66bf')
 glow.addColorStop(1,'#ffbd4600')
 c.globalAlpha=light;c.fillStyle=glow;c.fillRect(x-r,y-r,r*2,r*2)
 ribbon(c,s,lap?.62:.31,point,size,k,age,boost,boost>.28?blue:gold)
 if(boost){
  c.strokeStyle=blue
  for(let i=0;i<21;i++){
   const a=i*2.4,r=.34+((i*.618+s*.92)%1)*.35
   const x=W*ring.x+W*r*Math.cos(a),y=H*(ring.y-.008)+H*r*Math.sin(a)
   c.globalAlpha=boost*.55
   c.beginPath();c.moveTo(x,y);c.lineTo(x-W*.085,y+H*.043)
   c.lineWidth=k*(i%3+1)*.6;c.stroke()
  }
 }
 c.restore()
 const next=point(s+.01)
 const right=next.x>=q.x
 const bank=Math.atan2(next.y-q.y,Math.abs(next.x-q.x))
 const angle=clamp((next.x-q.x)/(k*2),-1,1)*(.27+.31*bank)*rise*(1-out)
 c.save()
 c.translate(q.x,q.y);c.rotate(angle)
 if(rear&&s>end+.08){
  orbit.drawHero(scene,{...camera,jet:1-span(out,.58,1),lean:.45*(1-out)},{x:0,y:0,w:size(s)},out<.15,0)
 }else if(s<.19){
  orbit.drawHero(scene,camera,{x:0,y:0,w:size(s)},false,j.squeeze*(1-span(s,0,.15)))
 }else{
  const factor=size(s)/(85*k)
  c.scale(factor,factor)
  side.drawTurnHero(g,time,{scale:k,face:right?1:-1},{x:0,y:0},1)
 }
 c.restore()
}
