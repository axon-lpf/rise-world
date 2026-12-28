// Small, independent illustrations. Replaying these never touches the live sky.
const art=require('./art')
const {byKey}=require('./journey')
const tau=2*Math.PI
const gold='#ffe49a',aqua='#8af9ec',cream='#fff9e3'
module.exports=function galleryArt(c,light){
 const {box,oval,line,star,poly}=art(c)
 const travel=require('./travel-art')(c)
 function gradient(x,y,w,h,...colors){
  const gr=c.createLinearGradient(x,y,x+w,y+h)
  colors.forEach((v,i)=>gr.addColorStop(i/(colors.length-1),v))
  return gr
 }
 function at(x,y,scale,draw){
  c.save();c.translate(x,y);c.scale(scale,scale);draw();c.restore()
 }
 function dust(w,h,t,count){
  for(let i=1;i<=count;i++){
   const x=w*(i*.618%1),y=h*(i*17.133%1)
   const k=.72+.28*Math.sin(t*1.7+i*5)
   if(i%9===0)star(x,y,3.4*k,i%2?gold:aqua)
   else{c.fillStyle=i%3?'#a1e3ff82':'#ffffffc4';c.fillRect(x,y,k*1.6,k*1.6)}
  }
 }
 function planet(x,y,s,t){
  at(x,y,s,()=>{
   c.rotate(-.31)
   oval(0,0,32,32,'#70eff512')
   oval(0,0,25,25,gradient(-10,-24,14,54,'#b4fff3','#46b9e6','#3355b9'))
   c.save()
   c.beginPath();c.arc(0,0,25,0,tau);c.clip()
   oval(-8,-12,20,3,'#eafff977');oval(15,7,25,5,'#2158b454')
   oval(-18,15,28,2,'#79c7f066')
   c.restore()
   c.beginPath();c.moveTo(-24,-4)
   c.bezierCurveTo(-88,-5,-1,24,39,3)
   c.bezierCurveTo(48,-3,31,-6,24,-5)
   c.strokeStyle='#ffdb95';c.lineWidth=2.3;c.stroke()
   star(33,6,4+Math.sin(t*2),cream);star(-34,-19,3,aqua)
   oval(40,-14,3.6,3.6,'#febd8a')
  })
 }
 function lock(x,y,s,color='#90acc7'){
  at(x,y,s,()=>{
   c.beginPath();c.arc(0,-2.5,4,Math.PI,tau)
   c.strokeStyle=color;c.lineWidth=1.9;c.stroke()
   box(-6,-2,12,9,2.5,color)
   oval(0,2,1.2,1.5,'#1c3652')
  })
 }
 function meteor(x,y,s,tint){
  at(x,y,s,()=>{
   poly([0,-2,54,-25,0,2],gradient(0,0,52,-25,tint,tint.slice(0,7)+'00'))
   star(0,0,5,cream)
  })
 }
 function aurora(t,w,h){
  const edge=u=>h*(.56+.17*Math.cos(7*u+t)+.065*Math.sin(12*u-t))
  const count=w<80?20:72
  for(let j=0;j<3;j++){
   const band=[]
   for(const side of [1,-1])for(let i=0;i<=count;i++){
    const u=side===1?i/count:1-i/count
    const y=edge(u)-j*h*.058
    band.push(u*w,side===1?y:y-h*(.26+.06*Math.sin(9*u+t)))
   }
   poly(band,gradient(0,0,w,0,'#7490ff45','#75f6da58','#72c4ee55','#89ffcd59'))
  }
  if(w<80)return
  const rim=gradient(0,0,w,0,'#abb5ff','#79fff2','#89a9ff','#88ffe4')
  c.beginPath()
  for(let i=0;i<=count;i++)c.lineTo(w*i/count,edge(i/count))
  c.lineWidth=1.4;c.strokeStyle=rim;c.stroke()
  for(let i=0;i<count;i++){
   const u=i/count,x=w*u,y=edge(u)
   c.fillStyle=gradient(x,0,0,y,'#85ffe600','#81d1fa11','#89ffed50')
   c.fillRect(x,0,1.3+Math.sin(i*.74+t),y)
  }
 }
 function halo(x,y,s,t,crown){
  at(x,y,s,()=>{
   c.rotate(-.28)
   for(const d of [-1,1]){
    c.save();c.rotate(d*.53);c.scale(1,.37)
    c.beginPath();c.arc(0,0,29,0,tau);c.lineWidth=2.5;c.strokeStyle=d===1?aqua:gold;c.stroke()
    const angle=t*d+1
    oval(29*Math.cos(angle),29*Math.sin(angle),2.8,7,cream)
    c.restore()
   }
   c.rotate(.28)
   if(crown)light.crown(0,0,1.44)
   else star(0,0,9+Math.sin(3*t),cream)
  })
 }
 function badge(id,x,y,r){
  if(byKey[id])return travel.badge(id,x,y,r)
  oval(x,y,r,r,gradient(x-r,y-r,2*r,2*r,'#467fae','#132253'))
  c.save();c.beginPath();c.arc(x,y,r,0,tau);c.clip()
  at(x,y,r/22,()=>{
   if(id==='crown')light.crown(0,0,1.27)
   if(id==='resonance')halo(0,0,.66,0,false)
   if(id==='aurora'){
    c.save();c.translate(-22,-18);aurora(2,44,39);c.restore()
    star(0,-6,4,cream)
   }
   if(id==='shower'){
    for(let i=0;i<3;i++)meteor(-12+6*i,-3+i*6,.76,aqua)
   }
   if(id==='tail'||id==='gold'){
    for(let i=0;i<3;i++)line(-15,13-i*4,7,-5-i*2,id==='gold'?gold:[aqua,'#bd97ff',gold][i],1.7)
    star(8,-7,8,cream)
   }
  })
  c.restore()
 }
 function scene(id,r,t){
  const {x,y,w,h}=r,high=h*.7
  c.save();c.translate(x,y)
  box(0,0,w,h,17,gradient(0,0,0,h,'#162456','#265488','#67c1c8'))
  c.clip()
  if(id==='aurora')aurora(t*.7,w,high*1.27)
  dust(w,high,t,54)
  if(byKey[id]){
   travel.replay(id,w,high,t)
  }else if(id==='shower'){
   for(let i=0;i<11;i++){
    const u=(t*(.28+i%3*.045)+i*.618)%1
    meteor(w*(1.15-u*1.4),high*((i%4)*.16-.34+u*.96),.7+i%3*.45,i%2?gold:aqua)
   }
  }else if(id==='resonance'||id==='crown'){
   halo(w*.5,high*.5,Math.min(w/105,high/54),t*1.4,id==='crown')
  }else if(id==='tail'||id==='gold'){
   // A single looping flight with the same live ribbon as a real jump.
   const power=(t*.31)%1
   const sample=age=>{
    const u=power+(age-.55)*1.18
    const angle=u*tau
    return {x:w*(.5+.365*Math.sin(angle)),y:high*(.51-.2*Math.sin(2*angle))}
   }
   const head=sample(.55)
   light.trail({phase:'air',time:t,combo:15,perfect:id==='gold'?3:0,auroraTail:id==='tail'},.55,sample,Math.min(1.4,high/80))
   star(head.x,head.y,10,cream)
  }else if(!id){
   at(w*.5,high*.5,high/110,()=>{
    const pts=[[-95,4],[-56,-13],[-23,0],[0,-24],[23,0],[0,24],[-23,0]]
    for(let i=1;i<pts.length;i++){
     const [a,b]=pts[i-1],[x,y]=pts[i]
     line(a,b,x,y,'#8fdfff88',1.3)
     star(x,y,i%2?4:3,aqua)
    }
    line(23,0,54,10,'#8fdfff88');line(54,10,86,-14,'#8fdfff88')
    star(54,10,3,aqua);star(86,-14,4,gold)
    lock(0,0,1.35,cream)
   })
  }
  for(let i=0;i<2;i++){
   const pts=[0,h]
   for(let j=0;j<=24;j++){
    const up=.075*Math.cos(j*.61+i)+.048*Math.cos(j*1.9)
    pts.push(j*w/24,high*(.93+i*.1+up))
   }
   poly([...pts,w,h],i?'#0d2648':'#355581')
  }
  box(0,high*.66,w,h-high*.66,0,gradient(0,high*.66,0,h-high*.66,'#0a203c00','#0a203c','#0a203c'))
  c.restore()
 }
 return {gradient,planet,dust,lock,badge,scene}
}
