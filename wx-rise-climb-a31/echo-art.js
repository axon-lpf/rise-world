const {span}=require('./home-world')
const tau=2*Math.PI
module.exports=function echoArt(c,{W,H,safe,dpr}){
 const {star,line,oval,poly,label}=require('./art')(c)
 const {lantern}=require('./trim')(c),gifts=require('./souvenir-art')(c)
 const {butterfly}=require('./yard-path')(c,glow)
 const k=Math.min(W/390,1.12),mid=W/2
 function glow(x,y,r,col){
  const gradient=c.createRadialGradient(x,y,0,x,y,r)
  gradient.addColorStop(0,col+'eb');gradient.addColorStop(.31,col+'58');gradient.addColorStop(1,col+'00')
  c.fillStyle=gradient;c.fillRect(x-r,y-r,r*2,r*2)
 }
 function leaf(mode,col){
  if(mode===2){
   poly([0,15,-6,8,-18,3,-13,0,-16,-10,-6,-7,0,-22,7,-7,17,-11,13,1,20,4,6,10],col)
   poly([0,-22,0,13,6,9,20,4,13,1,17,-11,7,-7],'#ff7443')
   line(0,8,-10,-2,'#fff4b8',1.1)
  }else if(mode===1){
   for(let i=0;i<5;i++){
    c.rotate(tau/5)
    oval(0,-9,7.2,11,col);oval(0,-5,4.5,7,'#ff7eb0')
    line(0,-1,0,-9,'#fff4c7',1);oval(0,-9,1.3,1.3,'#ffffdb')
   }
   star(0,0,6,'#fff3c9');return
  }else{
   c.beginPath();c.moveTo(0,16);c.bezierCurveTo(-21,1,-9,-16,0,-22)
   c.bezierCurveTo(16,-10,18,6,0,16);c.fillStyle=col;c.fill()
   for(let i=0;i<3;i++)line(0,10-i*6,8,1-i*6,'#46af94',1.6)
  }
  line(0,20,0,-13,'#ffefb0',1.6)
 }
 function icon(id,data,t,col){
  glow(0,0,36,col)
  if(id==='moon'||id==='stamp'){
   c.rotate(.14*Math.sin(t*2))
   gifts.draw(id==='moon'?1:0,data,0,0,.32,t,true)
  }else if(id==='light'){
   c.rotate(.18*Math.sin(t*3))
   lantern(data,0,-4,t,data===2?1.62:2)
  }else if(id==='leaf'){
   c.rotate(.36+.36*Math.sin(t*2.8));leaf(data,col)
  }else if(id==='wings'){
   for(let i=0;i<2;i++)butterfly(-25+13*Math.sin(2*t+i*3),-9+i*22+8*Math.cos(3*t+i),t+i,.72,true)
   butterfly(4,3*Math.sin(t*4),t,1.64,true)
  }else{
   star(0,0,23,col);star(0,0,14,'#fffce3')
  }
 }
 return function draw(g,{age:t,art,quiet}){
  const [id,note,col,,data]=art
  const fade=1-span(t,6.16,7.4),show=span(t,1.27,2.11)
  const y=safe+(H<690?115:144)
  c.save();c.setTransform(dpr,0,0,dpr,0,0)
  c.translate(mid,y);c.scale(k,k)
  c.globalAlpha*=fade
  // The first light traces the edge of the sky, above the landing surface.
  function point(a){
   const u=span(a,quiet?1.19:.02,2.12),dash=span(a,quiet?1.19:.02,quiet?1.74:.66)
   return [-198+41*dash+39*u+4*Math.sin(a*2.3),36*(1-u)-33*Math.sin(Math.PI*dash)+4*Math.cos(a*2)]
  }
  const [x,dy]=point(t)
  if(show){
   c.save();c.globalAlpha*=show
   const shade=c.createLinearGradient(0,-64,0,64)
   shade.addColorStop(0,'#07183700');shade.addColorStop(.4,'#071837d9')
   shade.addColorStop(.62,'#091538cc');shade.addColorStop(1,'#10183500')
   c.fillStyle=shade;c.fillRect(-W/k/2,-64,W/k,128)
   for(let i=0;i<2;i++){
    c.beginPath();c.moveTo(-209,8-i*16)
    c.bezierCurveTo(-134,-85+i*62,43,-15-i*46,212,-28+i*21)
    c.strokeStyle=col+'42';c.lineWidth=.8;c.stroke()
   }
   for(let i=0;i<20;i++){
    const p=(t*.16+i*.618)%1
    const px=-172+p*344,sy=Math.sin(i*8+t)*4+(i%2?1:-1)*(26+11*Math.cos(7*p+i))
    star(px,sy,(1.9+1.5*Math.sin(t*3+i))*Math.sin(p*Math.PI),col)
   }
   c.translate(31,4*(1-show))
   const name=g.homeName?'来自'+g.homeName:'来自我的星球',edge=12+7*name.length
   for(const d of [-1,1]){
    line(d*edge,-13,d*(edge+21),-13,col+'94',1)
    star(d*(edge+24),-13,3.2,col)
   }
   label(name,0,-13,14,col)
   label(note,0,12,Math.min(17,230/note.length),'#fff9e7')
   c.restore()
  }
  if(t<2.46){
   for(let j=18;j>=0;j--){
    const [a,b]=point(Math.max(0,t-j*.032)),r=(1-j/19)*(1-span(t,1.84,2.46))
    if(!j){glow(a,b,24*r+.01,col);star(a,b,10*r,'#fffad4')}
    else oval(a,b,2.2*r,2.2*r,col)
   }
  }
  if(show){
   c.translate(x,dy)
   for(let i=0;i<2;i++){
    const p=span(t,2.06+i*.4,3.57+i*.4)
    if(p>0&&p<1){
     c.save();c.globalAlpha*=.85*(1-p)
     c.beginPath();c.arc(0,0,16+43*p,0,tau);c.lineWidth=1.6-p
     c.strokeStyle=col;c.stroke();c.restore()
    }
   }
   const pop=show*(1+.12*Math.sin(Math.PI*span(t,1.85,2.53)))
   c.scale(pop,pop)
   for(let j=0;j<8;j++){
    const a=t*.57+j*tau/8,r=31+3*Math.sin(3*t+j)
    star(r*Math.cos(a),.91*r*Math.sin(a),2.6+1.7*Math.sin(4*t+j),col)
   }
   icon(id,data,t,col)
  }
  c.restore()
 }
}
