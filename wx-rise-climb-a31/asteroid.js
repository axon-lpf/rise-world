// Irregular silhouettes with a rotating surface and a fixed light from the left.
const rim=[[1,.07],[.52,.81],[-.25,.93],[-.98,.44],[-.79,-.41],[-.23,-.78],[.63,-.64]]
const palette=['#364464','#516286','#78839e','#9ba1b2','#e3ccb1']
module.exports=function rock(c,x,y,r,angle){
 const a=Math.cos(angle),b=Math.sin(angle)
 const point=([u,v])=>[x+r*(u*a-v*b),y+r*(u*b+v*a)]
 const top=point([-.17,-.14])
 let from=point(rim[rim.length-1])
 for(const edge of rim){
  const to=point(edge)
  const light=((to[0]-from[0])-(to[1]-from[1])*.6)/r
  c.beginPath()
  c.moveTo(top[0],top[1]);c.lineTo(from[0],from[1]);c.lineTo(to[0],to[1]);c.closePath()
  c.fillStyle=palette[light>.75?4:light>.32?3:light>-.22?2:light>-.7?1:0]
  c.fill()
  from=to
 }
}
