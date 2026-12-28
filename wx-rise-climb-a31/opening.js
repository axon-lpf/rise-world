const {aim,reviewing}=require('./recovery')
const {makeWorld,span}=require('./home-world')
const cream='#fff8df',mint='#99f9dc',gold='#ffda72'
const first=g=>!g.daily&&!g.sprint&&!g.tour&&g.from===0&&g.peak<3
const guiding=g=>reviewing(g)||first(g)||(!g.daily&&!g.sprint&&!g.tour&&g.from===0&&g.hold!==null)

module.exports=function opening(c,{W,H,safe,bottom},paint){
 const {box,label,star,oval}=require('./art')(c)
 const world=makeWorld(c),m=W/2
 function welcome(top,t,g){
  const sky=c.createLinearGradient(0,0,0,H)
  sky.addColorStop(0,'#102254');sky.addColorStop(.43,'#185998ed')
  sky.addColorStop(.7,'#175481ab');sky.addColorStop(1,'#062f4c24')
  c.fillStyle=sky;c.fillRect(0,0,W,H)
  for(let i=1;i<61;i++){
   const x=(i*137.41)%W,y=i*.618%1*H*.67
   star(x,y,1.7+Math.sin(i+2*t),i%3?'#a4f9ff88':'#fff6c8ae')
  }
  if(g){
   const y=top-96+Math.sin(t*1.7)*4,r=Math.min(53,(top-safe-69)*.39)
   world(m,y,r,g.homeSeed||2,Math.max(1000,g.peak),t,0,false)
   c.save();c.translate(m,y-r+5);c.scale(.83,.83)
   paint.hero(0,0,t,1,0,false,0,0,true,false)
   c.restore()
   paint.star(m+r+18,y-r,12,t)
   label('星海歪歪塔',m,top-8,29,cream)
   return
  }
  const short=top-safe<165,y=top-(short?58:75),x=m+91
  const bob=3*Math.sin(2.3*t)+(short?Math.max(0,135-top+safe):0)
  world(x,y+12+bob,short?21:30,2,1100,t,0,true)
  c.save();c.translate(x-4,y-9+bob);const k=short?.53:.7;c.scale(k,k)
  paint.hero(0,0,t,1,0,false,0,0,true,false)
  c.restore()
  paint.star(x-49,y-13+bob,10,t)
  label('星海歪歪塔',m-60,y-7,29,cream)
  label('选座城，登月，再穿过星环',m-60,y+24,14,mint)
 }
 function promise(t,y){
  box(m-122,y-16,244,32,16,'#103766cd')
  paint.star(m-98,y,9,t)
  label('跳到第 3 阶，星球就会发芽',m+7,y,14,cream)
 }
 // One fixed rail for the main journey, including retries and both cameras.
 function coach(g){
  if(g.daily||g.sprint||g.tour||g.phase!=='ready')return
  const down=g.hold!==null
  const compare=reviewing(g)
  // The previous ordinary jump does not describe a portal or relay charge.
  if(compare&&(g.rift||g.relayAim||g.remote||!down&&(require('./spaceway/relay').enabled(g)||g.n===722&&!g.riftSeen)))return
  if(!down&&!first(g)&&!compare)return
  const t=g.time,brief=t-g.briefTapAt<1.35,retry=g.retryAt===g.n
  const z=aim(g)
  if(!z)return
  const moon=require('./moon'),k=moon.kind(g),band=k&&moon.band(z,k)
  const wind=require('./route').breeze(g)
  const fork=z.other,show=wind||!down||retry||g.guideActive
  const p=g.hold||0,w=Math.min(222,W-88),x=m-w/2,y=H-Math.max(10,bottom)-29
  const near=p>=z.lo&&p<=z.hi,far=fork&&p>=fork.lo&&p<=fork.hi
  let msg=''
  const last=compare?g.missPower:null
  const single=compare&&!fork&&!wind&&!k&&require('./magic').pads[g.n+1]!==1
  if(compare&&!down)msg=fork?'红点是上次 · 金色近，紫色远':last<z.lo?'上次跳短了 · 这次多按一会儿':last>z.hi?'上次跳远了 · 这次早点放开':'这次瞄准金色中心'
  else if(single)msg=near?'现在放开':p>z.hi?'已过金区 · 下次早点放开':last<z.lo?'多按一会儿 · 进金区放开':last>z.hi?'早点放开 · 别超过金区':'白点到金色区就放开'
  else if(wind&&down)msg=p>wind.hi?'蓄力过长':p>wind.lo?'放开飞到 45 阶':'金色到 43 阶 · 青色到 45 阶'
  else if(k&&down)msg=moon.cue(g.spaceway,p,z,k)
  else if(fork)msg=far?'远台 · 现在放开':near?'放开跳近台 · 继续按跳远台':p>fork.hi?'按久了，下次早点放开':'金色近台   ·   紫色远台'
  else if(!down)msg=brief?'再按久一点，让白点进入金色区':'按住画面，白点到金色区就放开'
  else if(require('./spaceway/model').orbitIntro(g)&&show)msg=near?'现在放开':p>z.hi?'按久了，下次早点放开':g.n===100?'蓄力更快 · 到金色区就放开':g.n===101?'看金色区，早点放开':'记住节奏 · 到金色区放开'
  else if(!retry&&g.n>=103&&g.n<106&&!show)msg='白点到刻度就放开'
  else if(retry||g.n<10)msg=near?'现在放开':p>z.hi?'按久了，下次早点放开':g.n<3||retry?'白点到金色区就放开':'看虚线落点，白点到金色区放开'
  else if(g.n>=30&&show)msg='星光指引'
  c.save()
  if(!down&&g.n)c.globalAlpha*=span(t-g.landed,.09,.32)
  box(x-21,y-(msg?39:16),w+42,msg?57:32,16,'#092748ef')
  if(msg)label(msg,m,y-22,14,show&&(near||far)?mint:cream)
  box(x,y-4,w,8,4,'#486787')
  if(show){
   box(x+w*z.lo,y-5,w*(z.hi-z.lo),10,5,gold)
   if(wind)box(x+w*wind.lo,y-6,w*(wind.hi-wind.lo),12,4,'#52f3e5')
   if(k){
    box(x+w*band.lo,y-7,w*(band.hi-band.lo),14,4,'#27caff')
    const cx=x+w*z.center
    box(cx-1,y-8,2,16,1,cream)
    star(cx,y+10,4,cream)
   }
   else if(fork)box(x+w*fork.lo,y-5,w*(fork.hi-fork.lo),10,5,'#d499ff')
   else if(Number.isFinite(z.center))box(x+w*z.center-1,y-7,2,14,1,cream)
  }else if(p>0)box(x,y-4,w*p,8,4,'#87e6db')
  if(!show&&g.n>=103&&g.n<106){
   c.save();c.globalAlpha*=.95-(g.n-103)*.23
   box(x+w*z.center-1.5,y-8,3,16,1.5,cream);c.restore()
  }
  if(compare){
   const px=x+w*last
   // Keep the last release visible as the live pointer passes over it.
   box(px-1,y+5,2,8,1,'#ff857b')
   oval(px,y+12,3.5,3.5,'#ff857b')
  }
  if(down||!compare){
   oval(x+w*p,y,8,8,'#123150');oval(x+w*p,y,5.8,5.8,'white')
  }
  if(!down&&!compare){
   const base=safe+127
   const wave=t%1.55/1.55
   const press=span(wave,0,.19)*(1-span(wave,.55,.72))
   box(m-114,base-19,228,38,19,'#0b3458dc')
   for(let i=0;i<3;i++){
    const px=m-88+i*23
    if(i<g.n)paint.star(px,base,10,t)
    else{oval(px,base,6,6,'#55748b');star(px,base,i===g.n?4+2*press:4,'#a3c1d8')}
   }
   label('再跳 '+(3-g.n)+' 阶，星球发芽',m+38,base,14,mint)
  }
  c.restore()
 }
 function trail(g,x,y,t){
  if(g.tour||g.n!==3||!g.reward?.newLamp||!g.unseenLamp||g.hold!==null||g.phase!=='ready')return
  const age=g.time-g.landed
  if(age>.89)return
  const dest=m-Math.min(W-26,268)/2+46
  for(let i=10;i>=0;i--){
   const u=span(age-i*.017,.02,.61)
   if(!u||u>=1)continue
   const px=x+(dest-x)*u+48*Math.sin(u*Math.PI),py=y+(safe+130-y)*u
   const r=Math.sin(Math.PI*u)*(12-i)
   if(i)star(px,py,r*.55,i%2?gold:cream)
   else paint.star(px,py,r,t)
  }
 }
 return {welcome,promise,first,guiding,coach,trail}
}
