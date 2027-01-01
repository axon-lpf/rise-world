// The bamboo grove is drawn from back to front. The panda lives in the
// foreground below the jump line, never on a third apparent landing target.
module.exports=function(c,W,H,inset){
 const {height}=require('./city-height')
 const view=require('./roofscape')(c,W,H,require('./brooks'))
 const {line,box,poly,oval,cloud}=require('./art')(c)
 const k=Math.min(W/390,H/770),dark='#103f41'
 const frac=v=>v-Math.floor(v)
 const rect=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)}
 function wash(y,h,...colors){
  const gr=c.createLinearGradient(0,y,0,y+h)
  colors.forEach((v,i)=>gr.addColorStop(i/(colors.length-1),v));return gr
 }
 function leaf(x,y,size,angle,col){
  c.save();c.translate(x,y);c.rotate(angle)
  c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(size*.57,-size*.24,size,0)
  c.quadraticCurveTo(size*.44,size*.16,0,0);c.fillStyle=col;c.fill()
  c.restore()
 }
 function leaves(x,y,s,dir,t,tint){
  c.save();c.translate(x,y);c.scale(dir*s,s)
  c.rotate(Math.sin(t*1.9+.1*x)*.072)
  line(0,0,36,-11,tint,1.8)
  for(let i=0;i<6;i++)leaf(8+i*5,-3-i*1.6,23+8*Math.sin(i),i%2?.13*i:-.85+.14*i,tint)
  c.restore()
 }
 // All fronds bend as a unit. Build the eight local outlines once and
 // paint them as one path, keeping the branch motion on the parent transform.
 const blades=Array.from({length:8},(_,i)=>{
  const u=(2+i)/10,x=-44*u-8*u*u,y=-38*u+34*u*u
  const size=24+9*Math.sin(1.83*i),angle=Math.PI+(i%2?.72:-.33)-.64*u
  const a=size*Math.cos(angle),b=size*Math.sin(angle)
  return [x,y,x+.57*a+.24*b,y+.57*b-.24*a,x+a,y+b,x+.44*a-.16*b,y+.44*b+.16*a]
 })
 function frond(x,y,s,angle,t,col){
  c.save();c.translate(x,y);c.rotate(angle+.048*Math.sin(t*1.7+x));c.scale(s,s)
  c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-22,-19,-52,-4)
  c.lineWidth=1.6;c.strokeStyle=col;c.stroke()
  c.beginPath()
  for(const p of blades){
   c.moveTo(p[0],p[1])
   c.quadraticCurveTo(p[2],p[3],p[4],p[5])
   c.quadraticCurveTo(p[6],p[7],p[0],p[1])
  }
  c.fillStyle=col;c.fill()
  c.restore()
 }
 function grove(t,y,pass){
  // The canopy is a foreground landmark. Let its tips pass below the frame.
  const half=W/(2*k),foot=(H-y)/k,edge=foot-pass/k
  for(const d of [-1,1]){
   c.save();c.scale(d,1)
   for(let j=0;j<3;j++){
    const x=half-[25,2,39][j]+4*Math.sin(j+d)
    const lean=[29,-13,80][j]+6*d
    const color=['#176b61','#388255','#349062'][j]
    const stem=z=>x+lean*(foot-z)/830
    line(x,foot+3,stem(-y/k),-y/k-3,color,8-j)
    line(x-2,foot+3,stem(-y/k)-2,-y/k-3,'#a6d965a1',1.8)
    const top=-y/k
    frond(stem(top),top,.87,.66,t,'#449954')
    frond(stem(top),top+8,.82,.05,t,'#78b955')
    for(let b=92+17*j+17*d;b> -y/k-40;b-=93+7*j){
     const a=stem(b)
     if(a>half+80||b>edge+82)continue
     line(a-4,b,a+4,b,'#104b46',3)
     line(a-4,b-1.5,a+4,b-1.5,'#9ecf76',1.2)
     // Taper leaves near the landing corridor without popping at a new level.
     const canopy=Math.max(0,Math.min(1,(-b-y/k*.58)/84))
     const shore=Math.max(0,Math.min(1,(b+78)/95))
     const size=.32+.62*canopy+.24*shore
     if(a<half+size*80)frond(a,b,size,-.3+.62*Math.cos(b*.051+j),t,j?'#308758':'#23865c')
     const tuft=.68*canopy+.42*shore
     if(tuft>.02&&a<half+tuft*80)frond(a,b,tuft,.57,t,'#7abd53')
    }
   }
   if(pass<94*k)for(let i=0;i<7;i++){
    const a=half-i*11,b=foot+20+i*1.5-40*Math.exp(-i*.4)
    oval(a,b,22,23,'#174c50');oval(a,b-4,19,16,'#237461')
    frond(a,b-9,.58,.6+Math.sin(i)*.66,t,i%2?'#6bb44e':'#3d9a54')
   }
   c.restore()
  }
 }
 const panda=require('./resting-panda')(c)
 function scene(g,level){
  const t=g.time,h=height(level),p=h*.16
  const raftY=H-Math.max(inset,10)-Math.max(86,89*k+14)
  const bank=Math.min(H*.785,raftY-50*k),y=bank+H*.244*h
  rect(0,0,W,H,wash(0,y,'#247eb2','#58c6cf','#daf5c0','#fff6b7'))
  c.save();c.translate(W/2,y);c.scale(k,k)
  const x=-74+20*p
  oval(x,-249,45,45,'#fffbbd4a');oval(x,-249,32,32,'#fffaca')
  for(let i=0;i<7;i++){
   const a=frac(i*.397+t*.008)*640-320
   cloud(a,-333+23*i,.72,'#fffde984')
  }
  c.restore()
  view(level,t)
  const pass=H*1.93*h
  if(pass<H+110*k){
   c.save();c.translate(W/2,bank+pass);c.scale(k,k)
   grove(t,bank,pass)
   c.restore()
  }
  c.save();c.globalAlpha*=1-h
  for(let i=0;i<11;i++){
   const a=frac(i*.729+t*.048+h*.92)
   leaf(W*frac(i*.78+a*.18)+24*Math.sin(t+i),a*H,11*k,Math.sin(t+i)*2.9,'#ffdf96c5')
  }
  c.restore()
  const scale=Math.min(W/390,(H-24)/790)
  if(raftY+.398*H*h>H+82*scale)return
  const age=Math.max(0,t-(g.landed??-10))
  const happy=g.reward?.perfect&&g.n%3===0?Math.min(1,age/.14)*Math.max(0,1-age/1.1):0
  c.save()
  const sway=-98+20*Math.sin(t*.29)+3*Math.cos(t*2.76)
  c.translate(W/2+sway*scale,raftY+.398*H*h+1.6*Math.sin(t*2.2)*scale)
  c.rotate(.021*Math.sin(t*2.76-.8))
  c.scale(1-.18*h,1-.18*h)
  const size=.66*Math.min(.94,(H*.35/scale-105)/121)*scale
  c.scale(size,size)
  oval(0,14,90,9,'#16465685')
  for(let i=0;i<4;i++){
   const r=64+i*5
   box(-r,-5+i*5,2*r,7,3,dark);box(-r+2,-4+i*5,2*r-4,4,2,i%2?'#dfa244':'#f5c264')
   for(const d of [-1,1])rect(d*49-4,-5+i*5,7,6,'#875231')
  }
  for(let i=0;i<4;i++){
   const a=20*Math.cos(i+t*1.8)
   line(a-70,18+i*4,a+56,18+i*4,'#d3fff4a5',1.3)
  }
  for(const d of [-1,1]){
   leaves(d*40,4,.8,d,t,'#3c963f')
   for(let j=0;j<4;j++)oval(d*(47+7*j),j-1,4,4,j%2?'#fba8a1':'#fff3a6')
  }
  c.translate(-7,0);c.scale(1.62,1.62)
  panda(t,happy)
  c.restore()
 }
 return {scene}
}
