const {byId}=require('./city')
// The same landing clock drives the horizon light, water and foreground flight.
const {cap}=require('./route')
const ease=x=>{x=cap(x);return x*x*(3-2*x)}
module.exports=function dawn(c,W,H){
 const {oval,star,box,poly,line}=require('./art')(c)
 const k=Math.min(W/390,H/770)
 function sun(city,t){
  if(t<0||t>=5)return
  const x=W*byId(city).sun,y=H*((city===2?.673:city?.629:.7)+.118*(1-ease(t/2)))
  c.save();c.globalAlpha*=ease(t/.82)*(1-ease((t-3.1)/1.9))
  const wash=c.createLinearGradient(0,0,0,H)
  for(const [p,col] of [[0,'#533eac66'],[.29,'#ff96ae40'],[.54,'#ffb66fb5'],[.77,'#ffe997b0'],[1,'#ffca7300']])wash.addColorStop(p,col)
  c.fillStyle=wash;c.fillRect(0,0,W,H)
  const glow=c.createRadialGradient(x,y,10*k,x,y,192*k)
  glow.addColorStop(0,'#fffcd6');glow.addColorStop(.26,'#ffe778dc');glow.addColorStop(.63,'#ffab5c65');glow.addColorStop(1,'#ff907600')
  c.fillStyle=glow;c.fillRect(0,0,W,H)
  c.save();c.translate(x,y)
  c.rotate(.12*Math.sin(t))
  const rays=c.createLinearGradient(0,0,0,-H*.42)
  rays.addColorStop(0,'#fffbbc90');rays.addColorStop(1,'#fffdb300')
  for(let i=-5;i<=5;i++){
   const r=H*.44,a=i*.245
   poly([0,0,r*(a-.028),-r,r*(a+.045),-r],rays)
  }
  c.restore()
  oval(x,y,29*k,29*k,'#fffde0')
  oval(x,y+6*k,89*k,1.6*k,'#ffffd4bc')
  c.restore()
 }
 function glitter(t,x,y,shine){
  const a=c.globalAlpha
  for(let i=0;i<66;i++){
   const d=(i*.618)%1,dx=Math.sin(14*i+t*.83)*(21+d*64)
   const px=x+dx*k,py=y+k*(9+d*123),v=.5+.5*Math.sin(7*t+i*4.19)
   c.globalAlpha=a*v
   oval(px,py,(4+12*v)*k,1.35*k,shine||'#ffe678')
   if(i%5===0)star(px,py,(2+6*v)*k,'#fffde6')
  }
  c.globalAlpha=a
 }
 function heron(x,y,t,s){
  c.save();c.translate(x,y);c.scale(s,s)
  function wing(h,col){
   c.beginPath();c.moveTo(3,-2);c.bezierCurveTo(-3,h*.9,-17,h*1.14,-34,h*.85)
   c.quadraticCurveTo(-20,h*.52,-14,h*.19);c.lineTo(-4,3);c.fillStyle=col;c.fill()
  }
  wing(27*Math.cos(t*6+.6),'#a6c7d2')
  line(-9,0,-32,4,'#315175',1.6);line(-12,2,-30,7,'#315175',1.2)
  oval(-5,0,14,4.6,'#fffcf4')
  c.beginPath();c.moveTo(3,0);c.bezierCurveTo(16,1,4,-12,18,-10)
  c.strokeStyle='#fffef4';c.lineWidth=4;c.stroke()
  oval(18,-10,5,3.6,'#fff');oval(20,-11,1,1,'#222e58')
  poly([22,-11,36,-9,22,-8],'#ee8b26')
  wing(31*Math.cos(t*6),'#fffef9')
  c.restore()
 }
 function water(city,t,horizon,ferry,light){
  if(t<0||t>=5)return
  c.save();c.globalAlpha*=ease(t/.65)*(1-ease((t-4)/1))
  glitter(t,light?.x??W*(city===2?.34:.38),horizon,light?.shine)
  if(city===1){
   const x=(W+180*k)*ease((t-.24)/4.45)-90*k,y=horizon+75*k
   for(let i=0;i<5;i++)oval(x-k*(10+12*i),y-k*(55+i*6+3*Math.sin(t*5+i)),k*(4+i),k*4,'#fff8e2bd')
   ferry(x,y,k*1.37,t,light)
  }
  c.restore()
 }
 function rail(t,pan,n){
  // Draw in bridge space, so the tunnel and the track stay aligned.
  if(n<=7||n>=18)return
  c.save();c.globalAlpha*=ease((n-7)/2)*(1-ease((n-14)/4))
  if(t>=0&&t<4){
   c.save();c.globalAlpha*=ease(t/.46)*(1-ease((t-2)/2))
   for(let i=0;i<10;i++){
    const x=(i-5)*51+(i<5?-1:1)*ease(t/3)*149,y=-43+17*Math.sin(i*5+t)
    const mist=c.createRadialGradient(x,y,0,x,y,88)
    mist.addColorStop(0,'#fff9eeb5');mist.addColorStop(1,'#fff3d800')
    c.fillStyle=mist;c.fillRect(x-88,y-88,176,176)
   }
   c.restore()
  }
  c.translate(0,48)
  for(let i=-5;i<=5;i++)box(i*68,2,8,32,1,'#526782')
  box(-350,0,700,7,1,'#304d64');box(-350,0,700,2,1,'#ffe3be')
  const head=288-194*(t-.32)
  if(t>=0&&t<5)for(let i=0;i<5;i++){
   const x=head+i*58
   box(x,-25,57,25,5,'#164061');box(x+1,-24,55,21,5,'#fff9db')
   box(x+1,-10,55,5,1,'#fc5a38')
   for(let j=0;j<5;j++)box(x+4+10*j,-21,8,9,2,'#2b5477')
   if(!i){oval(x+3,-7,3,2,'#fffc94');star(x,-7,8,'#ffe984')}
  }
  c.translate(-22+pan*22,0)
  for(let i=0;i<4;i++){
   box(-42+i*24,27,9,94,1,'#364963')
   box(-42+i*24,32,3,90,1,'#bc795d')
  }
  box(-35,-126,53,10,1,"#554865");line(-22,-126,-22,-142,"#735265",2)
  box(-44,-118,78,151,2,'#ffce93');box(29,-118,18,151,1,'#985660')
  for(let i=0;i<6;i++){
   const y=-112+14*i
   for(let j=0;j<5;j++)box(-39+14*j,y,9,9,1,(i+j)%3?'#366581':'#fff0a2')
   box(-47,y+10,79,3,1,'#bb6950')
  }
  for(let j=0;j<5;j++)box(-39+14*j,9,9,14,1,'#435974')
  box(-47,26,78,6,1,'#aa5b43')
  box(-44,32,91,4,1,'#5c4950')
  box(-46,-34,78,37,1,'#9b504a');box(-46,-31,78,5,1,'#ffc985')
  for(let j=0;j<6;j++)box(-42+12*j,-22,8,17,1,'#643e4c')
  box(-44,-4,76,5,1,'#fdc581')
  for(const x of [-46,32]){
   const light=cap(1-Math.abs(head-x+22)/46)
   if(light)star(x,-10,light*16,'#fff6a7')
  }
  c.restore()
 }
 function fly(g){
  const t=g.time-g.encounter.start
  if(t<0||t>=5)return
  const city=byId(g.city).scene
  c.save();c.globalAlpha*=ease(t/.4)*(1-ease((t-4)/1))
  if(city===1){
   for(const [a,b,delay] of [[.54,.647,1.3],[.79,.647,1.9],[.84,.7,2.23],[.27,.741,2.77],[.61,.754,3.1]]){
    const v=cap(1-Math.abs(t-delay)/.55)
    if(!v)continue
    star(a*W,b*H,20*k*v,'#ffe48b');star(a*W,b*H,13*k*v,'#fffdfb')
    line(a*W-31*v,b*H,a*W+31*v,b*H,'#fffddfc8',1.3)
   }
  }
  if(city===2)for(let i=0;i<3;i++){
   const u=(t-.75-i*.36)/3.2
   heron(W*(1.32*u-.16),H*(.84-.155*ease(u)+i*.029)+5*Math.sin(7*u),t+i,.93*k*(1-i*.18))
  }
  const u=cap((t-.38)/4.24),dir=city===3?-1:1
  const x=v=>W*(.5+dir*(v-.5)*1.34)
  const y=v=>H*((city?.72:.68)+.07*v-.5*v*v)+(city?0:Math.sin(7*v)*H*.055)
  c.globalAlpha*=city?.85:1
  const colors=g.daylight===3?['#aa8fff','#82caff','#fffad4','#95faff','#76a3ff']:['#fc7393','#ffb245','#fff591','#73f8de','#8195ff']
  for(let i=0;i<5;i++)for(let j=0;j<24;j++){
   const a=u-j*.02,b=a-.021
   if(b<=0)continue
   c.save();c.globalAlpha*=(1-j/24)*.87
   const dy=(i-2)*3.2*k
   line(x(a),y(a)+dy,x(b),y(b)+dy,colors[i],3.6*k)
   if(i===2&&j%4===1)star(x(a),y(a)+Math.sin(j+t*6)*11*k,5*k,'#fff9c4')
   c.restore()
  }
  c.translate(x(u),y(u));c.scale(dir*k,k);c.rotate(Math.atan2(H*(.07-u+(city?0:.385*Math.cos(7*u))),W*1.34))
  const size=city?.68:1.12;c.scale(size,size)
  poly([-30,-18,38,0,-20,17,-12,0],'#285688')
  poly([-28,-16,36,0,-10,0],'#fffdf3')
  poly([-10,0,36,0,-15,12],'#76bbdf')
  poly([-19,15,-7,3,36,0],'#fff8df')
  poly([-19,15,-6,3,3,3],'#fc7048')
  c.restore()
 }
 return {sun,water,rail,fly}
}
