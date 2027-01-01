const {frac}=require('./vista')
module.exports={
 id:2,view:{x:0,pan:10,bend:.84,yaw:.18,y:.875,lift:.78},mist:'#c6e2d4',
 land({P,ridge,plane,field,patch,strip,seg,house,tower,arch,hill,tree}){
  field(['#b3eace','#54c4b4','#148e91','#146978'])
  const ink='#265e61',lawn='#66a459',sand='#f1dfb4'
  const peaks=['#508e80','#3c7972','#77a879']
  // The causeways connect real islands. Two water gaps on the long one.
  strip([[-2000,-2100],[224,-1900],[1850,-2002]],862,'#639869')
  for(let i=0;i<67;i++){
   const x=(frac(.7386*i+.17*Math.sin(i))-.41)*3650,z=-4950+i*44
   hill(x,z,188+306*frac(i*.713),262+151*frac(i*.32),61+402*frac(i*.731)*(.63+.36*Math.cos(i*.61)),i%2?peaks:['#438886','#34797d','#7aac83'])
  }
  for(let i=0;i<7;i++){
   const x=i*295-748+72*Math.sin(i*2),z=-2560+Math.sin(i*2)*206
   hill(x,z,294,246,53+54*frac(i*.41),peaks)
   for(let j=0;j<4;j++)patch(x-j*13,z,216-j*42,181-j*38,75+j*10,['#598e54','#83ae55','#5f974b','#8cbd59'][j],.12)
   if(i%2===0)house(x-32,z,115,69,109,33)
  }
  ridge(['#88ccc3','#5daca6','#468d8d'])
  const grove=(x,z,r,d,count)=>{
   patch(x,z,r+6,d+5,0,'#275969',.09);patch(x,z,r,d,5,lawn,.09)
   patch(x,z,r*.9,d*.8,7,'#a3c969',.08)
   for(let i=0;i<count;i++){
    const a=i*2.4,w=.5+.4*frac(i*.623)
    tree(x+w*r*Math.cos(a),z+w*d*Math.sin(a),11+8*frac(i*.24),6)
   }
  }
  grove(246,-1660,1190,297,41)
  for(let j=0;j<8;j++){
   const x=j*274-798
   if(j%3===0)hill(x,-1689,227,206,141,peaks)
   else{
    for(let i=0;i<12;i++){
     house(x+(i%4)*59,-1880+Math.floor(i/4)*80,43+13*frac(i*.34),46,6,24,'#f5ddae','#244b50','#5c8688')
    }
   }
   grove(x,-1512,115,58,7)
  }
  for(const d of [-1,1])for(let j=0;j<7;j++){
   const x=d*(688+87*Math.sin(j))+j*45,z=-1250+330*j
   grove(x,z,232,290,8);hill(x+76*d,z,198,195,184+124*frac(j*.66),peaks)
  }
  for(let i=0;i<88;i++){
   const x=(frac(i*.762)-.42)*1220,z=-1380+frac(.517*i)*1850
   seg([x,z],[x+23+i%5*7,z],'#c8f9ee68',1.11)
  }
  const way=(points,w)=>{
   strip(points,w+9,ink);strip(points,w,lawn,3);strip(points,w*.34,sand,5)
   for(let i=1;i<points.length;i++){
    const [x,z]=points[i],[a,b]=points[i-1],count=Math.ceil(Math.hypot(a-x,b-z)/53)
    for(let j=0;j<count;j++)tree(x+(a-x)*j/count+w*.27,z+(b-z)*j/count+7,9+4*(j%2),6)
   }
  }
  grove(59,703,499,184,30)
  way([[-128,1150],[-216,228],[-201,-110],[-159,-445],[-187,-627],[-76,-904],[199,-1418]],43)
  way([[969,-1273],[690,-1052],[524,-1010],[131,-1048],[-142,-816]],39)
  grove(291,-637,211,145,26)
  patch(279,-632,122,81,9,'#328997',.13)
  strip([[97,-569],[273,-646],[466,-684]],14,sand,10)
  grove(284,-646,38,35,3)
  house(284,-646,62,53,9,31)
  for(let i=0;i<3;i++){
   grove(39+i*124,-338-i*50,59,42,6)
   house(41+i*124,-341-i*50,40,37,9,16)
  }
  way([[173,-58],[279,-124],[418,-217],[664,-300]],69)
  grove(176,-58,92,80,14)
  hill(200,-64,79,70,46,peaks)
  patch(143,-41,40,40,11,sand,.04)
  tower(143,-41,25,35,5,['#244754','#ecac61','#b95234','#702d30','#ffd274'])
  // End the short arched walk on a wooded point. The stretch of open
  // water before the pagoda stays open even as the scene turns overhead.
  grove(-221,38,50,47,7)
  grove(-74,39,43,38,6)
  way([[-85,40],[-104,-73],[-165,-163],[-201,-147]],28)
  arch(-218,55,148,34,3,29,'#fff4ce')
  house(-91,6,31,28,7,18,'#fcdda2','#2c5652','#ae6449')
  // A low willow point in the foreground, with clear water to the tower.
  way([[-72,43],[-57,91],[-31,121],[6,130],[43,119]],22)
  patch(40,118,21,17,0,ink,.09)
  patch(40,118,20,16,4,lawn,.09)
  patch(42,118,13,10,6,sand,.09)
  // The trailing branches project shorter as the view turns overhead.
  tree(31,113,15,6,'#458e61','#a7d45b')
  tree(20,119,10,6,'#579347','#bcd956')
  for(let j=-4;j<=4;j++){
   const a=30+j*3.6,h=27+4*Math.cos(j*.65),end=14+5*Math.sin(j*1.7)
   const m=[a+j*.7,126,h-6],col=j%2?'#9dcb54':'#76b24d'
   seg([a,122,h],m,col,3)
   seg(m,[a+j*.6-2,127,end],col,1.65)
  }
  seg([41,119,7],[59,119,7],'#fff0be',3)
  seg([52,116,4],[60,116,4],'#836443',2)
  grove(177,31,42,35,5)
  for(const [x,z] of [[89,118],[149,144],[126,93]]){
   patch(x,z,10,9,0,ink);tower(x,z,1,7,1,['#456464','#fbecbf','#ffe8ac','#867464','#fff4dc'])
  }
 },
 move({skiff},t){
  for(let i=0;i<3;i++)skiff(-141+445*frac(.037*t+i/3),203,t,'#b27547',.7)
  skiff(-35+325*frac(.017*t),-216,t,'#cf5a3e')
  skiff(220+402*frac(.021*t),-829,t,'#e2a557',1.36)
 }
}
