const {smooth,clamp}=require('./model')
const mix=(a,b,u)=>a+(b-a)*u
const span=(s,a,b)=>smooth((s-a)/(b-a))

// Only this course owns Jupiter's timing, projected orbit and horizon.
const enter=.40
const jupiter=module.exports=require('./flyby').create({
 stage:300,enter,lapTime:1.94,arcTime:.49,rearExit:.77,sideExit:.53,
 ring:{x:.5,y:.468,rx:.386,ry:.293,tilt:-.056,start:2.81,finish:4.40},
 lanes:[-.28,.11,.53,.26,-.17,-.53,-.21,.24,.51,-.13,.46],
 placement
})
function placement(g,n,W,H){
 if(!g||jupiter.mode==='off'||g.daily||g.sprint)return
 if(g.n>300){
  if(jupiter.mode==='wake'){
   const f=g.phase==='air'&&g.jump?.ok?smooth(g.jump.age/g.jump.t):0
   const u=clamp((g.n-301+f)/9)
   const r=W*(.96+.29*u)
   return {x:W*(.39-.39*u),y:H*(.542+.48*u)+r,r,opacity:1-span(u,.9,1)}
  }
  const u=span(n,301,328)
  return {x:W*mix(.188,-.06,u),y:H*mix(.762,.83,u),r:W*mix(.284,.064,u),opacity:1-span(n,318,328)}
 }
 const j=g.jump,p=j?.pass
 if(!p)return
 const s=j.age/j.t*p.total,a=span(s,.055,enter),b=span(s,p.end-.045,p.total)
 if(p.rear&&b){
  const r=W*(.267+.693*b)
  return {x:W*(.50-.11*b),y:mix(H*.468-.267*W,.542*H,b)+r,r,opacity:1}
 }
 return {x:W*(.56-.06*a-.312*b),y:H*(.292+.176*a+.294*b),r:W*(.372-.105*a+.017*b),opacity:1}
}
