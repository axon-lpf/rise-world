// Colour, light direction and reflection share a single coordinate system.
const {cap}=require('./route')
const ease=t=>{t=cap(t);return t*t*(3-2*t)}
const frac=x=>x-Math.floor(x)
const skies=[
 ['#4064a8','#779bd8','#f4abb5','#ffcb9c','#fff2c1'],
 ['#0960bc','#159eee','#46c3ff','#8be5ff','#ecfbf7'],
 ['#241d63','#684094','#c45a98','#ff775a','#ffce6b'],
 ['#070e32','#101c53','#1a3178','#304692','#9d5d9a']
]
const water=[
 ['#ffcca0','#86b5c9','#4a94bc','#35639d'],
 ['#69e8e0','#23b8d0','#007fc4','#14539b'],
 ['#ffab6d','#cf597a','#7c447a','#352f70'],
 ['#575294','#223c80','#112866','#0a1746']
]
const clouds=[
 ['#fffbe3','#ffe8ce','#ed9bba59'],
 ['#fffffb','#f4faff','#72c8f75c'],
 ['#ffcd89','#ff9566','#ae44844f'],
 ['#9eb6ff','#5165ad','#563d8600']
]
const glint=['#ffedac','#d6fffb','#ffd064','#a3d9ff']
const shade=['#b46a8052','#1d92ff0a','#611c5896','#081840bd']
module.exports=function lights(c,W,H){
 const {oval,line,star}=require('./art')(c)
 const k=Math.min(W/390,H/770)
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 function glow(x,y,r,col,a){
  c.save();c.globalAlpha*=a
  const grad=c.createRadialGradient(x,y,0,x,y,r)
  grad.addColorStop(0,col);grad.addColorStop(.32,col+'83');grad.addColorStop(1,col+'00')
  rect(x-r,y-r,2*r,2*r,grad);c.restore()
 }
 function frame(i,n,t,age,horizon){
  const pulse=ease(age/.95)*(1-ease((age-3)/2)),up=ease(n/34)
  // On short screens keep both high discs below the fixed-height reward banner.
  const compact=ease((819-H)/201)
  const x=W*([.41,.807,.41,.15][i]+up*(i===3?-.02:-.125)+(i===2?.067*(1-ease(n/8)):0))
  const y=H*([.72,.29,.697,.328][i]+[0,.115,.043*(1-ease(n/8)),.102][i]*compact+[-.032,-.061,.035,-.068][i]*up+[-.065,0,.044,-.016][i]*pulse)
  const r=k*([26,19,39,23][i]+pulse*(i===2?3:1))
  return {i,n,t,pulse,up,x,y,r,horizon,sky:skies[i],cloud:clouds[i],water:water[i],
   shine:glint[i],street:shade[i],night:i===3,dusk:i===2,lamps:[.12,0,.69,1][i]}
 }
 function sky(s){
  const {i,x,y,r,t,night,dusk,up,pulse}=s
  c.save()
  c.globalAlpha*=1-ease((s.n-30)/9)
  if(night){
   for(let j=0;j<74;j++){
    const u=frac(j*.618+.31)*W,v=(.014+frac(j*.461+j*j*.013)*.667+.092*up)*H
    const a=.53+.31*Math.sin(j*12+1.45*t)
    c.save();c.globalAlpha*=a
    if(j%11===0){
     line(u,v-3*k,u,v+3*k,'#bdeaff',.95*k);line(u-2*k,v,u+2*k,v,'#fffddd',.92*k)
    }else oval(u,v,(.53+j%3*.22)*k,(.53+j%3*.22)*k,j%2?'#c4e5ff':'#fff4d0')
    c.restore()
   }
  }
  const glowColor=['#ffcd72','#c2f8ff','#ff8c39','#82bbff'][i]
  glow(x,y,r*5.4,glowColor,.69+.31*pulse)
  glow(x,y,r*2.15,s.shine,.65+.35*pulse)
  if(pulse&&!night){
   c.save();c.globalAlpha*=pulse*(dusk?.42:.56);c.translate(x,y)
   const ray=c.createLinearGradient(0,-H*.44,0,0)
   ray.addColorStop(0,s.shine+'00');ray.addColorStop(1,'#fff9c488')
   c.rotate(t*.026)
   for(let j=0;j<24;j++){
    c.rotate(Math.PI/12)
    c.beginPath();c.moveTo(0,0);c.lineTo(-7*k,-H*.44);c.lineTo((j%3?15:30)*k,-H*.44);c.closePath()
    c.fillStyle=ray;c.fill()
   }
   c.restore()
  }
  const body=c.createLinearGradient(x,y-r,x,y+r)
  body.addColorStop(0,night?'#fffde3':'#fffef3')
  body.addColorStop(1,['#ffe697','#ffffff','#ffb442','#a8dfff'][i])
  oval(x,y,r,r,body)
  if(night){
   for(const [a,b,d] of [[-.48,-.4,.17],[-.24,-.62,.09],[.3,.54,.16],[.52,.26,.09],[-.32,.71,.06]])
    oval(x+r*a,y+r*b,r*d,r*d,'#4786cc35')
   if(pulse)glow(x,y,3*r,'#fff8e1',.37*pulse)
  }else if(i===1){
   for(let j=0;j<12;j++){
    const a=j*Math.PI/6,w=r*(j%2?1.64:1.92)
    line(x+r*1.31*Math.cos(a),y+r*1.31*Math.sin(a),x+w*Math.cos(a),y+w*Math.sin(a),'#fffceb9c',1.5*k)
   }
  }else{
   for(let j=0;j<4;j++){
    const h=y+r*(.14+.29*j),a=(j%2?1:-1)*(9+j*14)*k
    oval(x+a+5*Math.sin(t*.42+j),h,(56-j*7)*k,(.8+j*.34)*k,dusk?'#ff995e91':'#ffffcaaa')
   }
  }
  c.restore()
 }
 // Fog sits behind the landing plane, in front of the far bank.
 function haze(s){
  if(s.i!==0&&s.i!==2)return
  const y=s.horizon
  const mist=c.createLinearGradient(0,y-115*k,0,y)
  mist.addColorStop(0,'#ffbea000');mist.addColorStop(.7,s.dusk?'#ff935328':'#ffeada51')
  mist.addColorStop(1,s.dusk?'#f98b5e13':'#fff2cb39')
  rect(0,y-115*k,W,115*k,mist)
 }
 function river(s,origin,scale){
  const {i,t,x,night,dusk,shine,pulse}=s
  const width=(i===1?22:38),ref=(x-origin)/scale
  const col=night?'#84cffe':dusk?'#ffbf54':i===1?'#9dfff8':'#ffd18b'
  c.save()
  c.beginPath();c.rect(ref-68,0,136,240);c.clip()
  c.translate(ref,0);c.scale(1,3.2)
  glow(0,22,width*1.6,col,.37+.19*pulse)
  c.restore()
  function ripples(cx,w,n,tint,f,alpha){
   c.save()
   const a=c.globalAlpha*alpha
   for(let j=0;j<n;j++){
    const u=frac(j*.618),y=4+u*u*167*f,dx=w*(.4+u)*Math.sin(j*24+t*.68)
    const v=.5+.5*Math.sin(t*2.6+j*j*.28)
    c.globalAlpha=a*(1-.6*u)*(.29+.71*v)
    rect(cx+dx,y,2+w*(.10+v*.46),.83+1.38*u,tint)
   }
   c.restore()
  }
  ripples(ref-4,width,52,shine,1,.75+.25*pulse)
  if(night||dusk){
   for(const [cx,w,color,f] of [[-22,15,'#ff629c',1],[58,11,'#71e5ff',.72],[97,9,'#9992ff',.87],[-135,13,'#ffd16d',.55],[25,6,'#f5adff',.57]])
    ripples(cx,w,20,night?color:'#ffb46a',f,night?.98:.52)
  }
 }
 return {frame,sky,haze,river}
}
