// Sky scenes for the A5 route. All textures are local copies of the original
// wx-rise-world assets, with procedural fallbacks for offline QA canvases.
const {cap}=require('./route')
const journey=require('./journey')
const rock=require('./asteroid')
const {jovian}=require('./spaceway/belt-sky')
const ease=x=>{x=cap(x);return x*x*(3-2*x)}
function earthPlacement(n,W,H){
 const progress=ease((n-72)/48)
 const r=W*(3.5-2.48*progress)
 return {r,x:W*.54,y:H*(.91-.255*progress)+r}
}

module.exports=function sky(c,W,H,images={},screen={W,H}){
 const {oval,star,line}=require('./art')(c)
 const rings=require('./spaceway/ring-sky')(c,W,H,images)
 const outer=require('./spaceway/outer-sky')(c,W,H,images)
 const home=require('./spaceway/home-sky')(c,screen,outer)
 const wonder=require('./wonder').make(c,W,H)
 const k=W/390
 const texture=(img,x,y,r,fallback,alpha=1)=>{
  c.save();c.globalAlpha=alpha
  if(img&&img.complete&&img.width){
   c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.clip()
   const s=r*1.044
   c.drawImage(img,x-s,y-s,s*2,s*2)
  }else fallback()
  c.restore()
 }
 const wash=colors=>{
  const g=c.createLinearGradient(0,0,0,H)
  for(const [p,color] of colors)g.addColorStop(p,color)
  c.fillStyle=g;c.fillRect(0,0,W,H)
 }
 const stars=(t,alpha=1)=>{
  c.save();c.globalAlpha=alpha
  for(let i=1;i<=118;i++){
   const base=((i*61.8034)%100)/100
   // Drift at different speeds by depth; a tiny per-frame move stays smooth
   // but crosses the screen during a normal play session.
   const x=W*((base+t*(.0032+(i%5)*.00135))%1)
   const y=H*((i*i*1.173+i*37.67)%78)/100
   const size=k*(1+.36*Math.sin(i+t*1.6))
   if(i%13===0)star(x,y,size*3,'#ffedbe')
   else oval(x,y,size,size,'#daefffd9')
  }
  c.restore()
 }
 const deepMotion=(t,flying,alpha)=>{
  // Keep each object on the same path when flight begins. Acceleration belongs
  // in its trail length, so a takeoff cannot reposition the background.
  const speed=1
  const flightGain=flying?1.35:1
  c.save();c.globalAlpha=alpha*(flying?.72:.32)
  for(let i=0;i<24;i++){
   const u=(i*.173+t*(.018+(i%4)*.006)*speed)%1
   const x=W*(.5+(u-.5)*1.9)
   const y=H*(.12+((i*37)%72)/100)
   const len=k*(4+i%5*3)*(.65+u)*flightGain
   line(x,y,x-len,y+len*.12,'#d9f6ff',i%5===0?1.8:1)
  }
  c.restore()
 }
 // Each bank has one connected edge, so overlapping wisps don't show
 // circles or seams when the clouds thin out near the edge of space.
 const cloudBank=(row,y,t,color,shadow,alpha)=>{
  if(alpha<=0)return
  const span=W*(.32+row*.064),height=span*(.15+row*.016)
  const offset=((t*(6+row*4)*k+row*124*k)%(span*4))-span*4
  const top=i=>y+height*(.42*Math.sin(i*Math.PI/2+row)+.13*Math.sin(t*.55+i*Math.PI+row))
  c.save();c.globalAlpha=alpha
  c.beginPath();c.moveTo(offset,top(0))
  for(let i=0;offset+span*i<W;i++){
   const x=offset+span*i,v=top(i),h=height*(1+.26*Math.cos(i*Math.PI/2+row))
   c.bezierCurveTo(x+.07*span,v-h*.47,x+.19*span,v-h*.56,x+.3*span,v-h*.41)
   c.bezierCurveTo(x+.34*span,v-h*1.2,x+.61*span,v-h*1.3,x+.7*span,v-h*.47)
   c.bezierCurveTo(x+.83*span,v-h*.68,x+.94*span,top(i+1)-h*.3,x+span,top(i+1))
  }
  c.lineTo(W,H+height);c.lineTo(offset,H+height);c.closePath()
  const fill=c.createLinearGradient(0,y-height*1.2,0,y+height*1.8)
  fill.addColorStop(0,color);fill.addColorStop(.38,shadow);fill.addColorStop(1,'#79b6dc')
  c.fillStyle=fill;c.fill()
  c.strokeStyle='#fff9db88';c.lineWidth=1.6*k;c.stroke()
  c.restore()
 }
 const clouds=(n,t,cloudStrength,trip,game)=>{
  const dawn=ease((n-20)/10),climb=ease((n-30)/22),up=ease((n-30)/30)
  const space=ease((n-64)/35)
  if(climb>0){
   c.save();c.globalAlpha=climb
   wash([[0,'#193b9e'],[.32,'#45b7ef'],[.56,'#ffebae'],[.78,'#ffbf92'],[1,'#87bee8']])
   c.restore()
  }
  if(space>0){
   c.save();c.globalAlpha=space*.95
   wash([[0,'#030a22'],[.49,'#0b2450'],[1,'#358aca']])
   c.restore()
   stars(t,space*.8)
  }
  const x=W*(.57-.10*up),y=H*(.55-.105*up+.048*space),r=36*k
  const eclipse=game?.wonder?.step===90?require('./wonder').age(game):-1
  c.save();c.globalAlpha=dawn*(1-space*.85)*cloudStrength*(1-ease(eclipse/.32)*ease((8.6-eclipse)/.64))
  const sun=c.createRadialGradient(x,y,5,x,y,W*.45)
  sun.addColorStop(0,'#ffffdc');sun.addColorStop(.34,'#fff2a89a');sun.addColorStop(1,'#ffba6500')
  c.fillStyle=sun;c.fillRect(0,0,W,H)
  oval(x,y,r,r,'#fffbd4')
  if(trip?.id==='sunHalo'){
   const phase=(t-trip.start)/journey.length
   c.globalAlpha*=ease(phase*5)*ease((1-phase)*5)
   const halo=r*(2.1+.14*Math.sin(Math.PI*phase))
   for(const [i,col] of ['#ff8e65bb','#fff39ecc','#93ffebb0','#e5e2ff91'].entries()){
    c.beginPath();c.arc(x,y,halo+i*4*k,0,2*Math.PI)
    c.lineWidth=4.3*k;c.strokeStyle=col;c.stroke()
   }
   for(let i=0;i<14;i++){
    const a=t*.26+i*.449
    star(x+Math.cos(a)*(halo+5*k),y+Math.sin(a)*(halo+5*k),(4+2*Math.sin(t*3+i))*k,'#ffffe8')
   }
  }
  c.restore()
  const edge=H*(.58+.12*ease((n-44)/20)+.31*space)
  const strength=ease((n-40)/12)*(1-space)*cloudStrength
  cloudBank(0,edge,t,'#fff8d5','#ffd9ad',strength*.88)
  cloudBank(1,edge+H*.062,t,'#fffbe8','#ffe6c9',strength)
  cloudBank(2,edge+H*.137,t,'#fff6da','#c9e5f4',strength)
  cloudBank(3,edge+H*.23,t,'#f1fcff','#a3d6ee',strength)
 }
 const earth=(n,t,alpha=1)=>{
  const {r,x,y}=earthPlacement(n,W,H)
  c.save();c.globalAlpha=alpha
  for(const [d,color] of [[24,'#46cfff26'],[10,'#70dcff66'],[4,'#c6faff'],[0,'#1485bf']])oval(x,y,r+d*k,r+d*k,color)
  texture(images.earth,x,y,r,()=>oval(x,y,r,r,'#1485bf'),alpha)
  c.restore()
 }
 const moon=(n,t)=>{
  const p=ease((n-104)/28),x=W*(.74-.24*p),y=H*(.26+.13*p),r=W*(.17+.035*p)
  const glow=c.createRadialGradient(x,y,r*.5,x,y,r*1.8)
  glow.addColorStop(0,'#fff7d98a');glow.addColorStop(1,'#b4d4ff00')
  c.fillStyle=glow;c.fillRect(x-r*2,y-r*2,r*4,r*4)
  texture(images.moon,x,y,r,()=>{
   oval(x,y,r,r,'#d7d7d0')
   for(let i=0;i<7;i++)oval(x-r*.45+i*r*.17,y-r*.2+Math.sin(i)*r*.28,r*.08,r*.05,'#9699a0')
  },ease((n-108)/12))
 }
 const voyage=require('./spaceway/voyage')(c,W,H,images)
 const asteroid=(n,t)=>{
  const p=ease((n-226)/30),cy=H*(.5+.08*p)
  const belt=1-ease((n-252)/8)
  c.save();c.globalAlpha=(.45+.5*p)*(1-belt)
  if(belt<1)for(let i=0;i<38;i++){
   const u=(i*47.7+t*(16+i%4)*2)%460-35
   const y=cy+(i%7-3)*18+Math.sin(t*1.7+i)*7
   const r=k*(2+i%5)
   oval(u*k,y,r,r,'#d9e6f2b8')
  }
  c.restore()
  if(!belt)return
  const entry=ease((n-226)/8)*belt
  c.save()
  for(let i=0;i<38;i++){
   const near=i>=27
   const depth=near?.8+(i%4)*.12:.14+(i%5)*.096
   const u=(i*.38197+t*(.017+.046*depth)+.16*p)%1
   const x=W*(u*1.24-.12)
   const y=H*(.56+.17*depth+.21*(.5-u)+.056*Math.sin(i*2.71+t*.38))
   const size=k*(1.6+12*depth*depth)
   c.globalAlpha=entry*(near?.91:.52)
   rock(c,x,y,size,i*2.71+t*(i%2?-.24:.34))
  }
  c.restore()
 }
 const jupiter=(n,t)=>{
  const p=ease((n-268)/52),x=W*.55,y=H*(.76-.04*p),r=W*(.28+.22*p)
  const glow=c.createRadialGradient(x,y,r*.6,x,y,r*1.35)
  glow.addColorStop(0,'#ffd9a84f');glow.addColorStop(1,'#6ca8ff00')
  c.fillStyle=glow;c.fillRect(x-r*1.5,y-r*1.5,r*3,r*3)
  texture(images.jupiter,x,y,r,()=>{
   oval(x,y,r,r,'#c68a62')
   for(let i=-3;i<=3;i++)oval(x,y+i*r*.2,r*.92,r*.045,i%2?'#f3d3a5':'#925e50')
  },ease((n-276)/24))
  if(n>=280){
   c.save();c.globalAlpha=ease((n-280)/20)
   oval(x-r*.25,y+r*.12,r*.16,r*.055,'#d87858')
   c.restore()
  }
 }
 const comet=(n,t)=>{
  const p=ease((n-316)/54),x=W*(.12+.72*((t*.08)%1)),y=H*(.18+.32*p+Math.sin(t)*.04)
  c.save();c.globalAlpha=ease((n-316)/7)*(.28+.68*ease((n-320)/30))*(1-ease((n-372)/10))
  for(let i=0;i<2;i++){
   line(x-i*28*k,y-i*10*k,x-86*k-i*28*k,y-28*k-i*10*k,'#fff2c5',3-i)
   star(x-i*28*k,y-i*10*k,7-i*2,'#fff9d7')
  }
  c.restore()
 }
 const iceMoon=(n,t)=>{
  const p=ease((n-451)/19),x=W*(.23+.37*p),y=H*(.37+.035*Math.sin(t*.42)),r=W*(.07+.08*p)
  const alpha=ease((n-451)/10)*(1-ease((n-468)/8))
  texture(images.enceladus,x,y,r,()=>oval(x,y,r,r,'#dbeaff'),alpha)
  c.save();c.globalAlpha=.6*alpha
  for(let i=0;i<5;i++)line(x-r*1.7+i*5*k,y+r*1.4,x-r*.5+i*5*k,y+r*.35,'#bce7ff',1.3)
  c.restore()
 }
 const uranus=(n,t)=>{
  const p=ease((n-468)/32),leave=ease((n-501)/25)
  const x=W*(.66-.1*p-.34*leave),y=H*(.43+.06*p+.29*leave),r=W*(.14+.15*p-.24*leave)
  c.save();c.globalAlpha=ease((n-470)/15)*(1-leave);c.translate(x,y);c.rotate(.18);oval(0,0,r*1.8,r*.16,'#a6ebf47a');c.restore()
  texture(images.uranus,x,y,r,()=>oval(x,y,r,r,'#72cfd0'),ease((n-472)/18)*(1-leave))
 }
 const aurora=(n,t)=>{
  const p=ease((n-508)/35)
  c.save();c.globalAlpha=ease((n-508)/7)*(.25+.6*p)*(1-ease((n-553)/13))
  for(let i=0;i<5;i++){
   c.beginPath();c.strokeStyle=i%2?'#73f5dd':'#b28cff';c.lineWidth=3*k
   c.moveTo(W*(.05+i*.18),H*(.45+i*.03))
   c.quadraticCurveTo(W*(.3+i*.1),H*(.22+.05*Math.sin(t+i)),W*(.7+i*.04),H*(.42+i*.03))
   c.stroke()
  }
  c.restore()
 }
 const probe=(n,t,game)=>{
  const p=ease((n-534)/42),x=W*(.15+.65*((t*.06)%1)),y=H*(.22+.22*p)
  c.save();c.globalAlpha=(.35+.55*p)*(game?require('./skymood').focus(game):1)
  line(x-24*k,y,x+24*k,y,'#e9d28b',2);line(x,y-10*k,x,y+10*k,'#e9d28b',2);oval(x,y,6*k,4*k,'#ffd479')
  c.restore()
 }
 return function draw(n,t,age,flying=false,cloudStrength=1,game){
  if(n>=382&&n<=450)return rings(n,t)
  if(n>=780)return home(n,t,null,game)
  if(n>=580)return outer(n,t,null,1,game&&!(n>649&&n<651)&&journey.active(game))
  if(n<100){
   clouds(n,t,cloudStrength,game&&journey.active(game),game)
   // Height drives vertical parallax. Wind only affects horizontal drift.
   if(n<65)for(let i=0;i<26;i++){
    const near=i%3===0,w=W*(near?.32:.18)*(1+.28*Math.sin(i*11))
    const f=(n-(14+i*1.29))/(near?11:17)
    if(f<0||f>1)continue
    const y=H*(1.38*f-.19),x=W*(.5+.47*Math.sin(i*21+1)+.08*Math.sin(t*.22+i))
    const fill=c.createLinearGradient(0,y-w*.29,0,y+w*.18)
    fill.addColorStop(0,'#fffffc');fill.addColorStop(.53,n<32?'#fffef1':'#fff2d6');fill.addColorStop(1,'#c7e6fb00')
    c.save();c.globalAlpha=(near?.81:.44)*ease(f*6)*ease((1-f)*5)
    c.fillStyle=fill;c.beginPath()
    for(let j=-3;j<=3;j++){
     const r=w*(.17+.09*Math.cos(i*12+j*5)**2)
     const a=x+w*j*.22,b=y+w*(.04*Math.abs(j)-.06*Math.sin(i+j*4))
     c.moveTo(a+r,b);c.arc(a,b,r,0,Math.PI*2)
    }
    c.fill();c.restore()
   }
   wonder(game,n)
   if(n>74)earth(n,t,ease((n-74)/14))
   return
  }
  const inOrbit=n>=188&&n<240
  if(inOrbit)voyage(n,t)
  const beyond=inOrbit?ease((n-222)/18):1
  if(beyond){
   c.save();c.globalAlpha=beyond
   wash([[0,'#040b22'],[.45,'#102352'],[.67,'#1464a4'],[1,'#224e91']])
   c.restore()
   stars(t,beyond)
   deepMotion(t,flying,beyond)
  }
  if(n<120)earth(n,t)
  if(n>=108&&n<175)moon(n,t)
  if(n>=226&&n<282)asteroid(n,t)
  if(n>=300&&n<328){
   const exit=ease((n-314)/14)
   c.save();c.translate(0,H*.59*exit);c.globalAlpha=1-exit
   jovian(c,W,H,images,1,t,(n-300)/20)
   c.restore()
  }
  else if(n>=268&&n<300)jupiter(n,t)
  if(n>=316&&n<382)comet(n,t)
  if(n>=368&&n<462)rings(n,t,null,ease((n-368)/14)*(1-ease((n-450)/12)))
  if(n>451&&n<476)iceMoon(n,t)
  if(n>=468&&n<526)uranus(n,t)
  if(n>=508&&n<566)aurora(n,t)
  if(n>=534&&n<580)probe(n,t,game)
  if(n>=552)outer(n,t,null,ease((n-552)/28))
 }
}
module.exports.earthPlacement=earthPlacement
