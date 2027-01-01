// From the South Gate look north along the avenue into walled courtyards.
const {frac,ease}=require('./vista')
const ink='#282548',gold='#ffb75a',brick='#8c3940',dark='#472544'
module.exports={
 id:5,dark:true,view:{x:43,pan:-44,yaw:-.107,y:.891,lift:.69},
 land({c,P,poly,ridge,unit,visible,field,plane,hill,strip,block,house,seg,patch,tree,tower,oval}){
  field(['#8a6387','#743861','#592445','#7d393e'])
  for(let i=0;i<26;i++)hill((frac(i*.734)-.6)*3680,-4580+i*24,337,460,242+frac(i*.213)*285,['#65447b','#49376b','#83506d'])
  ridge(['#926783','#76476c','#4c385c'])
  const wall=(x,z,w,d)=>{
   plane(x,z,w,d,4,'#342d51');plane(x+9,z+9,w-18,d-18,6,'#463466')
   patch(x+w*.46,z+d*.44,w*.38,d*.38,7,'#384373',.12)
   for(let i=0;i<4;i++)tree(x+w*(.1+.77*frac(i*.61)),z+d*(.12+.68*frac(i*.83)),31,7,'#43325a','#875078','#362745')
   house(x+w*.56,z+d*.7,w*.43,72,9,38,'#ffad50',ink,'#665587','#9d4743')
  }
  const avenue=(x,z,w,d)=>{
   plane(x,z,w,d,1,'#ac5248')
   const along=w<d
   for(const i of [0,1]){
    plane(x+(along?i*w:0),z+(along?0:i*d),along?7:w,along?d:7,2,'#fe9553')
    c.beginPath()
    for(let j=0;j<Math.max(d,w);j+=122){
     const X=x+(along?i*w:j),Z=z+(along?j:i*d)
     const a=P(X,Z,9)
     if(visible(a,3)){
      c.moveTo(a[0]+1.1,a[1]);c.arc(a[0],a[1],1.1,0,Math.PI*2)
     }
    }
    c.fillStyle='#ffe29a';c.fill()
   }
  }
  const hall=(x,z,b,w,floors)=>{
   for(let j=0;j<floors;j++){
    const a=w*(1-.184*j),y=b+j*w*.243,d=a*.54
    house(x,z,a,d,y,w*.235,'#ed7e36',ink,'#44416a','#852837')
    seg([x-a*.56,z+d*.55,y+w*.235],[x+a*.56,z+d*.55,y+w*.235],gold,1.7)
    if(!x&&!z){
     const u=unit(x,z)
     for(const d of [-1,1]){
      const X=d*a*.56,Y=y+w*.235
      seg([X,40,Y],[X+d*8,40,Y+8],gold,1.9)
      seg([X*.94,40,Y-2],[X*.94,40,Y-17],gold,1.3)
      oval(...P(X*.94,40,Y-12),4*u,6*u,'#fc6227')
      oval(...P(X*.94,40,Y-12),2*u,4*u,'#ffce50')
     }
     for(let i=-5;i<=5;i++)seg([i*a*.066,0,y+w*.235+d*.35],[i*a*.1,40,y+w*.235],'#807088',1.15)
     for(let i=-1;i<=1;i++)seg([-a*.45,40,y+4+i*3],[a*.45,40,y+4+i*3],i?ink:gold,1.7)
    }
    if(z< -1120)continue
    for(let i=-4;i<=4;i++){
     const X=x+a*i*.094
     seg([X,z+d*.46,y+2],[X,z+d*.46,y+w*.186],i%2?'#ffcf62':'#feab44',Math.max(1,unit(x,z)*a*.033))
    }
   }
  }
  for(let z=-4224;z<0;z+=425)avenue(-1850,z,3530,35)
  avenue(-58,-4480,116,5300)
  for(const x of [-1074,-539,539,1074])avenue(x,-4260,29,4620)
  for(let j=0;j<10;j++){
   const z=-4192+425*j
   for(let i=-4;i<=3;i++){
    const x=272*i+(i<0?-64:64)
    if(!visible(P(x+130,z+130),unit(x+130,z)*326))continue
    const a=frac(i*.283+j*.46+.18*Math.sin(j*7+i*1.5))
    if(j===3&&Math.abs(x+120)<443)continue
    if((j===5||j===8)&&Math.abs(x+120)<300||a>.82){wall(x,z,244,366);continue}
    if(a>.53&&a<.66){
     // Garden courtyards break up the repeated rows while keeping the axis.
     plane(x,z,240,367,3,'#383253')
     patch(x+121,z+150,99,117,5,'#29435c',.16)
     patch(x+129,z+158,69,72,6,'#395574',.09)
     house(x+122,z+314,132,55,8,29,'#ffb65b',ink,'#824b52')
     for(let k=0;k<3;k++)tree(x+39+70*k,z+58+149*(k%2),32,7,'#513251','#b05a5c',ink)
     continue
    }
    if(a<.12){
     wall(x,z,243,347)
     hall(x+91,z+95,9,109,1)
     continue
    }
    if(a<.32){
     plane(x,z,255,355,1,'#66304b')
     for(let k=0;k<2;k++){
      hall(x+124,z+80+k*137,4,153,k+1)
      tree(x+48,z+129+k*163,24,0,'#513251','#b8564e',ink)
     }
     continue
    }
    plane(x,z,248,368,2,dark)
    plane(x+15,z+18,218,312,3,'#863947')
    for(let k=0;k<3;k++){
     const Z=z+44+117*k
     const w=k===1?92+51*a:105+86*a
     if(!k&&a>.64)hall(x+122,Z,3,w*.63,1)
     else house(x+121,Z,w,67,3,28,'#c17550',ink,a>.51?'#43446f':'#544576','#99303a')
     if(k===1&&j>4)for(const X of [x+30,x+208])tree(X,Z+14,19,0,'#323158','#755179',ink)
    }
   }
   if(j===3||j===6){
    plane(-173,z,346,284,5,brick);plane(-137,z+31,274,226,7,'#f7893f')
    block(-104,z+68,208,127,47,7,'#81343d',dark,brick)
    hall(0,z+131,54,197,2)
   }
  }
  for(const z of [-805]){
   const corners=[[-226,z-99],[0,z-258],[226,z-99],[226,z+65],[0,z+224],[-226,z+65],[-226,z-99]]
   strip(corners,31,'#b8654a',5);patch(0,z,131,114,7,'#b96e56');hall(0,z,10,164,3)
  }
  block(-522,-2880,1034,623,64,0,brick,ink,'#a34946')
  plane(-450,-2820,893,481,65,'#8a4052')
  for(const i of [-1,1]){
   hall(i*348,-2600,68,208,2)
   house(i*260,-2421,246,96,67,34,'#faa051',ink,'#634571','#753646')
  }
  hall(0,-2629,68,298,3)
  for(const x of [-708,715])tower(x,-1767,8,74,6,[ink,gold,'#d56831','#992836','#ffdb67'])
  block(-1730,-66,3460,96,94,0,'#753442',dark,'#c26853')
  for(const h of [23,78,95])seg([-1730,31,h],[1730,31,h],h===95?gold:'#b55043',2)
  for(let i=-56;i<=56;i++){
   const x=24*i
   if(!visible(P(x,29,90),55))continue
   block(x,16,14,15,12,94,brick,dark,'#da7656')
   oval(...P(x+7,33,80),2,2.8,'#ffd16d')
  }
  for(const x of [-968,-530,0,530,968]){
   const r=x?52:80
   block(x-r,-53,2*r,124,96,0,brick,dark,'#ca644b')
   hall(x,0,91,r*1.74,x?2:3)
   if(!x)for(let j=0;j<3;j++){
    const y=122+34*j,w=80-j*14
    seg([-w,40,y],[w,40,y],gold,2)
    for(const i of [-1,1])seg([i*w*.82,41,y],[i*w*1.04,41,y+4],gold,1.5)
   }
  }
  for(const d of [-1,1])for(let i=0;i<4;i++){
   const x=d*(37+11*i)
   seg([x,72,46],[x,72,81],dark,2.5)
   oval(...P(x,73,68),4*unit(x,73),6*unit(x,73),'#ff6027')
   oval(...P(x,73,66),2*unit(x,73),3*unit(x,73),'#ffd06d')
  }
  for(const [r,col] of [[31,gold],[27,ink]]){
   const points=[[-r,72,0]]
   for(let i=0;i<=16;i++)points.push([-Math.cos(i*Math.PI/16)*r,72,40+r*Math.sin(i*Math.PI/16)])
   poly([...points,[r,72,0]],col)
  }
  poly([[-22,72,1],[-12,72,11],[12,72,11],[22,72,1]],'#a44d45')
  for(const d of [-1,1]){
   seg([d*20,72,4],[d*20,72,43],'#8b4946',3.2)
   oval(...P(d*17,72,38),3*unit(0,72),5*unit(0,72),'#ffae39')
  }
  for(const i of [-1,1])for(let j=0;j<12;j++){
   const x=i*(99+j*37)
   tree(x,133,13,2,'#492549','#81404b',ink)
   tree(i*(92+j*5),154+j*29,10,2,'#542943','#972d36',ink)
  }
 },
 move({c,P,n,k,oval,unit},t){
  for(let i=1;i<=13;i++){
   const a=frac(.023*t+i*.719)
   const x=(i%2?1:-1)*(139+frac(.32*i)*92),z=-80+91*Math.cos(i)
   const [X,Y]=P(x,z,23+322*a)
   const r=Math.min(9,unit(x,z)*6)*k
   c.save();c.globalAlpha*=ease(a*7)*ease((1-a)*7)*(1-ease((n-14)/9))
   oval(X,Y,r*2,r*2,'#ff963739');oval(X,Y,r,r*1.24,'#fc5727');oval(X,Y+r*.53,r*.57,r*.64,'#ffe28a')
   c.restore()
  }
 }
}
