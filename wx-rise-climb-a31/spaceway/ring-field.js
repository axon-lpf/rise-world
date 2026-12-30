// A flight through a fixed volume of ring material. World y is height
// above the sheet and z is distance along the flight, in camera units.
const {smooth}=require('./model')
const {PI,sin,cos,abs,max,min}=Math
const phase=(x,a,b)=>smooth((x-a)/(b-a))
const frac=x=>x-Math.floor(x)
const noise=i=>frac(sin(i*132.87+24.73)*42371.63)
const material=[]
for(let i=0;i<950;i++){
 const far=i<612,seed=noise(i+2)
 const z=far?2.3+seed*5.32:seed*4.45-.94
 const x=(noise(i+1900)-.5)*(far?6.45:3.19)
 const r=(far?.004:.014)+noise(i+7763)**4*(far?.067:.125)
 const y=(noise(i+3127)-.5)*(far?.76:1.485)
 material.push({x,y,z,r,seed:i})
}
// Close fragments sweep across the upper and lower corners in succession.
for(const [x,y,z,r,seed] of [
 [-.29,.66,-.605,.102,71],[.37,.57,-.29,.147,968],[-.38,.12,.168,.115,860],
 [.29,-.057,.795,.093,313],[-.293,-.42,1.439,.141,175],[.245,-.565,1.94,.112,936],
 [-.18,-.15,-.33,.157,966],[.246,-.126,1.48,.162,971]
])material.push({x,y,z,r,seed})
material.sort((a,b)=>b.z-a.z)
const cool=['#244070','#30538f','#4172b4','#668eca','#7dbbe3','#a8e7ff','#dcfbff','#fffbe7']
const warm=['#473563','#725986','#a1728a','#cd958e','#e9b490','#ffdbb3','#fff1c8','#fffeed']
const faces=[[0,1,2],[0,2,3],[0,3,4],[0,4,5],[0,5,1],[6,2,1],[6,3,2],[6,4,3],[6,5,4],[6,1,5]]
// Two irregular pyramids sharing a girdle. The silhouette, facing and
// specular facets change as each ice fragment tumbles past the camera.
function rock(c,x,y,r,i,t,light){
 const spin=i*2.74+t*(i%2?1.3:-1.56),pitch=i*.75+t*.75
 const ca=cos(spin),sa=sin(spin),cb=cos(pitch),sb=sin(pitch)
 function rot(a,b,d){
  const m=a*ca+d*sa,n=d*ca-a*sa
  return [m,b*cb-n*sb,b*sb+n*cb]
 }
 const thin=i<950&&(i%7===2||i%11===1)
 const cap=thin?.44:.87+noise(i+436)*.29
 const v=[rot(.52*noise(i+159)-.25,-.25,cap)]
 for(let j=0;j<5;j++){
  const a=j*PI*.4+i+.29*(noise(i+235*j)-.5),length=.71+.42*noise(i*6+j)
  v.push(rot(cos(a)*length,sin(a)*length,.115*(noise(i*41+j)-.5)))
 }
 v.push(rot(-.14,.093,-cap*.84))
 const colours=i%9===0?warm:cool
 c.save();c.translate(x,y);c.rotate(i*.36+t*.31)
 c.scale(r,r*(thin?.55+.27*noise(i):.76+.33*noise(i)))
 if(thin)c.globalAlpha*=.79
 c.lineWidth=.62/r;c.lineJoin='round'
 for(const [a,b,d] of faces){
  const [X,Y,Z]=v[a],[u,h,w]=v[b],[m,n,p]=v[d]
  const nz=(u-X)*(n-Y)-(h-Y)*(m-X)
  if(nz<=0)continue
  const ny=(w-Z)*(m-X)-(u-X)*(p-Z)
  const nx=(h-Y)*(p-Z)-(w-Z)*(n-Y)
  const f=(-.75*ny-.41*nx+.24*nz)/Math.hypot(nx,ny,nz)
  const j=min(7,max(0,Math.floor(2.64+f*3.71+light*1.69)))
  c.beginPath();c.moveTo(X,Y);c.lineTo(u,h);c.lineTo(m,n);c.closePath()
  c.fillStyle=colours[j];c.fill()
  c.strokeStyle=j>=5?'#e9feffab':colours[min(7,j+1)];c.stroke()
 }
 c.restore()
}

