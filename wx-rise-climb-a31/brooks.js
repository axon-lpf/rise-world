const {frac}=require('./vista')
const green='#1b664f',leaf='#65ad50',gold='#f9bd6e'
module.exports={
 id:6,view:{x:0,pan:-29,yaw:.14,y:.827,lift:.82},mist:'#acd4bd',
 land({c,n,P,water,ridge,oval,poly,hill,field,strip,patch,plane,seg,tree,house,arch,unit,visible}){
  field(['#609773','#80ad62','#63a763','#63ab73'])
  for(let i=0;i<32;i++)hill((frac(.619*i)-.36)*3770,-4510+i*56,364,410,154+282*frac(.563*i),['#378170','#2a7174','#67a562'])
  ridge(['#66aa99','#468f7c','#326e66'])
  const edge=(i,j)=>[i*186+32*Math.sin(j*1.35+i*.77),-3200+j*212+49*Math.sin(i*1.4+j*.6)]
  for(let j=0;j<18;j++)for(let i=-6;i<=6;i++){
   const x=i*186+j%2*46,z=-3200+j*212
   if(!visible(P(x,z),unit(x,z)*320))continue
   if(z>20&&z<678)continue
   const f=frac(i*.703+j*.314)
   poly([edge(i,j),edge(i+1,j),edge(i+1,j+1),edge(i,j+1)],['#77985f','#5e9469','#518568','#83a062','#509374'][Math.floor(f*5)])
   if(f>.86){
    patch(x+81,z+93,85,89,2,'#56974a',.1)
    for(let a=0;a<2;a++)tree(x+45+(a%2)*73,z+52+53*a,29,2,'#51945d','#8bbc65',green)
   }else if(f<.17)patch(x+79,z+63,120,73,1,'#387c5899',.17)
  }
  const main=[],canal=[]
  for(let i=0;i<=68;i++){
   const z=i*76-4080
   main.push([71-162*Math.sin(z*.0038)-z*.163,z])
   canal.push([z>-780?258+(z+780)*.54:10+z*.316+134*Math.sin(z*.0044),z])
  }
  // At high altitude, multiple strokes per leaf create busy noise on
  // the banks. Reduce each cluster to its three central stems.
  const bamboo=(x,z,size)=>{
   const u=unit(x,z)
   if(!visible(P(x,z),size*u*4))return
   for(let i=-1;i<=1;i++){
    const h=(2+frac(.76*i+x))*size
    const a=x+i*.34*size
    seg([a,z],[a+6*i,z,h],green,1.3)
    for(let j=0;j<3;j++){
     const X=a+6*i,Y=h*(.97-j*.21)
     seg([X,z,Y],[X+(j%2?1:-1)*size*.62,z,Y+size*.44],j===0?'#b3e458':i%2?leaf:'#297f50',Math.max(.84,u*size*.34))
    }
   }
  }
  for(const [points,w] of [[canal,62],[main,146]]){
   for(const [r,col] of [[137,'#3d855a'],[83,'#90b870'],[57,'#d3c68b'],[33,green],[8,'#257c71'],[0,'#55c1ad']])strip(points,r+w,col)
  }
  strip([[-650,390],[-273,227],[-71,167],[42,93]],131,'#327e65')
  strip([[-650,390],[-273,227],[-71,167],[42,93]],103,'#55c1ad')
  for(let j=1;j<main.length;j++){
   const [x,z]=main[j]
   if(z> -360||z< -3450)continue
   const d=j%2?1:-1,X=x+d*(157+23*Math.sin(j*.54))
   if(Math.abs(X-canal[j][0])<85)continue
   if(j%8===0)bamboo(X,z,21)
   else if(j%3)tree(X,z,26,3,'#559754','#94b965',green)
   if(j%10===0)arch(x-153,z,278,36,3,36,'#f8ca8d','#985841')
   for(let k=0;k<3;k++){
    if(frac(.782*j+.377*k)>.52||k===2&&z< -1900)continue
    const a=X+d*(109+k*92)
    if(!visible(P(a,z),120)||Math.abs(a-canal[j][0])<85)continue
    house(a,z,84,66,5,31+14*frac(j*.97+k*.82),'#c9c7a3','#27565a','#376862','#b46346')
    if(k%2&&j%2)tree(a+46,z+25,14,0,leaf,'#9fc36e')
   }
  }
  water(0,7,534,373,['#b1e7b1','#55c2aa','#188d93'],'#eeffe67a')
  if(n<16){
   c.save();c.globalAlpha*=Math.min(1,(16-n)/6)
   for(let i=0;i<17;i++){
    const x=-252+i*31+6*Math.sin(i),z=-364+41*Math.cos(i)
    const h=162+31*Math.sin(i*.83)+27*Math.cos(i*3)
    seg([x,z],[x+10,z,h],'#246050',3)
    for(let j=0;j<6;j++){
     const y=h-16*j,d=((i+j)%2?-1:1)*(34+5*j)
     poly([[x+9,z,y-15],[x+d*.52,z,y+8],[x+d,z,y+11],[x+d*.63,z,y-6]],j%3?'#378357':'#80b953')
     poly([[x+d*.55,z,y],[x+d*.75,z,y+6],[x+d*.97,z,y-24]],'#559c5c')
    }
   }
   c.restore()
  }
  for(let j=0;j<7;j++){
   const x=j*74-211,z=-117-29*Math.cos(j*3),h=54+22*frac(j*.447)
   if(j===4||j===3)continue
   tree(x+21,z-7,29,12,leaf,'#afca56',green)
   house(x,z,70,56,4,h,'#fcdfac','#144850','#275b62','#974731')
   for(let l=-2;l<=2;l++)seg([x+l*10,z+26,19],[x+l*10,z+26,h-9],'#7d4330',3)
  }
  // Courtyards, bamboo and a broad lantern bridge over the nearest bend.
  for(let i=-4;i<=5;i++){
   const x=124+i*77,z=-278+53*Math.sin(i*.81)
   if(Math.abs(x-(71-162*Math.sin(.0038*z)-z*.163))<106)continue
   tree(x+44,z-11,25,3,leaf,'#a3d969',green)
   house(x,z,76,58,3,48,'#ffe6ba','#164552','#2e686b','#9b4b38')
   for(let j=0;j<2;j++)seg([x-23+j*46,z+30,45],[x-23+j*46,z+30,32],'#ff5331',3)
  }
  for(let i=0;i<8;i++){
   bamboo(-111-i*28,-102-i*37,28)
   bamboo(267+i*32,-68+i*28,31)
  }
  for(let i=0;i<18;i++){
   const z=80+18*i,x=71-162*Math.sin(z*.0038)-z*.163
   const X=x+(i%2?-1:1)*(131+frac(.23*i)*35)
   if(z>211||X<0)continue
   tree(X,z,10+frac(.613*i)*11,1,leaf,'#bddd61',green)
  }
  for(let i=0;i<8;i++)bamboo(187+i*17,-43-i*14,28)
  // A continuous arched deck with stone voussoirs and two lantern pavilions.
  const bridge=(i,z,d=0)=>[-36+195*i/24,z,23+34*Math.sin(Math.PI*i/24)+d]
  const floor=[]
  for(let i=0;i<=24;i++){
   floor.push([-36+195*i/24,39,41*Math.sin(i*Math.PI/24)])
  }
  poly([...floor,...floor.map((_,j)=>bridge(24-j,39))],'#8f3829')
  for(let i=0;i<24;i++){
   poly([bridge(i,39),bridge(i+1,39),bridge(i+1,0),bridge(i,0)],'#cd7345')
   seg(floor[i],floor[i+1],'#ffcc85',3.7)
   seg(bridge(i,39),bridge(i+1,39),gold,2.4)
   seg(bridge(i,39,10),bridge(i+1,39,10),'#8b3029',2)
   if(i%2===0)seg(bridge(i,39),bridge(i,39,11),'#aa4525',2.3)
  }
  for(const x of [-42,158]){
   patch(x,19,43,59,2,green)
   house(x,18,63,54,6,65,'#ffe5aa','#153c4e','#29646b','#b4512f')
   for(const d of [-1,1]){
    seg([x+d*29,45,3],[x+d*29,45,71],'#6f312a',5)
    seg([x+d*11,45,18],[x+d*11,45,49],'#493931',5)
    seg([x,45,73],[x+d*38,45,73],'#123d4c',5)
    seg([x+d*37,45,73],[x+d*42,45,79],'#153a43',3)
    seg([x+d*22,45,71],[x+d*22,45,51],'#af3d2d',1)
    const r=unit(x,45)
    oval(...P(x+d*22,45,61),5*r,7*r,'#fd542f')
    oval(...P(x+d*23,45,62),2*r,4*r,'#ffb750')
   }
   for(let j=0;j<3;j++)seg([x-29,46,8+23*j],[x+29,46,8+23*j],'#ac4726',2)
   bamboo(x-39,65,17)
  }
  for(let j=0;j<30;j++){
   const z=100+frac(.382*j)*160,x=71-162*Math.sin(.0038*z)-z*.163
   const X=x+96*(frac(j*.721)-.5)
   seg([X,z],[X+14,z],'#c2ffe080',1.2)
   if(j%4===1)patch(X,z,10,8,0,'#5b9333')
  }
 },
 move({skiff},t){
  for(const z of [-827,-1479,264]){
   const Z=z+44*Math.sin(t*.39+z)
   skiff(71-162*Math.sin(Z*.0038)-Z*.163,Z,t,'#984432',1.15)
  }
 }
}
