const {span,makeWorld}=require('./home-world')
const pi=Math.PI,frac=x=>x-Math.floor(x)
// Top, middle, horizon, haze, ridges, shore, water, cloud top and shadow.
const skies=[
 [0,'245798','f29a96','ffe6a3','f89788','a76288','5a5987','60b7c7','fff6cc','ffb8a9'],
 [7,'1788cf','71d7fb','fff8d1','b4e4df','66b5be','437f9c','2da6bf','fffde8','c5eaee'],
 [18,'2778d0','73d8fd','ffefb6','b0dae6','56aabd','4b78a1','2495bd','fffef5','bee6fc'],
 [26,'354caa','e591c1','ffd998','ee95a0','c37699','66528c','b778a9','ffe4c0','f592a6'],
 [32,'352c78','dc5987','ffba62','de647f','a94973','4a356b','d76386','ffd889','ee7568'],
 [37,'181e60','6950af','fe9879','a15995','643a87','332c65','633c91','f5a5ab','9454a1'],
 [44,'060c2c','16245f','5863ae','3b5097','222f69','121f48','254779','515c9b','373679'],
 [54,'070e31','192774','6478c6','4954a0','252960','171842','274582','5564ae','393a74'],
 [59,'2d326c','ae689a','ffc389','d584a3','754884','473460','8d7da9','ffc2ba','e089ac']
]
function colors(h){
 const i=skies.findIndex(([at])=>at>h)
 const a=i<0?skies[skies.length-1]:skies[i-1],b=skies[i<0?0:i]
 const u=span(h,a[0],b[0]||64)
 return b.slice(1).map((v,j)=>{
  const x=parseInt(a[j+1],16),y=parseInt(v,16)
  let result='#'
  for(const s of [16,8,0])result+=Math.round(((x>>s)&255)*(1-u)+((y>>s)&255)*u).toString(16).padStart(2,'0')
  return result
 })
}
module.exports=function skyArt(c,W,H){
 const {oval,star,line,poly,box}=require('./art')(c)
 const world=makeWorld(c)
 const k=W/390,bay=H*.568
 function glow(x,y,r,col){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,col+'fa');g.addColorStop(.26,col+'65');g.addColorStop(1,col+'00')
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 function clouds(x,y,s,light,shade,id){
  c.save();c.translate(x,y);c.scale(s,s)
  oval(0,0,82,5,shade)
  for(let i=0;i<8;i++){
   const x=i*16-56,h=6+Math.sin(i*.47)*(14+8*Math.cos(i*4+id))
   oval(x,-h*.6,16+i%3*4,h*.87,light)
   oval(x+6,1-h*.44,17+i%3*4,h*.64,shade)
  }
  oval(1,-1,70,5,shade);oval(-42,6,40,1.4,light);oval(65,9,26,1.4,light)
  c.restore()
 }
 function ridge(j,t,hue,col){
  const y=bay-(2-j)*.058*H
  const points=[]
  for(let i=-2;i<25;i++){
   const x=(i+Math.sin(t*.045)*.27)*W/21
   const d=y-k*(16*Math.sin(i*.81+j*2)+17*Math.sin(i*.36+j)+8*Math.cos(i*2.82))
   points.push(x,d)
  }
  poly([...points,W,bay+44,0,bay+44],col)
  for(let i=2;i<points.length-2;i+=2){
   const x=points[i],y=points[i+1]
   if(y<points[i-1]&&y<points[i+3]){
    poly([points[i-2],points[i-1],x,y,points[i+2],points[i+3],x+3,y+9,x-11,y+22],hue+'57')
   }
  }
 }
 function windmill(t,x,y,s,p,n){
  c.save();c.translate(x,y);c.scale(s,s)
  oval(0,9,65,11,p[5]);oval(4,4,46,10,p[4])
  for(let i=0;i<11;i++){
   const a=-53+i*10
   if(Math.abs(a)<15)continue
   const h=12+13*frac(i*.327)
   poly([a-7,5,a,-h,a+7,5],p[5]);poly([a-5,-3,a,-h-3,a+5,-3],p[5])
  }
  poly([-11,3,-6,-27,6,-27,11,3],p[7])
  poly([2,3,2,-27,6,-27,11,3],p[8])
  poly([-12,-25,0,-38,12,-25],p[5])
  box(-2,-10,5,9,2,n>.5?'#ffdf86':p[5])
  c.translate(0,-23);c.rotate(t*.69)
  for(let i=0;i<4;i++){
   c.rotate(pi*.5);line(0,0,0,-26,p[5],1.7)
   poly([0,-9,0,-27,6,-26,4,-12],p[7])
  }
  oval(0,0,3,3,p[5]);c.restore()
 }
 function balloon(t,x,y,s,n){
  c.save();c.translate(x,y);c.scale(s,s)
  line(-6,13,-4,23,'#67374c',1.3);line(6,13,4,23,'#67374c',1.3)
  box(-5,21,10,7,2,'#9d4e4e');box(-6,20,12,3,1.5,'#ffc167')
  oval(0,0,18,19,'#ce4662');oval(-1,-1,14,18,'#ffdd8e')
  oval(-1,-1,7,18,'#ff7756');oval(-7,-11,4,2,'#fff9da')
  box(-6,15,12,4,2,'#935273')
  if(n>.32)glow(0,8,21,'#ffca78')
  c.restore()
 }
 function shoot(x,y,age,r){
  const u=age/1.52
  if(u<0||u>=1)return
  c.save();c.globalAlpha*=span(u,0,.15)*(1-span(u,.62,1))
  c.translate(x+W*(.51-u)*.97,y+H*(u-.51)*.245);c.rotate(-.47)
  const g=c.createLinearGradient(0,0,157*r,0)
  g.addColorStop(0,'#fff4b8');g.addColorStop(.26,'#a0eff9');g.addColorStop(1,'#77c5ff00')
  poly([0,-2*r,157*r,0,0,2*r],g)
  for(let i=0;i<11;i++)oval((i*12+8)*r,Math.sin(i*3+age*6)*4*r,(1.6-i*.12)*r,r,'#fffdd6a8')
  glow(0,0,21*r,'#ffde93');star(0,0,8*r,'#fffdee')
  c.restore()
 }
 function paint(s,style,seed,peak){
  const {t,hour:h,night:n}=s
  const p=colors(h)
  const v=c.createLinearGradient(0,0,0,H)
  v.addColorStop(0,p[0]);v.addColorStop(.29,p[1]);v.addColorStop(.51,p[2])
  v.addColorStop(.65,p[6]);v.addColorStop(1,'#102851')
  c.fillStyle=v;c.fillRect(0,0,W,H)
  const day=h>54?h-64:h,u=(day+4)/44
  const sx=(.105+.79*u)*W,sy=bay-H*(.064+.31*Math.sin(u*pi))
  const twilight=span(h,30,36)*(1-span(h,53,64))
  if(u>=0&&u<=1){
   c.save();c.globalAlpha*=span(u,0,.059)*(1-span(u,.91,1))
   glow(sx,sy,136*k,'#fff196')
   oval(sx,sy,k*29,k*29,'#fff9cc')
   for(let i=0;i<3;i++){
    c.beginPath();c.arc(sx,sy,k*(37+i*5+Math.sin(t*1.4)*1.5),0,pi*2)
    c.strokeStyle='#fff9bf52';c.lineWidth=1.4;c.stroke()
   }
   c.restore()
  }
  if(twilight){
   c.save();c.globalAlpha*=twilight
   if(style.sky===2){
    for(let j=0;j<3;j++){
     const col=['#5dffde','#79ddff','#dd9dff'][j]
     for(let i=0;i<70;i++){
      const x=i*W/69,y=H*(.26+.075*Math.sin(i*.11+t*.47+j)+.02*Math.cos(t+i*.21)+.031*j)
      const g=c.createLinearGradient(x,y,x+30,y-H*.21)
      g.addColorStop(0,col+'69');g.addColorStop(.21,col+'44');g.addColorStop(1,col+'00')
      line(x,y,x+30,y-H*.21,g,W/68)
     }
    }
   }else{
    for(let j=0;j<9;j++){
     c.save();c.globalAlpha*=.21
     glow(j*W*.13,H*(.4-j*.03)+8*Math.sin(t*.37+j),W*.29,style.sky?'#ff90b2':'#8f91ff');c.restore()
    }
   }
   for(let i=0;i<133;i++){
    const x=frac(i*.618+t*.0017)*W,y=H*(.058+.398*frac(i*.487))
    const r=1+.52*Math.sin(t*2+i)
    if(i%9)oval(x,y,r*.82,r*.82,'#fffef2da')
    else star(x,y,r*3.4,'#fffedd')
   }
   const x=W*(.84-.027*(h-36)),y=H*(.355-.098*Math.sin(pi*(h-36)/24))
   if(peak>=780)world(x,y,W*.137,seed,peak,t,0,false)
   else{
    glow(x,y,89*k,'#ffe1a1');oval(x,y,27*k,27*k,'#fff7c7')
    for(let i=0;i<6;i++)oval(x+Math.cos(i*2)*k*16,y+Math.sin(i*2)*k*14,k*(i+2),k*(i+1),'#e2bc8b66')
   }
   if(!s.flight)shoot(.54*W,.295*H,(t+3)%8.8,.86*k)
   c.restore()
  }
  c.save()
  for(let i=0;i<8;i++){
   const x=(frac(i*.672+t*(.006+i*.00094))*1.66-.33)*W
   clouds(x,(.267+.164*frac(i*.387)+.042*n)*H,k*(.49+frac(i*.786)*.69)*(1-.26*n),p[7],p[8],i)
  }
  c.restore()
  if(n<1){
   c.save();c.globalAlpha*=1-n
   for(let i=0;i<5;i++){
    const x=(1.16-frac(.11+t*.049)*1.38)*W+i*13,y=H*.254+Math.abs(i-2)*7+7*Math.sin(t)
    const h=4*Math.cos(t*4+i)
    line(x-6,y-h,x,y,p[5],1.8);line(x,y,x+6,y-h,p[5],1.8)
   }
   balloon(t,(1.1-frac(t*.019+.26)*1.35)*W,H*(.29+.024*Math.cos(t*.73)),k*.88,n)
   c.restore()
  }
  for(let j=0;j<3;j++)ridge(j,t,p[7],p[3+j])
  const lake=c.createLinearGradient(0,bay,0,H)
  lake.addColorStop(0,p[6]);lake.addColorStop(.57,p[5]);lake.addColorStop(1,'#071939')
  c.fillStyle=lake;c.fillRect(0,bay,W,H-bay)
  for(let i=0;i<82;i++){
   const y=frac(i*.3378),x=(.05+.9*frac(i*.619)+.035*Math.cos(t*1.12+i))*W
   const w=4+15*y
   line(x-w,bay+y*H*.32,x+w,bay+y*H*.32,p[7]+(i%3?'45':'74'),1.2)
  }
  windmill(t,W*.135,bay-k*18,k*.85,p,n)
  if(s.flight?.meteor)shoot(s.flight.x*W,s.flight.y*H,t-s.flight.at,k*1.21)
 }
 return {paint,glow}
}
