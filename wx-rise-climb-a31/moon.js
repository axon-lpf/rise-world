// Launch pads are indexed by departure stage. Touchdown stays on the authored route.
const pads={122:1,129:-1,137:1,146:-1,153:1,159:2,167:-1,175:1}
function kind(g,n=g.n){
 return !g.daily&&!g.tour&&!g.sprint&&pads[n]||0
}
function band(z,k){
 const center=z.center+(k===2?0:k*.031)
 return {lo:Math.max(z.lo,center-.028),hi:Math.min(z.hi,center+.028)}
}
function cue(scene,p,z,k){
 if(p<z.lo)return k===2?'金色落稳 · 蓝色星跃':'金色落稳 · 蓝色高跳'
 if(p>z.hi)return '按久了，下次早点放开'
 const b=band(z,k)
 const action=p>=b.lo&&p<=b.hi?(k===2?'放开星跃':'放开高跳'):'现在放开'
 return action+(require('./spaceway/model').landingAim(scene,p).perfect?' · 完美':' · 落稳')
}
function launch(g,j,z){
 const k=kind(g)
 if(!k||!j.ok)return
 const b=band(z,k)
 if(j.power<b.lo||j.power>b.hi)return
 j.moon=k
 j.duration+=k===2?.49:.24
}
function view(c,W,H){
 const {oval,line,star}=require('./spaceway/art')(c)
 function crest(x,y,r,k,t){
  c.save()
  c.translate(x,y)
  const gold=k===2,ink=gold?'#ffe694':'#91fff6'
  oval(0,0,r*1.26,r*1.26,'#071c43cf')
  c.strokeStyle=ink;c.lineWidth=Math.max(1,r*.09)
  c.beginPath();c.arc(0,0,r*1.17,0,Math.PI*2);c.stroke()
  if(gold)star(0,0,r,ink)
  else{
   oval(-r*.12,0,r*.79,r*.79,ink)
   oval(r*.17,-r*.22,r*.68,r*.68,'#102142')
   star(r*.4,-r*.18,r*.36,ink)
  }
  for(let i=0;i<3;i++){
   const a=t*1.8+i*2.094
   star(Math.cos(a)*1.36*r,Math.sin(a)*1.36*r,r*.18,'#ffffff')
  }
  c.restore()
 }
 function flight(j,x,y){
  const u=j.age/j.duration
  if(u>=1)return
  const flare=j.moon===2,f=Math.sin(Math.PI*u)
  c.save();c.globalAlpha*=f
  const w=W*.14
  const color=flare?'#ffdc70':'#62fff6'
  const haze=c.createRadialGradient(x,y,0,x,y,2*w)
  haze.addColorStop(0,color+'cc');haze.addColorStop(1,color+'00')
  oval(x,y,w*2,w*2,haze)
  if(flare){
   const v=Math.min(1,u*1.45)
   c.save();c.translate(x,y);c.scale(1,.43)
   for(let i=0;i<3;i++){
    const span=(v+i/3)%1
    c.globalAlpha=f*(1-span)*.8
    c.strokeStyle=i===1?'#fffdf2':'#ffe394'
    c.lineWidth=2+3*(1-span)
    c.beginPath();c.arc(0,0,W*(.14+.6*span),0,Math.PI*2);c.stroke()
   }
   c.restore()
  }
  for(let i=0;i<(flare?42:21);i++){
   const a=i*2.399,d=(i*19%41)/41
   const q=(d+u*1.4)%1
   const px=x+Math.cos(a)*W*(.08+q*.48)
   const py=y+Math.sin(a)*H*(.05+q*.46)
   line(px,py,px+(px-x)*.09,py+(py-y)*.13,color+'90',1+2*d)
   star(px,py,2+4*d,i%2?'white':color)
  }
  for(const sign of [-1,1]){
   c.beginPath()
   for(let i=0;i<25;i++){
    const v=i/24
    const px=x+sign*w*(.42+v*Math.sin(v*5-u*7)*.55)
    const py=y+v*H*(flare?.48:.27)
    if(i)c.lineTo(px,py);else c.moveTo(px,py)
   }
   const ribbon=c.createLinearGradient(x,y,x,y+H*(flare?.48:.27))
   ribbon.addColorStop(0,'#ffffff');ribbon.addColorStop(.35,color);ribbon.addColorStop(1,color+'00')
   c.strokeStyle=ribbon;c.lineWidth=flare?6:3;c.stroke()
  }
  c.restore()
 }
 return {crest,flight}
}
module.exports={cue,kind,band,launch,view}
