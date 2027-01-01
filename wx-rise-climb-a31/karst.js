const {frac}=require('./vista')
const green=['#388270','#246470','#68ab70']
module.exports={
 id:8,view:{span:true,x:4,pan:17,yaw:-.17,y:.895,lift:.7},mist:'#a6e1d3',
 land(a){
  const {P,n,field,patch,hill,seg,strip,face,plane,tree,house,block,visible,unit}=a
  field(['#7ba98b','#72ae7f','#247d7c','#13748a'])
  a.ridge(['#80c6a5','#509c8e','#356f74'])
  const curve=z=>-106+.156*z+206*Math.sin((z+130)*.0036)
  const ridge=[]
  for(let j=0;j<=56;j++){
   const z=-5670+j*100
   ridge.push([curve(z),z])
  }
  const ribbons=(points,w,b)=>{
   for(const [r,c] of [[128,'#418f67'],[76,'#7cbd72'],[14,'#bbebbe'],[0,'#269eaa'],[-19,'#3ccec3']])strip(points,r+w,c,b)
  }
  strip(ridge,773,'#397b6f',102)
  strip(ridge,572,'#4d9677',113)
  ribbons(ridge,133,119)
  // Broken foam follows the feeder stream and widens at the lip.
  for(let j=0;j<23;j++){
   const z=-1740+j*60,x=curve(z)+24*Math.sin(j*1.5)
   if(j%4)seg([x,z,120],[curve(z+46)+9,z+46,120],'#c4fff09c',1.5+j%3)
  }
  for(const z of [-3900,-2180,-1240]){
   const x=curve(z)
   patch(x,z,171,228,120,'#58d6c0',.16)
   patch(x+9,z,142,192,120,'#229caa',.09)
   if(z===-2180)ribbons([[x-520,z-421],[x-328,z-135],[x-145,z-110],[x,z]],59,120)
  }
  for(let j=0;j<61;j++){
   const z=-5124+j*79
   const d=j%2?1:-1
   const x=curve(z)+d*(286+frac(j*.466)*315)
   const r=106+frac(j*.72)*178,h=110+frac(j*.736)*261
   hill(x+d*492,z,380,346,h+91,['#508d81','#3f797c','#88b972'])
   hill(x,z,r,206,h,j%3?green:['#397c76','#285766','#79ba73'])
   if(j%13===1){
    const X=curve(z)+d*189
    for(let i=0;i<3;i++)patch(X,z,144-i*27,106-i*21,123+i*19,i%2?'#92bd56':'#72ae51',.12)
    for(let i=-1;i<2;i++)house(X+i*54,z+41*Math.cos(i*4),49,46,161,24,'#ffddb0','#235066','#488287')
   }
  }
  patch(-19,310,619,587,0,'#419c83',.04)
  patch(-19,281,562,553,2,'#66b975',.05)
  patch(-15,253,418,483,4,'#247c89',.06)
  patch(-57,196,340,394,6,'#37a9a4',.07)
  for(let i=0;i<10;i++){
   const x=(i%2?-1:1)*(457+51*Math.sin(i)),z=-249+i*105
   hill(x,z,138,154,180+104*frac(i*.21),green)
  }
  for(let i=0;i<8;i++){
   const X=i%2?-1:1,Z=199+64*i
   patch(X*297,Z,95,130,9,'#2e6657',.08)
   patch(X*299,Z,88,122,12,'#529554',.14)
   for(let j=0;j<5;j++)tree(X*(244+23*j),Z+46*Math.sin(j),19,12)
  }
  for(let j=0;j<43;j++){
   const x=frac(.783*j)*612-321,z=89+frac(.471*j)*334
   seg([x,z,9],[x+24,z,9],'#b4ffe873',1.3)
  }
  for(let j=0;j<12;j++){
   const x=-208+32*j,z=-126+26*Math.sin(j*.793)
   const h=96+56*frac(j*.68)
   block(x,z-205,39,214,h,0,j%2?'#21606a':'#385d62','#314b64','#43865b')
   patch(x+15,z-123,41,119,h,'#76b35a',.18)
   tree(x+22,z-37,12,h,'#438c4d','#89c34d')
  }
  const final=ridge.slice(-4)
  final.push([-83,-71])
  strip(final,169,'#6fa660',140)
  strip(final,95,'#329aab',143)
  strip(final,79,'#67dfcf',145)
  strip(final,27,'#b4fff3',146)
  for(const [x,z,h] of [[-189,-126,163],[-137,-184,138],[-9,-143,128],[19,-150,93],[192,-167,188],[265,-227,243]]){
   hill(x,z,66,103,h,green)
   for(let j=0;j<5;j++){
    const X=x+25*Math.cos(j*2),Y=h-8-j*16
    patch(X,z+16+j*10,23+j*2,23,Y,'#438466',.23)
    tree(X,z+20+j*10,9+j%2*5,Y-2,'#5c9b57','#aedc70')
   }
  }
  a.water(0,96,586,266,['#68e4c9','#308e93','#185777'],'#d9f4ba8a')
  for(let j=0;j<18;j++){
   const d=j%2?1:-1,x=-81+d*(27+7*(j>>1)),z=-67+18*Math.cos(j*.91)
   const h=124+13*Math.sin(j*2.2)-Math.abs(x+81)*.27
   const top=[x,z,h],base=[x+7*d,z+33,5]
   a.poly([top,[x+15*d,z-7,h-9],[x+22*d,z+18,5],base],j%3?'#345369':'#456875')
   a.poly([top,base,[x-6*d,z+42,7],[x-4*d,z+5,h-22]],j%3?'#628375':'#65958a')
   patch(x,z,14,11,h,'#81bd56',.3)
  }
  patch(-84,-74,61,17,145,'#98ffdc')
 },
 move({P,n,face,oval,seg,patch,unit,arch,tree,block,tower,skiff},t){
  // Three channels bend outwards as the falling sheet breaks up.
  const flow=(x,z,w,h,dx,d,phase)=>{
   const point=(u,q)=>P(x+dx*u+q*w*(1+.34*u),z+d*Math.sqrt(u),h-(h-7)*u)
   const color=['#a4f3ef','#64e4e9','#e2fffa','#9fefef','#71d5db']
   for(let j=0;j<11;j++){
    const q=j/11-.5
    for(let i=0;i<5;i++){
     const a=i/5,b=(i+1)/5
     face(point(a,q),point(a,q+.108),point(b,q+.108),point(b,q),color[(j+phase)%5])
    }
    const a=frac(.713*j+t*1.47)
    seg([x+dx*a+q*w*(1+.34*a),z+d*Math.sqrt(a),h-(h-7)*a],[x+dx*a+q*w*(1+.34*a),z+d*Math.sqrt(a)+3,h-(h-7)*a-13],'#fbffffc1',1.6)
   }
   for(let j=0;j<20;j++){
    const u=frac(j*.57+t*.83),r=unit(x,z)*(5+12*u)
    const p=point(1-.24*u,(j/19-.5)*1.56)
    oval(...p,r,r*.77,u>.69?'#e0fff627':'#e0fff673')
    if(n<13)oval(p[0]+r*.44,p[1]-r*.76,r*.11,r*.14,'#ffffffbf')
   }
   patch(x+dx,z+d,w,26,10,'#ecfffe7a',.14)
  }
  flow(-82,-69,51,145,-10,72,1)
  flow(-121,-69,19,97,-15,59,3)
  flow(-35,-101,22,111,14,81,4)
  arch(-323,82,678,47,12,43,'#d5d5b7','#497279')
  patch(70,53,73,59,6,'#576765')
  block(26,22,87,73,44,3,'#937467','#706159','#f2db9d')
  for(let i=0;i<6;i++)seg([35+i*13,95,10],[35+i*13,95,38],'#e29553',3)
  tower(68,54,47,37,3,['#17465a','#efad68','#aa432e','#994035','#ffd573'])
  for(const x of [-247,-201,261])tree(x,63,21,30)
  skiff(-35+149*Math.sin(t*.237),202,t,'#97442a')
 }
}
