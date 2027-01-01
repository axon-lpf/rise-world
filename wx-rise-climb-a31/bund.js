const {frac,ease}=require('./vista')
const buildings=require('./roofline')
module.exports={
 id:1,view:{x:28,pan:20,bend:1,yaw:-.145,y:.867,lift:.88},
 land(a){
  const {P,c,s,field,strip,patch,plane,block,tree,seg,unit,oval,house}=a
  const i=s?.i??1,bright=i>=2
  const high=buildings(a,i)
  const g=['#a1838e','#839ca9','#7b4f6b','#363062'][i],park=['#878b73','#499979','#954755','#304b70'][i]
  const road=['#fac7a1','#dddfd5','#f89551','#cb825c'][i],gold=bright?'#ffe476':'#f6ede3'
  field([['#f4afb1','#936e7a'],['#abdaed','#708ca5'],['#d06c95','#8e4264'],['#483d7a','#292448']][i])
  const corners=[[-1450,-5720],[-582,-3900],[-846,-2700],[-110,-1874],[-73,-1460],[-270,-1080],[-112,-745],[52,-426],[-55,-130],[-51,34],[-10,300],[416,640],[780,1450]]
  const round=pts=>pts.flatMap(([x,z],i)=>{
   if(i===pts.length-1)return [[x,z]]
   const [X,Z]=pts[i+1]
   return [[.75*x+.25*X,.75*z+.25*Z],[.25*x+.75*X,.25*z+.75*Z]]
  })
  const curve=round(round(corners))
  for(let j=-7;j<=7;j++)plane(j*228,-5900,15,7060,0,road)
  for(let j=0;j<28;j++)plane(-1850,513-j*202,3680,17,0,road)
  for(const [r,f] of [[401,park],[340,road],[290,g],[278,park],[244,s?.water[2]||'#0089ba'],[220,s?.water[1]||'#32bad2']])strip(curve,r,f)
  const center=z=>{
   for(let j=1;j<curve.length;j++){
    const [x,y]=curve[j],[X,Y]=curve[j-1]
    if(z<=y)return X+(x-X)*(z-Y)/(y-Y)
   }
   return -2000
  }
  // Riverbank streets follow both bends of the Pujiang.
  for(let j=0;j<24;j++){
   const z=-4250+j*184
   for(let b=-6;b<=5;b++){
    const x=b*221-68
    if(Math.abs(x-center(z))<265||Math.abs(x-center(z+92))<198||z>-640&&Math.abs(x)<390)continue
    const f=frac(j*.476+b*.719)
    if(f<.32||x>0&&f>.85){
     patch(x,z,93,68,0,park)
     tree(x,z,27)
    }else{
     high(x,z,86,92,62+f*117)
     if(f<.63)high(x+88,z+36,61,74,56+142*frac(b*.142+j*.606))
    }
   }
  }
  // Each quay follows the outside of the same river strip.
  for(let j=0;j<25;j++){
   const z=-690+j*39,x=center(z)
   const d=(center(z+30)-center(z-30))/60
   for(const side of [-1,1]){
    if(z>-200&&z<70||z>80&&side===1)continue
    tree(x+side*152*Math.hypot(d,1),z,12+frac(j*.62)*5,4,park,bright?'#a1745e':'#94ca6c')
   }
  }
  for(let j=0;j<9;j++){
   const z=-701+j*61
   high(Math.min(-310,center(z)-278),z,60,55,35+52*frac(.37*j))
   high(Math.max(137,center(z)+188)+28*frac(.7*j),z,64,55,59+117*frac(.43*j))
  }
  // The clock sits on a projecting stone embankment, the Pearl across it.
  for(const [x,z] of [[-217,-20],[128,-24]]){
   patch(x,z,78,47,2,g)
   patch(x,z,74,43,4,park)
  }
  for(const [x,z,w,h] of [[-284,-168,30,86],[-234,-252,22,102],[122,-232,26,153],[115,-164,43,141]])high(x,z,w,w,h,0,true)
  high(114,-190,18,21,126,0,true)
  // Folded glass and an open crown stay solid as the view turns overhead.
  const glass=['#856887','#2f628c','#66416d','#16244b'][i]
  const shine=['#ffc1bd','#96e5ff','#ffd285','#55bdff'][i]
  for(let j=0;j<10;j++){
   const x=119-j*1.6,w=31-j*.85,y=j*20
   high(x,-142,w,w,20,y)
   seg([x+w*.19,-141+w/2,y],[x+w*.13,-141+w/2,y+20],shine,1.4)
  }
  high(139,-79,33,30,149,0,true)
  for(const d of [-1,1]){
   block(135+d*13,-94,8,30,35,149,glass,g,shine)
   seg([139+d*8,-63,148],[139+d*11,-63,181],shine,1.7)
  }
  block(121,-95,36,32,7,184,glass,g,shine)
  seg([121,-62,190],[157,-62,190],shine,2)
  a.poly([[124,-63,149],[131,-63,149],[128,-63,182],[122,-63,182]],glass)
  a.poly([[154,-63,149],[147,-63,149],[150,-63,182],[156,-63,182]],glass)
  seg([56,-117,0],[56,-117,189],gold,1.5)
  for(let j=0;j<6;j++){
   const x=-332+28*j,z=-56+.18*(x+190)
   block(x,z,32,29,32,0,'#ffe2af','#99605a','#b2816a')
   for(let k=1;k<5;k++)seg([x+6*k,z+29,4],[x+k*6,z+29,30],bright?'#a45836':'#955a47',2)
  }
  house(-186,-38,31,37,20,48,'#f8c697','#324457','#527885')
  const clock=P(-186,-20,54),r=unit(-186,-20)*7
  oval(...clock,r+1.7,r+1.7,'#5a3842')
  oval(...clock,r,r,'#fff4bf')
  seg([-186,-20,60],[-186,-20,54],'#333655',1.2)
  seg([-186,-20,54],[-181,-20,51],'#333655',1.3)
  const X=69,Z=-19
  patch(X,Z,42,34,2,road)
  const steel=bright?'#8ba3df':'#384f75'
  for(let j=-1;j<=1;j++){
   seg([X+j*23,Z,0],[X+j*4,Z,61],steel,4.8)
   seg([X+j*5,Z,30],[X+j*4,Z,131],steel,3.3)
  }
  seg([X,Z,86],[X,Z,180],gold,2.5)
  for(const [h,r] of [[37,20],[75,6],[88,7],[101,6],[122,13],[146,5],[166,3]]){
   const [x,y]=P(X,Z,h),R=unit(X,Z,h)*r
   const f=c.createRadialGradient(x-R*.29,y-R*.39,.2,x,y,R)
   f.addColorStop(0,'#ffe7bf');f.addColorStop(.48,bright?'#ff68ae':'#eb6b88');f.addColorStop(1,'#712964')
   oval(x,y,R+1,R+1,steel);c.beginPath();c.arc(x,y,R,0,Math.PI*2);c.fillStyle=f;c.fill()
   if(r>8){oval(x,y,R*1.1,R*.151,steel);oval(x,y-R*.06,R*1.034,R*.047,gold)}
  }
  for(const z of [-1755,-829]){
   const x=center(z)
   plane(x-225,z,450,46,44,g)
   for(const h of [0,42])seg([x-225,z+h,45],[x+225,z+h,45],gold,1.52)
   for(const X of [x-89,x+89]){
    block(X-9,z+31,18,15,145,0,bright?'#fbb366':'#e9e4dd',g,road)
    for(let l=-3;l<=3;l++)if(l)seg([X,z+40,140],[X+l*27,z+40,46],gold,1)
   }
  }
  for(let j=0;j<104;j++){
   const z=frac(.367*j)*1090-685,x=center(z)-97+frac(.716*j+.14*Math.sin(j*1.7))*162
   seg([x,z],[x+9+j%4*7,z],bright?j%2?'#f1c26c9d':'#f688df82':'#bdfbf5b3',1.33)
  }
  for(let j=0;j<10;j++){
   const z=55+j*27,x=center(z)
   for(const side of [-1,1]){
    const k=x+side*(190+frac(j*.57)*31+Math.max(0,z-223)*.47)
    tree(k,z,10+8*frac(j*.67),0,park,bright?'#996246':'#8bbc63')
    if(j%2===0)house(k+(side<0?-58:13),z,43,38,1,18,bright?'#e5a355':'#e0c49b',g,road)
   }
  }
  if(a.n>9){
   const rise=ease((a.n-9)/4)
   for(let j=0;j<6;j++)high(-577+j*84,422+29*Math.sin(j),63,64,rise*(54+66*frac(j*.437)))
  }
 },
 move({P,n,c,s,k,unit,plane,block,seg,oval,skiff},t,age){
  const f=frac(t*.073+.31)
  c.save();c.globalAlpha*=1-ease(age/.8)*(1-ease((age-4)))
  for(let i=-1;i<=1;i++){
   const x=(f+i-.5)*234-16,z=129+.22*x
   if(x< -132||x>52)continue
   c.save();c.globalAlpha*=ease((x+132)/54)*ease((52-x)/48)
   const r=unit(x,z)
   oval(...P(x,z),r*38,r*9,'#13405c70')
   for(const j of [-1,1])seg([x,z+9*j],[x-69,z+16*j],'#f1f8eb96',1.7)
   block(x-33,z-9,66,18,9,0,'#e44c40','#333858','#fff2be')
   block(x-19,z-7,39,13,13,9,'#fef5dc','#c39075','#fe6c4d')
   seg([x-16,z+6,15],[x+16,z+6,15],s?.lamps>.5?'#ffac36':'#22648b',2*r)
   c.restore()
  }
  c.restore()
  skiff(-8,-455+66*Math.sin(t*.63),t,'#df5b3d',1.4)
  oval(...P(69,-19,179),(3+Math.sin(t*4))*k,3*k,'#ffb041')
 }
}
