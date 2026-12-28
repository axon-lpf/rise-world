// Local comparison only. Keep the released route flat until playtest review.
const profiles=[
 null,
 [0,18,36,54,72,90,90,72,48,24,0],
 [0,45,-18,44,-20,48,-18,42,-20,40,0],
 [0,-19,-38,-57,-52,-18,28,78,84,44,0],
 [0,212,32,20,-174,32,196,140,-66,-182,0]
]
const config={mode:0,style:0}
function attach(camera,game){
 const row=profiles[config.mode]
 if(!row||game.base!==100||game.n<55||game.n>71)return camera
 const i=game.n-60,j=game.phase==='air'||game.phase==='lost'?game.jump:null
 const a=row[i]||0,b=j?row[i+(j.step||1)]||0:a
 if(config.mode===4){
  const t=j?Math.min(1,j.age/j.duration):0
  const view=(a+(b-a)*t*t*(3-2*t))*.00072
  camera.terrace=true
  camera.deck=k=>((row[k-60]||0)/1000-view)
  camera.arc=age=>{
   const f=j?Math.min(1,Math.max(0,age/j.duration)):0
   return (a+(b-a)*f*f*(3-2*f))/1000-view
  }
  camera.floor=camera.arc(j?.age)
  camera.view=view
  camera.delta=(b-a)/1000
  camera.extra=age=>{
   if(!j)return 0
   const u=Math.min(1,Math.max(0,age/j.duration))
   return Math.sin(u*Math.PI)*(camera.delta*.36+(j.targetZ-j.z>2?.045:0))
  }
  return camera
 }
 camera.deck=k=>(row[k-60]||0)/1000
 camera.arc=age=>{
  const t=j?Math.min(1,Math.max(0,age/j.duration)):0
  return (a+(b-a)*t*t*(3-2*t))/1000
 }
 camera.floor=camera.arc(j?.age)
 return camera
}
let experiment
function path(route,outline){
 if(experiment)return experiment
 experiment=route.slice()
 const lanes=[-.48,.46,.435,-.50,.36,-.38,.39,-.46,.16]
 const gaps=[1.55,1.35,2.29,1.47,1.42,1.37,2.37,1.49,1.66]
 for(let k=0;k<lanes.length;k++){
  const i=61+k,p={...route[i],x:lanes[k],z:experiment[i-1].z+gaps[k]}
  p.outline=outline(p);experiment[i]=p
 }
 return experiment
}
module.exports={attach,config,path}


