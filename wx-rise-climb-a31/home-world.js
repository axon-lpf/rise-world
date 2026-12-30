// The flight, the last landing and the collection share one little world.
// Local coordinates use a radius of 100, including the miniature in the album.
const art=require('./art')
const tau=Math.PI*2
const fract=v=>v-Math.floor(v)
const fade=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)}
const span=(n,a,b)=>b===a?Number(n>=a):fade((n-a)/(b-a))
const palettes=[
 ['#4be9dd','#3175c9','#9ce8a8','#219c86','#ff9666'],
 ['#6ae0ff','#4554bc','#ffe598','#df807a','#fc7866'],
 ['#9adfff','#4851ac','#f8abbf','#aa6eb9','#b78df9'],
 ['#72f4ce','#2371ae','#ecf99c','#4db698','#ffa554']
]
const colours=seed=>palettes[seed%palettes.length]

function makeWorld(c){
 const {oval,line,star}=art(c)
 function halo(x,y,r,col){
  const v=c.createRadialGradient(x,y,0,x,y,r)
  v.addColorStop(0,col);v.addColorStop(1,col.slice(0,7)+'00')
  c.fillStyle=v;c.fillRect(x-r,y-r,r*2,r*2)
 }
 function rim(radius,a,b,color,width){
  c.beginPath();c.arc(0,0,radius,a,b)
  c.lineWidth=width;c.strokeStyle=color;c.stroke()
 }
 function ring(front,t,strength,signal,tiny){
  if(!strength)return
  const a=front?0:Math.PI,b=a+Math.PI
  c.save();c.globalAlpha*=strength
  c.rotate(-.31)
  c.save();c.scale(1,.234)
  rim(148,a,b,'#85ffee37',31)
  rim(146,a,b,'#b2fff8a2',11)
  rim(131,a,b,'#f1ffffea',2.2)
  rim(152,a,b,'#fff1b7',3.6)
  rim(164,a,b,'#ffdd998a',1.8)
  c.restore()
  if(!tiny){
   for(let i=0;i<85;i++){
    const theta=fract(i*.618034+t*.018)*tau
    if((theta<Math.PI)!==front)continue
    const r=131+32*fract(i*i*.3435)
    const x=Math.cos(theta)*r,y=Math.sin(theta)*r*.234
    if(i%14===0)star(x,y,2.9+Math.sin(t*2+i),'#fff9e3')
    else oval(x,y,1,.85,i%2?'#ffffed':'#99f6f8')
   }
   if(signal>0)for(let i=0;i<12;i++){
    const angle=Math.PI*i/6+t*.14
    if((Math.sin(angle)>0)!==front)continue
    const x=Math.cos(angle)*151,y=Math.sin(angle)*35
    c.save();c.globalAlpha*=signal
    halo(x,y,18,'#ffad57ed');star(x,y,6+2*Math.sin(t*4+i),'#fffccb')
    c.restore()
   }
  }
  c.restore()
 }
 function globe(seed,n,t,tiny){
  const [a,b,land,coast]=colours(seed)
  const water=c.createLinearGradient(0,-100,0,100)
  water.addColorStop(0,seed?'#fffcd8':'#b3fffd');water.addColorStop(.23,seed?a:'#4295d8');water.addColorStop(.68,seed?b:'#263780');water.addColorStop(1,'#29205d')
  c.save();c.beginPath();c.arc(0,0,100,0,tau);c.clip()
  c.fillStyle=water;c.fillRect(-100,-100,200,200)
  const phase=(seed%137)+t*.041+(n-900)*.025
  const dusk=span(n,930,958)
  // Coastlines drift east, compressing as they approach either limb.
  const lights=[]
  // Before the first approach only the cloud cover is visible.
  for(let i=0;seed&&i<21;i++){
   const lon=phase+i*2.4,depth=Math.cos(lon)
   if(depth<-.21)continue
   const v=fract(seed*.237+i*.618),y=v*168-84
   const x=Math.sin(lon)*Math.sqrt(10000-y*y)
   const w=18+26*fract(i*.734+seed*.426),h=10+15*fract(i*.57)
   const scale=.20+.80*Math.max(0,depth)
   c.save();c.translate(x,y);c.rotate(-x*y*.00013-.19)
   c.globalAlpha*=span(depth,-.21,.04)
   c.scale(scale,1)
   c.beginPath()
   for(let j=0;j<32;j++){
    const a=tau*j/32,k=1+.23*Math.cos(a*3+i)+.19*Math.sin(a*5+seed)+.09*Math.sin(a*9)
    c.lineTo(w*k*Math.cos(a),h*k*Math.sin(a))
    if(dusk&&!tiny&&depth>0&&j%5===1&&i%3){
     const dx=w*k*Math.cos(a)*scale,dy=h*k*Math.sin(a),r=-x*y*.00013-.19
     lights.push([x+dx*Math.cos(r)-dy*Math.sin(r),y+dx*Math.sin(r)+dy*Math.cos(r)])
    }
   }
   c.closePath()
   c.lineWidth=5;c.strokeStyle='#affffc80';c.stroke()
   c.lineWidth=2.4;c.strokeStyle='#fff5ad';c.stroke()
   const hills=c.createLinearGradient(0,-h,4,h)
   hills.addColorStop(0,land);hills.addColorStop(1,coast)
   c.fillStyle=hills;c.fill()
   if(!tiny)for(let j=0;j<3;j++)oval(.53*w-j*7,-h*.17+Math.sin(j+i)*3,5,2.4,land+'83')
   c.restore()
  }
  if(!seed)for(let i=0;i<48;i++){
   const a=phase+i*2.4,y=-99+i*4.2
   const x=-15+Math.cos(a)*56
   c.beginPath()
   c.moveTo(x-72,y-9)
   c.bezierCurveTo(x,y+22,x-6,y-22,x+92,y-5)
   c.strokeStyle=['#85eeff1a','#e1d3ff1b','#48249732'][i%3]
   c.lineWidth=2+7*fract(i*.713);c.stroke()
  }
  for(let i=0;i<(tiny?6:17);i++){
   const y=-93+fract(i*.618)*184,x=Math.sin(phase*1.46+i*1.35)*80
   c.beginPath();c.moveTo(x-32,y)
   c.bezierCurveTo(x-17,y-12,x+9,y+5,x+42,y-6)
   c.strokeStyle=i%2?'#ffffffab':'#caffff6f';c.lineWidth=i%3?2:4.5;c.stroke()
  }
  const night=c.createRadialGradient(-62,-73,0,-60,-78,198)
  night.addColorStop(0,'#fffce7cb');night.addColorStop(.37,'#fff3c900')
  night.addColorStop(.65,seed?'#213e8e44':'#161d65a8');night.addColorStop(.91,'#100d4eea');night.addColorStop(1,'#3f4eac')
  c.fillStyle=night;c.fillRect(-100,-100,200,200)
  if(lights.length){
   c.save()
   const alpha=c.globalAlpha
   for(const [i,[x,y]] of lights.entries()){
    const k=span(x+y,-23,81)
    if(!k)continue
    c.globalAlpha=alpha*k*dusk
    if(i%3===1)halo(x,y,7,'#ffad47a1')
    oval(x,y,.92+.25*Math.cos(i+t*2),.88,'#fff6a5')
    oval(x-2,y+1.5,.58,.54,'#ffc584')
   }
   c.restore()
  }
  rim(98.8,0,tau,'#89f9ff86',3.3)
  rim(98.6,2.97,5.92,'#fff9d8',2.7)
  c.restore()
 }
 return function world(x,y,r,seed,n,t,signal=0,tiny=false,lights,pass=0,guide){
  const ringIn=.34*span(n,894,900)+.66*span(n,923,935),moon=span(n,908,920)
  c.save();c.translate(x,y);c.scale(r/100,r/100)
  halo(0,0,158,'#28e2ffbe')
  const angle=2.7+(n-920)*.049+t*.095
  function satellite(){
   const focus=guide?.weight||0
   const ax=Math.cos(angle)*132,ay=Math.sin(angle)*75+ax*.25
   const dx=ax*(1-focus)+(focus?(guide.x-x)*100/r*focus:0)
   const dy=ay*(1-focus)+(focus?(guide.y-y)*100/r*focus:0)
    const f=Math.sin(pass*Math.PI)**2,swirl=Math.sin(pass*2*Math.PI)
    const scale=moon*(1+3.8*f+1.36*focus*(1-f))
    c.save();c.translate(dx+(172-dx)*f-71*swirl*f,dy+(212-dy)*f+95*swirl*f);c.scale(scale,scale)
    halo(0,0,29,'#ffc470ab')
    const v=c.createRadialGradient(-6,-7,0,-6,-7,22)
    v.addColorStop(0,'#ffffdc');v.addColorStop(.56,'#ffc489');v.addColorStop(1,'#75468c')
    oval(0,0,12,12,v)
    if(pass||focus){
     c.save()
     c.beginPath();c.arc(0,0,12,0,tau);c.clip()
     c.globalAlpha*=Math.min(1,f*3+focus)
     oval(4,3,12,12,'#824884')
     oval(-3,-3,13.6,13.6,'#d6856d')
     oval(-5,-5,13.8,13.8,'#ffc681')
     oval(-6,-6,10,10,'#ffe19c')
     for(const [a,b,q] of [[2,1,2.6],[-6,-3,1.4],[5,-6,.9],[-3,5,1.7],[1,-5,.65],[3,6,.55],[-7,2,.6]]){
      const u=a+swirl*2
      oval(u,b+.4,q,q*.83,'#ffeaac9c')
      oval(u,b,q,q*.83,'#99486590')
      oval(u-.2,b+.3,q*.74,q*.43,'#ffce8c85')
     }
     rim(11.75,2.98,5.55,'#fffad2',.56)
     c.restore()
    }else {oval(3,1,3,2,'#9e678977');oval(-4,6,2,1.4,'#9e678967')}
    c.restore()
  }
  const behind=!(guide?.weight>.45)&&Math.sin(angle)<0&&(pass<.07||pass>.93)
  if(moon&&!tiny&&behind)satellite()
  ring(false,t,ringIn,signal,tiny)
  globe(seed,n,t,tiny)
  if(lights)lights()
  ring(true,t,ringIn,signal,tiny)
  if(moon&&!tiny&&!behind)satellite()
  c.restore()
 }
}
module.exports={makeWorld,fade,span,colours}
