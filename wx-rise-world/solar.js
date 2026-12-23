// Compressed encounters. Distances and sizes are illustrative.
const route=[
 [120,'月球','moon.jpg',43],[150,'水星','mercury.jpg',46],
 [180,'金星','venus.jpg',55],[200,'火星','mars.jpg',54],
 [260,'小行星带',null,0],[300,'木星','jupiter.jpg',77],
 [400,'土星','rings0.png',63],[500,'天王星','uranus.jpg',62],
 [600,'海王星','neptune.jpg',63]
]
const clamp=x=>Math.min(1,Math.max(0,x))
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)}
function index(n){
 let best=0
 for(let i=1;i<route.length;i++)if(Math.abs(n-route[i][0])<Math.abs(n-route[best][0]))best=i
 return best
}
function title(n){if(n<120||n>=680)return null;let i=0;while(i+1<route.length&&route[i+1][0]<=n)i++;return route[i][1]}
module.exports=function solar(c,orbits){
 function rock(x,y,r,id){
  c.save();c.translate(x,y);c.rotate(id*.7);c.beginPath()
  for(let j=0;j<9;j++){
   const a=j*Math.PI*2/9,s=r*(.77+.2*Math.sin(j*7+id*3))
   c.lineTo(Math.cos(a)*s,Math.sin(a)*s*.78)
  }
  c.closePath()
  const g=c.createLinearGradient(-r,-r,r,r)
  g.addColorStop(0,'#b1a398');g.addColorStop(.5,'#675e59');g.addColorStop(1,'#222638')
  c.fillStyle=g;c.fill();c.restore()
 }
 return function draw(n,t,look){
  if(n<115||n>=700)return
  const fade=smooth((n-108)/12)*(1-smooth((n-660)/40))
  const x=look?180:111,y=look?335:226
  // Blend adjacent encounters across a short interval.
  for(let i=0;i<route.length;i++){
  const entry=route[i]
  const left=i?(route[i-1][0]+entry[0])/2:115
  const right=i<route.length-1?(entry[0]+route[i+1][0])/2:700
  const a=smooth((n-left+4)/8)*smooth((right+4-n)/8)
  if(a<=0)continue
  c.save();c.globalAlpha*=fade*a
  if(!entry[2]){
   for(let j=0;j<18;j++){
    const px=x-83+(j*41%169)+5*Math.sin(t*.13+j)
    const py=y-45+(j*29%90)
    rock(px,py,3+(j*7%12),j)
   }
  }else{
    const r=entry[3],px=(i===0&&!look?274:x)+3*Math.sin(t*.12),py=i===0&&!look?183:y
   if(entry[2]==='rings0.png'){
    if(!orbits||!orbits.giant(c,0,px,py,r,-.28)){
     c.beginPath();c.arc(px,py,r,0,Math.PI*2);c.fillStyle='#bca482';c.fill()
    }
   }else if(!orbits||!orbits.globe(c,entry[2],px,py,r)){
    const g=c.createLinearGradient(px-r,py-r,px+r,py+r)
    g.addColorStop(0,'#d3bfa2');g.addColorStop(1,'#253254')
    c.beginPath();c.arc(px,py,r,0,Math.PI*2);c.fillStyle=g;c.fill()
   }
  }
  c.restore()
  }
 }
}
module.exports.route=route
module.exports.title=title
