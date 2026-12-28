// The surface and hit area are shared. Only the underside changes.
const {config}=require('./height-test')
module.exports=function(c,x,y,w,n,t,gold,hit=0){
 const style=config.style
 if(!style)return
 c.save();c.translate(x,y);c.scale(w/100,w/100)
 function face(color,...p){
  if(hit){
   const rgb=parseInt(color.slice(1),16),r=rgb>>16,g=(rgb>>8)&255,b=rgb&255
   const q=Math.min(1,g/185),mix=(a,v)=>Math.round(a+(v-a)*hit)
   color='rgb('+mix(r,Math.min(255,108+220*q))+','+mix(g,30+202*q)+','+mix(b,5+125*q*q)+')'
  }
  c.fillStyle=color;c.beginPath();c.moveTo(p[0],p[1])
  for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
  c.closePath();c.fill()
 }
 if(style>=3){
  const h=style>=6?98+9*Math.cos(n*7):(25+5*Math.cos(n*7))*[1.5,2,3][style-3]
  const tip=9*Math.sin(n*17),ledge=6*Math.sin(n*3)
  if(n%2)c.scale(-1,1)
  const a=h*.24,b=h*.46,d=h*.71
  face('#202b4a',-44,-6,43,-6,36,a,24,a+5,18,d,tip,h,tip-11,d+2,-22,b+4,-30,b)
  face('#687daa',-44,-6,-21,-6,-26,a,-35,a+2)
  face('#42567e',-35,a+2,-26,a,-12,b,-30,b)
  face('#91a9ce',-44,-5,-38,-1,-35,a+2)
  face('#33486e',-21,-6,ledge+9,-6,ledge-3,a+3,-26,a)
  face('#516895',-26,a,ledge-3,a+3,-12,b)
  face('#29395e',ledge+9,-6,43,-6,25,a,ledge-3,a+3)
  face('#465582',43,-6,36,a,24,a+5,25,a)
  face('#6078a4',ledge-3,a+3,13,a,7,b,-12,b)
  face('#384369',13,a,25,a,18,d,7,b)
  face('#8da8c6',-30,b,-12,b,-22,b+4)
  face('#485d86',-22,b+4,-12,b,tip-3,d-2,tip-11,d+2)
  face('#36446f',-12,b,7,b,tip,h,tip-3,d-2)
  face('#607da2',tip-11,d+2,tip-3,d-2,tip,h)
  face('#293856',7,b,18,d,tip,h)
  face('#92d4e3',-26,a,-10,a+1,-20,a+2)
  face('#adc8e6',-12,b,7,b,-4,b+1.4)
  if(style>=6){
   const k=tip-5
   face('#354975',-43,-7,-20,-7,-25,12,-41,16)
   face('#8fa8c6',-43,-7,-36,1,-41,16)
   face('#425681',-41,16,-25,12,-30,b)
   face('#6b85a6',-30,b,-23,b-7,-21,b+14)
   face('#324163',-23,b-7,-13,b,-21,b+14)
   face('#42567e',7,b,25,a,21,b+6,13,d)
   face('#8196bc',25,a,34,a-4,21,b+6)
   face('#59769b',k,d,tip+7,d-10,tip,h)
   face('#263658',k,d,tip,h,tip-8,h-12)
   face('#90b3dc',k,d,tip-8,h-12,tip-10,d+4)
   if(style>=7){
    face('#607596',-46,-7,46,-7,36,5,12,11,-16,6,-35,10)
    face(gold?'#c8bed0':'#93a7c3',-46,-7,-15,-3,-35,10)
    face(gold?'#ffdfaa':'#aec7df',-16,-4,10,-2,3,6)
    face('#415677',10,-2,36,5,12,11)
    face(gold?'#efd3a6':'#90a7c4',36,5,46,-7,43,3,30,12)
   }
  }
  for(const [u,v,r] of [[-34,.57,3.3],[28,.52,2.2],[21,.83,3.5],[-18,.92,1.8]]){
   const l=u+1.6*Math.sin(t+n+u),k=v*h+2*Math.cos(t*1.4+u)
   face('#425784',l-r,k,l,k-r,l+r,k,l+1,k+r)
   face('#adc7ed',l-r,k,l,k-r,l+1,k)
  }
  for(let i=0;i<7;i++){
   const f=(i*.61+t*.26+n*.2)%1
   c.fillStyle=gold||hit?'#ffe9ad':'#bcecff'
   c.globalAlpha*=1-f
   c.fillRect((i%2?-1:1)*(37-17*f+i),h*f,1.35,1.35)
   c.globalAlpha/=1-f
  }
 }else if(style===1){
  const tip=10*Math.sin(n*17),h=25+5*Math.cos(n*7)
  if(n%2)c.scale(-1,1)
  face('#293254',-41,-6,42,-6,33,8,20,11,tip,h,-11,18,-29,14)
  face('#6978a6',-41,-6,-18,-5,-29,14)
  face('#485987',-29,14,-18,-6,-7,8,-11,18)
  face('#39436e',-18,-6,13,-5,-7,8)
  face('#556691',-7,8,13,-5,tip,h)
  face('#303b63',13,-5,22,9,tip,h)
  face('#7e8ab0',26,-5,42,-5,33,8,20,11)
  face('#9cc9e0',-40,-4,-36,-2,-31,10)
  face('#b9cced',-25,12,-9,16,-11,18)
  for(const [a,b,r] of [[-33,20,3],[24,17,2],[39,10,3.6],[-15,26,1.6]]){
   const v=b+2*Math.sin(t*1.6+n+a)
   face('#515c89',a-r,v,a,v-r,a+r,v,a+1,v+r)
   face('#bbc8ee',a-r,v,a,v-r,a+1,v)
  }
 }else{
  const alpha=c.globalAlpha
  c.scale(1,.54)
  const g=c.createRadialGradient(0,0,0,0,0,42)
  g.addColorStop(0,gold?'#ffe797b0':'#9fdcffad');g.addColorStop(1,'#977aff00')
  c.fillStyle=g;c.fillRect(-42,0,84,42);c.scale(1,1/.54)
  for(let i=0;i<21;i++){
   const f=(i*.618+n*.27+t*(.34+i%4*.05))%1
   const a=37*Math.sin(i*9.1+n)*(1-.28*f)+4*Math.sin(t+i),b=2+f*(19+i%5*3)
   const r=i%5?.82:2.1
   c.globalAlpha=alpha*(1-f*f)*(.76+.24*Math.sin(4*t+i))
   face(i%3===0?'#fff3af':gold?'#fff9e6':'#bcfaff',a-r,b,a-r*.22,b-r*.22,a,b-1.6*r,a+r*.22,b-r*.22,a+r,b,a+r*.22,b+r*.22,a,b+1.6*r,a-r*.22,b+r*.22)
  }
 }
 c.restore()
}
