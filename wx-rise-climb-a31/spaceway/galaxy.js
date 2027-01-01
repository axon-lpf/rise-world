const {span}=require('../home-world')
const strength=n=>span(n,740,746)*(1-span(n,753,758))
const fract=v=>v-Math.floor(v)
module.exports=function galaxy(c,W,H,images){
 const {star,line,label,oval}=require('./art')(c)
 const {dot,flush}=require('./points')(c)
 const k=W/390
 function beacon(x,y,name,tint,t,p){
  c.save();c.translate(x,y);c.globalAlpha*=p
  const r=(11+1.4*Math.sin(t*2))*k
  const halo=c.createRadialGradient(0,0,0,0,0,r*4)
  halo.addColorStop(0,'#fffdf7');halo.addColorStop(.19,tint)
  halo.addColorStop(.52,tint+'65');halo.addColorStop(1,tint+'00')
  c.fillStyle=halo;c.fillRect(-r*4,-r*4,r*8,r*8)
  line(-r*2,0,r*2,0,'#fffdecba',.9)
  line(0,-r*2.4,0,r*2.4,'#fffdecba',.9)
  oval(0,0,r*.4,r*.4,'#fff')
  c.save();c.rotate(.785);line(-r,0,r,0,'#fffef1bd',.95);line(0,-r,0,r,'#fffef1bd',.95);c.restore()
  c.globalAlpha*=span(p,.72,1)
  label(name,0,31*k,13,'#14204a');label(name,0,30*k,13,'#fffdec')
  c.restore()
 }
 return function draw(n,t,pan,busy,passing=false){
  const p=strength(n)
  if(!p)return
  const drift=span(n,740,758)
  const x=W*(.5-pan*.036+.04*Math.sin(t*.12)),y=H*(.359-.079*drift)
  c.save();c.globalAlpha*=p
  const img=images.galaxy
  if(img?.width&&img.height){
   const w=W*1.22,h=H*.74
   const top=y-h*.5
   // The source ends on a solid indigo horizon. Extend it under the player.
   c.drawImage(img,x-w*.5,top,w,h)
   c.fillStyle='#090c2c'
   c.fillRect(0,top+h-.5,W,H-top-h+1)
   const lower=c.createLinearGradient(0,H*.34,0,H*.64)
   lower.addColorStop(0,'#10133900');lower.addColorStop(.52,'#10133962');lower.addColorStop(1,'#090c2c')
   c.fillStyle=lower;c.fillRect(0,H*.34,W,H*.68)
  }
  for(let i=1;i<490;i++){
   const u=fract(i*.618034+t*.0028),a=fract(i*i*.2839)-.5
   const px=x+(u-.5)*W*1.22,py=y+H*.74*((.5-u)*.48+.043*Math.sin(6*u)+a*.26)
   if(py>H*.49)continue
   const size=k*(1.32+Math.sin(t*1.86+i*73))
   if(i%17===0)star(px,py,size*1.8,i%2?'#ffe4b8':'#dbfaff')
   else if(px<W&&px+size>0)dot(px,py,size,i%3?'#fff5ddb0':'#a6eeffbc')
  }
  flush('#fff5ddb0','#a6eeffbc')
  for(let i=1;i<95;i++){
   const u=fract(i*.618+t*.0014),v=fract(i*i*.373)
   const size=k*(.85+.62*Math.sin(i+2*t))
   dot(W*u,H*(.46+.54*v),size,'#b8d7ff9a')
  }
  flush('#b8d7ff9a')
  if(!passing){
   const {mark,shown}=require('../celestial')
   mark(c,W*.46,H*.274,1,'银河系','MILKY WAY',shown(n,743,749,1.5),-16)
  }
  if(passing){
   const veil=c.createLinearGradient(0,H*.1,0,H*.48)
   veil.addColorStop(0,'#130c3800');veil.addColorStop(.49,'#12093799');veil.addColorStop(1,'#12093700')
   c.fillStyle=veil;c.fillRect(0,H*.1,W,H*.38)
  }
  const pair=span(n,744,747)*(1-span(n,753,756))
  if(pair&&!busy){
   const ax=W*.146,ay=H*.307,bx=W*.854,by=H*.334
   const bridge=span(n,747,750)*(1-span(n,752,754))
   for(let j=0;j<15;j++){
    const u=(j+1)/16,v=2*Math.abs(.5-u),q=span(bridge,1-v-.16,1-v+.01)
    if(!q||!bridge)continue
    const px=ax+(bx-ax)*u,py=ay+(by-ay)*u-Math.sin(u*Math.PI)*H*.032
    c.save();c.globalAlpha*=q*bridge
    c.translate(px,py-29*(1-q)+2.3*Math.sin(j+t*2))
    if(passing)c.scale(1.3,1.3)
    const flap=4.2*Math.sin(t*4+j*.65)-3
    c.beginPath();c.moveTo(-6*k,flap*k);c.quadraticCurveTo(-2*k,-3*k,0,1)
    c.quadraticCurveTo(2*k,-3*k,6*k,flap*k)
    c.strokeStyle='#4d235999';c.lineWidth=3.6*k;c.stroke()
    c.strokeStyle='#fff5ce';c.lineWidth=1.85*k;c.stroke()
    line(0,1,-1,5*k,'#ffdfa7',1.2*k)
    oval(0,1,1.1,1.7,'#fff9e2');c.restore()
   }
   beacon(ax,ay,'织女星','#81ccff',t,pair)
   beacon(bx,by,'牛郎星','#ffb269',t+1.4,pair)
  }
  c.restore()
 }
}
module.exports.strength=strength
