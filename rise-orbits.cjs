// Offline artwork for the two game clients. All surfaces are synthetic.
// Re-bake with Node and FFmpeg. The game itself only loads local images.
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process')
const folder=path.join(__dirname,'wx-rise-world','orbits')
fs.mkdirSync(folder,{recursive:true})
const clamp=x=>Math.min(1,Math.max(0,x))
const smooth=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u)}
const mix=(a,b,u)=>a+(b-a)*u
const blend=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u),mix(a[2],b[2],u)]
const {hypot,cos,sin,sqrt,pow,abs,exp,atan2,PI}=Math
const deg=PI/180
let state=271828
const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
const lattice=Float32Array.from({length:512*512},random)
function noise(x,y){
 const i=Math.floor(x),j=Math.floor(y),x0=i&511,x1=(i+1)&511,y0=(j&511)*512,y1=((j+1)&511)*512
 let u=x-i,v=y-j
 u=u*u*(3-2*u);v=v*v*(3-2*v)
 return mix(mix(lattice[y0+x0],lattice[y0+x1],u),mix(lattice[y1+x0],lattice[y1+x1],u),v)
}
function fb(x,y,n=6,g=.53){
 let sum=0,a=1,total=0
 for(let i=0;i<n;i++){
  sum+=noise(x,y)*a;total+=a;a*=g
  const xx=1.65*x-1.24*y+193
  y=1.24*x+1.65*y+53;x=xx
 }
 return sum/total
}
function bake(file,w,h,shader,quality=4){
 const alpha=file.endsWith('.png'),buf=Buffer.alloc(w*h*4)
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const color=shader((2*i+1-w)/h,(h-2*j-1)/h,h)
  if(!color)continue
  const k=(j*w+i)*4
  for(let l=0;l<3;l++)buf[k+l]=Math.round(255*clamp(color[l]/255))
  buf[k+3]=Math.round(255*clamp(color[3]??1))
 }
 const out=path.join(folder,file)
 execFileSync('ffmpeg',['-v','error','-y','-f','rawvideo','-pixel_format','rgba','-video_size',w+'x'+h,'-i','pipe:0','-frames:v','1',
  ...(alpha?['-compression_level','9','-pred','mixed']:['-pix_fmt','yuvj420p','-q:v',String(quality)]),out],{input:buf,windowsHide:true})
 console.log(file,fs.statSync(out).size)
}
// Stylised coastlines around Asia and the Pacific. No borders, place names
// or player coordinates. Sample on a sphere, with fine coastal displacement.
const shores=[
 [[-20,77],[69,84],[155,81],[181,66],[162,60],[161,52],[156,50],[155,59],[137,53],[141,47],[130,42],[129,35],[126,34],[125,40],[120,39],[122,36],[120,34],[122,30],[117,24],[111,21],[110,19],[108,22],[106,20],[109,15],[109,11],[105,9],[103,12],[100,13],[99,9],[104,2],[103,1],[98,6],[98,11],[96,16],[92,20],[89,22],[85,19],[80,15],[80,9],[77,7],[74,14],[72,20],[68,23],[65,25],[59,25],[49,30],[51,25],[56,25],[60,22],[57,18],[45,12],[36,29],[32,31],[46,11],[51,11],[46,3],[40,-2],[41,-12],[33,-20],[36,-26],[26,-35],[18,-34],[-20,0]],
 [[113,-22],[115,-34],[125,-32],[131,-31],[136,-34],[138,-33],[143,-39],[150,-37],[154,-27],[150,-21],[146,-18],[143,-11],[140,-17],[136,-15],[136,-12],[130,-11],[127,-15],[124,-14],[121,-18],[116,-20]],
 [[130,-2],[135,-1],[136,-3],[141,-1],[145,-4],[151,-6],[147,-7],[151,-10],[145,-9],[142,-8],[139,-9],[134,-5]],
 [[109,1],[115,5],[117,7],[119,5],[117,1],[116,-4],[112,-3],[109,-1]],
 [[95,6],[100,4],[106,-5],[103,-5],[99,-1]],[[105,-6],[114,-7],[119,-9],[109,-8]],
 [[120,-6],[119,-1],[121,1],[125,1],[122,-1],[124,-3],[122,-3]],
 [[120,19],[123,18],[122,14],[125,12],[121,13]],[[122,9],[126,10],[126,6],[124,6]],
 [[121,25],[122,24],[121,22],[120,23]],[[130,31],[130,34],[136,36],[140,41],[141,40],[140,35],[135,34],[131,32]],
 [[140,42],[142,46],[146,44],[143,42]],[[142,46],[142,54],[144,52],[143,47]],
 [[49,-12],[50,-17],[46,-26],[43,-22],[45,-16]],[[79,10],[82,8],[81,6],[80,6]],
 [[145,-40],[149,-41],[147,-44]],[[166,-46],[174,-41],[171,-45]],[[174,-35],[178,-38],[175,-41]],
 [[-80,-74],[34,-69],[55,-65],[90,-67],[119,-66],[138,-68],[163,-70],[177,-78],[280,-69],[320,-90],[-80,-90]]
]
const edges=shores.map(p=>p.map(([x,y],i)=>{
 const end=p[(i+1)%p.length],u=end[0]-x,v=end[1]-y
 return {x,y,u,v,inv:1/(u*u+v*v),min:Math.min(y,end[1]),max:Math.max(y,end[1])}
}))
function coast(lon,lat){
 let inside=false,d=9
 for(const polygon of edges){
  let land=false
  for(const e of polygon){
   if(lat<e.min-3||lat>e.max+3)continue
   const dx=lon-e.x,dy=lat-e.y
   if(lat>=e.min&&lat<e.max&&dx<dy*e.u/e.v)land=!land
   const f=clamp((dx*e.u+dy*e.v)*e.inv)
   d=Math.min(d,(dx-e.u*f)**2+(dy-e.v*f)**2)
  }
  if(land)inside=true
 }
 return (inside?1:-1)*sqrt(d)
}
const storms=[[-.62,-.23,.22,-1],[.43,.4,.35,1],[.3,-.68,.25,-1]]
function clouds(x,y,z){
 let a=x+.18*(1-z)+.062*(fb(18*x,23*y,4)-.5),b=y+.08*(1-z)+.043*(fb(32*x,25*y,4)-.5),bands=0
 for(const [cx,cy,r,sign] of storms){
  const dx=a-cx,dy=b-cy,d2=dx*dx+dy*dy
  if(d2>r*r)continue
  const u=sqrt(d2)/r,v=(1-u)**2*4.3*sign
  a=cx+dx*cos(v)-dy*sin(v);b=cy+dx*sin(v)+dy*cos(v)
  bands+=.076*(1-u)*(1+sin(atan2(b-cy,a-cx)*3+u*2))-.35*exp(-u*u*1100)
 }
 const u=a+.17*fb(8*a,8*b,5),v=b+.11*fb(7*a+7,8*b,6)+.08*sin(5*a+4*b)
 const low=fb(6*u+17,15*v,7,.59),high=fb(35*u,75*v+18,5,.68)
 const front=low*.79+high*.21+bands+.032*cos(15*b)-.055*exp(-((y-.37)**2)*99)
 return smooth(.455,.664,front)*mix(.74,1.18,high)
}
const lights=[[121,31,2.6],[114,23,2.3],[116,39,2.5],[139,36,1.9],[127,37,2],[105,30,2],[121,14,1.6],[112,-7,3],[151,-34,1.5],[144,-38,2],[153,-27,1.5],[101,3,1.5],[77,27,3]]
function earth(x,y,z){
 const lat=Math.asin(y*.985+z*.1725)/deg,lon=123+atan2(x,z*.985-y*.1725)/deg
 const a=lon/9,b=lat/9
 const rough=fb(4*a,b*4,6,.64),region=fb(a,b)
 const d=coast(lon+3*(fb(a*2,b*2,6,.64)-.5),lat+3*(rough-.5))
 const lit=-.766*x+.578*y+.28*z
 const cloud=clouds(x,y,z),shadow=clouds(x-.004,y+.003,z)
 let base
 if(d>0){
  const dry=smooth(.57,.74,region+.25*exp(-((lat-44)**2)/41)+.33*exp(-((lat+25)**2)/55))
  const snow=smooth(.55,.76,rough+.42*exp(-((lat-31+.12*(lon-90))**2)/9-((lon-91)**2)/275)+smooth(47,74,abs(lat))*.32)
  base=blend(blend([33,86,73],[173,131,84],dry),[206,224,222],snow)
  base=blend(base,[155,150,102],smooth(.55,0,d)*.52)
  const relief=.61+.47*rough+.32*fb(a*9,b*10,4)
  for(let i=0;i<3;i++)base[i]*=relief
 }else{
  const shelf=smooth(-2.8,.25,d+.96*(region-.5))
  base=blend([9,52+region*20,125+rough*35],[43,165,181],shelf)
  const spec=pow(clamp(-.479*x+.361*y+.8*z),48)*(.51+rough)
  base=blend(base,[239,227,194],.64*spec)
 }
 const haze=pow(1-z,2.6),day=smooth(-.1,.22,lit),energy=.04+.99*pow(clamp(lit),.55)
 let light=0
 if(lit<.18&&d>0){
  let cities=0
  for(const [u,v,r] of lights)cities+=clamp(1-((lon-u)**2+(lat-v)**2)/(r*r*4))
  light=(1-day)*(1-cloud)*smooth(.64,.84,noise(x*340,y*340)+.16*cities)*(.8*smooth(2,0,d)+cities)*160
 }
 const twilight=smooth(-.65,.31,lit),rim=pow(1-z,7)
 for(let i=0;i<3;i++){
  const surf=base[i]*(1-.4*shadow)
  const vapor=[239,246,252][i]*(.96+.09*rough)
  let v=mix(surf,vapor,clamp(cloud))*energy+[1,7,21][i]+[1,.71,.34][i]*light
  v=mix(v,[63,163,249][i]*(.28+twilight),haze*.83)
  base[i]=v+rim*twilight*[117,93,76][i]+[6,14,22][i]*z*day
 }
 return base
}
function sphere(shader){
 return (x,y,h)=>{
  const d=x*x+y*y
  // Extend the limb a few texels so JPEG filtering cannot introduce a dark seam.
  if(d>1.09)return
  const f=1/Math.sqrt(Math.max(1,d))
  return shader(x*f,y*f,sqrt(Math.max(0,1-d)),h)
 }
}
const selected=process.argv.slice(2)
const want=key=>!selected.length||selected.includes(key)
if(want('earth'))bake('earth.jpg',960,960,sphere(earth),6)
// A height profile for each impact basin supplies a slope for direct light.
const maria=[[-.52,.28,.34],[-.25,.46,.30],[.14,.28,.18],[.35,.12,.24],[.63,.31,.15],[-.55,-.15,.21],[-.24,-.26,.12]]
function moon(x,y,z){
 const u=x+.16*z,v=y+.12*z
 const mottling=fb(6*u,6*v,6,.73),grain=noise(167*u,167*v)-.5
 let basin=0
 for(const [a,b,r] of maria)basin=Math.max(basin,1-hypot((x-a)*.96,y-b)/r)
 const dark=smooth(-.05,.43,basin+1.6*(mottling-.5))
 let slope=0,ejecta=0
 for(const f of [3,6,12,23,50]){
  const p=u*f+3,q=v*f+13,i=Math.floor(p),j=Math.floor(q)
  const id=noise(i,j)
  if(id<.23+dark*.38)continue
  const dx=p-i-.32-.36*noise(j+24,i),dy=q-j-.33-.34*noise(i,j+17)
  const r=.075+id*.19,d=hypot(dx,dy)/r
  if(d>1.52)continue
  const edge=exp(-((d-1)**2)*55)
  slope+=((-dx*.8+dy*.57)/r)*(.54*edge*(d-1)*10-.58*exp(-((d-.77)**2)*19))
  ejecta+=.18*edge+.07*exp(-d*d*28)-.11*smooth(1,.8,d)
 }
 const albedo=.54+mottling*.54+grain*.13-.29*dark+ejecta
 const incidence=-.77*x+.49*y+.41*z
 const brightness=pow(clamp(incidence+slope*(1-.4*dark)+grain*.105),.57)*smooth(-.19,.12,incidence)
 const l=albedo*brightness
 return [13+249*l,25+224*l,49+185*l+6*z]
}
if(want('moon'))bake('moon.jpg',352,352,sphere(moon),4)
// A tilted equatorial annulus intersects each view ray. Solve light rays
// against the same plane so the ring and planet shadow one another.
const palettes=[
 [[104,71,66],[222,157,105],[255,230,184]],
 [[12,72,100],[48,184,169],[183,251,222]],
 [[64,41,116],[153,129,219],[249,205,233]],
 [[135,52,50],[245,151,68],[255,225,155]],
 [[37,38,99],[82,104,194],[149,233,248]],
 [[112,34,84],[217,102,126],[255,220,173]],
 [[21,52,119],[57,149,212],[168,240,250]]
]
const band=t=>smooth(1.19,1.31,t)*smooth(1.94,1.87,t)*(.44+.44*smooth(1.32,1.39,t)-.24*smooth(1.74,1.78,t))*
 (1-.92*smooth(1.64,1.65,t)*smooth(1.71,1.695,t))*(1-.61*smooth(.009,.003,abs(t-1.817)))
