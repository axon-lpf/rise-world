// Building heights and floors remain world-space values as the lens turns.
const {frac}=require('./vista')
module.exports=function buildings({P,k,v,block,plane,seg,visible,unit,patch},slot){
 const lit=slot>=2
 const sets=[
  ['#966d86','#b49094','#ac8090','#ce8a78','#a37e8e'],
  ['#598ba0','#4871a0','#6892b5','#657baa','#5997ab'],
  ['#764377','#944470','#5b3974','#ac5465','#5e497b'],
  ['#273465','#202558','#334789','#352556','#192656']
 ]
 const colors=sets[slot],side=['#684f70','#3a547c','#47264d','#161e47'][slot],roof=['#f4c4b5','#8cb5cc','#ef9b72','#7563a6'][slot]
 const light=['#ffde94','#cbf3f9','#ffb253','#ffd96a'][slot]
 return function high(x,z,w,d,h,b=0,hero=false){
  const base=P(x,z,b),u=unit(x,z,b)
  if(!visible(base,(h+w+d)*u*1.25))return
  const f=frac(x*.06483+z*.217)
  const wall=colors[Math.floor(f*colors.length)]
  plane(x-w*.5,z-d*.5,w*1.23,d*1.25,b,'#10234651')
  block(x-w*.5,z-d*.5,w,d,h,b,wall,side,roof)
  const glow=lit&&f>.66?'#73cffa':light
  if(h*u>25||hero){
   const rows=hero?16:Math.min(4,Math.floor(h*u/8))
   for(let j=1;j<=rows;j++){
    const y=b+h*j/(rows+1)
    const X=lit&&!hero&&frac(f*j)<.54?0:-.42
    seg([x+X*w,z+d*.5,y],[x+w*.42,z+d*.5,y],lit&&frac(f*j)<.28?side:glow,hero?1.22:.84)
   }
  }
  if(w*u>14){
   block(x-.2*w,z-.32*d,.46*w,.45*d,7,b+h,side,wall,hero?light:wall)
   if(hero)seg([x-w*.48,z+d*.51,b+3],[x-w*.48,z+d*.51,b+h],glow,1.3)
  }
 }
}
