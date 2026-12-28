const {span}=require('./home-world')
const {cap}=require('./route')
const pi=Math.PI
function age(g){
 const e=g?.wonder
 if(!e||g.phase==='lost'||g.n<e.step||g.n>=e.step+9)return -1
 const t=g.time-e.start
 return t>=0&&t<8.6?t:-1
}
function make(c,W,H){
 const {oval,star,line}=require('./art')(c)
 const k=Math.min(W/390,H/700),mid=W/2
 const curve=(...a)=>c.bezierCurveTo(...a)
 function path(x,y){c.beginPath();c.moveTo(x,y)}
 function fill(color,edge,w=1.5){
  c.fillStyle=color;c.fill()
  if(edge)stroke(edge,w)
 }
 function stroke(color,w){c.strokeStyle=color;c.lineWidth=w;c.stroke()}
 function gradient(y,h,colors){
  const l=c.createLinearGradient(0,y,0,y+h)
  colors.forEach((col,i)=>l.addColorStop(i/(colors.length-1),col))
  return l
 }
 function glow(x,y,r,color){
  const l=c.createRadialGradient(x,y,0,x,y,r)
  l.addColorStop(0,color);l.addColorStop(1,color.slice(0,7)+'00')
  c.fillStyle=l;c.fillRect(x-r,y-r,r*2,r*2)
 }
 function whale(t,u){
  const wave=Math.sin(t*3.6),bend=26*Math.sin(5*u-1.6)+10*wave
  const ink='#163578',rim='#a9ffff'
  c.save();c.translate(-119,bend);c.rotate(-.38+wave*.27-.65*Math.cos(pi*u))
  path(8,3);curve(-5,-33,-39,-46,-57,-38)
  curve(-43,-32,-46,-5,-14,0);curve(-43,7,-34,31,-49,41)
  curve(-15,37,1,21,8,3)
  fill(gradient(-42,80,['#8cfaf4','#1878cc','#203f9b','#76ecff']),rim,2)
  path(-48,-36);curve(-27,-31,-28,-14,-5,-3);stroke('#f5fff9bb',2)
  c.restore()
  path(-123,bend-5)
  curve(-79,bend-2,-59,-49,-8,-57)
  curve(53,-70,121,-57,140,-21)
  curve(156,12,127,43,81,51)
  curve(-18,72,-59,bend+14,-123,bend+6)
  c.closePath()
  fill(gradient(-62,120,['#8af5fa','#1599d2','#1754aa','#382e88','#65bdda']),ink,2)
  c.save();c.clip()
  path(-114,bend+4);curve(-53,bend+9,8,61,73,28);curve(96,20,122,22,145,-3)
  c.lineTo(151,80);c.lineTo(-116,80)
  fill(gradient(5,52,['#fffac8','#dfffff','#98cfe8']),'#b6faff',2)
  for(let i=0;i<9;i++){
   const x=29+i*13
   path(x,35-12*Math.sin(i*.23));curve(x+9,38,x+1,54,x-11,62);stroke('#639ed48a',1.2)
  }
  for(let i=1;i<=56;i++){
   const x=(i*73%239)-105,y=-25+Math.sin(i*4.81)*21+9*Math.sin(x*.029)
   oval(x,y,1+i%3,.8+i%2,'#aefefa66')
  }
  for(let i=0;i<6;i++){
   const x=-41+i*23,y=-16-18*Math.sin(i*.72)
   if(i)line(x-23,-16-18*Math.sin((i-1)*.72),x,y,'#c0fffa8c',1)
   glow(x,y,11,'#66ffffaa');star(x,y,4+Math.sin(t*4+i),'#fff9c8')
  }
  c.restore()
  path(-118,bend-5);curve(-79,bend-2,-59,-49,-8,-57);curve(53,-70,121,-57,140,-21)
  stroke('#fffbdf',2.6)
  oval(87,2,8,8,'#8deeff');oval(87,1,6,7,'#092451');oval(89,-2,2.4,2.4,'#ffffff')
  path(102,12);curve(112,19,136,11,144,-1);stroke('#092955',2.2)
  c.save();c.translate(24,19);c.rotate(.24*Math.cos(t*3)-.12)
  path(9,1);curve(-17,7,-38,60,-91,60);curve(-59,40,-41,-14,4,-9)
  fill(gradient(-10,70,['#177cc5','#263a92','#63dce9']),ink,1.6)
  path(9,1);curve(-17,7,-38,60,-91,60);stroke('#c8ffff',2.4)
  for(let i=0;i<5;i++)oval(-10-i*10,6+i*8,2,1.4,'#a9f8ff')
  c.restore()
 }
 function spray(x,y,t){
  if(t<0||t>2.3)return
  for(let i=1;i<=52;i++){
   const u=(t-i%8*.056)/(1.05+.15*(i%6))
   if(u<0||u>=1)continue
   const dx=x+(i%2?1:-1)*(32+i*19%160)*k*u
   const dy=y-4*u*(1-u)*(24+i*47%135)*k
   const r=(2+i%6)*Math.sin(pi*u)*k
   if(i%4)oval(dx,dy,r*.69,r,'#fffef0d9')
   else star(dx,dy,r*1.7,'#fff4aa')
  }
 }
 function rainbow(t,y){
  const u=span(t,3.8,6.6)
  if(!u)return
  c.save();c.globalAlpha*=.66*u
  for(let j=0;j<2;j++){
   for(const [i,col] of ['#ff8585','#ffbd61','#fff69a','#87f5c8','#74dfff','#c8aaff'].entries()){
    c.beginPath();c.arc(mid,y+W*.16,W*(.69+j*.115-i*.012),pi,pi+pi*u)
    stroke(col,W*.0126)
   }
   c.globalAlpha*=.49
  }
  c.restore()
 }
 function breach(t,n){
  const floor=H*(.672-.035*span(n,64,70)),u=cap((t-.86)/5.1)
  const x=W*(.14+.72*u),y=floor+145*k-(H*.334+145*k)*4*u*(1-u)
  rainbow(t,floor)
  spray(W*.18,floor-18*k,t-1.08)
  if(u>0&&u<1){
   c.save();c.beginPath();c.rect(0,0,W,floor);c.clip()
   c.translate(x,y);c.rotate((u-.5)*2.67);c.scale(k,k)
   glow(0,0,187,'#fff7af77')
   whale(t,u)
   c.restore()
  }
  spray(W*.83,floor-17*k,t-4.65)
  for(let i=-1;i<=17;i++){
   const q=i/16
   const lift=Math.exp(-((q-.18)**2)*24-((t-1.85)**2)*1.8)+Math.exp(-((q-.83)**2)*33-((t-5.56)**2)*1.65)
   const r=(23+6*Math.cos(13.2*i+t)+32*lift)*k
   const py=floor+5*k-30*lift*k
   oval(W*q,py,r*1.45,r,gradient(py-r,r*2,['#fffde0','#ffd7b2','#ffc89d00']))
  }
 }
 function eclipse(t){
  const x=mid,y=H*.302,r=k*56
  const total=span(t,1.1,3.75)*(1-span(t,4.85,7.4))
  const dx=(t<4.2?-1:1)*(1-total)*r*2.5
  glow(x,y,r*2.65,'#ffbb5a9c')
  c.save();c.translate(x,y)
  c.globalAlpha*=total
  for(let i=0;i<96;i++){
   const a=i*2.4+t*.033,d=r*(1.1+.31*Math.sin(i*49.5+t*.53)**4)
   line(r*Math.cos(a),r*Math.sin(a),d*Math.cos(a),d*Math.sin(a),'#ffe49883',1+i%3)
  }
  c.restore()
  oval(x,y,r,r,'#fff7b1')
  c.save();c.globalAlpha*=span(t,.8,1.88)*(1-span(t,6.7,7.77))
  oval(x+dx,y,r*.956,r*.956,gradient(y-r,r*2,['#13254c','#06122b','#281e45']))
  c.restore()
  const a=2.6+t*1.08
  if(total>.8){
   const v=span(total,.8,.995),px=x+r*Math.cos(a),py=y+r*Math.sin(a)
   glow(px,py,44*k*v,'#fff7cb');star(px,py,20*k*v,'#fffdea')
   line(px-47*k*v,py,px+47*k*v,py,'#fff8ded9',1.6)
  }
 }
 function paint(g,n){
  const t=age(g)
  if(t<0)return
  c.save()
  c.globalAlpha*=span(t,0,.68)*(1-span(t,7.1,8.6))
  if(g.wonder.step===60)breach(t,n)
  else {c.globalAlpha*=span(t,.32,.68)*(1-span(t,7.1,7.96));eclipse(t)}
  c.restore()
 }
 paint.whale=whale
 return paint
}
module.exports={age,make}
