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
 // Reveal a distant silhouette at the discovery, then approach the
 // foreground only at the actual arrival height.
 const reveal=at===400?.64:at===500?.56:at===600?.60:0
 const near=reveal*smooth(n-start+1)+(1-reveal)*smooth((n-start)/(at-start-1))
 const arrive=smooth(n-at+1)
 const leave=i+1<route.length?route[i+1][0]:700
 const depart=smooth((n-leave+5)/5)
 const light=at>=500?1-(1-near)**2:near
 return {near,arrive,depart,scale:(.1+.37*near+.53*arrive)*(1-.38*depart),
  opacity:(.74*light+.26*arrive)*(1-depart)}
}
function title(n){if(n<120||n>=680)return null;let i=0;while(i+1<route.length&&route[i+1][0]<=n)i++;return route[i][1]}
function centerY(W,H,cardBottom,look){
 return look?H*335/720:Math.max(H*.365,cardBottom+W*82/360)
}
module.exports=function solar(c,orbits,W=360,H=720){
 // A curtain anchored to the dim limb. The rays lengthen towards the
 // field's centre and stream outwards, with a much narrower bright foot.
 function aurora(x,r,t,strength){
  if(strength<=0)return
  c.save();c.translate(x,0);c.rotate(.32)
  const alpha=c.globalAlpha*strength
  const g=c.createLinearGradient(r*.54,0,r*1.39,0)
  g.addColorStop(0,'#43f9e500');g.addColorStop(.28,'#51ffde99')
  g.addColorStop(.56,'#5ce6ff88');g.addColorStop(.81,'#b284ff50');g.addColorStop(1,'#9b6aff00')
  const arc=[]
  for(let i=0;i<=52;i++){
   const v=i/52,a=(v-.5)*1.64,crest=Math.sin(Math.PI*v)
   const wave=Math.sin(15*v-t)+.54*Math.sin(35*v+t*1.7)
   const length=crest*(.36+.09*Math.sin(14*v+t)+.11*Math.sin(31*v+2*t)**2)
   const foot=.81+.055*wave,dx=r*Math.cos(a),dy=r*Math.sin(a)
   const px=dx*foot,py=dy*foot
   arc.push([px,py])
   c.globalAlpha=alpha*crest*(.64+.3*Math.sin(i*71+t*2))
   c.strokeStyle=g;c.lineWidth=3.7
   c.beginPath();c.moveTo(px,py);c.lineTo(px+length*dx,py+length*dy*.61-6*crest);c.stroke()
  }
  for(const [width,color] of [[8,'#27d5f340'],[3,'#31ffcc9e'],[1,'#dafff2']]){
   c.globalAlpha=alpha;c.strokeStyle=color;c.lineWidth=width
   c.beginPath()
   for(let i=0;i<arc.length;i++){
    const [a,b]=arc[i]
    if(i)c.lineTo(a,b);else c.moveTo(a,b)
   }
   c.stroke()
  }
  c.restore()
 }
 function neptuneWind(x,r,t){
  c.save();c.translate(x,0);c.rotate(.13)
  c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.clip()
  const alpha=c.globalAlpha
  const a=-.36+.29*Math.sin(t*.14)
  c.save();c.translate(r*a,r*.19);c.scale(1,.43)
  for(const [radius,tint] of [[17,'#82b7fb69'],[15,'#0d2f69ac'],[11,'#081e4e9f']]){
   c.fillStyle=tint;c.beginPath();c.arc(0,0,radius,0,Math.PI*2);c.fill()
  }
  c.restore()
  for(let i=0;i<19;i++){
   const v=(.03*t+i*.618)%1,px=r*(v*2-1)
   const y=-36+i%6*12+2*Math.sin(v*7+i)
   c.globalAlpha=alpha*Math.sin(v*Math.PI)**2*(1-v)*.72
   c.lineWidth=i%3===0?1.8:.9;c.strokeStyle='#d7f9ff'
   c.beginPath();c.moveTo(px,y);c.bezierCurveTo(px+6,y-3,px+14,y+1,px+25,y-2);c.stroke()
  }
  c.restore()
 }
 // The two halves of these tilted rings are drawn behind and in front
 // of the sphere respectively, so the planet occludes the far side.
 function tiltedRings(x,y,r,front){
  c.save();c.translate(x,y);c.rotate(-1.27);c.scale(1,.32)
  for(const [radius,color,w] of [[1.29,'#b6f8ff4a',1.6],[1.44,'#d1f7ffae',2.3],[1.49,'#78cae890',1.5]]){
   c.beginPath();c.arc(0,0,r*radius,front?0:Math.PI,front?Math.PI:2*Math.PI)
   c.strokeStyle=color;c.lineWidth=w;c.stroke()
  }
  c.restore()
 }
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
 return function draw(n,t,look,cardBottom=0,focused=false){
  if(n<=108||n>=700)return
  const fade=smooth((n-108)/12)*(1-smooth((n-660)/40))
  const x=look?180:111,y=centerY(W,H,cardBottom,look)*720/H
  for(let i=0;i<route.length;i++){
  const entry=route[i],p=approach(i,n)
  if(p.opacity<=0)continue
  const saturn=entry[0]===400,uranus=entry[0]===500,neptune=entry[0]===600
  const recess=saturn?smooth((n-436)/4):uranus?smooth((n-536)/4):0
  const settle=i===0&&!look?267:saturn&&!look?123:x
  const offset=i===0?0:look?105:i===1?-58:128
  const px=settle+offset*(1-.24*p.near)*(1-p.arrive)-p.depart*45-recess*(look?45:34)
  const inset=uranus&&!look?16*p.arrive*2*W/H:0
  const py=y-(saturn?52:uranus||neptune?43:look?45:16)*(1-p.arrive)-recess*(look?27:20)+inset
  c.save();c.globalAlpha*=fade*p.opacity
  // Undo the sky's aspect stretch for round bodies and their rings.
  const size=p.scale*(1-.26*recess)
  c.translate(px,py);c.scale(size,size*2*W/H)
  if(!entry[2]){
   for(let j=0;j<18;j++){
    const rx=-83+(j*41%169)+5*Math.sin(t*.13+j)
    const ry=-45+(j*29%90)
    rock(rx,ry,3+(j*7%12),j)
   }
  }else{
   const r=entry[3],px=3*Math.sin(t*.12),py=0
   if(uranus)tiltedRings(px,py,r,false)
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
    g.addColorStop(0,uranus?'#afece8':neptune?'#529df3':'#d3bfa2');g.addColorStop(1,'#253254')
    c.beginPath();c.arc(px,py,r,0,Math.PI*2);c.fillStyle=g;c.fill()
   }
   if(uranus){
    aurora(px,r,t,smooth(n-519)*(1-smooth((n-538)/2))*(focused?.38:1))
    tiltedRings(px,py,r,true)
   }
   if(neptune)neptuneWind(px,r,t)
  }
  c.restore()
  }
 }
}
module.exports.route=route
module.exports.title=title
module.exports.approach=approach
module.exports.centerY=centerY
