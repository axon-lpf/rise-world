// Wuhan river scenery, independent of the side-view playfield.
const {cap}=require('./route')
const {camera,projector,cache,ease,frac}=require('./vista')
module.exports=function wuhan(c,W,H){
 const near=require('./city-height').draw(c,W,H)
 const {line,oval,cloud}=require('./art')(c)
 const k=Math.min(W/390,H/770)
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 const wash=(y,h,...cols)=>{
  const v=c.createLinearGradient(0,y,0,y+h)
  cols.forEach((col,j)=>v.addColorStop(j/(cols.length-1),col))
  return v
 }
 const glow=(x,y,r,col)=>{
  const v=c.createRadialGradient(x,y,0,x,y,r)
  v.addColorStop(0,col);v.addColorStop(1,col+'00')
  rect(x-r,y-r,2*r,2*r,v)
 }
 // Measured across the same river at every altitude.
 function bend(z){
  const d=Math.max(0,-z-300)
  if(d<=1400)return 47*Math.sin(z/153)+d*(.33-Math.min(.29,244/(1+d))*Math.sin(d/310))
  // The second bend continues past the old skyline, all the way upstream.
  const u=d-1400
  return 748+.33*u-440*ease(u/1110)+510*ease((u-1140)/1390)
 }
 const bank=(side,z)=>bend(z)+side*(220+22*Math.cos(z/148)+30*Math.sin(z/286+side))
 const steps=[-7200,-5620,-4860]
 for(let z=-4400;z< -660;z+=85)steps.push(z)
 steps.push(-660,-580,-500,-420,-350,-280,-210,-140,-70,0,70,140,210,280,350,420,510,620,760,940,1200)
 let banks
 const project=projector(W,H),city=cache(c,W,H)
 function scene(g,level){
  const t=g.time
  const {point:P,turn,scale,sky,cy}=camera(level,W,H)
  const clearSky=ease((level-9)/11)
  const distance=ease((level-15)/13)
  const dusk=ease((level-8)/17)
  const edge=Math.max(-H,sky)
  const {path,stroke,face,plane}=project(c,P)
  // Sky at the beginning, then the sun's reflection stays on the water.
  const sunX=W*(.61-.23*turn),sunY=edge-116*k
  rect(0,0,W,H,wash(0,Math.max(1,edge),'#244f9b','#4eabe3','#97d9ef','#ffdac1','#ffb16c'))
  if(edge>0){
   c.save();c.globalAlpha=1-ease((level-13)/7)
   glow(sunX,sunY,124*k,'#ffc656');glow(sunX,sunY,60*k,'#ffe79d')
   oval(sunX,sunY,25*k,25*k,'#fff7cd')
   for(let j=0;j<10;j++){
    const x=frac(j*.39+t*.003)*(W+200*k)-100*k
    const py=edge-H*(.55-.047*j)
    if(py< -45)continue
    c.save();c.translate(x,py);c.scale(1,.55)
    cloud(0,0,k*(.43+.68*frac(j*.67)),j%3?'#fffcef68':'#fff2deb5')
    oval(36,10,56*k,2,'#fffdeb88');c.restore()
   }
   for(let j=0;j<3;j++){
    const pts=[[0,edge+2]]
    for(let i=0;i<=40;i++)pts.push([i*W/40,edge+k*(-30+10*j+10*Math.sin(i*.41+4*j)+5*Math.sin(i*.74+j)+2*Math.cos(i*2.6))])
    path(pts.concat([[W,edge+2]]),['#ffbe8a','#d99886','#9a8191'][j])
   }
   c.restore()
  }
  if(edge>0&&level>14){
   c.save();c.globalAlpha=ease((level-14)/5)
   rect(0,0,W,edge,wash(0,edge,'#99cbed','#bedce9'))
   c.restore()
  }
  const start=Math.max(0,edge-1)
  rect(0,start,W,H,wash(start,H-start,'#ffd88e','#86d1d1','#459ac2','#1b598e'))
  c.save();c.globalAlpha=dusk
  rect(0,start,W,H,wash(start,H-start,'#8fcadf','#73c6d4','#51bfc7','#227caa'))
  c.restore()
  for(let i=1;i<=101;i++){
   const p=frac(i*.38197),x=frac(i*.693+t*.005)*W
   rect(x,start+p*(H-start),(3+p*13)*k,(.5+p)*k,i%3?'#185f831f':'#fff7de80')
  }
  const shine=sky+(cy-sky)*turn*.6
  c.save();c.globalAlpha=1-dusk
  glow(sunX,shine,144*k,'#ffdd82')
  for(let i=1;i<49;i++){
   const p=frac(i*.618),dx=Math.sin(1.1*t+i*2.76)*(22+44*p)
   oval(sunX+dx*k,shine+p*p*200*k,(6+5*Math.sin(i+t*2.7))*k,.9*k,'#fff4bcad')
  }

  c.restore()
  city(level,paintCity)
  function paintCity(c){
   const {path,stroke,face,plane,visible}=project(c,P)
   const {oval}=require('./art')(c)
   // Banks, paved embankments, park strips and streets. Lay out each block
   // once in river coordinates so the roofs and the road grid turn together.
   if(!banks)banks=[-1,1].map(d=>steps.map(z=>bank(d,z)))
   function ribbon(side,a,b,h,col){
    const edge=banks[side>0?1:0]
    const curve=d=>{const points=[];for(let i=a>30?34:0;i<steps.length;i++)points.push(P(edge[i]+side*d,steps[i],h));return points}
    path(curve(a).concat(curve(b).reverse()),col)
   }
   function strip(side,z,w,col){
    const x=bank(side,z)
    plane(x+side*42,z,side*1520,w,12,col)
   }
   const park='#5c9787',road='#8b909c'
   for(const d of [-1,1]){
    ribbon(d,0,3600,0,'#275d73')
    ribbon(d,0,3600,10,'#b9a692')
    ribbon(d,0,57,11,park)
    ribbon(d,2,9,11,'#ffe1a1')
    ribbon(d,17,22,11,'#b4c694')
    for(const u of [42,205,368,531,694,857]){
     ribbon(d,u,u+27,12,road)
     ribbon(d,u+4,u+6,12,'#fbe5b6')
     ribbon(d,u+12,u+14,12,'#d3c2b8')
    }
    for(let i=-11;i<=5;i++){
     strip(d,147*i-13,26,road);strip(d,147*i-1,2,'#efd6bb')
    }

   }
   // Distant neighbourhoods use continuous embankments and a few
   // repeated materials. Paint all the ground first, then the silhouettes.
   function upstream(d){
    const tint=['#eeb180','#fbdfb3','#c4dadd','#efc289','#ffe4b9']
    const coast=[],garden=[],lots=[],grass=[],walls=[],roofs=tint.map(()=>[])
    const shore=(u,z,h=12)=>P(bank(d,z)+d*u,z,h)
    function lot(u,z,w,l,h){
     return [shore(u,z,h),shore(u+w,z,h),shore(u+w,z+l,h),shore(u,z+l,h)]
    }
    function paint(shapes,col){
     c.beginPath()
     for(const pts of shapes){
      c.moveTo(...pts[0])
      for(let j=1;j<pts.length;j++)c.lineTo(...pts[j])
      c.closePath()
     }
     c.fillStyle=col;c.fill()
    }
    for(let j=16;j>=0;j--){
     const z=-1650-180*j
     if(z< -2070-2870*clearSky||shore(0,z+180)[1]< -115*k)continue
     coast.push(lot(24,z,1490,180,12))
     garden.push(lot(24,z,26,180,13))
     for(let i=0;i<7;i++){
      const u=80+204*i,a=shore(u+94,z+88)
      if(!visible(a,60*k))continue
      const seed=frac((i+d)*.456+j*.713+Math.sin(i*j)*.238)
      const green=seed<.23||i<2&&j>=3&&j<=5&&d===-1
      if(green){
       garden.push(lot(u,z+7,184,165,13))
       grass.push(lot(u+20,z+38,116,74,14))
       continue
      }
      lots.push(lot(u,z+8,185,161,13))
      const n=seed>.78?1:2
      for(let b=0;b<n;b++){
       const x=u+18+b*84,v=z+25+25*frac(3.7*seed+b*.71)
       const top=n===1?48:30+seed*70+14*b
       const w=n===1?142:42+seed*27,l=60+seed*38
       const roof=lot(x,v,w,l,top)
       const [p,q,s,r]=roof,e=shore(x,v+l),f=shore(x+w,v+l)
       walls.push(d>0?[p,r,s,f,e,shore(x,v)]:[q,s,r,e,f,shore(x+w,v)])
       roofs[(j+2*i+b)%5].push(roof)
      }
     }
    }
    paint(coast,'#969f9b');paint(lots,'#c5b29f')
    paint(garden,'#589b7e');paint(grass,'#84b770')
    paint(walls,d>0?'#677b98':'#8b8294')
    roofs.forEach((tiles,i)=>paint(tiles,tint[i]))
   }
   if(level>9){
    c.save();c.globalAlpha=ease((level-9)/4)
    upstream(-1);upstream(1)
    // The distant cable bridge follows the cross street past both quays.
    const z=-2370,x=bend(z)
    plane(x-185,z+7,370,36,1,'#265c7965')
    plane(x-1320,z-9,2640,18,16,'#79838d')
    plane(x-320,z-14,640,28,42,'#436982')
    plane(x-316,z-10,632,15,42,'#ffdaa2')
    for(const d of [-1,1]){
     const u=x+115*d
     face(P(x+316*d,z-13,42),P(x+316*d,z+13,42),P(x+440*d,z+9,16),P(x+440*d,z-9,16),'#848791')
     stroke(P(u,z,0),P(u,z,145),'#46677b',2.6*k)
     stroke(P(u-5,z,40),P(u-5,z,145),'#fff6d3',1.7*k)
     for(let i=-3;i<=3;i++)if(i)stroke(P(u,z,143),P(u+33*i,z,44),'#fff6d6',.9*k)
    }
    c.restore()
   }
   // Two faces and a lit rooftop per building, with a different rhythm
   // of tall and low blocks on each side of the river.
   function block(x,z,w,l,h,j){
    const top=h+12
    const p=P(x,z,top),r=P(x+w,z,top),q=P(x+w,z+l,top),s=P(x,z+l,top)
    const base=P(x,z+l,12)
    const tint=['#966f79','#827794','#ae7c72','#647a92','#a68682'][j%5]
    const roof=['#ffcb94','#ffe4be','#f9ae78','#bed6dc','#ffe6bf'][j%5]
    if(z>-480&&w>44&&h>58)plane(x+14,z+11,w,l,12,'#2948764a')
    face(base,P(x+w,z+l,12),q,s,tint)
    if(r[0]>q[0])face(r,q,P(x+w,z+l,12),P(x+w,z,12),'#536283')
    if(p[0]<s[0])face(p,s,base,P(x,z,12),'#6a678c')
    const width=Math.abs(s[0]-q[0])
    if(width>8*k&&Math.abs(base[1]-s[1])>7*k){
     c.beginPath()
     for(let i=9;i<h-4;i+=13){
      c.moveTo(...P(x+4,z+l,top-i))
      c.lineTo(...P(x+w-4,z+l,top-i))
     }
     c.strokeStyle=j%3?'#fddeb0':'#a0cacc';c.lineWidth=k;c.stroke()
    }
    if(s[1]<=p[1])return
    face(p,r,q,s,roof)
    if(s[1]-p[1]>4*k&&z>-520&&j%2&&w>39){
     plane(x+w*.15,z+l*.26,w*.51,l*.48,top,'#967979')
     plane(x+w*.15,z+l*.26,w*.51,l*.48,top+3,'#fff0ce')
    }
   }
   function grove(x,z,h,r,i){
    const [a,b]=P(x,z,h),size=Math.abs(P(x+r,z,h)[0]-a)
    if(!visible([a,b],size)||size<.5)return
    const w=Math.min(size,r*1.6*k)
    oval(a,b,w,.83*w,i%3?'#286769':'#36616a')
    oval(a-w*.18,b-w*.24,w*.83,w*.65,i%4?'#579570':'#86a35b')
    oval(a-w*.39,b-w*.48,w*.38,w*.29,i%3?'#abc56a':'#82b777')
   }
   function district(d){
    for(let i=-10;i<=5;i++){
     const z=i*147+24
     if(z>300+550*turn)break
     const x=bank(d,z+54)
     for(let j=4;j>=0;j--){
      const a=x+d*(77+163*j)
      if(!visible(P(a+d*58,z+44,24),82*k))continue
      if(d===1&&i===-2&&j===0)continue
      if(i< -5){
       if(d===1&&j>=1&&j<4&&i>=-9&&i< -6)continue
       if((i*3+j+d+38)%6<2){
        plane(a,z,d*108,100,12,'#659a7c')
        grove(a+d*53,z+47,19,38,j)
        continue
       }
       // Keep a broken skyline without drawing the hidden rear facades.
       for(let u=0;u<2;u++){
        const h=34+89*frac((i+7)*.62+j*.41+u*.63+d*.07)
        const px=a+d*(30+u*63)
        if(visible(P(px,z,h),24*k))block(px-25,z,50,51,h,j+u+1)
       }
       continue
      }
      if((i*3+j+d+14)%5===1){
       plane(a,z,d*119,88,12,'#81aa74')
       for(let m=0;m<5;m++)grove(a+21*d*(m+1),z+38+16*Math.sin(m*2),23,23+5*Math.cos(m),m)
       continue
      }
      for(let b=0;b<2;b++)for(let u=0;u<2;u++){
       const seed=frac(i*.691+d*.713+j*.474+b*.354+u*.637)
       const w=31+24*seed
       const px=a+d*(u*62+w/2+7*seed)-w/2, pz=z+52*b+(i===0?18:0)+9*Math.sin(12*seed)
       if(b===0&&u===0&&seed<.32){
        plane(px,pz,104,43,13,'#639068');grove(px+41,pz+15,21,23,j);continue
       }
       const h=(i===0||i===-1?24:40)+49*seed+((i+j+u)%4===0&&i!==0?57:0)
       if(!visible(P(px+w*.5,pz+22,h*.5),33*k))continue
       block(px,pz,w,41,h,Math.floor(seed*15))
      }
     }
     if(i< -5)continue
     for(let j=0;j<4;j++){
      const v=z+j*36+3*Math.sin(j)
      grove(bank(d,v)+d*(21+9*Math.sin(v)),v,20,12+3*Math.sin(3*v),j)
     }
    }
   }
   // The sheltered patch behind the riverside blocks is a park.
   // Elliptical paths here are projected with the rest of the terrain.
   function parkLake(x,z,rx,rz){
    const rim=(a,q)=>{
     const r=q*(1+.09*Math.cos(3*a)+.11*Math.sin(5*a))
     return [x+rx*r*Math.cos(a)-rz*.6*r*Math.sin(a),z+rz*r*Math.sin(a)]
    }
    for(const [q,col] of [[1.34,'#668f6c'],[1.17,'#8ab46d'],[1.05,'#f7d599'],[1,'#479caa'],[.89,'#5ec1c4']]){
     const pts=[]
     for(let j=0;j<40;j++)pts.push(P(...rim(j*Math.PI/20,q),15))
     path(pts,col)
    }
    for(let j=0;j<15;j++){
     const a=j*2.4
     grove(...rim(a,1.21),21,14+10*Math.sin(j)**2,j)
    }
    grove(x,z,18,31,1);grove(x+32,z-14,21,26,0)
   }
   parkLake(830,-1100,183,158)
   district(-1);district(1)
   for(const [d,z] of [[1,-397],[-1,-162],[1,178]]){
    const x=bank(d,z),u=x-d*47
    if(!visible(P(x,z),58*k))continue
    plane(x+d*14,z-7,-56*d,14,11,'#ffcf81')
    plane(u-8,z-35,16,70,9,'#ad6c47')
    plane(u-9,z-35,18,70,12,'#f0ad63')
    for(let j=-3;j<=3;j++)stroke(P(u-9,z+9*j,12),P(u+9,z+9*j,12),'#b9723d',.9)
    stroke(P(u,z,12),P(u,z,43),'#253f56',1.7*scale)
    path([P(u,z,43),P(u-16,z,39),P(u,z,34)],'#ef4a31')
   }
   // Blue distance haze follows the projected river bend. Fade both
   // the skyline and the distant streets through it, including tall screens.
   const mist=ease((level-4)/8)
   const middle=P(0,-1750-3600*clearSky)[1]
   const end=P(0,-510-2200*clearSky)[1]
   const far=Math.min(middle,Math.max(-H*.1,edge))
   const tint='rgb('+Math.round(254-74*dusk)+','+Math.round(210+9*dusk)+','+Math.round(163+78*dusk)+')'
   const fog=c.createLinearGradient(0,far-66*k,0,end)
   const span=end-far+66*k
   fog.addColorStop(0,'#ffe1ae00')
   fog.addColorStop(60*k/span,tint)
   fog.addColorStop((middle-far+66*k)/span,tint)
   fog.addColorStop((middle-far+66*k+(end-middle)*.47)/span,'#e3edf793')
   fog.addColorStop(1,'#eafffc00')
   c.save();c.globalAlpha=.13+mist*.87
   c.fillStyle=fog;c.fillRect(0,far-66*k,W,end-far+66*k)
   c.restore()

   // Yellow Crane Tower. The five eaves open into nested octagons as
   // the line of sight tips down. The spire and plinth share one axis.
   function pagoda(){
    const x=263,z=-193
    const ring=(w,h)=>[[-.62,-1],[.62,-1],[1,-.57],[1,.57],[.62,1],[-.62,1],[-1,.57],[-1,-.57]].map(([a,b])=>P(x+a*w*(1+.29*distance),z+b*w*(1+.29*distance),h))
    function tier(w,h,r,y,cols){
     const a=ring(w,h),b=ring(r,y)
     for(const j of [0,1,7,2,6,3,5,4]){
      const m=(j+1)%8
      face(a[j],a[m],b[m],b[j],cols[j%cols.length])
     }
     path(b,cols[0])
    }
    for(let i=0;i<19;i++){
     const a=i*.65
     grove(x+Math.cos(a)*66,z+Math.sin(a)*64,24,30+6*Math.sin(i*5),i)
    }
    tier(79,19,61,40,['#63945a','#497c62','#295864'])
    path(ring(60,41),'#ffcf88')
    tier(51,41,48,46,['#ebad73','#bf7859'])
    for(let i=0;i<5;i++){
     const h=46+i*23,w=49-i*5
     const pillar=w*.62
     tier(pillar,h,pillar,h+19,['#8c3426','#682637','#762d29'])
     for(let j=-2;j<=2;j++){
      const a=x+pillar*j*.25
      stroke(P(a,z+pillar,h+3),P(a,z+pillar,h+15),'#ffbb5c',Math.max(.6,1.8*scale))
     }
     stroke(P(x-pillar,z+pillar,h+3),P(x+pillar,z+pillar,h+3),'#ffe396',1.8*scale)
     tier(w,h+14,w,h+18,['#712e29','#9c4126'])
     tier(w,h+18,i===4?2:w*.36,h+(i===4?35:27),['#ffb33b','#f79025','#c75b28'])
     const eaves=ring(w,h+18)
     if(distance>0){
      c.save();c.globalAlpha=distance
      path(ring(w,h+18),'#974125');path(ring(w*.89,h+21),'#ffb431')
      path(ring(w*.67,h+23),'#df6b1f');c.restore()
     }
     for(const j of [2,3,4,5,6]){
      const p=eaves[j],d=j>4?-1:1
      stroke(p,eaves[j+1],'#ffdf72',1.2*scale)
      if(j===3||j===6){
       const top=[p[0]+4*d*k*scale,p[1]-7*k*scale]
       stroke(p,top,'#962f21',2*scale)
       oval(p[0],p[1]+3*k*scale,1.6*k*scale,2.9*k*scale,'#e73a20')
      }
     }
    }
    stroke(P(x,z,172),P(x,z,187),'#782731',1.4*scale)
    oval(...P(x,z,184),2*scale*k,3*scale*k,'#ffcc58')
    for(let j=0;j<7;j++)grove(x-74+24*j,z+65,30,20,j)
   }
   pagoda()
  }

  function bridge(){
   const iron='#1e4259',green='#25726d',edge='#b9dbab'
   // Sunward concrete, a shadow on the water and two steel trusses.
   plane(-240,14,480,49,0,'#15496954')
   for(let i=-2;i<=2;i++){
    const x=i*118
    plane(x-9,-14,18,51,1,'#133f5e8c')
    face(P(x-11,16),P(x+11,16),P(x+8,16,31),P(x-8,16,31),iron)
    face(P(x-10,16),P(x,16),P(x,16,31),P(x-8,16,31),'#c49774')
    face(P(x+11,-16),P(x+11,16),P(x+8,16,31),P(x+8,-16,31),'#123752')
    stroke(P(x-13,16,27),P(x+13,16,27),'#244558',5*scale)
    stroke(P(x-12,16,26),P(x+12,16,26),'#d6a366',1.5*scale)
   }
   const rail=(z,h,col,w)=>stroke(P(-236,z,h),P(236,z,h),col,w*scale)
   for(const z of [-16,16]){
    if(z>0&&level<21){
     const train=335-frac((t*46+135)/915)*915
     for(let j=0;j<7;j++){
      const x=train+j*35
      if(x< -266||x>236)continue
      const l=Math.max(-236,x),r=Math.min(236,x+34)
      face(P(l,0,32),P(r,0,32),P(r,0,43),P(l,0,43),'#fff3ce')
      stroke(P(l,0,35),P(r,0,35),'#ee643a',2*scale)
      for(let a=x+3;a<x+32;a+=6)if(a>=l&&a+4<r)stroke(P(a,0,40),P(a+4,0,40),'#244760',3*scale)
     }
    }
    if(level<22&&(z>0||level<15))for(let j=-12;j<12;j++){
     const x=j*118/6,m=x+59/6,r=x+118/6
     const a=P(x,z,31),b=P(m,z,49),d=P(r,z,31)
     stroke(a,b,iron,2.7*scale);stroke(b,d,green,3*scale)
     stroke(P(x,z,49),a,green,2*scale)
     stroke(P(m+1,z,48),P(r+1,z,31),edge,.86*scale)
    }
    for(const h of [30,50]){
     rail(z,h,iron,5)
     rail(z,h+1.6,edge,1.7)
    }
   }
   // Deck, opposing lanes, warm parapets and the roofed approach towers.
   plane(-850,-21,1700,42,52,'#526576')
   for(const d of [-1,1]){
    plane(-850,17*d,1700,5*d,52,'#f0bd80')
    rail(21*d,54,iron,2)
    for(let j=-16;j<16;j+=level>21?2:1){
     const x=j*30
     plane(x,7.5*d,14,1.5*d,52,'#fff4bf')
    }
    for(let j=0;j<12;j++){
     const x=d*(frac(j*.413+.04*t)*960-480),z=d*10
     const w=j%4?13:25
     face(P(x,z+3,53),P(x+w,z+3,53),P(x+w-2,z+3,58),P(x+2,z+3,58),'#243c58')
     plane(x+1,z-3,w-2,6,58,['#ffefc5','#f36438','#91d9ed','#ffcd58'][j%4])
     plane(x+2,z-3,3,6,58,'#314b5a')
    }
    for(let i=-8;i<=8;i++){
     const x=i*27
     stroke(P(x,20*d,54),P(x,20*d,63),iron,.96*scale)
     stroke(P(x,20*d,63),P(x,16*d,63),'#ffefab',1.8*scale)
    }
    const x=d*246
    for(const z of [-23,23]){
     face(P(x-11,z+8,30),P(x+11,z+8,30),P(x+11,z+8,77),P(x-11,z+8,77),iron)
     face(P(x-11,z+8,30),P(x-11,z-8,30),P(x-11,z-8,77),P(x-11,z+8,77),'#aa7859')
     for(let j=-2;j<=2;j++)stroke(P(x+j*3.6,z+8,54),P(x+j*3.6,z+8,73),'#ffdf8f',scale*1.5)
     plane(x-14,z-11,28,22,77,'#ffc56c')
     const top=P(x,z,89)
     for(const s of [-1,1]){
      path([P(x-14,z+11*s,78),P(x+14,z+11*s,78),top],s===1?'#165063':'#639c8f')
      path([P(x-14*s,z-11,78),P(x-14*s,z+11,78),top],s===1?'#418689':'#287376')
     }
    }
   }
   plane(-710,-.8,1420,1.6,52,'#ffc972')
  }

  // The ferry moves in river coordinates so the wake, hull and cabin
  // foreshorten together, including the instant it passes under the deck.
  const boats=[]
  for(let i=0;i<6;i++){
   const dir=i%2===0?1:-1
   const z=dir*(frac(t*.013+i*.319+.81)*2210-1105)
   if(z>460+275*turn||z< -1000)continue
   boats.push({z,offset:-dir*(73+i*8),dir,i})
  }
  function ferry({offset,z,dir,i}){
   const p=(u,v,h=1)=>P(offset+bend(z+dir*v)+u,z+dir*v,h)
   const side=(u,v,w,l,h,col)=>face(p(u,v,h),p(u+w,v,h),p(u+w,v+l,h),p(u,v+l,h),col)
   const accent=['#e95834','#328394','#eb9238'][i%3]
   const near=dir*21
   c.save();c.globalAlpha=ease((z+1000)/420)*ease((460+275*turn-z)/116)
   path([p(0,30),p(-16,6),p(-27,-103),p(0,-38),p(30,-103),p(14,6)],'#d1fff456')
   for(const d of [-1,1])for(let j=0;j<10;j++){
    const u=frac(j*.41+t*.73)*82
    stroke(p(d*(13+.19*u),-4-u),p(d*(15+.19*u),-9-u),'#fff8d9ad',1)
   }
   const hull=[[-13,-31],[13,-31],[13,18],[0,32],[-13,18]]
   for(let j=0;j<5;j++){
    const [x0,v0]=hull[j],[x1,v1]=hull[(j+1)%5]
    face(p(x0,v0,1),p(x1,v1,1),p(x1,v1,8),p(x0,v0,8),'#204164')
   }
   path(hull.map(([u,v])=>p(u,v,8)),accent)
   for(const d of [-1,1]){
    face(p(d*11,-23,8),p(d*11,21,8),p(d*11,21,16),p(d*11,-23,16),'#ffe5b3')
    for(let j=-20;j<19;j+=8)stroke(p(d*11,j,12),p(d*11,j+4,12),'#234967',2*scale)
   }
   face(p(-11,near,8),p(11,near,8),p(11,near,16),p(-11,near,16),'#fff4db')
   stroke(p(-9,near,12),p(9,near,12),'#194862',2.7*scale)
   side(-12,-23,24,44,16,'#fff9dc')
   side(-8,-18,16,27,17,accent)
   side(-7,6,14,4,18,'#245772')
   stroke(p(4,-8,17),p(4,-8,28),'#313b55',1.4*scale)
   path([p(4,-8,28),p(13,-8,26),p(4,-8,23)],'#ff5c30')
   c.restore()
  }
  // Draw underpassing boats behind the bridge. Change order only
  // once a whole boat, including its wake, is clear of the trusses.
  const clear=137+108*(1-ease(level/10))
  for(const b of boats)if(b.z<clear)ferry(b)
  bridge()
  for(const b of boats)if(b.z>=clear)ferry(b)

  if(distance){
   c.save();c.globalAlpha=distance
   const tint=c.createLinearGradient(0,H*.26,0,H*.67)
   for(const [p,v] of [[0,'#17336600'],[.44,'#20477334'],[.8,'#1848722e'],[1,'#17336600']])tint.addColorStop(p,v)
   rect(0,H*.26,W,H*.41,tint);c.restore()
  }
  // Keep a quiet field behind the star, landing edge and player.
  c.save();c.globalAlpha=ease((level-5)/11)*(1-.84*clearSky)
  rect(0,0,W,H*.72,wash(0,H*.72,'#a5d4f5','#d9edfbde','#fff3e092','#fff4dd83','#e2f7fe00'))
  c.restore()
  // Cool the roof colours within the jump area to keep the stars legible.
  if(clearSky>0){
   c.save();c.globalAlpha=clearSky
   rect(0,0,W,H*.69,wash(0,H*.69,'#8cc2e876','#a3d5ee41','#5299c34a','#9edbff00'))
   c.restore()
  }
  // Low clouds pass between the city and the camera, leaving the
  // middle clear for both routes through the choice at step 17.
  c.save();c.globalAlpha=1-.76*clearSky
  near(7,level,t,H*1.04)
  c.restore()
  for(let i=0;i<5;i++){
   const y=H*((level-11-i*3.6)*.063-.18)
   if(y< -76*k||y>H+82*k)continue
   const x=W*(i%2 ? .956:.036)+Math.sin(.2*t+i)*17*k
   c.save();c.translate(x,y);c.scale(k*(.96+i*.12),k*(.48+i*.044))
   cloud(-12,22,.97,'#f3fbff47');cloud(0,0,1,'#fff6e777')
   cloud(27,6,.52,'#ffffff66');oval(0,26,89,3,'#ffffff47')
   c.restore()
  }
  for(let j=0;j<5;j++){
   const u=frac(.15+t*.049+.052*j)
   const x=(W+26)*u-13,y=H*(.247+turn*.122)+k*(j%2?7:0)+3*Math.sin(j*1.7+t)
   const dy=4*Math.sin(t*4+j)
   line(x-7,y+dy,x,y,'#fffbea',1.6);line(x,y,x+7,y+dy,'#fffbea',1.6)
  }
 }
 return {scene}
}
module.exports.camera=camera
