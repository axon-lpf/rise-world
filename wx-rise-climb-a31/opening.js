const {reviewing}=require('./recovery')
const {makeWorld,span}=require('./home-world')
const cream='#fff8df',mint='#99f9dc',gold='#ffda72'
const first=g=>!g.daily&&!g.sprint&&!g.tour&&g.from===0&&g.peak<3
const guiding=g=>reviewing(g)||first(g)||(!g.daily&&!g.sprint&&!g.tour&&g.from===0&&g.hold!==null)

module.exports=function opening(c,{W,H,safe},paint){
 const {box,label,gameTitle,star,oval}=require('./art')(c)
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
   gameTitle(m,top-8,32,cream)
   return
  }
  const short=top-safe<165,y=top-(short?58:75),x=m+91
  const bob=3*Math.sin(2.3*t)+(short?Math.max(0,110-top+safe):0)
  world(x,y+12+bob,short?21:30,2,1100,t,0,true)
  c.save();c.translate(x-4,y-9+bob);const k=short?.53:.7;c.scale(k,k)
  paint.hero(0,0,t,1,0,false,0,0,true,false)
  c.restore()
  paint.star(x-49,y-13+bob,10,t)
  gameTitle(m-56,y-7,short?30:33,cream)
  label('选座城，跳上 999 阶',m-56,y+24,14,mint)
 }
 function promise(t,y){
  box(m-122,y-16,244,32,16,'#103766cd')
  paint.star(m-98,y,9,t)
  label('跳到第 3 阶，星球就会发芽',m+7,y,14,cream)
 }
 // While charging, keep the player and the destination in view.
 function coach(g){
  if(!first(g)||g.phase!=='ready'||g.hold!==null||g.crossing||reviewing(g))return
  const t=g.time,base=safe+127
  c.save()
  if(g.n)c.globalAlpha*=span(t-g.landed,.09,.32)
  if(!g.n){
   const tip=t-g.briefTapAt<1.35?'多按一会儿，再松手':'按住画面蓄力，松手跳'
   box(m-94,base-17,188,34,17,'#0b3458dc')
   label(tip,m,base,15,cream)
  }else{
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
  if(g.crossing||g.tour||g.n!==3||!g.reward?.newLamp||!g.unseenLamp||g.hold!==null||g.phase!=='ready')return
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
