const cache=new Map()
function shades(p){
 const key=p[0]+p[1]
 if(!cache.has(key)){
  const a=parseInt(p[0].slice(1),16),b=parseInt(p[1].slice(1),16)
  cache.set(key,[1,.38,.69,.2,.88,.32,0,.54].map(f=>'#'+[16,8,0].map(j=>Math.round((a>>j&255)*(1-f)+(b>>j&255)*f).toString(16).padStart(2,'0')).join('')))
 }
 return cache.get(key)
}
function fade(from,to,f){
 if(!f)return from
 if(f>=1)return to
 const a=parseInt(from.slice(1),16),b=parseInt(to.slice(1),16)
 return 'rgb('+[16,8,0].map(j=>Math.round((a>>j&255)*(1-f)+(b>>j&255)*f)).join(',')+')'
}
// The ledge follows the projected rim. Keep the centre line intact at both ends.
module.exports=function island(c,p,x,w,n,t,gold,hit,age,crystal,natural=false,palette,target,region,distant=false){
 const u=w/100,s=Math.sin(n*71),warm=gold||hit>.5
 const at=(i,dx=0,dy=0)=>[p[i].x+u*dx,p[i].y+u*dy]
 // Fixed silhouettes by stage, including after a cold restart.
 const kind=natural?[0,1,3,4,0,2,1,3,4,2,0][(n+5)%11]:-1
 const scale=palette?[.38,.68,.58,.51,.43][kind]:natural?[.49,1.03,.83,.69,.61][kind]:1
 const lean=kind===2?(n%2?-.34:.34):kind===4?-.13:0
 const q=(a,b)=>[x+(a+lean*b)*u,p[11].y+b*u*scale]
 const mix=(a,b,f)=>a+(b-a)*f
 const along=(a,b,r,dy=0)=>[mix(a[0],b[0],r),mix(a[1],b[1],r)+u*dy]
 const L=at(8),R=at(15),A=at(11),B=at(12)
 const rim=[L,at(9,0,1),along(A,B,.18),along(A,B,.29,1.6),along(A,B,.36),along(A,B,.65),along(A,B,.84,-.6),at(14,-1),R]
 if(natural){
  rim[1]=at(9,1,-1.4)
  rim[2]=along(A,B,.13+.05*s,-1.2)
  rim[3]=along(A,B,.28+.06*s,2.4)
  rim[5]=along(A,B,.62+.04*s,1.6)
  rim[6]=along(A,B,.85,-2.5)
  rim[7]=at(14,-.8,1)
 }
 const back=[at(0),at(2),along(at(3),at(4),.23,1),along(at(3),at(4),.51),at(5),at(7)]
 function path(ps){
  c.beginPath();c.moveTo(...ps[0])
  for(let i=1;i<ps.length;i++)c.lineTo(...ps[i])
  c.closePath()
 }
 function face(color,...pts){path(pts);c.fillStyle=color;c.fill()}
 const h=103+9*Math.cos(n*7),tip=q(9*s,h)
 // Background silhouettes keep the exact top polygon and regional colours.
 if(distant&&palette&&!gold&&!hit&&w<58){
  const tones=shades(palette),left=q(-29,40),right=q(28,41),base=q(1,24)
  face(tones[6],...rim,right,tip,left)
  face(tones[1],L,base,tip,left)
  face(tones[3],base,R,right,tip)
  face(tones[2],...rim,base)
  face(palette[2],...back,...rim)
  c.strokeStyle=palette[3];c.lineWidth=1;c.stroke()
  return
 }
 const mid=[q(-42,13),q(-33,23),q(-21,17),q(-16,27),q(-4,22),q(14,16),q(26,25),q(37,18),q(42,10)]
 const lower=[q(-29,43),q(-17,58),q(-12,52),q(2,70),q(17,48),q(26,42)]
 if(kind===0||kind===4){
  lower[0]=q(-36,46);lower[1]=q(-25,68);lower[2]=q(-12,61)
  lower[3]=q(4,59);lower[4]=q(23,65);lower[5]=q(35,37)
 }
 const tones=palette?shades(palette):['#93aec7','#4c6084','#687da0','#394a71','#8199b6','#425776','#293957','#566e95']
 function facet(k,depth,...pts){
  const f=hit*(1-depth*.32)*Math.min(1,Math.max(0,(age-depth*.12)*22))
  let col=tones[k]
  if(f){
   const a=parseInt(col.slice(1),16),b=[0xffdf83,0xd98424,0xf5a837,0xb96117,0xffca54,0xc67a22,0x89431a,0xe7972c][k]
   col='rgb('+[16,8,0].map(j=>Math.round(mix(a>>j&255,b>>j&255,f))).join(',')+')'
  }
  face(col,...pts)
 }
 c.save();c.lineJoin='round'
 facet(6,.4,...rim,...mid.slice().reverse())
 facet(6,.65,...mid,...lower.slice().reverse())
 for(let i=0;i<8;i++){
  facet([0,2,1,4,2,1,5,2][i],.07,rim[i],rim[i+1],mid[i])
  facet([5,1,3,2,1,3,6,5][i],.21,rim[i+1],mid[i+1],mid[i])
  const a=Math.round(i*5/8),b=Math.round((i+1)*5/8)
  facet([1,4,2,3,1,5,3,2][i],.35,mid[i],mid[i+1],lower[a])
  if(b>a)facet([5,3,1,6,4,2,6,3][i],.52,mid[i+1],lower[b],lower[a])
 }
 if(kind===0){
  const a=q(-18,81),b=q(12,73)
  facet(6,.7,...lower,b,a)
  facet(2,.8,lower[1],lower[2],a)
  facet(5,.9,lower[2],lower[3],b,a)
  facet(3,.7,lower[3],lower[4],b)
 }else if(kind===3||kind===4){
  const fork=kind===3,apex=q(-23,fork?102:78),base=q(20,fork?84:92)
  facet(6,.8,lower[0],lower[1],lower[2],lower[3],apex)
  facet(2,.9,lower[1],lower[2],apex)
  facet(5,.9,lower[2],lower[3],apex)
  facet(3,.8,lower[3],lower[4],lower[5],base)
  facet(1,.9,lower[3],lower[4],base)
  if(!fork){
   const v=q(-5,105),l=q(-16,88),r=q(6,77)
   facet(6,.85,l,q(-6,72),r,v)
   facet(4,.9,l,q(-6,72),v)
   facet(2,.9,r,q(-6,72),v)
  }
 }else{
 const toe=q(9*s-9,h-21)
 facet(6,.85,...lower,tip,toe)
 facet(1,.74,lower[1],lower[2],toe)
 facet(2,.92,lower[2],lower[3],tip,toe)
 facet(5,.85,lower[3],lower[4],tip)
 facet(3,.61,lower[0],lower[1],q(-21,65))
 facet(4,.45,mid[1],mid[2],q(-30,29))
 facet(7,.65,lower[4],lower[5],q(21,59))
 }
 const shine=palette?fade(palette[2],target[2],gold?1:hit):crystal&&!warm?'#8efffa':warm?'#fff3b4':'#cfedff'
 if(crystal){
  for(const [a,b,k] of [[-33,19,8],[24,22,6],[-15,52,4]]){
   const v=q(a,b-k*1.9),l=q(a-k*.65,b),r=q(a+k*.55,b+2),m=q(a,b+6)
   face(warm?'#ed9e35':'#5963cb',v,l,m,r)
   face(shine,v,l,q(a,b-1));face(warm?'#ffe061':'#3adfdc',v,r,q(a,b-1))
  }
  face(shine,mid[5],q(4,32),q(9,34),lower[3],q(12,33),q(7,32))
 }
 for(let i=0;i<(region==='mist'||region==='void'?1:3);i++){
  const a=[-37,32,-22,23][i],b=37+i*14+2*Math.sin(t*1.7+i+n)
  facet(2,.6,q(a-3,b),q(a,b-4),q(a+3,b),q(a+1,b+3))
  face(shine,q(a-3,b),q(a,b-4),q(a,b))
 }
 if(natural&&kind===4){
  for(const side of [-1,1]){
   const v=4*Math.sin(t+n+side),a=q(41*side,58+v),b=q(55*side,65+v),d=q(36*side,77+v),e=q(46*side,98+v)
   facet(1,.7,a,b,e,d);facet(4,.6,a,d,b);facet(3,.8,d,b,e)
  }
 }
 if(region&&w>38){
  c.save()
  c.globalAlpha*=1-.60*hit
  const [dark,midTone,cap]=palette
  if(region==='ice'){
   for(let i=0;i<6;i++){
    const a=i*13-34,b=33+32*(.5+.5*Math.cos(n*6+i*4)),tip=q(a-3,b)
    face('#276ccc',q(a-6,2),q(a+6,1),tip)
    face('#9deaff',q(a-6,2),q(a+1,10),tip)
    face('#eaffff',q(a-5,3),q(a-3,6),tip)
   }
   face('#e3fdff',...rim,q(32,8),q(19,6),q(1,11),q(-23,5),q(-38,9))
  }else if(region==='void'){
   for(const side of [-1,1]){
    const a=side*24,v=4*Math.sin(n+t*.8)
    face('#251137',q(a,1),q(a*.46,24),q(a*.63,29),q(a*.22,58),q(a*.42,31),q(a*.23,25))
    face('#ffb779',q(a,1),q(a*.46,24),q(a*.63,29),q(a*.53,24))
    facet(1,.4,q(side*47,24+v),q(side*37,31+v),q(side*42,47+v))
    face('#ef9aff',q(side*47,24+v),q(side*37,31+v),q(side*42,32+v))
   }
  }else if(region==='mist'){
   for(const side of [-1,1]){
    const a=side*(34+4*s),l=q(a-7,15),r=q(a+7,14),v=q(a,1),b=q(a+side*2,43)
    face('#5935a8',l,v,r,b);face('#83f8ff',l,v,b);face('#ffdbff',l,v,r)
   }
   face('#ceebff',q(-26,19),q(-6,32),q(12,19),q(27,17),q(11,21),q(-6,35))
  }else if(region==='sea'){
   for(let i=0;i<3;i++){
    const v=8+12*i,r=42-i*6
    const wave=a=>q(a,v+5*Math.sin(a*.09+t+i))
    face(i===1?'#44bdff':'#8bfff0',wave(-r),wave(-r/2),wave(0),wave(r/2),wave(r),q(r*.5,v+5),q(-r*.5,v+7))
   }
  }else if(region==='storm'||region==='rock'||region==='mars'){
   for(let i=0;i<3;i++){
    const v=7+11*i,span=38-5*i
    face(i===1?dark+'99':cap+'b3',q(-span,v),q(-8,v+6*s),q(span,v-4),q(span-3,v+2),q(-9,v+6*s+4),q(2-span,v+2))
   }
  }else if(region==='grove'){
   for(const side of [-1,1]){
    for(let j=0;j<3;j++){
     const a=side*(38-j*8),b=23+10*Math.cos(n+j)
     face(j%2?midTone:cap,q(a-6,1),q(a+6,2),q(a+3*side,b*.68),q(a,b))
    }

   }
  }
  c.restore()
 }
 const surface=[...back,...rim]
 const g=c.createLinearGradient(0,p[3].y,0,A[1])
 if(palette){
  for(const [i,k] of [2,3,1].entries())g.addColorStop(i*.5,fade(palette[k],target[k],gold?1:hit))
 }else{
 g.addColorStop(0,warm?'#fff6ba':'#dceafa');g.addColorStop(1,warm?'#f5b856':crystal?'#80b4d2':'#92a7c5')
 }
 face(g,...surface)
 if(n>=965&&n<980&&!gold){
  c.save();c.globalAlpha*=.32*Math.min(1,(n-964)/10)*(1-hit)
  face('#9fea74',...rim,q(32,7),q(22,4),q(9,8),q(-9,5),q(-30,9))
  c.restore();path(surface)
 }
 if(gold){c.strokeStyle="#39264dbd";c.lineWidth=Math.max(3,u*3);c.stroke()}
 c.strokeStyle=shine;c.lineWidth=Math.max(1,u*.97);c.stroke()
 if((region==='grove'||n>=965&&n<976)&&w>45){
  const growth=Math.min(1,.32+(n-965)*.068)
  c.save();c.globalAlpha*=1-.60*hit
  for(const side of [-1,1]){
   const stem=side<0?L:R
   const leaf=(a,b)=>[stem[0]+side*a*u*growth,stem[1]+b*u*growth]
   face('#47794a',stem,leaf(-3,-7),leaf(-2,-12),leaf(1,-5))
   face('#a2ed62',leaf(-1,-4),leaf(2,-11),leaf(10,-13),leaf(7,-6))
   face('#e4ff91',leaf(-1,-4),leaf(-8,-9),leaf(-10,-17),leaf(-3,-14))
   face('#55944f',leaf(-1,-4),leaf(8,-11),leaf(5,-6))
  }
  c.restore()
 }
 if(region==='grove'||n>=965&&n<976)path(surface)
 c.save();c.clip()
 const center=along(at(3),A,.55)
 for(const i of [1,3,6]){
  const end=along(rim[i],center,.34),kink=along(rim[i],end,.57,1.4)
  face('#28396769',rim[i],kink,end,[kink[0]+1.5*u,kink[1]])
  if(crystal)face(shine,rim[i],end,along(rim[i],rim[i+1],.08))
 }
 face('#ffffff38',L,at(7),at(5),along(L,center,.4))
 face('#364e701f',at(0),R,rim[6],along(R,center,.5))
 c.restore();c.restore()
 path(surface)
}



