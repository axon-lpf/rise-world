// Street and bay both use 1120 x 701 artwork. Draw moving details in the
// coordinates of their own painting so that panning and zoom apply to both.
const {cap}=require('./route')
const smooth=x=>{x=cap(x);return x*x*(3-2*x)}
const mix=(a,b,p)=>a+(b-a)*p
const {byId}=require('./city')


module.exports=function ground(c,W,H,images,views,dpr){
 const {line,box}=require('./art')(c)
 const dawn=require('./dawn')(c,W,H)
 const river=require('./riverside')(c,W,H,images,dawn)
 const backdrop=require('./vista').cache(c,W,H)
 const streetBase=require('./vista').cache(c,W,H,dpr)
 function layer(c,img,x,y,s,alpha,details){
  if(alpha<=0||!img||!img.complete||!img.width)return
  c.save()
  c.globalAlpha=alpha
  c.translate(x,y);c.scale(s,s)
  c.drawImage(img,0,0,1120,701)
  details()
  c.restore()
  // Blend each painting's upper edge into the same sky, including during a dissolve.
  const end=y+H*.22
  if(end<=0)return
  const haze=c.createLinearGradient(0,y,0,end)
  haze.addColorStop(0,'#189ff1');haze.addColorStop(1,'#189ff100')
  c.save();c.globalAlpha=alpha;c.fillStyle=haze;c.fillRect(0,0,W,end);c.restore()
 }
 function traffic(t){
  // The painted road curves down slightly after the eastern bridge pylon.
  for(let i=0;i<6;i++){
   const u=(i/6+t*(i%2?.057:.047))%1
   const x=232+728*(i%2?1-u:u),y=534+smooth((x-611)/305)*8
   c.save();c.globalAlpha*=smooth(Math.min(u,1-u)*16)
   const w=12
   box(x-w/2,y-5,w,5,1.5,i%2?'#e97448':'#fff0b7')
   for(let j=0;j<w-5;j+=6)box(x-w/2+2+j,y-4,4,2,1,'#416e82')
   c.restore()
  }
 }
 function corner(n,t){
  const bay=smooth((n-10)/7),pan=smooth((n-15)/17),rise=smooth((n-30)/20)
  const sunset=smooth((n-20)/10)
  const spot=byId(0).spot
  const s=Math.max(W/1120,H*(.824-.256*smooth(n/12))/701)
  const x=cap(W*spot.anchor-spot.window*s,W-1120*s,0)
  const street={x,s,bottom:H,spot}
  const far=Math.max(W/1120,H*(.83-.115*pan-.14*rise)/701)
  const left=(W-1120*far)*mix(.49,.9,pan)
  const scene=pen=>{
   const sky=pen.createLinearGradient(0,0,0,H)
   sky.addColorStop(0,'#189ff1');sky.addColorStop(.6,'#76dbf1');sky.addColorStop(1,'#ffe8b6')
   const y=H-701*s
   pen.fillStyle=sky
   // The opaque JPEG and its sky cap cover the viewport. Keep the original
   // gradient under antialiased edges and throughout loading or wide layouts.
   if(bay<1&&images.street?.complete&&images.street.width&&x<-2&&x+1120*s>W+2){
    pen.fillRect(0,y-2,W,4);pen.fillRect(0,H-2,W,2)
   }else pen.fillRect(0,0,W,H)
   if(bay<1)layer(pen,images.street,x,y,s,1,()=>{})
  }
  // Never bake the loading placeholder. The static street and the moving
  // birds use the same city surface as the other eight launch sites.
  if(n===0&&images.street?.complete&&images.street.width)backdrop(0,scene)
  else if(n>0&&n<17&&images.street?.complete&&images.street.width)streetBase(n,scene)
  else{river.release();scene(c)}
  layer(c,images.bay,left,H-701*far+rise*H*.124,far,bay,()=>traffic(t))
  if(sunset>0){
   c.save();c.globalAlpha=sunset
   const warm=c.createLinearGradient(0,0,0,H)
   warm.addColorStop(0,'#42469d');warm.addColorStop(.34,'#b781c6')
   warm.addColorStop(.5,'#ffac81f2');warm.addColorStop(.67,'#ffce8475');warm.addColorStop(1,'#8c517539')
   c.fillStyle=warm;c.fillRect(0,0,W,H);c.restore()
  }
  return street
 }
 function draw(n,t,id,age=-1,slot,game){
  const {scene:city,spot}=byId(id)
  if(city>=4){
   views[city].scene(game||{time:t,n},n)
   return {x:W*spot.anchor,s:H/701,bottom:H,spot}
  }
  const street=city?river(n,t,city,spot,age,slot):corner(n,t)
  if(!city)dawn.sun(city,age)
  c.save();c.globalAlpha=1-smooth((n-27)/9)
  for(let i=0;i<4;i++){
   const bx=-12+(W+24)*((t*(.025+.006*i)+i*.28)%1),by=H*(.29+i*.052)+Math.sin(t*1.6+i)*4
   const wing=3+Math.sin(t*5+i)*2
   line(bx-8,by-wing,bx,by,'#fffbeaab',1.3);line(bx,by,bx+8,by-wing,'#fffbeaab',1.3)
  }
  c.restore()
  return street
 }
 draw.fly=dawn.fly
 draw.release=river.release
 return draw
}
