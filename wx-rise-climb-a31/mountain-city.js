// Mountain city at blue hour. Cable cars run behind the game plane.
module.exports=function(c,W,H){
 const {height}=require('./city-height')
 const {oval,star}=require('./art')(c)
 const k=Math.min(W/390,H/770)
 const rect=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)}
 const frac=x=>x-Math.floor(x)
 function wash(y,h,cols){
  const g=c.createLinearGradient(0,y,0,y+h)
  cols.forEach((v,j)=>g.addColorStop(j/(cols.length-1),v))
  return g
 }
 function glow(x,y,r,col){
  const q=c.createRadialGradient(x,y,0,x,y,r)
  q.addColorStop(0,col);q.addColorStop(1,col.slice(0,7)+'00')
  rect(x-r,y-r,r*2,r*2,q)
 }
 const view=require('./roofscape')(c,W,H,require('./gorge')(true))
 function scene(g,level){
  const t=g.time,p=height(level),u=.14*p,water=H*(.90+.16*p)
  rect(0,0,W,H,wash(0,water,['#141f56','#454a9a','#9668b1','#f09380','#ffbf73']))
  for(let j=1;j<43;j++){
   const x=frac(j*.438)*W,y=frac(j*.353)*H*.51+u*42
   star(x,y,(1.65+Math.cos(t*1.8+j))*k,'#fff1c6a0')
  }
  c.save();c.translate(W*.5,water);c.scale(k,k)
  const mx=56-130*u,my=(H*(.328+.067*p)-water)/k
  glow(mx,my,88,'#fff0b590');oval(mx,my,25,25,'#fff6ce')
  for(let j=0;j<9;j++){
   const x=frac(.49*j+t*.005)*640-320,y=-191-j*18
   oval(x,y,50,1.6,'#ffdea97a');oval(x+24,y+4,24,.9,'#ffdea97a')
  }
  c.restore()
  view(level,t)
 }
 return {scene}
}
