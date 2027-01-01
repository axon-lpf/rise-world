// A glimpse of the route, behind the first three jumps. No input or game clock changes.
const {span}=require('./home-world')
module.exports=function horizon(c,{W,safe}){
 const {oval,star}=require('./art')(c)
 const sky=c.createLinearGradient(0,safe,0,safe+188)
 sky.addColorStop(0,'#101c51');sky.addColorStop(.35,'#253e86')
 sky.addColorStop(.66,'#3877b4a8');sky.addColorStop(1,'#57ccd300')
 function glow(x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color);g.addColorStop(1,'#fffaff00')
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
 }
 function planet(x,y,r,ring){
  c.save();c.translate(x,y);c.rotate(ring?-.3:.25)
  glow(0,0,r*2.5,ring?'#ffb466a8':'#fffedcb0')
  function arc(front){
   for(const [size,width,col] of [[1.82,.22,'#ffd89993'],[1.61,.09,'#fff4bc'],[2,.045,'#fffbcf']]){
    c.beginPath();c.ellipse(0,0,r*size,r*size*.21,0,front?0:Math.PI,front?Math.PI:Math.PI*2)
    c.lineWidth=width*r;c.strokeStyle=col;c.stroke()
   }
  }
  if(ring)arc(false)
  c.save()
  const body=c.createLinearGradient(0,-r,0,r)
  body.addColorStop(0,ring?'#fff4c5':'#fffee9');body.addColorStop(.52,ring?'#f7b587':'#d0eafa')
  body.addColorStop(1,ring?'#b96e83':'#779ac7')
  oval(0,0,r,r,body);c.clip()
  if(ring){
   for(const v of [-.68,-.54,-.18,.12,.53,.67])oval(0,r*v,r*1.1,r*.051,'#fff5bf73')
  }else for(const [a,b,d] of [[-.39,-.29,.22],[.12,.39,.16],[.31,-.52,.12],[-.55,.17,.09]])oval(a*r,b*r,d*r,d*r,'#7c99bf63')
  const shade=c.createRadialGradient(-r*.45,-r*.45,r*.5,-r*.45,-r*.45,r*1.5)
  shade.addColorStop(0,'#32256000');shade.addColorStop(1,'#322560aa')
  oval(0,0,r,r,shade);c.restore()
  if(ring)arc(true)
  c.restore()
 }
 return function draw(g){
  if(g.from||g.daily||g.sprint||g.tour||g.peak>=3||g.n>=3)return
  const t=g.time,air=g.phase==='air'&&g.jump?.ok?span(g.jump.age/g.jump.t,0,1):0
  const step=g.n+air
  c.save()
  c.globalAlpha*=1-span(step,2,3)
  c.fillStyle=sky;c.fillRect(0,0,W,safe+188)
  for(let i=1;i<48;i++)star(i*97.43%W,(i*.618%1)*(safe+102),1.3+.61*Math.sin(i+2*t),'#cbeaffae')
  const path=u=>[W*(1.06-1.15*u),safe+148-205*u+171*u*u]
  c.beginPath()
  const count=Math.ceil(W/7)
  for(let i=0;i<count;i++){
   c.moveTo(...path(i/count));c.lineTo(...path((i+.39)/count))
  }
  c.strokeStyle='#fff4cb86';c.lineWidth=1;c.stroke()
  const r=Math.min(22,W*.056)
  // Keep the full lunar disc clear of the 92px reserved for the menu.
  if(g.daylight!==3)planet(Math.min(W*.69,W-99-r*.68),safe+89,r*.68,false)
  planet(W*.19,safe+84,r,true)
  const p=.1+step*.3
  for(let i=11;i>=0;i--){
   const [x,y]=path(p-i*.006)
   if(i)oval(x,y,2-i*.16,2-i*.16,'#fff4bdab')
   else{glow(x,y,14,'#fff4a8');star(x,y,6+Math.sin(t*4),'#ffffdd')}
  }
  c.restore()
 }
}
