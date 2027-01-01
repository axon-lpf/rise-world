// Coordinates are in the river basin, not in the camera plane. Roads,
// banks, roofs and moving boats project through the same lens.
const {camera,projector,cache,ease,frac}=require('./vista')
const {sin,cos,PI}=Math
function brushes(c,v,W,H,n,s){
 const P=v.point,k=Math.min(W/390,H/770)
 const {oval:circle,line}=require('./art')(c)
 const oval=typeof c.ellipse==='function'?(x,y,w,h,f)=>{
  if(x+w< -1||x-w>W+1||y+h< -1||y-h>H+1)return
  c.beginPath();c.ellipse(x,y,w,h,0,0,2*PI);c.fillStyle=f;c.fill()
 }:circle
 const {path,face,stroke,visible,plane}=projector(W,H)(c,P)
 const poly=(pts,f)=>path(pts.map(a=>P(...a)),f)
 const seg=(a,b,f,w=1)=>stroke(P(...a),P(...b),f,w)
 const grad=(y,Y,colors)=>{
  const g=c.createLinearGradient(0,y,0,Y)
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
  return g
 }
 function field(colors){
  const y=Math.max(0,v.sky-1)
  const top=Math.min(H-y,Math.max(0,P(0,-5400)[1]-y))
  if(top>0){
   c.fillStyle=grad(y,y+top,[colors[0]+'00',colors[0]])
   c.fillRect(0,y,W,top)
  }
  c.fillStyle=grad(y+top,H,colors);c.fillRect(0,y+top-.5,W,H-y-top+1)
 }
 // The far ridge and river glints share the ground projection, including
 // during the steepest part of the turn. Suppress sub-pixel detail at height.
 function ridge(colors){
  if(n>=16)return
  c.save();c.globalAlpha*=1-ease((n-7)/9)
  for(let j=0;j<colors.length;j++){
   const a=[],z=-2210+540*j
   for(let i=-43;i<=43;i++){
    const x=i*48,t=i*.25+j*3.8
    a.push(P(x,z,400-j*89+107*sin(t)+41*sin(t*2.6)+23*cos(t*5.9)))
   }
   path([...a,P(2064,z,-80),P(-2064,z,-80)],colors[j])
  }
  c.restore()
 }
 function water(x,z,w,d,colors,shine){
  if(n>=15)return
  const y=P(x,z)[1],Y=P(x,z+d)[1]
  c.save();c.globalAlpha*=1-ease((n-5)/10)
  plane(x-w/2,z,w,d,0,grad(y,Y,[...colors,colors[colors.length-1]+'00']))
  for(let i=0;i<75;i++){
   const u=frac(i*.618),X=x+(frac(i*.31468+sin(i)*.29)-.5)*w,Z=z+u*d
   const b=3+12*frac(i*.853)
   seg([X-b,Z],[X+b,Z],i%5?shine:colors[0],.85+u*.63)
  }
  c.restore()
 }
 function ring(x,z,r,d,h,count=16,rough=0,phase=0){
  return Array.from({length:count},(_,i)=>{
   const a=i*2*PI/count+phase,f=1+rough*(sin(a*3+x)+.6*cos(a*5+z))
   return P(x+cos(a)*r*f,z+sin(a)*d*f,h)
  })
 }
 const patch=(x,z,r,d,h,f,q=0)=>path(ring(x,z,r,d,h,20,q),f)
 function strip(pts,w,f,h=0){
  const l=[],r=[]
  for(let i=0;i<pts.length;i++){
   const [x,z]=pts[i],a=pts[i-1]||pts[0],b=pts[i+1]||pts[i]
   const dx=b[0]-a[0],dz=b[1]-a[1],m=w*.5/Math.hypot(dx,dz)
   l.push(P(x+dz*m,z-dx*m,h));r.push(P(x-dz*m,z+dx*m,h))
  }
  path(l.concat(r.reverse()),f)
 }
 function unit(x,z,h=0){
  const a=P(x,z,h),b=P(x+10,z,h)
  return Math.hypot(a[0]-b[0],a[1]-b[1])/10
 }
 function tree(x,z,r,h=0,leaf='#3f946b',tip='#a9ce5a',shade='#245c54'){
  const R=r*unit(x,z,h),a=P(x,z,h)
  if(!visible(a,R*4))return
  const [X,Y]=P(x,z,h+r*1.64)
  if(R>2)line(...a,X,Y,shade,R*.44)
  if(R>4)oval(X,Y,R*1.18,R*1.12,shade)
  oval(X-R*.11,Y-R*.23,R,R,leaf)
  oval(X-R*.28,Y-R*.6,R*.68,R*.56,tip)
 }
 function block(x,z,w,d,h,b,front,side,roof){
  const a=P(x,z,b),l=P(x+w,z,b),e=P(x+w,z+d,b),r=P(x,z+d,b)
  const A=P(x,z,b+h),L=P(x+w,z,b+h),E=P(x+w,z+d,b+h),R=P(x,z+d,b+h)
  face(a,A,R,r,side);face(l,L,E,e,side);face(r,R,E,e,front);face(A,L,E,R,roof)
 }
 // Hipped roof and a ridge with raised corners.
 function house(x,z,w,d,b,h,wall='#ffdfb1',tile='#355374',lit='#608194',side='#995947'){
  if(z< -1120&&w<211){
   // At this depth the roof is only a few pixels deep.
   plane(x-.55*w,z-.53*d,w*1.1,d*1.06,b+h,tile)
   plane(x-.52*w,z,w*1.04,d*.48,b+h+1,lit)
   face(P(x-w*.45,z+d*.5,b),P(x+w*.45,z+d*.5,b),P(x+w*.45,z+d*.5,b+h),P(x-w*.45,z+d*.5,b+h),wall)
   return
  }
  block(x-w*.45,z-d*.45,w*.9,d*.9,h,b,wall,side,tile)
  const y=b+h,a=P(x-w*.57,z+d*.55,y),e=P(x+w*.57,z+d*.55,y)
  const l=P(x-w*.57,z-d*.55,y),r=P(x+w*.57,z-d*.55,y)
  const A=P(x-w*.34,z,y+d*.35),B=P(x+w*.34,z,y+d*.35)
  face(l,r,B,A,tile);path([l,A,a],lit);path([r,B,e],side);face(a,e,B,A,lit)
  const u=unit(x,z)
  stroke(A,B,tile,Math.max(.55,w*.045*u/k))
  if(w*u>12){
   for(let j=-1;j<=1;j++)seg([x+j*w*.24,z+d*.45,b],[x+j*w*.24,z+d*.45,b+h*.78],side,Math.max(.8,w*.086*u/k))
   stroke(a,e,tile,Math.max(.7,w*.04*u/k))
  }
 }
 function tower(x,z,b,r,layers,colors){
  const [tile,edge,wall,side,light]=colors
  for(let j=0;j<layers;j++){
   const R=r*(1-.073*j),y=b+j*r*.67,d=r*.51
   const a=ring(x,z,.69*R,.69*R,y,8,0,.393),u=ring(x,z,.69*R,.69*R,y+d,8,0,.393)
   for(let i=0;i<4;i++)face(a[i],a[i+1],u[i+1],u[i],i===1?wall:side)
   const roof=ring(x,z,R,R,y+d,8,0,.393),peak=ring(x,z,R*(j===layers-1?.13:.46),R*(j===layers-1?.13:.46),y+d+r*(j===layers-1?.68:.27),8,0,.393)
   const m=unit(x,z,y)
   if(m*r>5){
    for(let i=-2;i<3;i++)seg([x+i*.217*R,z+R*.58,y+r*.06],[x+i*.217*R,z+R*.58,y+d],light,Math.max(.75,.083*R*m/k))
   }
   path(roof,tile)
   for(let i=0;i<8;i++){
    const t=(i+1)%8
    face(roof[i],roof[t],peak[t],peak[i],i%3?tile:side)
    stroke(roof[i],roof[t],edge,Math.max(.57,m*r*.051/k))
   }
   path(peak,edge)
   if(m*r>13&&n<15){
    for(let i=0;i<4;i++){
     const a=roof[i],b=roof[i+1],w=Math.max(1,m*1.15)
     stroke(a,peak[i],edge+'a0',.9)
     stroke(a,[a[0]+(a[0]-b[0])*.07,a[1]-.105*m*r],tile,1.6*w)
     stroke([a[0],a[1]+2*w],[b[0],b[1]+2*w],tile,1.75*w)
    }
    seg([x-R*.66,z+R*.66,y+1],[x+R*.66,z+R*.66,y+1],edge,2)
   }
  }
  seg([x,z,b+r*(layers*.67+.45)],[x,z,b+r*(layers*.67+1.06)],light,1.55)
 }
 function arch(x,z,w,d,count,h,col='#e8debd',side='#4f7d7b'){
  const r=w/count
  for(let i=0;i<count;i++){
   const a=x+r*i
   const ends=[P(a,z,h),P(a+r,z,h),P(a+r,z,0)]
   for(let j=0;j<=10;j++){
    const u=j*PI/10
    ends.push(P(a+r*(.5+.45*cos(u)),z,h*.86*sin(u)))
   }
   path(ends.concat([P(a,z,0)]),side)
   if(n<14&&z>0){
    c.save();c.globalAlpha*=1-ease((n-7)/7)
    for(let j=3;j<13;j++)stroke(ends[j],ends[j+1],col,j%2?1.8:1.3)
    seg([a,z,h-3],[a+r,z,h-3],col,1.5)
    c.restore()
   }
  }
  plane(x,z-d,w,d,h,col)
  for(let j=0;j<2;j++){
   const Z=z-j*d
   seg([x,Z,h],[x+w,Z,h],side,1.6)
   for(let a=x;a<=x+w;a+=r/3)seg([a,Z,h],[a,Z,h+9],col,1.4)
   seg([x,Z,h+9],[x+w,Z,h+9],col,1.4)
  }
 }
 function hill(x,z,r,d,h,colors){
  const a=P(x,z),u=unit(x,z)
  if(!visible(a,(h+r+d)*u*1.6))return
  const top=x+r*.26*sin(x),Z=z-d*.12
  const rim=ring(x,z,r,d,0,9,.125)
  const peak=ring(top,Z,r*.236,d*.26,h,6,.08)
  const A=P(x-r*.7,z,h*.53),B=P(x+r*.71,z,h*.54)
  const smooth=(pts,col)=>{
   const middle=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2]
   c.beginPath();c.moveTo(...middle(pts[pts.length-1],pts[0]))
   for(let i=0;i<pts.length;i++)c.quadraticCurveTo(...pts[i],...middle(pts[i],pts[(i+1)%pts.length]))
   c.fillStyle=col;c.fill()
  }
  smooth(rim,colors[1])
  smooth([rim[4],A,peak[3],peak[4],peak[5],peak[0],B,rim[0],rim[1],rim[2],rim[3]],colors[0])
  smooth([rim[0],rim[1],rim[2],peak[1],peak[0],B],colors[1])
  smooth([rim[3],A,peak[3],peak[2]],colors[2])
  smooth(peak,colors[2])
 }
 function skiff(x,z,t,roof='#b65632',size=1){
  const u=unit(x,z)*size
  if(!visible(P(x,z),90*u))return
  for(const i of [-1,1])seg([x,z+i*6*size],[x-71*size,z+i*size*19],'#f4fff18e',1.6)
  const p=(a,b,h=0)=>P(x+a*size,z+b*size,h*size)
  path([p(-34,0),p(-21,-9),p(15,-9),p(37,0,4),p(17,9),p(-22,9)],'#65433c')
  patch(x,z,24*size,6*size,3*size,'#ecc07a')
  house(x,z,26*size,13*size,4*size,8*size,'#ffcf88','#533d39',roof)
  stroke(p(-17,0,10),p(-31+6*sin(3*t),19),'#f2dfaf',1)
 }
 return {ridge,water,c,P,k,v,n,s,W,H,oval,line,path,face,stroke,visible,plane,poly,seg,field,grad,ring,patch,strip,unit,tree,block,house,tower,arch,hill,skiff}
}
module.exports=function aerial(c,W,H,design){
 const city=cache(c,W,H),near=require('./city-height').draw(c,W,H)
 const {cloud}=require('./art')(c),k=Math.min(W/390,H/770)
 return function scene(n,t,s,age=-1){
  const v=camera(n,W,H,design.view,true)
  const dark=design.dark||s?.night
  c.save()
  city(n,pen=>{
   const a=brushes(pen,v,W,H,n,s)
   design.land(a)
   // Keep distant silhouettes soft and preserve texture beneath the player.
   const low=v.point(0,-1350)[1]
   const tint=dark?'#594684':s?.dusk?'#ff9765':design.mist||'#cde9f3'
   const y=v.sky-H*.19
   pen.fillStyle=a.grad(y,Math.max(y+1,low),[tint+'00',tint+'2f',tint+'58',tint+'00'])
   pen.fillRect(0,y,W,Math.max(0,low-y))
  },s?.i)
  if(design.move)design.move(brushes(c,v,W,H,n,s),t,age)
  c.restore()
  if(n>6){
   c.save()
   c.globalAlpha=ease((n-6)/10)
   const quiet=c.createLinearGradient(0,0,0,H*.71)
   const tint=dark?'#443973':'#c6e5fa'
   for(const [i,w] of [[0,'6b'],[.36,'30'],[.8,'43'],[1,'00']])quiet.addColorStop(i,tint+w)
   c.fillStyle=quiet;c.fillRect(0,0,W,H*.71);c.restore()
  }
  c.save();c.globalAlpha=1-.46*ease(n/10)
  near(design.id,n,t,H*1.29,dark)
  c.restore()
  if(n>23&&n<50)for(let i=0;i<12;i++){
   const y=(n-26-i*.94)*.076-.16
   if(y<-.12||y>1.2)continue
   const x=W*(i%2?.97:.03)+k*(21*sin(t*.24+i)+(i%2?-1:1)*i*6)
   c.save();c.globalAlpha*=dark?.38:.78;c.translate(x,H*y);c.scale(k*(1+i*.12),k*(.44+i*.05))
   cloud(-20,19,1,'#c4eafa52');cloud(0,0,1,'#fff8eec7');cloud(48,4,.72,'#ffffff80')
   c.restore()
  }
 }
}