module.exports=function field(c,W,H,t,hero,art){
 if(t<.782||t>2.933)return
 const exposure=phase(t,.808,1.385)*(1-phase(t,2.28,2.835))
 const altitude=(t-1.94)*(1.02+.78*phase(abs(t-1.94),.19,.647)),forward=(t-1.94)*2.77
 const light=phase(t,1.82,2.208),roll=-.282+.189*phase(t,1.49,2.312)
 const C=cos(roll),S=sin(roll),f=W*1.16
 const ox=W*.5,oy=H*(.484+.021*sin(t*3.15))
 const pan=.108*sin(4.62*t)
 const beam=phase(t,1.84,2.227)*(1-phase(t,2.24,2.654))
 c.save()
 c.globalAlpha=exposure
 const air=c.createLinearGradient(0,0,0,H)
 air.addColorStop(0,'#040c27cc');air.addColorStop(.34,'#173e70a4')
 air.addColorStop(.62,'#081e4ea6');air.addColorStop(1,'#050920dd')
 c.fillStyle=air;c.fillRect(0,0,W,H)
 c.save();c.translate(ox,oy);c.rotate(roll)
 const h=f*altitude/5
 const haze=c.createLinearGradient(0,h-W*.53,0,h+W*.53)
 haze.addColorStop(0,'#529bf000');haze.addColorStop(.455,'#6fdfff9b')
 haze.addColorStop(.497,'#fffce6c2');haze.addColorStop(.535,'#99e5ff9d')
 haze.addColorStop(1,'#155bba00')
 c.fillStyle=haze;c.fillRect(-W,h-W*.53,2*W,1.06*W)
 // Curved bands reverse their order as the eye crosses y=0.
 for(let i=0;i<40;i++){
  const z=1.35+frac(.618*i)*6.92
  const d=f*altitude/z,bend=-d*.208
  c.lineWidth=max(.6,W*(.005+.061*noise(i+5))*abs(altitude)/z)
  c.strokeStyle=['#8edcff52','#628ad633','#ffdfb96a','#ecfaff8d'][i%4]
  c.beginPath();c.moveTo(-W,d);c.quadraticCurveTo(0,d+bend,W,d);c.stroke()
 }
 c.restore()
 const sunX=W*(.277-.201*(t-1.88)),sunY=H*(.36-.142*light)
 art.halo(sunX,sunY,W*(.4+.32*beam),'#ffd9a75d')
 c.globalAlpha=exposure*phase(t,1.44,1.957)
 for(let i=0;i<6;i++){
  const dx=W*(i*.192-.18+.109*sin(t*3+i*.55))
  const ray=c.createLinearGradient(sunX,sunY,sunX+dx,H*.8)
  ray.addColorStop(0,'#e8faff29');ray.addColorStop(1,'#fff0cb00')
  c.fillStyle=ray;c.beginPath();c.moveTo(sunX,sunY)
  c.lineTo(sunX+dx,H);c.lineTo(sunX+dx+W*(.17+.103*noise(i)),H);c.fill()
 }
 art.halo(sunX,sunY,W*.226,'#ffcf86d2')
 art.halo(sunX,sunY,W*.054,'#fffad4f7')
 art.star(sunX,sunY,W*(.014+.021*beam),'#fffedf')
 c.restore()

 let i=0
 function draw(until){
  c.save()
  const shards=[]
  // Render distant ice in batches, before any occluding rocks.
  const flush=()=>{
   if(!shards.length)return
   c.globalAlpha=exposure*.85
   c.beginPath()
   for(let j=0;j<shards.length;j+=4){
    const x=shards[j],y=shards[j+1],r=shards[j+2],b=shards[j+3]
    c.moveTo(x-r,y+b);c.lineTo(x+.52*r,y+.89*r);c.lineTo(x+r,y-b);c.lineTo(x-.26*r,y-r);c.closePath()
   }
   c.fillStyle=light>.57?'#8bb3eaad':'#659cda9f';c.fill()
   c.beginPath()
   for(let j=0;j<shards.length;j+=4){
    const x=shards[j],y=shards[j+1],r=shards[j+2],b=shards[j+3]
    c.moveTo(x-r,y+b);c.lineTo(x-.26*r,y-r);c.lineTo(x+r,y-b);c.closePath()
   }
   c.fillStyle='#dbf6ffd5';c.fill()
   shards.length=0
  }
  let detailed=false
  for(;i<material.length;i++){
   const a=material[i],z=a.z-forward
   if(z<until)break
   if(!detailed&&z<2.42){flush();detailed=true}
   const scale=f/z,r=scale*a.r
   const X=(a.x-pan)*scale,Y=(altitude-a.y+.033*a.x*a.x)*scale
   const x=ox+C*X-S*Y,y=oy+S*X+C*Y
   if(x<-1.3*r||x>W+1.3*r||y<-1.3*r||y>H+1.3*r)continue
   const dx=x-hero.x,dy=y-(hero.y-.071*W)
   const dist=Math.sqrt(dx*dx+dy*dy)
   const through=1-phase(z,1.455,1.756)
   const avoid=phase(dist-r*.90,W*.10,W*.196)
   const visible=(1-through)+through*avoid
   const alpha=exposure*visible*phase(y-r*.28,H*.105,H*.177)*min(1,1.13-z*.08)*phase(z,.23,.52)
   if(alpha<.019)continue
   if(!detailed&&r<W*.029&&a.seed%13!==6){
    const size=r*min(1,alpha/(exposure*.8))
    shards.push(x,y,size,size*.52*sin(a.seed+t*1.64))
    if(r>W*.009&&a.seed%4===0){
     shards.push(x-1.39*r,y+r*1.19,size*.22,.1*size,x+.86*r,y-1.48*r,size*.16,0)
    }
    continue
   }
   c.globalAlpha=alpha
   if(r<W*.022){
    if(a.seed%13===6)art.star(x,y,r*1.56,'#fff3d7')
    else art.ice(x,y,r,a.seed+1.11*t,a.seed%10===1)
   }else{
    rock(c,x,y,r,a.seed,t,light)
    const glint=cos(a.seed*.73+t*11)
    if(glint>.885&&r<W*.11){
     c.globalAlpha*= (glint-.885)*8.5
     art.star(x-r*.32,y-r*.38,r*.39,'#fff9dc')
    }
   }
  }
  flush()
  c.restore()
 }
 draw(1.455)
 c.save()
 c.globalAlpha=phase(t,.99,1.46)*(1-phase(t,2.345,2.81))
 art.halo(hero.x,hero.y-.067*W,W*.36,'#09205e95')
 art.halo(hero.x,hero.y-.064*W,W*.219,'#bef3ff54')
 c.restore()
 return ()=>{
  draw(.23)
  if(beam){
   c.save()
   c.globalAlpha=beam*.50
   art.halo(sunX,sunY,W*.68,'#ffd497ac')
   art.halo(sunX,sunY,W*.26,'#fffbd8d2')
   c.restore()
  }
 }
}
