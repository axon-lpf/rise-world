// Local y=0 spans the full landing width, including breathing pads.
const {cap,route,MAX_STAGE}=require('./route')
const strata=require('./strata')
module.exports=(c,decks)=>{
 const {star,oval,line,poly}=require('./art')(c)
 return (n,x,y,w,t,target,age,perfect,load)=>{
  // The final jump lands on the same meadow that leads up to the garden.
  const material=Math.min(n,MAX_STAGE-1)
  const region=decks.region(material),[dark,mid,lit]=decks.palette(material)
  const kind=route[n].kind,wind=region==='storm',sea=region==='sea'
  const leaf=region==='grove',stone=region==='mars'||region==='rock'
  const s=Math.sin(n*2.33),v=Math.cos(n*1.8),{k,h,d,edge,tip}=strata(n)
  const fire=age<0?0:Math.sin(Math.PI*cap(age/(perfect?.53:.35))**.65)
  c.save();c.translate(x,y);c.scale(w/100,Math.min(1,w/100))
  const rock=c.createLinearGradient(-7,0,7,h)
  rock.addColorStop(0,lit);rock.addColorStop(.44,mid);rock.addColorStop(1,dark)
  poly([-50,0,-31,-6,18,-7,50,0,...edge],rock)
  c.lineWidth=2;c.lineJoin='round';c.strokeStyle=dark;c.stroke()
  c.save();c.clip()
  const cut=tip*.45
  poly([-51,0,-29,8,tip-9,h,-44,h],dark+'7d')
  poly([cut-16,8,cut+4,10,tip,h,tip-12,h-4],lit+'68')
  poly([cut+4,10,34,5,26,h,tip,h],dark+'88')
  poly([31,24,34,5,48,0],lit+'a8')
  if(stone||leaf){
   for(let i=0;i<3;i++){
    const a=12+i*7
    poly([-50,a,-18,a+4*s,11,a-2,44,a+v*6,18,a+3,-6,a+2,-27,a+6],i===1?lit+'88':dark+'84')
   }
   if(leaf)for(let j=-3;j<=3;j++){
    oval(j*12,8+3*Math.sin(j*8+n),9,6,'#65b76b')
    oval(j*12,6,8,4,lit)
   }
  }else{
   for(let j=0;j<4;j++){
    const a=10+j*5,b=9*Math.sin(n+t*.65+j*.7)
    c.beginPath();c.moveTo(-48,a-3)
    c.bezierCurveTo(-15,a+b,10,a+7-b,48,a-6)
    c.lineWidth=j===1?4:1.5;c.strokeStyle=j===1?lit+'96':'#fffdf49e';c.stroke()
   }
   if(wind){
    oval(18*s,19,11,4,'#be544b');oval(18*s,18,8,2.5,'#ffa66a')
   }else for(let j=0;j<7;j++){
    const a=Math.sin(n+j*13)*36,b=16+8*Math.cos(n+j*7),d=2+Math.cos(t*3+j)
    if(sea)oval(a,b,d,d*.72,'#beffffa1')
    else star(a,b,d,'#fffae7')
   }
  }
  if(k===2){
   poly([-30*d,15,-8*d,27,-16*d,37,-28*d,27],lit+'85')
   poly([-8*d,27,14*d,19,tip,h,-5*d,h-9],dark+'99')
   poly([-8*d,27,-4*d,39,tip,h],lit+'b0')
  }else if(k===1){
   poly([-36*d,9,8*d,12,tip,h,-4*d,23],dark+'88')
   poly([8*d,12,24*d,16,tip,h],lit+'aa')
  }else{
   poly([-37*d,14,-21*d,h-2,tip,h,16*d,18,-12*d,20],dark+'99')
   poly([-26*d,16,-12*d,20,-21*d,h-2],lit+'cc')
  }
  poly([-51,0,-10,7,50,0,27,10,-8,13,-40,8],dark+'88')
  if(fire){
   c.save();c.globalAlpha*=fire*.84;c.fillStyle='#ffbb53';c.fillRect(-50,0,100,h+1)
   poly([tip-17,4,tip+8,3,tip,h],'#fff7b2');c.restore()
  }
  c.restore()
  if(leaf)for(let j=-1;j<=1;j++){
   const a=j*23,b=10+h*(j?.59:.82)+Math.cos(n+j)*3,d=a+Math.sin(t+j)*2
   line(a,12,d,b,'#83cf81',1.5)
   oval(d-3,b,4,2,'#b6ef87');oval(d+3,b-3,4,2,'#50ce96')
   if(n===MAX_STAGE){
    for(let i=0;i<5;i++)oval(d+Math.cos(i*1.257)*3,b+Math.sin(i*1.257)*3,2.4,2.4,j?'#fff7cd':'#ffb0c7')
    oval(d,b,2,2,'#ffad31')
   }else star(d,b+2,3,j?'#fff0ac':'#ffbad9')
  }
  poly([-50,0,-32,-6,-4,-5+2*s,18,-7,39,-4,50,0,34,7,-9,10,-35,6],lit)
  poly([-50,0,-32,-6,18,-7,37,-3,4,-2,-10,2],'#ffffff7a')
  if(target||fire){
   c.save();if(!target)c.globalAlpha*=fire
   poly([-50,0,-35,-3,38,-3,50,0,34,6,-9,9,-36,5],'#ffdd77')
   poly([-50,0,-7,4,50,0,34,6,-9,9,-36,5],'#ef912c');c.restore()
  }
  line(-48,0,48,0,'#ffffef',2)
  line(-34,5,-10,9,'#fffdf5cc',1)
  for(const d of [-1,1])star(44*d,0,2+Math.sin(t*3+d)+5*fire+load*3,'#fffeda')
  if(kind==='vista')star(0,15,4+fire*3,'#fffde0')
  if(kind==='comet'){
   line(-15,21,6,14,'#ffefffa8',2);star(6,14,4,'#ffffed')
  }
  if(kind==='starlight')for(const d of [-1,0,1]){
   star(d*(11+13*fire),16-Math.abs(d)*2-fire*(22+12*d),d?3+fire*3:6+fire*4,'#fff5a8')
  }
  c.restore()
 }
}
