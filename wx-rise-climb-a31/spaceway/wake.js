// Unfold the existing left/right course onto a curved track in depth.
// The original shot, landing window and saved x remain authoritative.
const {route}=require('../route')
const {project}=require('./render')
const {smooth,clamp,roundedOutline}=require('./model')
const mix=(a,b,t)=>a+(b-a)*t
module.exports=function buildWake(first,lanes){
 const last=first+lanes.length-1
 const path={}
 let z=0
 for(const [i,x] of lanes.entries()){
  const n=first+i,d=route[n]
  if(i)z+=Math.abs(d.x-route[n-1].x)/108
  const p=path[n]={index:n,x,z,width:.737,halfDepth:(d.width/2+5)/156}
  p.outline=roundedOutline(p)
 }
 return function wake(c,screen,g,o,side,out){
  const {W,H}=screen,n=g.n,j=g.jump,f=side&&g.phase==='air'
  const a=path[n]||path[first],b=path[n+1]
  const r=route[n],d=route[n+1],u=f?clamp(j.age/j.t):0
  const turn=n===last-1&&f&&j.ok?u+.42*(smooth(u)-u):0
  const e=f?j.end-d.x:0,dir=Math.sign(d.x-r.x)
  const settle=1-smooth((g.time-g.landed)/.18)
  const x=a.x+.004*((side?mix(g.x,g.landingX,settle):j.end)-route[a.index].x)
  const startZ=a.z+(side?(n>first?-dir*(g.landingX-r.x)*settle/156:0):-2.6*(1-out))
  const endZ=b.z+dir*e/156
  const lift=Math.sin(u*Math.PI)
  const cam={x:mix(x,b.x+e*.004,smooth(u)),z:mix(startZ,endZ,smooth(u)),
   lift:lift*1.18-(f?Math.max(0,j.age-j.t)*7:0),
   thrust:side?lift:0,lean:(b.x-a.x)*lift}
  // Let the orbit camera coast while the side view takes over.
  if(turn){
   cam.z=mix(startZ,endZ,.34*smooth(u))
   cam.x=mix(x,b.x,.25*smooth(u))
  }
  const scene={base:0,n:side?n:first,phase:f?'air':'ready',time:g.time,
   landed:side?g.landed:-5,pressAt:g.pressAt,reward:g.reward,hold:g.hold,x,z:startZ,
   jump:f?{...j,duration:j.t,pressCompression:0,targetX:b.x,targetZ:b.z,z:startZ,x}:null}
  const foot=o.heroStand(cam,scene),target=project(b.x,b.z,cam,W,H)
  const front=f&&!j.ok&&cam.lift<0&&cam.z>b.z
  const v=turn&&side.turnLayout(g)
  c.save()
  if(!side)c.globalAlpha=smooth(out*3)
  for(let m=last;m>=Math.max(first,n);m--){
   if(front&&m===n+1)continue
   c.save()
   if(m>scene.n+1)c.globalAlpha*=.68
   if(turn&&m===last-1){
    // Let the launch island fall behind. Never spawn a side-view copy.
    const leave=smooth(u/.54)
    c.globalAlpha*=1-leave
    c.translate(-W*.09*leave,H*.11*leave)
    if(leave<1)o.drawPad(a,cam,scene,null,g)
   }else if(turn&&m===last){
    const p={x:mix(target.x,v.target.x,turn),y:mix(target.y,v.target.y,turn),w:mix(W*.494*target.size,v.target.w,turn),depth:1-turn*.83}
    const blend=smooth((turn-.29)/.51)
    c.globalAlpha=1-blend
    c.save()
    c.translate(p.x,p.y)
    const fit=p.w/(W*.494*target.size)
    c.scale(fit,fit*p.depth)
    c.translate(-target.x,-target.y)
    o.drawPad(b,cam,scene,null,g)
    c.restore()
    c.globalAlpha=blend
    side.drawTurnPad(side.t,{...v.target,...p},v.scale)
   }else o.drawPad(path[m],cam,scene,null,g)
   c.restore()
  }
  c.restore()
  if(!side)return
  if(turn){
   foot.x=mix(foot.x,v.actor.x,turn)+W*.048*Math.sin(Math.PI*u)
   foot.y=mix(foot.y,v.actor.y,turn)-Math.sin(u*Math.PI)*H*.032
   foot.w=mix(foot.w,85*v.scale,turn)
  }
  const {light,touchDown,lucky}=side
  const k=W/390
  if(!f){
   light.feet(g,foot.x,foot.y,k)
   touchDown.burst(g,foot.x,foot.y,k)
   if(n>first+2||g.tour||lucky.goldTag(g))touchDown.badge(g,foot.x,foot.y+H*.105)
   o.drawGuide(scene,cam,g,target)
   lucky.pad(g,target.x,target.y,W*.39*target.size,true)
  }
  if(f)light.trail(g,j.age,t=>{
   const v=t/j.t
   if(turn){
    const start=project(x,startZ,cam,W,H),lag=u-v
    return {x:foot.x-(foot.x-start.x)*lag/Math.max(u,.001),y:foot.y-k*20+H*.17*(lift-Math.sin(v*Math.PI))}
   }
   const p=project(mix(x,b.x,smooth(v)),mix(startZ,endZ,smooth(v)),cam,W,H)
   return {x:p.x,y:p.y-H*.136*Math.sin(v*Math.PI)-k*20}
  },k,true,(1-smooth(turn/.58))*(1-smooth((u-.62)/.36)))
  touchDown.aura(g,foot.x,foot.y,k*1.38)
  c.save()
  c.translate(W/2-195*k,H*.746);c.scale(k,k)
  side.meteor(g,r.y,.86,(foot.x-W/2)/k+195,(foot.y-H*.746)/k,p=>{
   const t=(p.x-g.x)/(d.x-g.x)
   const q=project(mix(x,b.x,smooth(t)),mix(startZ,b.z,smooth(t)),cam,W,H)
   return {x:(q.x-W/2)/k+195,y:(q.y-H*.746-(p.y-mix(r.y,d.y,t))*H*.001)/k-31}
  })
  c.restore()
  if(turn){
   const profile=smooth((turn-.51)/.21)
   c.save()
   if(profile<1){
    c.globalAlpha*=1-profile
    o.drawHero(scene,cam,foot,turn>.24)
   }
   if(profile>0){
    c.globalAlpha=profile
    side.drawTurnHero(g,side.t,v,foot,1)
   }
   c.restore()
  }else o.drawHero(scene,cam,foot,false)
  if(front)o.drawPad(b,cam,scene,null,g)
 }
}
