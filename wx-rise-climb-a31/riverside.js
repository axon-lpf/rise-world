const {cap}=require('./route')
const bank=require('./riverbank')
const ease=x=>{x=cap(x);return x*x*(3-2*x)}
const frac=x=>x-Math.floor(x)
module.exports=function riverside(c,W,H,images,dawn){
 const {height}=require('./city-height')
 const {release}=require('./vista')
 const {oval}=require('./art')(c)
 const {glow}=require('./city-art')(c)
 const k=Math.min(W/390,H/770)
 const lights=require('./shanghai')(c,W,H)
 const {ferry,willow}=bank(c,rect,glow)
 function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function wash(y,h,...stops){
  const v=c.createLinearGradient(0,y,0,y+h)
  stops.forEach((col,i)=>v.addColorStop(i/(stops.length-1),col))
  return v
 }
 function sky(city,t,n,horizon,s){
  const colors=s?s.sky:city===1?['#198fe6','#59cbfb','#bceffb','#fff3ce']:
   city===2?['#2099d6','#75dada','#cdeddc','#fff5c6']:['#4179c4','#80c7ed','#ffe2c6','#ffb886']
  rect(0,0,W,H,wash(0,horizon,...colors))
  if(s)lights.sky(s)
  // Long cloud wisps cross behind the launch path.
  for(let i=0;i<7;i++){
   const u=frac(i*.281+.0045*t+i*.0013*t),x=u*(W+210*k)-105*k
   const y=H*(.19+.068*i+.174*height(n))
   const w=k*(.75+.25*Math.sin(i*13))
   c.save();c.translate(x,y);c.scale(i%2?w:-w,w*(.66+.36*Math.cos(7*i)))
   c.globalAlpha=(s?.night ? .13 : s?.dusk ? .34 : s?.i===1 ? .7 : .5)+.095*Math.sin(i)
   c.beginPath();c.moveTo(-75,2);c.quadraticCurveTo(-58,-7,-44,-5)
   c.bezierCurveTo(-36,-26,-13,-12,-15,-10)
   c.bezierCurveTo(-7,-39,32,-35,30,-11);c.quadraticCurveTo(47,-16,51,-4)
   c.lineTo(85,3);c.quadraticCurveTo(10,8,-75,2);c.fillStyle=s?wash(-34,43,...s.cloud):wash(-34,43,'#fffdec','#fcfffd','#cbf4ff1f');c.fill()
   c.beginPath();c.moveTo(-15,-10);c.bezierCurveTo(-6,-39,31,-34,30,-11)
   c.bezierCurveTo(26,-28,11,-25,8,-20);c.quadraticCurveTo(-5,-22,-15,-10)
   c.fillStyle=s?s.cloud[0]:'#fffcee';c.fill()
   oval(2,5,46,1.3,'#fffdeb8c');oval(-46,9,29,.7,'#fffbee99')
   c.restore()
  }
  const dusk=s?0:ease((n-20)/10)
  if(dusk){
   c.save();c.globalAlpha=dusk
   rect(0,0,W,horizon,wash(0,horizon,'#424197','#9887caab','#ffae89','#ffcf8c'))
   c.restore()
  }
 }
 // Leave room for the river through the opening in the existing streetscape.
 // The kitten's window and pigeon roost use this same foreground transform.
 function street(city,n,spot,t,light){
  // Clear the near eaves before the jump off the causeway.
  const fall=city===2?ease((n-2)/11):ease((n-6)/12),scale=city===2?.51:.64
  const s=H/701*(scale-.12*ease(n/13)),bottom=H+fall*H*.28
  const x=W*spot.anchor-spot.window*s
  if(fall<1&&images.street?.complete&&images.street.width){
   c.save();c.translate(x,bottom-701*s);c.scale(s,s)
   c.beginPath()
   const edge=city===3?
    [1120,701,1120,263,1071,293,1026,328,1006,365,947,400,939,450,912,474,939,495,865,523,867,566,842,577,843,610,787,623,787,646,728,667,726,701]:
    [0,701,0,245,44,261,90,284,122,332,192,384,222,376,238,389,253,391,262,405,250,415,239,440,235,465,324,514,311,530,320,563,350,574,400,598,392,615,433,616,462,649,527,652,552,688,580,701]
   c.moveTo(edge[0],edge[1]);for(let i=2;i<edge.length;i+=2)c.lineTo(edge[i],edge[i+1])
   c.closePath();c.clip()
   c.drawImage(images.street,0,0,1120,701)
   if(light){
    rect(0,0,1120,701,light.street)
    if(light.lamps>.2){
     c.globalAlpha*=light.lamps
     for(const [a,b] of [[311,650],[311,669],[329,650],[329,669],[248,639],[262,641]]){
      glow(a+2,b+6,21,'#ffae62')
      rect(a,b,5,11,'#ffda83')
     }
    }
   }
   c.restore()
  }
  if(city===2&&fall<1)willow(W,H*(.683+.45*fall),k*.61,t)
  return {s,x,bottom,spot}
 }
 const create=require('./roofscape')
 const views={
  1:create(c,W,H,require('./bund')),
  2:create(c,W,H,require('./lake')),
  3:create(c,W,H,require('./gorge')(false))
 }
 function draw(n,t,city,spot,age=-1,slot){
  const timed=city===1&&slot!=null
  const rise=ease((n-26)/23)
  const h=height(n),y=H*(.845+.149*h+.151*rise)
  const s=timed?lights.frame(slot,n,t,age,y):null
  sky(city,t,n,y,s)
  if(!s)dawn.sun(city,age)
  const view=views[city]
  view(n,t,s,age)
  if(city!==3)dawn.water(city,age,y,ferry,s)
  return street(city,n,spot,t,s)
 }
 draw.release=()=>release(c)
 return draw
}
