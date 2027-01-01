// Follow vertical camera travel. Scenery at a fixed depth only moves down
// as the tower rises. A held jump or a failed landing adds no altitude.
const {cap}=require('./route')
const ease=a=>{a=cap(a);return a*a*(3-2*a)}
const height=n=>cap(n/30)
// Far bank and nearer water are at different distances below the player.
// Keep the horizontal framing stable. Only foreshorten the skyline late.
function draw(c,W,H){
 const {oval}=require('./art')(c),unit=W/390
 function wisp(x,y,s,shade,night,flip){
  c.save()
  c.translate(x,y);c.scale(flip?-s:s,s)
  c.globalAlpha*=shade*(night ? .48:1)
  const col=c.createLinearGradient(0,-33,0,13)
  col.addColorStop(0,night?'#ffdedb':'#fffef7')
  col.addColorStop(.54,night?'#ffd8efba':'#ffffffbd')
  col.addColorStop(1,night?'#d2b7ff0c':'#d3f5ff0b')
  c.beginPath();c.moveTo(-110,8)
  c.quadraticCurveTo(-69,5,-49,-5);c.quadraticCurveTo(-38,-17,-24,-11)
  c.bezierCurveTo(-2,-52,28,-26,31,-16)
  c.quadraticCurveTo(54,-20,68,0);c.lineTo(107,9)
  c.quadraticCurveTo(-24,19,-110,8);c.fillStyle=col;c.fill()
  oval(9,14,37,1.2,night?'#ffe1ea5e':'#faffff80')
  c.restore()
 }
 return function near(id,n,t,bank,night=false){
  const dark=night||id===5||id===3
  const h=height(n),fade=1-ease((n-30)/9)
  if(h===0||fade<=0)return
  const tint=dark?'#9981bf':'#c2eaff'
  const fog=c.createLinearGradient(0,bank-H*.27,0,bank+H*.04)
  fog.addColorStop(0,tint+'00');fog.addColorStop(.62,tint+'a6')
  fog.addColorStop(1,tint)
  c.save();c.globalAlpha*=ease((h-.24)/.76)*.48*fade
  c.fillStyle=fog;c.fillRect(0,bank-H*.27,W,H)
  c.restore()
  // Wisps enter over the top edge and pass the skyline on alternate sides.
  // The y phase is a function of camera height, never wall-clock time.
  for(let j=0;j<7;j++){
   const d=j%2?1:-1
   const y=(j%2 ? .052:.046)*n-.105-j*.354
   if(y<-.06||y>1.15)continue
   const x=.5+d*(.373+.05*Math.sin(t*.17+j*2.43+id))
   const alpha=(.2+.53*ease((y-.53)/.24))*fade
   wisp(x*W,H*y,unit*(.84+(j%3)*.19),alpha,dark,d===1)
  }
 }
}
module.exports={height,draw}
