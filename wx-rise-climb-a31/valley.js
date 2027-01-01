const {frac}=require('./vista')
module.exports={
 id:4,view:{span:true,x:4,pan:19,yaw:-.24,y:.902,lift:.72},mist:'#ffd5ac',
 land({P,ridge,water,seg,unit,visible,strip,patch,block,hill,tree,house,tower,field,plane}){
  field(['#e79c68','#c47b5e','#bc6f50','#bd7450'])
  const center=z=>33+Math.sin(z*.003)*151+.237*z
  const bends=Array.from({length:84},(_,j)=>[center(j*100-7170),j*100-7170])
  for(let j=0;j<63;j++){
   const d=j%2?1:-1,z=-5390+j*97
   const x=center(z)+d*(688+379*frac(j*.437))
   hill(x,z,332+74*frac(j*.53),377,169+288*frac(j*.656),j%3?['#ca7452','#99505a','#ef9a52']:['#b9644d','#9c4f4e','#eca35a'])
   for(let i=0;i<3;i++)patch(x-d*162,z,198-i*36,117-i*22,38+i*23,i%2?'#cf8456':'#edac65',.09)
  }
  for(const [w,c] of [[934,'#9b7657'],[661,'#819555'],[524,'#ffdf99'],[447,'#855944'],[419,'#f2ba6e'],[379,'#ce8841'],[272,'#c18143']])strip(bends,w,c)
  for(const [z,d,r] of [[-2360,1,156],[-1830,-1,104],[-940,1,118],[-420,-1,70]]){
   patch(center(z)+d*198,z,66,r,1,'#ffe39c',.18)
   patch(center(z)+d*219,z,52,r*.85,2,'#9aad5a',.13)
  }
  for(let j=0;j<40;j++){
   const z=-4472+j*123
   for(const d of [-1,1]){
    const x=center(z)+d*(303+16*Math.cos(j*.76))
    if(z>67||!visible(P(x,z),330*unit(x,z)))continue
    if(d===1&&j%9<5){patch(x,z,130,154,1,'#f0bf73',.14);tree(x+36,z,19);continue}
    for(let i=0;i<3;i++){
     const X=x+d*96*i,h=22+76*frac(i*.572+j*.42+d*.3)
     if(frac(d*.63+j*.41+i*.629)<.24){
      patch(X,z+40,49,62,0,'#7b934c')
      tree(X,z+39,24,0,'#707f44','#cdc457','#52523c')
      continue
     }
     block(X-34,z,75,83,h,0,'#f7be7b','#955161',i%2?'#793e4e':'#f7db9d')
     plane(X-22,z+18,14,44,h+2,'#ba7352')
     if(unit(x,z)>.25)for(let k=1;k<h/13;k++)seg([X-21,z+83,k*12],[X+26,z+83,k*12],'#964c4a',1.25)
    }
    tree(x-d*61,z,19,2,'#58804b','#c0c951','#544d37')
   }
   if(j===10||j===25||j===33){
    const x=center(z)
    block(x-325,z-9,650,42,15,33,'#845061','#644151','#f5ca84')
    for(let i=-2;i<=2;i++)block(x+i*94,z,12,33,33,0,'#7d4f55','#623b4b','#b47061')
   }
  }
  ridge(['#ffb274','#e98b62','#c46755'])
  water(0,22,510,315,['#f9cb7d','#e39d53','#bd6f3e'],'#fff3af9f')
  const bronze='#703928',spice='#d56a28'
  patch(-180,-156,221,166,0,'#6b8344',.06)
  hill(-137,-138,161,148,99,['#597945','#596141','#93aa52'])
  tower(-74,-103,73,27,7,[bronze,spice,'#fffadd','#edca98','#fff4be'])
  for(let i=0;i<15;i++){
   tree(-242+i*17,-59,13,9,'#627e43','#b4c753','#305b4c')
   if(i%4===0)house(-265+i*17,-32,58,42,4,26,'#eeb466','#653d49','#9f5344')
  }
  for(let i=0;i<96;i++){
   const z=-1666+frac(i*.727)*2288,x=center(z)+(frac(i*.319)-.5)*275
   seg([x,z],[x+5,z+13+i%7*11],i%3?'#ffea977f':'#fff6c1c9',1.15)
  }
  const ink='#2c4850'
  for(let j=-3;j<3;j++){
   const x=j*105
   block(x-7,20,14,41,34,0,'#74474a',bronze,'#f9c373')
   block(x,24,106,29,6,32,'#c07645',ink,'#e5b47a')
   for(const z of [21,56]){
    for(let i=0;i<8;i++){
     const a=x+105*i/8,b=a+105/8
     const h=k=>47+25*Math.sin(k*Math.PI/8)
     seg([a,z,h(i)],[b,z,h(i+1)],ink,2.9)
     seg([a,z,h(i)],[a,z,36],ink,1.61)
     seg([a,z,h(i)],[b,z,38],'#527577',1.32)
    }
    seg([x,z,38],[x+105,z,38],ink,2)
   }
  }
 },
 move({P,seg,skiff,patch,tree},t){
  const x=108,z=120
  patch(x+105,z,85,117,1,'#8c633d',.12)
  for(let i=0;i<4;i++)tree(x+57+i*14,z-49,13)
  for(const d of [-1,1]){
   const Z=z+d*10
   const at=(j,r)=>[x+r*Math.cos(j),Z,27+r*Math.sin(j)]
   for(let i=0;i<18;i++){
    const a=t*.56+i*Math.PI/9
    seg(at(a,44),at(a+Math.PI/9,44),'#784125',2.2)
    seg(at(a,0),at(a,49),'#7d482e',1.2)
    seg(at(a,48),at(a+.22,48),'#cb782e',2)
   }
   for(const j of [-1,1])seg([x+j*22,Z,0],[x,Z,29],'#754031',2.6)
  }
  skiff(-240+41*Math.sin(t*.37),-567,t,'#fc6333',1.56)
 }
}
