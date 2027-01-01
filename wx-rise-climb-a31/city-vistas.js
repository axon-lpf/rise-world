// Distant scenery only. No edges in this layer are jump targets.
module.exports=function landscapes(c,W,H){
 const {height}=require('./city-height')
 const {line,box,oval,poly,star,cloud}=require('./art')(c)
 const k=Math.min(W/390,H/800),frac=a=>a-Math.floor(a)
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const wash=(y,h,colors)=>{
  const g=c.createLinearGradient(0,y,0,y+h)
  colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s))
  return g
 }
 function glow(x,y,r,rgb){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,rgb);g.addColorStop(1,rgb.slice(0,7)+'00')
  rect(x-r,y-r,2*r,2*r,g)
 }
 const palette={
  4:['#275f96','#55add4','#ffe5b7','#ffb862'],
  5:['#161a50','#5e4fa5','#cf6494','#ffad59'],
  8:['#226798','#58adbd','#b1ead2','#ffeed3']
 }
 const create=require('./roofscape')
 const views={
  4:create(c,W,H,require('./valley')),
  5:create(c,W,H,require('./changan')),
  8:create(c,W,H,require('./karst'))
 }
 function city(id){
  return {scene(g,level){
   const h=height(level),u=.19*h,t=g.time
   const base=H*(.852+.176*h)
   rect(0,0,W,H,wash(0,base,palette[id]))
   const x=W*(id===5?.30+.3*u:id===8?.29+.42*u:.74-.43*u),y=H*(.302+.074*h)
   glow(x,y,91*k,id===5?'#ffac7aae':'#ffda8ab2')
   oval(x,y,28*k,28*k,id===5?'#fff0c5':'#fff8d3')
   if(id===5){
    for(let i=0;i<47;i++)star(W*frac(.732*i),H*(.12+.5*frac(i*.462)),k*(2+Math.cos(t+i)),'#ffe7b590')
   }else{
    for(let j=0;j<10;j++){
     const x=frac(.31*j+.008*t)*(W+160)-80
     c.save();c.translate(x,H*(.231+.041*j+.165*h));c.scale(k,.47*k)
     cloud(0,0,.6+.4*frac(.65*j),'#fffdf794');c.restore()
    }
   }
   views[id](level,t)
   if(id!==5){
    for(let i=0;i<4;i++){
     const x=frac(t*.041+.04*i)*(W+120)-60,y=H*(.245+.148*h)+7*i+8*Math.cos(t+i)
     const dy=4*Math.sin(t*4+i)
     line(x-7,y+dy,x,y,'#fffff3',1.7);line(x,y,x+7,y+dy,'#fffff3',1.7)
    }
   }
  }}
 }
 return {4:city(4),5:city(5),8:city(8)}
}
