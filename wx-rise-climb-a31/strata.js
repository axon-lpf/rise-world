// The rim is fixed at +/-50. Only the contour below it changes by stage.
const {pads}=require('./magic')
const forms=[]
module.exports=n=>{
 if(forms[n])return forms[n]
 if(n===500){
  const s=Math.sin(n*2.6),v=Math.cos(n*1.9),tip=s*13-2
  return forms[n]={k:3,h:49,d:1,tip,edge:[43,14,28+v*6,20,22+s*6,49*.71,tip,49,-17,49*.72,-33,23,-40,18]}
 }
 // Skip a beat at irregular intervals so neighbours always differ.
 const k=(n+Math.floor(n*.236068))%3
 const a=Math.sin(n*2.11),b=Math.cos(n*4.27),d=Math.sin(n*1.37)>0?1:-1
 const h=k===0?25+2*b:k===1?39+3*b:(pads[n]?42:48)+2*b
 const tip=k===0?9*a:k===1?23+4*a:7+4*a
 const edge=k===0?
  [44,12,34,16,30,21+b,17,19,tip,h,-21,h-2,-27,18,-38,16+a,-43,11]:
  k===1?
  [44,14,35,20,tip+7,h-6,tip,h,tip-12,h-7,-6,25+b,-14,18,-32,17,-41,11]:
  [44,14,34,20,31,26+b,23,29,18,h-6,tip,h,-4,h-9,-8,27,-16,36+a,-29,28+b,-30,21,-41,16]
 if(d<0){
  edge.reverse()
  for(let i=0;i<edge.length;i+=2){
   const y=edge[i];edge[i]=-edge[i+1];edge[i+1]=y
  }
 }
 return forms[n]={k,h,d,edge,tip:d*tip}
}
