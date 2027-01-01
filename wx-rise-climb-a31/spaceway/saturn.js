// This flight follows the resolved 419 -> 420 shot. Camera time is
// independent of the shot clock used for scores and timed platforms.
const {smooth,clamp,pathFor,pose}=require('./model')
const {ribbon}=require('./flyby')
const field=require('./ring-field')
const mix=(a,b,t)=>a+(b-a)*t
const span=(u,a,b)=>smooth((u-a)/(b-a))
exports.launch=j=>{
 j.thread={duration:j.duration}
 j.duration=4
}
exports.tick=(j,dt,sfx)=>{
 const at=t=>j.age<t&&j.age+dt>=t
 if(at(.065))sfx('ring-rush',.76,.86)
 if(at(1.03))sfx('ring-ice',.8,.58)
 if(at(1.665))sfx('ring-ice',1.14,.82,'light')
 if(at(2.026))sfx('ring-exit',.795,.96)
}

function shot(W,H,t){
 const above=t>1.94
 const wide=span(t,0,.65)*(1-span(t,2.918,3.98))
 const clear=span(t,0,.46)*(1-span(t,3.39,3.95))
 const close=above?1-span(t,2.17,2.943):span(t,.55,1.505)
 const zoom=close*close
 const disc=1-span(t,1.07,1.414)*(1-span(t,2.36,2.728))
 // Match the same far arc on the way in and out. From below it
 // crosses Saturn's northern hemisphere. From above it crosses the south.
 function planet(x,y,r,tilt,angle){
  const size=W*(.208+1.025*zoom)
  const spin=above?-.17:-.235,slant=(above?1:-1)*(.464+.267*span(close,.01,.62))
  const anchor=(above?.69:.275)*H
  const dx=-.108,dy=-1.873*slant
  const a=W*.5-size*(dx*Math.cos(spin)-dy*Math.sin(spin))
  const b=anchor-size*(dx*Math.sin(spin)+dy*Math.cos(spin))
  const aim=span(close,0,.56)
  return {
   x:mix(x,mix(W*(above?.439:.534),a,aim),above?1-span(t,2.85,3.719):wide),
   y:mix(y,mix(H*(above?.603:.324),b,aim),wide),
   r:mix(r,size,wide),tilt:mix(tilt,slant,wide),
   angle:mix(angle,mix(above?-.31:-.27,spin,aim),wide)
  }
 }
 // Exchange the two sky layouts while the lens is inside the ice.
 return {planet,disc,clear,beyond:span(t,1.42,2.35)}
}

// One small mask for the moving band of shadow. Never tint the
// background or write to the shared costume textures.
let buffer
exports.release=()=>{buffer=undefined}
function litSuit(c,back,side,w,h,turn,t){
 if(buffer===undefined){
  buffer=null
  try{
   if(typeof wx!=='undefined'&&wx.createOffscreenCanvas)
    buffer=wx.createOffscreenCanvas({type:'2d',width:224,height:168})
  }catch(e){}
 }
 if(!side)turn=0
 const l=buffer?.getContext('2d')
 function paint(d,W,H){
  d.save()
  if(turn<1){
   d.globalAlpha*=Math.min(1,(1-turn)*1.5)
   d.drawImage(back,0,0,W,H)
  }
  if(turn){
   d.globalAlpha=Math.min(1,turn*1.5)
   d.translate(W*.954,H*.028)
   d.scale(-1,1)
   d.drawImage(side,0,0,W*.943,H*.946)
  }
  d.restore()
 }
 c.save();c.translate(-.51*w,-.955*h)
 if(!l)paint(c,w,h)
 else{
  l.clearRect(0,0,224,168)
  paint(l,224,168)
  const night=span(t,1.11,1.47)*(1-span(t,1.825,2.16))
  const sun=span(t,1.814,2.16)*(1-span(t,2.35,2.714))
  l.save()
  l.globalCompositeOperation='source-atop'
  const dy=95*span(t,1.606,2.106)
  const shade=l.createLinearGradient(138,dy-24,76,dy+120)
  shade.addColorStop(0,'#b8f5ff98')
  shade.addColorStop(.45,'#20408c6d')
  shade.addColorStop(1,'#263f8169')
  l.globalAlpha=night;l.fillStyle=shade;l.fillRect(0,0,224,168)
  const rim=l.createLinearGradient(76,2,151,127)
  rim.addColorStop(0,'#fffddfe6')
  rim.addColorStop(.4,'#ffdb7750')
  rim.addColorStop(1,'#e3812a06')
  l.globalAlpha=sun;l.fillStyle=rim;l.fillRect(0,0,224,168)
  l.restore()
  c.drawImage(buffer,0,0,w,h)
 }
 c.restore()
}

