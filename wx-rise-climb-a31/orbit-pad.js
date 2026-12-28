// A single deck surface, shared by the Mars exit, the live target and
// the pad under the player's feet. All measurements use route coordinates.
const {cap}=require('./route')
const art=require('./art')
const ice='#97faff',cream='#fffce9',ink='#142644'
const ease=t=>{t=cap(t);return t*t*(3-2*t)}
module.exports=function orbitPad(c){
 const {star,oval,line,box,poly}=art(c)
 function shine(x,y,r,tint){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,tint+'a8');g.addColorStop(1,tint+'00')
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 function arc(x,y,r,a,b,color,width){
  c.beginPath();c.arc(x,y,r,a,b)
  c.lineWidth=width;c.strokeStyle=color;c.stroke()
 }
 function pad(x,y,w,kind,target,t,age,perfect,load=0){
  const a=w/2,vista=kind==='vista',comet=kind==='comet',spark=kind==='starlight'
  const accent=spark?'#ffe492':comet?'#b8a7ff':ice
  const phase=age<.7?Math.sin(Math.PI*age/.7):0
  const pulse=perfect?phase:0
  c.save();c.translate(x,y)
  // Keep the lit rim inside the actual landing width.
  const hull=c.createLinearGradient(0,3,0,24)
  hull.addColorStop(0,target?'#b0712a':'#14678d')
  hull.addColorStop(.47,'#233f60');hull.addColorStop(1,ink)
  box(-a+4,0,w-8,22,9,ink)
  box(-a+6,1,w-12,19,8,hull)
  box(-a,-6,w,15,7,ink)
  box(-a+2,-4,w-4,11,5,target?'#ffa93e':'#0cbcb9')
  box(-a+2,-4,w-4,8,4,target?'#ffe089':'#6debd3')
  line(-a+7,-2,a-7,-2,cream,1.8)
  for(const sign of [-1,1]){
   const u=sign*(a-10)
   line(u,2,u-sign*6,2,target?'#ffa94c':'#2cc6b7',1.6)
   const edge=sign*(a-13)
   line(edge,13,sign*13,13,ink,4)
   line(edge,13,sign*13,13,accent,1.3)
   const dot=sign*(13+(a-26)*((t*.53+sign*.16+1)%1))
   oval(dot,13,2.5,1.3,cream)
   if(comet){
    for(let i=0;i<2;i++){
     const d=sign*(15+i*8)
     line(d,10,d+sign*3,16,i?ice:'#e1ceff',2.5)
    }
   }
  }
  if(vista){
   // Tiny night horizon and orbit on the observation decks.
   oval(0,14,15,9,ink);oval(0,14,7,7,'#477aea')
   oval(-1,12,6,4,'#5de7df')
   c.save();c.translate(0,14);c.rotate(-.23);c.scale(1,.22)
   arc(0,0,13,0,Math.PI*2,'#ffefbd',6);c.restore()
   for(const s of [-1,1]){
    const px=s*(a-11)
    star(px,12,3.5+Math.sin(t*3+s),cream)
    if(!target){
     const u=(t*.32+(s<0?.5:0))%1
     c.save();c.globalAlpha*=Math.sin(Math.PI*u)*.8
     star(px-s*6*Math.sin(u*6),-10-34*u,3,ice);c.restore()
    }
   }
  }else if(comet){
   oval(0,14,11,9,ink)
   for(let i=-1;i<=1;i++)line(-7,16+i*2,3,13+i,'#c4bcff',1.6)
   oval(4,12,4,4,ice);oval(5,11,2.3,2.3,cream)
  }else if(spark){
   oval(0,13,10,10,ink)
   shine(0,13,14,'#ffab3f')
   star(0,13,7+Math.sin(t*4),cream)
   for(const s of [-1,1])star(14*s,13,3,'#ffe393')
  }else{
   poly([-8,13,0,6,8,13,0,20],ink)
   poly([-4,13,0,9,4,13,0,17],target?'#ffcc57':ice)
  }
  const power=cap(.16+.53*load+.45*phase)
  c.save();c.globalAlpha*=power
  oval(0,22,w*.33,1.8,accent)
  oval(0,24,w*.25,2,accent+'70')
  c.restore()
  if(spark&&pulse>0){
   c.save();c.globalAlpha*=pulse
   for(const sign of [-1,1]){
    const k=ease(age/.45)
    line(0,12,sign*(a-10)*k,12,cream,3)
    for(let i=0;i<3;i++){
     const p=ease((age-i*.05)/.51)
     const sx=sign*((a-6)*p+i*6),sy=9-(14+i*10)*p
     shine(sx,sy,13,'#ffbc41')
     star(sx,sy,8-i*1.3,cream)
    }
   }
   c.restore()
  }
  c.restore()
 }
 return pad
}