function giant(index){
 const [shadow,body,cream]=palettes[index]
 const b=.278+.016*index,cb=sqrt(1-b*b)
 const lx=-.57,ly=.742,lz=sqrt(1-lx*lx-ly*ly),dot=ly*cb+lz*b
 const ring=(x,y,h)=>{
  const zp=-y*cb/b,r=hypot(x,y/b)
  if(r<1.19||r>1.94)return null
  const k=x*lx+y*ly+zp*lz
  const eclipse=k<0?smooth(.93,1.11,r*r-k*k):1
  const tone=.74+.17*noise(134*r,12)+.11*sin(r*235)+.08*sin(r*99)
  const lit=(.26+.74*eclipse)*tone*(.82+.16*(1-x/r))
  const tint=blend(cream,[252,236,221],.47)
  return [tint[0]*lit+3,tint[1]*lit+7,tint[2]*lit+17,clamp(band(r)*1.12*tone)]
 }
 return (u,v,h)=>{
  const x=u*1.038,y=v*1.038,d=x*x+y*y
  if(d>1||y<0&&y*y/(b*b)+x*x>1.19**2){
   const rings=ring(x,y,h)
   if(d>1)return rings
   if(rings&&-y*cb/b>sqrt(1-d))return rings
  }
  const z=sqrt(1-d),lat=y*cb+b*z,lon=atan2(x,z*cb-y*b)+index*5
  let p=lon,q=lat
  const vortexX=(x+.34-.09*index)*3.7,vortexY=(lat+.24-.07*(index%3))*9
  const vortex=exp(-vortexX*vortexX-vortexY*vortexY)
  q+=.011*sin(p*4+q*23)+.021*(fb(p*4,q*13,4)-.5)+.15*vortex*vortexX
  p+=.35*vortex*vortexY
  const plume=fb(7*p+index,q*65,4,.68)
  const swirls=.29*sin(q*13+index)+.11*cos(q*42)+.15*sin(q*34+1.65*index)
  const a=.49+.57*swirls+.43*(plume-.5)+.17*(noise(q*73,14)-.5)+.23*lat-.22*vortex
  const gas=a>.5?blend(body,cream,clamp((a-.5)*2)):blend(shadow,body,clamp(a*2))
  const ray=-lat/dot
  const obscured=ray>0?band(hypot(x+lx*ray,y+ly*ray,z+lz*ray)):0
  const sun=x*lx+y*ly+z*lz
  const energy=pow(clamp(sun),.57)*(1-.69*obscured)
  const rim=pow(1-z,3)*(.13+.3*smooth(-.44,.15,sun))
  return gas.map((v,i)=>[9,16,35][i]+v*(.081+energy)+cream[i]*rim)
 }
}
if(want('giant')){
 for(let i=0;i<=6;i++){
  const h=i===0?224:112
  bake('rings'+i+'.png',h*2,h,giant(i))
 }
}
// Diffuse stardust, with brighter moving points drawn separately at runtime.
function stardust(x,y){
 const u=x-.72*y,v=y-.98*x+.18
 const a=fb(2.5*u,3*v,6,.61),b=fb(5*u,10*v+a,7,.61)
 const d=v+.36*(a-.5)+.16*(b-.5)-.08*sin(6*u)
 const dust=fb(15*u,21*d,5,.66)
 const band=exp(-d*d*9)*pow(.31+.69*b,3)*(.4+.94*dust)
 const core=exp(-d*d*43)*smooth(.29,.75,b*.56+.44*dust)
 const pink=smooth(.24,.68,fb(4*x+8,3*y))
 const depth=fb(3*x+10,2*y+30)
 const star=random(),dot=star>.994?pow((star-.994)/.006,4)*(.37+band):0
 const glow=exp(-((x+.18)**2+(y-.24)**2)*7)
 return [7+18*depth+4*glow+band*(45+66*pink)+core*38+dot*189,
  13+14*depth+13*glow+band*49+core*43+dot*207,
  36+25*depth+17*glow+band*104+core*53+dot*224]
}
if(want('dust'))bake('dust.jpg',560,1032,stardust,5)
// Planet portraits use spherical illumination and distinct surface materials.
function rocky(kind,x,y,z){
 const u=x+.23*z,v=y+.11*z
 const n=fb(u*8+kind*23,v*8,6,.68),fine=fb(u*52,v*52,4,.67)
 let col
 if(kind===0){ // Mercury
  const cr=moon(x,y,z),a=.70+.40*n
  return [cr[0]*a*1.05,cr[1]*a*.94,cr[2]*a*.84]
 }
 if(kind===1){ // Venus, opaque sulfuric clouds
  const q=v+.055*sin(8*u+12*v)+.09*(fb(u*5,v*9)-.5)
  const w=fb(5*u+9,24*q,6,.63)
  col=blend([151,88,39],[255,220,150],clamp(.3+.85*w))
 }else{ // Mars
  const polar=smooth(.78,.95,abs(y)+.13*(n-.5))
  col=blend([103,49,37],[221,137,86],smooth(.23,.76,n))
  const canyon=exp(-((v+.04+.08*sin(u*4))**2)*850)*smooth(-.8,-.4,u)*smooth(.65,.35,u)
  col=blend(col,[73,39,36],canyon*.72)
  col=blend(col,[232,220,201],polar)
 }
 const sun=-.61*x+.46*y+.64*z,light=.035+pow(clamp(sun),.62)
 return col.map((v,i)=>v*light*(.91+.17*fine)+[4,8,19][i]+pow(1-z,4)*[15,12,8][i])
}
for(const [name,k] of [['mercury',0],['venus',1],['mars',2]]){
 if(want('solar'))bake(name+'.jpg',432,432,sphere((x,y,z)=>rocky(k,x,y,z)),4)
}
function gas(kind,x,y,z){
 const lat=y*.96+z*.23,lon=atan2(x,z*.96-y*.23)
 const j=kind==='jupiter',u=lon,v=lat
 const dx=(u+.20)*1.6,dy=(v+.25)*7,spot=exp(-dx*dx-dy*dy)
 const q=v+.013*sin(9*u+v*26)+.024*(fb(4*u,15*v,4)-.5)+.10*spot*dx
 const bands=fb(u*3+({jupiter:0,uranus:21,neptune:42}[kind]),q*49,5,.6)
 const streak=fb(u*14,q*100,4,.65)
 const f=clamp(.48+.22*sin(q*(j?54:30))+.11*sin(q*91)+.51*(bands-.5)+.20*(streak-.5))
 let col=j?blend([131,73,48],[245,219,177],f):
  kind==='uranus'?blend([75,158,172],[172,229,223],f):blend([23,55,133],[76,141,232],f)
 if(j)col=blend(col,[189,91,62],smooth(.53,.88,spot)*.78)
 const sun=-.61*x+.46*y+.64*z,light=.035+pow(clamp(sun),.62)
 return col.map((v,i)=>v*light+[4,8,19][i]+pow(1-z,4)*[15,20,34][i])
}
for(const name of ['jupiter','uranus','neptune']){
 if(want('solar'))bake(name+'.jpg',432,432,sphere((x,y,z)=>gas(name,x,y,z)),4)
}
// Two small foreground portraits share the sun direction of the gas giants.
// Generate the surface detail offline, keeping only the plume and glints live.
function jovianMoon(ice,x,y,z){
 const u=x+.18*z,v=y+.08*z
 const fine=fb(68*u,68*v,4,.7),patch=fb(5*u,6*v,6,.67)
 let col
 if(ice){
  const dx=.11*(patch-.5),dy=.04*(fine-.5)
  const a=u+dx,b=v+dy
  let fracture=1
  for(let i=0;i<25;i++){
   const t=i*2.4,r=1.43+.85*sin(9*i)
   const d=hypot(a-r*cos(t),b-r*sin(t))
   const ridge=abs(d-r-.86*cos(i*32.78))*(1+.37*cos(i*3))
   fracture=Math.min(fracture,ridge)
  }
  col=blend([100,143,173],[244,247,226],smooth(.13,.75,patch+.3*(fine-.5)))
  col=blend(col,[151,79,49],(.82-.58*fine)*exp(-fracture*48))
  col=blend(col,[61,36,34],.8*exp(-fracture*164))
 }else{
  const s=fb(12*u,12*v,5,.61)
  col=blend([168,66,17],[255,207,87],smooth(.25,.65,patch))
  col=blend(col,[254,237,171],smooth(.40,.73,s))
  col=blend(col,[79,37,24],smooth(.59,.72,s+.32*(fine-.5)))
  const vent=hypot(x+.22,1-y)
  col=blend(col,[245,89,17],smooth(.27,.03,vent+.1*(fine-.5)))
 }
 const light=.052+pow(clamp(-.61*x+.46*y+.64*z),.63)
 return col.map((c,j)=>c*light*(.89+.21*fine)+[4,7,19][j]+pow(1-z,4)*[19,23,32][j])
}
if(want('moons'))for(const name of ['io','europa']){
 bake(name+'.jpg',288,288,sphere((x,y,z)=>jovianMoon(name==='europa',x,y,z)),3)
}
// Saturn's moons share the warm key light from upper left. Bake the haze
// and the fractures; only the moving limb and the ice jets run on device.
function titan(x,y,z){
 const lat=y*.94+.21*x+.23*z,lon=atan2(x-.23*y,z)
 const curl=fb(lon*2,lat*8,4,.54)-.5
 const stripes=fb(3*lon,32*lat+curl*2,5,.58)-.5
 const tint=.47+.26*lat+.22*curl+.23*stripes+.054*sin(lat*16+curl)
 const haze=blend([184,80,26],[255,210,109],clamp(tint))
 const sun=-.68*x+.55*y+.47*z
 const light=.092+.89*pow(clamp((sun+.13)/1.13),.62)
 const rim=pow(1-z,2.4)*(.24+.76*smooth(-.62,.32,sun))
 const edge=pow(1-z,8)*smooth(-.61,.07,sun)
 return haze.map((v,i)=>v*light+[4,9,24][i]+[113,106,69][i]*rim+[18,68,114][i]*edge)
}
function enceladus(x,y,z){
 const u=x+.18*z,v=y-.12*z
 const a=fb(u*5,v*6,6,.62),fine=fb(75*u,78*v,4,.72)
 const basin=moon(x,y,z)[1]
 const ridge=v+.29*u-.24*u*u+.15*(a-.5)+.034*(fine-.5)
 const line=(ridge+.82)*31
 const pole=smooth(-.28,-.79,v)*smooth(-.96,-.69,u)*smooth(.86,.51,u)
 const trench=exp(-((sin(line)*3.7)**2))*pole
 const facets=sin(72*u+20*a+47*v)*.024+sin(line+.65)*.16*pole
 const ice=blend([108,161,191],[247,249,250],clamp(.40+.52*a+.27*(fine-.5)+facets))
 const sun=-.61*x+.46*y+.64*z
 const light=.09+.87*pow(clamp(sun),.61)
 const pits=(.94+.19*(fine-.5))*(.87+.13*clamp(basin/128))
 return ice.map((l,i)=>[4,10,23][i]+l*light*pits*(1-trench*[.75,.46,.29][i])
  +[20,33,49][i]*pow(1-z,3)+pole*[2,13,20][i])
}
if(want('saturn')){
 bake('titan.jpg',256,256,sphere(titan),3)
 bake('enceladus.jpg',256,256,sphere(enceladus),3)
}
// A fractured icy moon. The terraces cut across older cratered terrain.
function miranda(x,y,z){
 const u=x+.14*z,v=y-.06*z
 const grain=fb(u*54,v*54,4,.68)-.5
 const patch=fb(u*5,v*5,5,.7)-.5
 const bend=.085*patch+.042*grain
 const arc=hypot((u+.39)*.78,v+.91)-.83+bend
 const fault=.58*u+.76*v-.15*abs(u+.26)+bend
 const basin=hypot((u-.27)*1.14,v-.66)-.40+bend
 let relief=0
 for(const d of [fault-.09,fault-.15,fault-.22,arc,arc-.10,basin,basin+.06]){
  relief+=.37*exp(-((d/.022)**2))-.40*exp(-(((d+.026)/.037)**2))
 }
 const terrace=sin(arc*147)*exp(-abs(arc)*7)+sin(fault*96)*exp(-abs(fault-.13)*8)
 const lit=clamp(-.67*x+.46*y+.58*z)
 const pits=(moon(x,y,z)[1]-25)/224
 const land=(.65+patch*.49+grain*.33+.09*terrace+relief)*pow(lit,.63)
 const albedo=clamp(.67*land+.38*pits)
 return [12+231*albedo,18+218*albedo,33+190*albedo+10*pow(1-z,3)]
}
if(want('uranus'))bake('miranda.jpg',256,256,sphere(miranda),3)
