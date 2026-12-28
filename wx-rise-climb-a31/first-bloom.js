// The first visit uses the same seed, world and milestone as the full garden.
const {makeWorld,span}=require('./home-world')
const {stages}=require('./planet-growth')
module.exports=function firstBloom(c,decor){
 const {label,star,line,oval}=require('./art')(c)
 const world=makeWorld(c),island=require('./island')(c,(x,y,r)=>decor.glow(x,y,r,'#ffdc7566'))
 const next=stages[1]
 return function draw(mid,top,end,t,age,plant){
  const h=end-top,r=Math.min(h*.24,mid*.56,110)
  const cy=top+h*.514+2*Math.sin(t*1.4)
  const soil=cy-r*.96,k=r/49
  const bud=span(age,.28,1.06)
  const titleY=top+h*.077
  label('你的星球发芽了',mid,titleY,Math.min(28,mid*.15),'#fff4cc')
  for(const sign of [-1,1])star(mid+sign*Math.min(119,mid*.62),titleY,5,'#ffde83')
  world(mid,cy,r,0,3,t,0,false)
  c.save()
  c.translate(mid,soil)
  c.scale(k,k)
  c.translate(103,6)
  island.sprout(t,{3:bud},plant)
  c.restore()
  const f=span(age,.18,1.28)
  for(let i=0;i<14;i++){
   const a=i*2.4,dist=r*(.2+.74*f)*(1+i%3*.12)
   const x=mid+Math.cos(a)*dist,y=soil-.26*r+Math.sin(a)*dist*.53
   star(x,y,Math.sin(f*Math.PI)*(i%3+3),'#fff4ae')
  }
  const bar=end-h*.166
  const gap=Math.min(21,mid*.112)
  for(let i=1;i<=next.n;i++){
   const x=mid+(i-(next.n+1)/2)*gap
   if(i>1)line(x-gap+4,bar,x-4,bar,'#47638a',1.5)
   if(i<=stages[0].n)star(x,bar,7+(i===stages[0].n?Math.sin(t*3)*1.4:0),'#ffdf81')
   else oval(x,bar,3,3,'#6683a9')
  }
  label('再跳 '+(next.n-stages[0].n)+' 阶，星球就会'+next.next,mid,end-h*.079,mid<180?15:17,'#aff9e2')
 }
}
