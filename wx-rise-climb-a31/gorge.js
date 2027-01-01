const {frac,ease}=require('./vista')
const buildings=require('./roofline')
module.exports=dark=>({
 id:3,dark,view:{span:true,x:0,pan:-38,yaw:.21,y:dark?.93:.849,lift:dark?.76:1},mist:'#f6d7c2',
 land(a){
  const {P,field,seg,strip,patch,tree,plane,block,house,hill,unit,visible,n}=a
  const high=buildings(a,dark?3:0)
  const col=dark?['#4a3764','#302856','#75465e']:['#669598','#44778a','#91b591']
  const road=dark?'#f89146':'#e0a976',bank=dark?'#633655':'#4b836a',roof='#362740'
  field(dark?['#885984','#542f59','#322456']:['#f5d6a2','#a28477','#8a916f'])
  for(let i=0;i<32;i++){
   const x=(frac(i*.617)-.32)*3630,z=-4870+82*i
   hill(x,z,305,417,180+frac(i*.467)*271,col)
  }
  const west=[[-656,-4320],[-320,-3280],[-496,-2390],[-205,-1680],[-490,-1210],[-433,-835],[16,-466],[29,-60],[-79,285],[-540,1120]]
  const east=[[16,-466],[392,-765],[696,-1186],[551,-1724],[912,-2090],[1109,-2673],[920,-3460],[1440,-4177]]
  const soften=pts=>pts.flatMap(([x,z],i)=>{
   if(!i||i===pts.length-1)return [[x,z]]
   const [X,Z]=pts[i-1],[u,w]=pts[i+1]
   return [[x*.73+X*.27,z*.73+Z*.27],[x*.73+u*.27,z*.73+w*.27]]
  })
  for(const p of [soften(west),soften(east)]){
   for(const [r,f] of [[471,bank],[409,road],[383,dark?'#18295a':'#338992'],[318,dark?'#22386f':'#53a9a8']])strip(p,r,f)
  }
  const cross=(p,z)=>{
   for(let i=1;i<p.length;i++){
    const [X,Z]=p[i-1],[x,y]=p[i]
    if((z-y)*(z-Z)<=0)return X+(x-X)*(z-Z)/(y-Z)
   }
   return 3270
  }
  for(let j=0;j<17;j++){
   const z=-3340+185*j
   for(let i=-6;i<10;i++){
    const x=i*144+47*Math.cos(j*.7)
    const d=Math.min(Math.abs(x-cross(west,z)),Math.abs(x-cross(east,z)))
    if(d<255||!visible(P(x,z),253*unit(x,z)))continue
    const u=frac(i*.713+j*.424)
    const b=Math.min((d-222)*.51,255)*(.71+.29*u)
    if(d>435&&u<.48){hill(x,z,190,200,145+b,col);continue}
    block(x-71,z-85,144,188,b,0,col[0],col[1],bank)
    seg([x-71,z+102,b],[x+68,z+102,b],road+'a6',1.1)
    high(x-22,z-34,72,65,62+151*u,b)
    if(u>.72&&z> -2200)high(x+38,z+44,49,53,46+90*frac(i*.578+j*.389),b)
   }
  }
  // The peninsula ends in a group of towers above two branches.
  patch(20,-883,195,270,5,bank)
  patch(20,-826,170,191,6,bank,.09)
  strip([[-137,-923],[-120,-826],[-96,-742],[24,-692],[132,-736],[152,-840],[128,-932]],14,road,10)
  for(let j=0;j<4;j++)high(-71+j*57,-840,36,65,241+17*(j%2),5,true)
  block(-109,-852,249,50,18,202,road,col[1],'#ffe0a3')
  for(let j=0;j<2;j++){
   const x=j?593:-334,z=j?-1248:-1752
   block(x-370,z-14,740,36,11,58,roof,col[0],road)
   for(const i of [-1,1]){
    const X=x+119*i
    block(X,z+15,17,22,174,0,'#ae5347',roof,road)
    for(let m=-4;m<=4;m++)seg([X,z+17,170],[X+m*29,z+17,66],road,1.2)
   }
  }
  for(const i of [-1,1]){
   patch(i*361,6,207,220,0,bank,.1)
   for(let j=0;j<8;j++){
    const X=i*(216+56*(j%4)),Z=-202+176*Math.floor(j/4)
    high(X,Z,59,66,95+86*frac(.741*j))
   }
   for(let j=0;j<5;j++){
    const X=i*(174+j*44),Z=73-19*j
    const top=2+Math.floor(frac(.513*j)*4)
    for(let m=0;m<top;m++){
     house(X,Z,51,36,23*m,19,'#ffb355',roof,'#804041','#6e292e')
    }
    seg([X-27,Z+20,19],[X+27,Z+20,19],'#ffab39',2)
   }
  }
  for(let j=0;j<8;j++){
   const Z=316+j*93
   if(n<11||P(0,Z-108,84)[1]>a.H+88)continue
   for(const d of [-1,1]){
    const x=cross(west,Z)+d*(j<2?298:336)
    patch(x,Z,161,86,6,bank,.16)
    house(x,Z,105,83,15,47,'#fbab55',roof,'#a24d44')
    high(x+d*126,Z+24,65,78,104+94*frac(j*.412))
    tree(x-49*d,Z,13,0,bank,dark?'#724363':'#bfc762')
   }
  }
  for(let i=0;i<64;i++){
   const x=-150+frac(.61*i)*308,z=-186+frac(.395*i)*498
   seg([x,z],[x+19,z],i%2?'#ffce8170':'#a0ecff72',1.35)
  }
  // Two flights turn around a landing. Both rise from the quay behind
  // the viaduct and stay a single piece when the camera looks down.
  const brick=dark?'#754555':'#bc6647',sand=dark?'#e39464':'#ffcf89'
  for(let j=1;j>=0;j--){
   const x=56+30*j,z=-135-j*51,b=88+63*j
   block(x,z,151,68,b,0,brick,col[1],bank)
   block(x-3,z-4,157,75,7,b-7,road,roof,sand)
   for(let i=0;i<7;i++)seg([x+12+i*21,z+69,15],[x+12+i*21,z+69,b-9],col[1],2.2)
   const hut=j?x+35:x+111
   house(hut,z+36,j?64:46,37,b,j?40:30,dark?'#e09168':'#ffd798',roof,'#ae5341')
   tree(j?x+96:x+70,z+48,14,b,bank,dark?'#c58b51':'#8fc377')
   const front=z+76
   for(let i=0;i<9;i++){
    const X=(j?176:53)+(j?-1:1)*i*9,Y=25+63*j+(i+1)*7
    block(X,front,9,30,Y,0,dark?'#814558':'#985140',col[1],sand)
    seg([X,front+30,Y],[X+9,front+30,Y],sand,2.7)
    if(i%2===0)seg([X+4,front+30,Y],[X+4,front+30,Y+10],roof,1.3)
   }
   seg([j?180:57,front+30,b-46],[j?108:129,front+30,b+10],roof,1.8)
  }
  for(let i=-2;i<=2;i++){
   const x=i*142
   for(let j=0;j<12;j++){
    const h=q=>43*Math.sin(q*Math.PI/12)
    const X=x-71+j*142/12
    if(n<18){
     seg([X,15,h(j)],[X+142/12,15,h(j+1)],'#7e392f',5)
     seg([X,15,h(j)],[X+142/12,15,48],'#74352c',1)
    }
    seg([x-71+j*142/12,15,h(j)],[x-71+(j+1)*142/12,15,h(j+1)],'#ef7244',3.2)
    seg([x-71+j*142/12,15,h(j)],[x-71+j*142/12,15,50],'#9a473a',1.35)
   }
   block(x-76,-18,11,35,50,0,roof,col[1],road)
  }
  block(-370,-16,740,32,8,44,'#9e3e31',roof,road)
  seg([-366,16,51],[366,16,51],'#ffb96a',1.5)
  // Follow the hillside above the lower riverside road.
  for(const d of [-1,1]){
   const way=[[d*277,-206],[d*348,-482],[d*512,-635],[d*710,-940],[d*830,-1410]]
   strip(way,30,dark?'#bd6e3b':'#975c47',129)
   strip(way,9,dark?'#ffce69':'#ffce8d',131)
  }
 },
 move({c,P,n,unit,seg,block,oval,skiff,plane},t,age){
  const lit=age>=0&&age<5
  const X=350-981*frac(.145*t+.32)
  for(let i=0;i<5;i++){
   const x=X+49*i
   if(x< -370||x>353)continue
   block(x,-8,47,19,lit?21:16,53,'#fff3d1','#464361','#fffdf6')
   seg([x,11,56],[x+46,11,56],lit?'#fd6440':'#30afbe',2)
   for(let j=0;j<5;j++)seg([x+j*8+4,11,62],[x+j*8+9,11,62],'#243854',2.9)
  }
  if(!dark){
   // Keep the station and its tunnel on the west bank throughout the ascent.
   const at=-104
   const wall=(x,...args)=>block(at+x,...args)
   const rail=(a,b,...args)=>seg([at+a[0],...a.slice(1)],[at+b[0],...b.slice(1)],...args)
   wall(-45,-38,90,74,36,0,'#af6247','#7e4338','#ffe695')
   for(let i=0;i<6;i++)wall(-39+i*14,36,9,3,16,8,'#703443','#824251','#ffac56')
   wall(-41,-27,82,56,43,36,'#482c3f','#6e3a45','#6e4143')
   for(const i of [-1,1])wall(i*38-4,30,8,10,43,37,'#c46340','#9e5036','#fff26c')
   wall(-44,-31,88,66,98,80,'#ffd48f','#95545a','#546381')
   wall(-35,-20,67,45,10,178,'#b55d44','#984635','#ffd087')
   for(let j=0;j<5;j++){
    for(let b=0;b<5;b++)wall(-38+b*15,35,10,2,10,89+j*16,(j*3+b)%4?'#365578':'#fffaba','#79373b','#e88b52')
    rail([-42,38,84+j*16],[45,38,84+j*16],'#af694a',1.6)
   }
   wall(-47,17,94,24,7,39,'#a4432d','#703438','#fed36d')
   wall(-47,17,94,24,7,76,'#ad5544','#703438','#fed36d')
   if(lit)for(const x of [-46,42]){
    const flash=Math.max(0,1-Math.abs(X-at-x)/45)
    if(flash)oval(...P(at+x,22,64),10*flash,8*flash,'#fff79f')
   }
  }
  for(const i of [-1,1]){
   const z=62+i*21,h=x=>128+22*i+x*.085+.00028*x*x
   const wire=dark?'#372d52':'#4233537a'
   for(let j=-12;j<12;j++)seg([j*29,z,h(j*29)],[(j+1)*29,z,h((j+1)*29)],wire,1.1)
   if(!dark&&i===-1)continue
   const x=(frac(t*.063+.42*i+.16)*640-320)*i,b=h(x)
   c.save();c.globalAlpha*=ease((320-Math.abs(x))/56)
   seg([x,z,b],[x,z,b-14],'#563242',1.7)
   block(x-18,z-9,36,18,21,b-32,'#d83d24','#51284a','#ffb358')
   seg([x-17,z+10,b-31],[x+17,z+10,b-31],'#7a2924',1.8)
   seg([x-17,z+10,b-13],[x+17,z+10,b-13],'#ffcc70',1.6)
   block(x-16,z-9,32,19,10,b-26,'#253856','#563354','#f7f5b2')
   for(let j=-1;j<2;j++)seg([x+j*10-3,z+11,b-21],[x+j*10+3,z+11,b-21],'#9ae7e7',3)
   c.restore()
  }
  skiff(67*Math.sin(t*.5),-245,t,'#e97c32')
 }
})
