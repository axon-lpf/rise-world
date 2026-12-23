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
// The incoming body stays distant until the final brick. The interpolated
// camera then brings it forward during the arrival card.
function approach(i,n){
 const at=route[i][0],prev=i?route[i-1][0]:100
 const start=at-Math.min(20,(at-prev)*.6)
 // At 380 the rings resolve for the first time. Keep Saturn distant
 // until 400 even if the player spends a long time in the scenery view.
 const near=at===400?.64*smooth(n-start+1)+.36*smooth((n-start)/19):smooth((n-start)/(at-start-1))
 const arrive=smooth(n-at+1)
 const leave=i+1<route.length?route[i+1][0]:700
 const depart=smooth((n-leave+5)/5)
 return {near,arrive,depart,scale:(.1+.37*near+.53*arrive)*(1-.38*depart),
  opacity:(.74*near+.26*arrive)*(1-depart)}
}
function title(n){if(n<120||n>=680)return null;let i=0;while(i+1<route.length&&route[i+1][0]<=n)i++;return route[i][1]}
function centerY(W,H,cardBottom,look){
 return look?H*335/720:Math.max(H*.365,cardBottom+W*82/360)
}
module.exports=function solar(c,orbits,W=360,H=720){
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
 return function draw(n,t,look,cardBottom=0){
  if(n<=108||n>=700)return
  const fade=smooth((n-108)/12)*(1-smooth((n-660)/40))
  const x=look?180:111,y=centerY(W,H,cardBottom,look)*720/H
  for(let i=0;i<route.length;i++){
  const entry=route[i],p=approach(i,n)
  if(p.opacity<=0)continue
  const settle=i===0&&!look?267:entry[0]===400&&!look?123:x
  const offset=i===0?0:look?105:i===1?-58:128
  const px=settle+offset*(1-.24*p.near)*(1-p.arrive)-p.depart*45
  const py=y-(entry[0]===400?52:look?45:16)*(1-p.arrive)
  c.save();c.globalAlpha*=fade*p.opacity
  // Undo the sky's aspect stretch for round bodies and their rings.
  c.translate(px,py);c.scale(p.scale,p.scale*2*W/H)
  if(!entry[2]){
   for(let j=0;j<18;j++){
    const rx=-83+(j*41%169)+5*Math.sin(t*.13+j)
    const ry=-45+(j*29%90)
    rock(rx,ry,3+(j*7%12),j)
   }
  }else{
    const r=entry[3],px=3*Math.sin(t*.12),py=0
   if(entry[2]==='rings0.png'){
    if(!orbits||!orbits.giant(c,0,px,py,r,-.28)){
     c.save();c.translate(px,py);c.rotate(-.28)
     c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fillStyle='#bca482';c.fill()
     c.scale(1,.22)
     c.beginPath();c.arc(0,0,1.57*r,-.85,Math.PI+.85)
     c.lineWidth=22;c.strokeStyle='#ead5a9';c.stroke()
     c.restore()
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
module.exports.approach=approach
module.exports.centerY=centerY