exports.draw=function draw(c,screen,g,shared,cam,view){
 const {W,H}=screen,j=g.jump,t=j.age
 const pass=shot(W,H,t)
 cam.thread=pass
 const v=cam.view*(1-pass.clear),zoom=1+Math.abs(v)*.22
 c.save()
 c.translate(W*(1-zoom)*.5,H*((1-zoom)*.5+v*.09))
 c.scale(zoom,zoom)
 view.drawBackground(g,cam,shared)
 c.restore()
 const fade=1-span(t,.025,.495),land=span(t,3.228,3.734)
 if(fade||land){
  c.save()
  c.translate(0,H*(fade?span(t,0,.475)*.203:.158*(1-land)))
  const path=pathFor(g)
  for(let i=Math.min(g.n+8,path.length-1);i>=g.n-1;i--){
   c.globalAlpha=fade||(i===g.n+1?land:span(t,3.614,3.961))
   if(c.globalAlpha>0)view.drawPad(path[i],cam,g,null,shared)
  }
  c.restore()
 }
 function foot(s){
  const a=clamp(s,0,j.duration),k=span(a,0,.72)*(1-span(a,2.914,4))
  const x=W*(.356+.24*span(a,.763,1.55)-.207*span(a,1.524,2.09)+.228*span(a,2.098,2.828)+.06*span(a,2.8,3.38))
  const y=H*(.634-.039*span(a,.64,1.285)-.131*span(a,1.245,2.046)-.155*span(a,1.955,2.732)+.053*span(a,2.79,3.465))
  const w=W*(.249+.13*span(a,.9,1.55)-.11*span(a,2.11,2.78))
  if(k===1)return {x,y,w}
  const at=pose(g,a)
  at.frameX=cam.frameX
  at.lateralScale=cam.lateralScale
  at.extra=()=>cam.extra(a)
  at.floor=cam.floor
  const base=view.heroStand(at,g)
  return {x:mix(base.x,x,k),y:mix(base.y,y,k),w:mix(base.w,w,k)}
 }
 const p=foot(t),burst=span(t,1.56,2.071)*(1-span(t,2.37,2.776))
 const near=field(c,W,H,t,p,pass)
 c.save()
 const points=new Map()
 const sample=s=>{
  if(!points.has(s))points.set(s,foot(s))
  return points.get(s)
 }
 const jet=span(t,0,.26)*(1-span(t,2.665,3.24))
 ribbon(c,t,.538,sample,s=>sample(s).w,W/390,jet,burst,'#72ebff')
 c.restore()
 const lean=(foot(t+.041).x-foot(t-.041).x)/W
 const tuck=span(t,.815,1.27)*(1-span(t,1.95,2.305))
 const bank=span(t,.735,1.036)*(1-span(t,1.416,1.658))+span(t,2.074,2.29)*(1-span(t,2.48,2.775))
 if(bank||tuck)pass.light=(ctx,back,side,w,h)=>litSuit(ctx,back,side,w,h,bank,t)
 const tilt=clamp(lean*69,-3.8,3.8)+.77*bank
 const brake=span(t,3.29,3.57)*(1-span(t,3.67,3.94))
 const reach=span(t,2.77,3.38)*(1-span(t,3.43,3.82))
 if(t>2.77)pass.boots={reach,bend:1.06*brake-.34*reach}
 const stretch=.062*reach+.074*brake
 const thrust=jet*(.93+.28*burst-.28*tuck)+1.5*brake
 view.drawHero(g,{...cam,jet:thrust,lean:tilt},p,false,tuck||stretch?tuck*.105-stretch:undefined)
 if(near)near()
}
