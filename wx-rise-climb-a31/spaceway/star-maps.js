// Silhouettes, in drawing order. Close the bowl without lighting an eighth star.
const {active}=require('../journey')
const {span}=require('../home-world')
const dipper=[[0,19],[19,5],[37,6],[55,13],[62,34],[91,37],[100,9]]
const cassiopeia=[[0,3],[19,36],[47,11],[76,41],[100,0]]
function region(n){
 if(n>=254&&n<266)return 1
 if(n>=795&&n<807)return 2
 return 0
}
module.exports=function maps(c,{W,H,safe}){
 const {star,oval,line,label}=require('./art')(c)
 const scale=Math.min(W/283,H/555,1.54)
 let owner,zone,start,paused
 return function draw(g){
  const id=region(g.n)
  if(!id||g!==owner||id!==zone){
   owner=g;zone=id;start=paused=null
  }
  if(!id||g.daily||g.tour||g.sprint)return
  const t=g.time
  const busy=g.phase==='lost'||g.retryAt===g.n||active(g)||g.skyEvent&&t-g.skyEvent.start<g.skyEvent.duration
  if(busy){
   if(paused===null)paused=t
   return
  }
  if(start===null){
   if(g.phase!=='ready')return
   start=t
  }else if(paused!==null)start+=t-paused
  paused=null
  const age=t-start
  if(age<0||age>=7.4)return
  const north=id===1,points=north?dipper:cassiopeia
  const ink=north?'#69eaff':'#e3acff'
  const alpha=span(age,0,.65)*(1-span(age,6.12,7.4))
  c.save()
  c.translate(W*.064,safe+118+(H-568)*.064)
  c.scale(scale,scale)
  c.globalAlpha*=alpha
  c.save();c.translate(0,9);c.scale(1,.59)
  const shade=c.createRadialGradient(50,21,1,50,21,93)
  shade.addColorStop(0,'#091338ea');shade.addColorStop(.56,'#081436df');shade.addColorStop(1,'#12103a00')
  c.fillStyle=shade;c.fillRect(-44,-74,188,188)
  c.restore()
  const count=north?7:4
  const step=(age-.52)*count/2.58
  for(let i=0;i<count;i++){
   if(i>=step)break
   const a=points[i],b=points[i+1]||points[3],u=span(step,i,i+1)
   const x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u
   line(...a,x,y,ink+'44',3.2)
   line(...a,x,y,ink,1.12)
   if(u<1)star(x,y,3.8,'#fffadc')
  }
  points.forEach(([x,y],i)=>{
   const glow=span(step,i-.38,i+.15),pulse=1+.12*Math.sin(3*t+i*2)
   const r=(1.5+3.85*glow)*pulse
   const halo=c.createRadialGradient(x,y,0,x,y,2.5*r)
   halo.addColorStop(0,'#ffffff');halo.addColorStop(.24,ink+'96');halo.addColorStop(1,ink+'00')
   c.fillStyle=halo;c.fillRect(x-r*2.5,y-r*2.5,r*5,r*5)
   line(x-r*1.9,y,x+r*1.9,y,ink+'ab',.65)
   line(x,y-r*1.9,x,y+r*1.9,ink+'ab',.65)
   star(x,y,r*1.14,'#fffeea');oval(x,y,r*.37,r*.37,'white')
  })
  c.globalAlpha*=span(age,3.25,3.9)
  label(north?'北斗七星':'仙后座',50,60,Math.max(11,13/scale),'#fff8da')
  c.restore()
  return alpha
 }
}
module.exports.region=region
