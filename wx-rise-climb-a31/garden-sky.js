// The same horizon frames a growing garden, the final landing and the postcard.
module.exports=function gardenSky(c){
 const {oval,star,line,poly}=require('./art')(c)
 const frac=x=>x-Math.floor(x)
 function gradient(a,b,...stops){
  const v=c.createLinearGradient(0,a,0,b)
  stops.forEach((s,i)=>v.addColorStop(i/(stops.length-1),s))
  return v
 }
 function glow(x,y,r,rgb){
  const v=c.createRadialGradient(x,y,0,x,y,r)
  v.addColorStop(0,rgb+'e6');v.addColorStop(.31,rgb+'71');v.addColorStop(1,rgb+'00')
  c.fillStyle=v;c.fillRect(x-r,y-r,r*2,r*2)
 }
 function dusk(t,aspect){
  glow(303,314,129,'#ffab6a')
  oval(303,314,36,36*aspect,gradient(278,350,'#fffee8','#fff4a5','#ffb96c'))
  for(let i=0;i<27;i++){
   const x=560*frac(i*.382+t*(.007+i%4*.0017))-85
   const y=184+frac(i*.697)*169,r=17+i%7*7
   const col=y>299?'#ff9777ae':'#ffac9a85'
   oval(x,y,r,1.8+i%4,col)
   oval(x-r*.15,y-3,r*.42,2+i%5,col)
   line(x-r*.73,y-2,x+r*.26,y-4,'#ffe6bbad',1.3)
  }
  for(let i=0;i<5;i++){
   const x=frac(t*.043)*540-57+i*13,y=227+Math.abs(i-2)*7+8*Math.sin(t)
   const h=4*Math.sin(t*4+i)
   line(x-6,y-h,x,y,'#553e71',1.7);line(x,y,x+6,y-h,'#553e71',1.7)
  }
 }
 function aurora(t){
  glow(248,206,222,'#0caeb3')
  for(let j=0;j<3;j++){
   const col=['#73ffbe','#52f6ff','#cc9bff'][j]
   const h=151+j*24
   const path=[]
   for(let i=0;i<=76;i++){
    const x=i*6-34,d=i/76
    const y=143+j*29+d*47+46*Math.sin(d*6.4+t*.57+j*.7)+21*Math.cos(d*12-t*.71+j)
    path.push([x,y])
   }
   c.beginPath()
   for(const [x,y] of path)c.lineTo(x,y)
   c.strokeStyle=col+'a9';c.lineWidth=1.8;c.stroke()
   for(let i=76;i>=0;i--){
    const [x,y]=path[i];c.lineTo(x+46,y-h)
   }
   c.closePath();c.fillStyle=gradient(0,280,col+'00',col+'50',col+'12');c.fill()
   for(const [i,[x,y]] of path.entries()){
    const len=18+h*(.31+.14*Math.sin(i*3.3+t)+.21*Math.sin(i*.36+t))
    const fade=gradient(y-len,y,col+'00',col+'23',col+'48')
    line(x,y,x+len*.28,y-len,fade,2.3)
   }
  }
 }
 function hills(t,warm){
  const shades=warm?['#ad5473','#753f72','#352c5b']:['#347b9a','#235073','#102c54']
  for(let j=0;j<3;j++){
   const pts=[]
   for(let i=0;i<=26;i++){
    const x=i*16-10,y=348+j*37+19*Math.sin(i*.82+3*j)+11*Math.sin(i*3.6+j)-.0012*(x-195)**2
    pts.push(x,y)
   }
   poly([...pts,405,512,-10,512],shades[j])
   for(let i=2;i<pts.length-2;i+=2){
    const x=pts[i],y=pts[i+1]
    if(y<pts[i-1]&&y<pts[i+3]){
     poly([x-16,pts[i-1],x,y,x+16,pts[i+3],x+5,y+9,x-9,pts[i-1]+14],warm?'#ffba8949':'#b3fffb74')
    }
   }
  }
  for(let i=0;i<48;i++){
   const x=frac(i*.382)*390,y=417+19*Math.cos(i*2)+9*Math.sin(t+i)
   oval(x,y,1.2,1.6,i%3?'#ffc479':'#fff7c4')
  }
 }
 return function sky(mode,t,w,h){
  if(!mode)return
  const warm=mode===1
  c.save();c.scale(w/390,h/510)
  c.fillStyle=warm?
   gradient(0,440,'#131942','#483377','#a45193','#fa8084','#ffbf79','#513755'):
   gradient(0,440,'#040f32','#132165','#075881','#27939d','#85dabe','#153467')
  c.fillRect(0,0,390,510)
  if(warm)dusk(t,w*510/(h*390));else aurora(t)
  for(let i=0;i<99;i++){
   const x=frac(i*.754)*390,y=frac(i*.427)*(warm?200:290)
   if(i%9)oval(x,y,.7,.7,'#fffee59b')
   else star(x,y,2.6+1.8*Math.cos(t*1.7+i),'#fff9d4')
  }
  hills(t,warm)
  c.fillStyle=gradient(365,510,'#09163800','#0b183965','#081733')
  c.fillRect(0,365,390,145)
  c.restore()
 }
}
