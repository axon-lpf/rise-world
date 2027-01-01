// Sky scenes for the A5 route. All textures are local copies of the original
// wx-rise-world assets, with procedural fallbacks for offline QA canvases.
const {cap}=require('./route')
const journey=require('./journey')
const rock=require('./asteroid')
const {mark,shown}=require('./celestial')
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
 const ice=require('./ice-sky')(c)
 const craft=require('./travel-art')(c)
 const horizon=Math.min(W/390,H/805)
 const quiet=g=>g?.phase ? .78+.22*require('./skymood').focus(g) : 1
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
  c.beginPath()
  for(let i=1;i<=118;i++){
   if(i%13===0)continue
   const base=((i*61.8034)%100)/100
   // Drift at different speeds by depth; a tiny per-frame move stays smooth
   // but crosses the screen during a normal play session.
   const x=W*((base+t*(.0032+(i%5)*.00135))%1)
   const y=H*((i*i*1.173+i*37.67)%78)/100
   const size=k*(1+.36*Math.sin(i+t*1.6))
   c.moveTo(x+size,y);c.arc(x,y,size,0,Math.PI*2)
  }
  c.fillStyle='#daefffd9';c.fill()
  for(let i=13;i<=118;i+=13){
   const x=W*(((i*61.8034)%100/100+t*(.0032+(i%5)*.00135))%1)
   star(x,H*((i*i*1.173+i*37.67)%78)/100,k*(1+.36*Math.sin(i+t*1.6))*3,'#ffedbe')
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
  const local=game?.daylight!=null&&n<52
  const aerial=local||game?.city>=1&&game.city<=8
  const dawn=aerial?ease((n-43)/9):ease((n-20)/10),climb=ease((n-30)/22),up=ease((n-30)/30)
  const space=ease((n-64)/35)
  if(climb>0){
   c.save()
   if(aerial){
    // A cloud front crosses the picture from the top, revealing sky behind it.
    const edge=(n-32)/20*1.54
    const stop=p=>Math.round(255*ease((edge-p)/.54)).toString(16).padStart(2,'0')
    wash([[0,'#193b9e'],[.32,'#45b7ef'],[.56,'#ffebae'],[.78,'#ffbf92'],[1,'#87bee8']].map(([p,col])=>[p,col+stop(p)]))
   }else{
   c.globalAlpha=climb
   wash([[0,'#193b9e'],[.32,'#45b7ef'],[.56,'#ffebae'],[.78,'#ffbf92'],[1,'#87bee8']])
   }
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
  const edge=H*(.58-(aerial?.79*(1-ease((n-37)/15)):0)+.12*ease((n-44)/20)+.31*space)
  const strength=(aerial?ease((n-39)/13):ease((n-40)/12))*(1-space)*cloudStrength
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
  mark(c,W*.28,y-r,-1,'地球','EARTH',shown(n,82,99,4),-22)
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
 const comet=(n,t,game)=>{
  const near=ease((n-321)/39),out=ease((n-360)/20)
  const x=W*(.16+.32*near+.64*out+.016*Math.sin(t*.34))
  const y=H*(.24+.063*near-.089*ease((n-360)/10))+.01*H*Math.sin(t*.43)+Math.max(0,650-H)*.12*near
  const r=horizon*(.19+.94*near-.84*out)
  c.save()
  c.globalAlpha=ease((n-316)/7)*(.33+.67*near)*(1-out)*quiet(game)
  c.translate(x,y);c.rotate(.12-out*.26);c.scale(r,r);ice.comet(t)
  c.restore()
  mark(c,x-4,y-5,-1,'双尾彗星','',shown(n,352,366,4),-28)
 }
 const iceMoon=(n,t,game)=>{
  const p=ease((n-451)/19),x=W*(.23+.37*p),y=H*(.33+.01*Math.sin(t*.42)),r=horizon*(27+31*p)
  const alpha=ease((n-451)/10)*(1-ease((n-468)/8))
  texture(images.enceladus,x,y,r,()=>oval(x,y,r,r,'#dbeaff'),alpha)
  c.save();c.globalAlpha=alpha*quiet(game)
  c.translate(x,y)
  ice.jets(t,r)
  c.restore()
  mark(c,x+r*.85,y+r*.37,1,'土卫二','ENCELADUS',shown(n,454,470,4),15)
 }
 const aurora=(n,t)=>{
  const p=ease((n-500)/20),fade=(.24+.76*p)*ease((n-499)/4)*(1-ease((n-541)/25))
  // Ribbons are highest over the landing lane. Keep the lower sky clear.
  c.save()
  for(let i=0;i<2;i++){
   const tint=i?'#64ffce':'#ac89ff',h=H*(.248+.066*i),a=t*.54+i*2
   const edge=u=>h+H*(.036*Math.sin(u*5+a*.67)+.019*Math.sin(u*9+a)-.042*(u-.5))
   const gradient=c.createLinearGradient(0,h-.146*H,0,h+.03*H)
   gradient.addColorStop(0,tint+'00');gradient.addColorStop(.68,tint+'62');gradient.addColorStop(1,tint+'c8')
   c.globalAlpha=fade*.67
   c.beginPath();c.moveTo(0,edge(0))
   for(let j=1;j<=64;j++)c.lineTo(W*j/64,edge(j/64))
   c.strokeStyle=tint+'18';c.lineWidth=10*k;c.stroke()
   c.strokeStyle=tint+'94';c.lineWidth=1.4*k;c.stroke()
   c.lineTo(W,h-.15*H);c.lineTo(0,h-.15*H);c.closePath();c.fillStyle=gradient;c.fill()
   for(let j=0;j<70;j++){
    const x=W*j/69,y=edge(j/69),height=H*(.05+.086*Math.sin(j*.13+a)**2)
    c.globalAlpha=fade*(.04+.22*Math.sin(j*2.41+a)**2)
    line(x,y,x+W*.035,y-height,gradient,4*k)
   }
  }
  c.restore()
 }
 const miranda=(n,t)=>{
  const p=cap((n-534)/15),weight=ease((n-534)/6)*(1-ease((n-541)/8))
  const y=Math.max(H*(.316-.024*p),(screen.safe||0)+150+24*horizon)
  c.save()
  c.globalAlpha=weight
  c.translate(W*.5,Math.min(y,H*.34));c.scale(W/390,horizon)
  ice.cliff(t,p)
  c.restore()
  mark(c,W*.39,Math.min(y,H*.34),-1,'天卫五','MIRANDA',weight,-16)
 }
 const probe=(n,t,game)=>{
  const p=ease((n-546)/33),pulse=(t*.59)%1
  const x=W*(.05+.94*p),y=H*(.25+.079*Math.sin(Math.PI*p)+.009*Math.sin(t*.78))
  const r=horizon*(.26+.66*Math.sin(Math.PI*p))
  c.save()
  c.globalAlpha=ease((n-546)/9)*(1-ease((n-567)/12))*quiet(game)
  c.translate(x,y);c.rotate(.19-.47*p);c.scale(r,r)
  craft.probe(t)
  c.rotate(.43*Math.sin(t*1.6))
  c.globalAlpha*=.8*Math.sin(Math.PI*pulse)
  c.beginPath();c.arc(0,-35,5+18*pulse,-2.17,-.97)
  c.strokeStyle='#8bf5ff';c.lineWidth=1.5;c.stroke()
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
    const cool=game?.daylight===3?1-ease((n-30)/19):0
    const fill=c.createLinearGradient(0,y-w*.29,0,y+w*.18)
    fill.addColorStop(0,'#fffffc');fill.addColorStop(.53,n<32?'#fffef1':'#fff2d6');fill.addColorStop(1,'#c7e6fb00')
    c.save();c.globalAlpha=(1-.78*cool)*(near?.81:.44)*ease(f*6)*ease((1-f)*5)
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
   const placement=require('./spaceway/jupiter').placement(game,n,W,H)
   const exit=placement?0:ease((n-314)/14)
   c.save();c.translate(0,H*.59*exit);c.globalAlpha=placement?.opacity??1-exit
   if(c.globalAlpha>0)jovian(c,W,H,images,1,t,(n-300)/20,placement)
   c.restore()
  }
  else if(n>=268&&n<300)jupiter(n,t)
  if(n>=300&&n<382&&game&&!game.sprint&&!game.daily){
   const flyby=require('./spaceway/jupiter')
   const j=game.jump,p=j?.pass
   const show=game.n>300?1:p?ease((j.age/j.t*p.total-p.end)/.5):0
   if(show&&flyby.mode!=='off'){
    const u=ease((n-301)/69),v=ease((n-370)/29)
    c.save();c.globalAlpha=show
    const a=flyby.mode==='wake'?1-ease((n-310)/15):0
    require('./spaceway/ring-sky').saturn(c,W*(.813-.123*u-.17*v-.042*a),H*(.22+.125*u-.045*v+.026*a),W*(.026+.010*u+.16*v+.022*a),.37,-.34,t)
    c.restore()
   }
  }
  if(n>312&&n<350)require('./jovian-moons')(c,W,H,n,t)
  if(n>=316&&n<380)comet(n,t,game)
  if(n>=368&&n<458)rings(n,t,null,ease((n-368)/14)*(1-ease((n-450)/8)))
  if(n>451&&n<476)iceMoon(n,t,game)
  if(n>=468&&n<526)require('./spaceway/uranus').sky(c,W,H,images.uranus,n,t,game)
  if(n>=499&&n<566)aurora(n,t)
  if(n>534&&n<549)miranda(n,t)
  if(n>=552)outer(n,t,null,ease((n-552)/28))
  if(n>546&&n<579)probe(n,t,game)
 }
}
module.exports.earthPlacement=earthPlacement
