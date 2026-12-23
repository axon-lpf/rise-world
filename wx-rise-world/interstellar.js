// A compressed visual journey. The heliopause is shown schematically.
const clamp=x=>Math.min(1,Math.max(0,x))
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)}
const mix=(a,b,u)=>a+(b-a)*u
function title(n){
 if(n<680||n>=1000)return null
 return n<750?'太阳渐远':n<850?'日球层边界':'星际空间'
}
module.exports=function interstellar(c,orbits){
 function sun(x,y,r,glow){
  const radial=(a,b,d,e,f,h)=>typeof c.createRadialGradient==='function'?c.createRadialGradient(a,b,d,e,f,h):c.createLinearGradient(a,b,e+h,f+h)
  const g=radial(x,y,r*.68,x,y,r*glow)
  g.addColorStop(0,'#fff9d9');g.addColorStop(.19,'#ffe2a999')
  g.addColorStop(.55,'#ffad4833');g.addColorStop(1,'#ff873000')
  c.fillStyle=g;c.beginPath();c.arc(x,y,r*glow,0,Math.PI*2);c.fill()
  const core=radial(x-r*.28,y-r*.3,0,x,y,r)
  core.addColorStop(0,'#fffef0');core.addColorStop(.68,'#ffe4a0');core.addColorStop(1,'#f89536')
  c.fillStyle=core;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
 }
 function boundary(x,y,r,alpha){
  c.save();c.globalAlpha*=alpha
  for(let j=0;j<4;j++){
   c.beginPath()
   for(let i=0;i<=72;i++){
    const a=-1.25+i/72*2.5,rr=r+j*7+4*Math.sin(8*a+j*.6)+2*Math.sin(19*a)
    const px=x+rr*Math.cos(a),py=y+rr*Math.sin(a)*.77
    if(!i)c.moveTo(px,py);else c.lineTo(px,py)
   }
   c.strokeStyle=['#63c9e636','#86dfed72','#a5c6ed4a','#728bd32b'][j]
   c.lineWidth=[9,2,5,10][j];c.stroke()
  }
  c.restore()
 }
 return function draw(n,t,look,planet){
  if(n<640||n>=1000)return
  const enter=smooth((n-640)/45),exit=1-smooth((n-965)/35)
  const u=smooth((n-660)/100),v=smooth((n-760)/100),w=smooth((n-850)/120)
  const x=look?180:105,y=look?310:220
  c.save();c.globalAlpha*=enter*exit
  // The solar wind forms a broad, asymmetric boundary.
  const rim=smooth((n-710)/35)*(1-smooth((n-835)/40))
  if(rim>0)boundary(x-122,y,90+u*51,rim)
  const r=mix(38,6,u)*mix(1,.45,v)*mix(1,.43,w)
  const sx=x-32*u-31*w,sy=y-14*u+13*w
  sun(sx,sy,Math.max(1.6,r),3.1)
  const discovery=smooth((n-850)/35)
  if(discovery>0){
   c.save();c.globalAlpha*=discovery
   const px=look?237:177,py=look?340:226
   const id=planet>0?planet%7:2
   if(!orbits||!orbits.giant(c,id,px,py,look?62:42,-.28)){
    c.fillStyle='#87bddd';c.beginPath();c.arc(px,py,look?40:27,0,Math.PI*2);c.fill()
   }
   c.restore()
  }
  c.restore()
 }
}
module.exports.title=title
