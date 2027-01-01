// Main journey pause sheet. Drawing and touch share the same logical rectangles.
module.exports=function pauseMenu(c,{W,H,safe,bottom,dpr,capsule}){
 const {box,oval,line,label,star,poly}=require('./art')(c)
 const mint='#8df8df',gold='#ffdb83',white='#fffaf0',navy='#102b4e'
 const top=Math.max(safe,capsule?.bottom||0)+8,space=H-bottom-top-8
 const m=W/2,w=Math.min(356,W-28),l=m-w/2,small=w<310
 const inset=small?14:18,x=l+inset,b=w-inset*2
 const h=Math.min(446,space),y=top+(space-h)/2
 const row=(h-246)/3,wide=(at,height)=>({x,y:y+at,w:b,h:height})
 const back=wide(h-77,54)
 const scale=Math.min(1,(W-28)/332,(H-safe-bottom-108)/435)
 const cardY=Math.min(H-bottom-435*scale-16,Math.max(safe+51+58*scale,(H+safe-bottom-435*scale)/2+16))
 const play={x:-143,y:92,w:286,h:54}
 const shades=['#214e74','#3b4172','#4f394f','#474052','#1e4667','#1c4959']
 const cells=['planet','shelf','closet','hub','swap','sound'].map((key,i)=>({
  key,name:['我的星球','星际收藏','小芽装扮','星际挑战','更换城市','声音与振动'][i],
  x:99*(i%3-1),y:195+95*Math.floor(i/3)
 }))
 const toggles=['sound','musicSwitch','haptics'].map((key,i)=>({
  key,name:['音效','音乐','振动'][i],...wide(99+i*(row+10),row)
 }))
 function icon(i,x,y){
  c.save();c.translate(x,y);c.lineCap='round'
  if(i===0){
   c.rotate(-.45)
   oval(0,0,9.7,9.7,'#54b1ed');oval(-1,-2,8,7,'#79e1e2')
   c.beginPath();c.ellipse(0,0,14,4,0,-.38,3.52);c.strokeStyle='#ffe39b';c.lineWidth=2;c.stroke()
   oval(-3,-5,2,1.5,white)
  }else if(i===1){
   box(-10,-10,19,21,3,'#ae9bff');box(-7,-10,17,19,3,'#7765d7')
   box(-8,8,17,2,1,'#f2dcff');star(1,-1,7,gold)
  }else if(i===2){
   line(-5,0,-7,10,'#f4604f',6);line(1,0,6,8,'#ffa26d',6)
   box(-11,-8,22,10,5,'#ff7564');star(-3,-3,4,white)
  }else if(i===3){
   for(const d of [-1,1]){
    c.beginPath();c.arc(7*d,-5,4.4,0,Math.PI*2);c.strokeStyle=gold;c.lineWidth=2;c.stroke()
   }
   box(-7,-10,14,14,6,'#ffbf4f');box(-8,-11,16,3,1.5,'#ffe598')
   box(-2,2,4,6,1,gold);box(-7,8,14,3,1.5,gold);star(0,-4,4,white)
  }else if(i===4){
   for(let j=0;j<3;j++){
    const a=j*8-11,b=[-4,-11,-7][j]
    box(a,b,7,10-b,1.5,['#65b5fe','#73ecdf','#67c7fc'][j])
    for(let k=b+3;k<8;k+=5)box(a+2,k,3,2,.5,navy)
   }
  }else{
   poly([-11,-4,-6,-4,0,-10,0,10,-6,4,-11,4],mint)
   for(const r of [6,11]){
    c.beginPath();c.arc(-1,0,r,-.8,.8);c.lineWidth=2.4;c.strokeStyle=mint;c.stroke()
   }
  }
  c.restore()
 }
 function sound(o){
  c.save();c.setTransform(dpr,0,0,dpr,0,0)
  c.fillStyle='#020d24a6';c.fillRect(0,0,W,H)
  box(l,y+6,w,h,29,'#030c2070')
  const sky=c.createLinearGradient(l,y,l+w*.6,y+h)
  sky.addColorStop(0,'#214c74');sky.addColorStop(.42,'#132e53');sky.addColorStop(1,'#0b1d3c')
  box(l,y,w,h,29,'#92d8efab');box(l+1.3,y+1.3,w-2.6,h-2.6,28,sky)
  for(let j=1;j<=38;j++){
   const a=(j*101)%(w-36)+18
   star(l+a,y+18+(j*43)%(h-36),j%5?1.15:2.6,'#b6f3ff65')
  }
  for(const d of [-1,1]){
   star(m+d*79,y+40,7,gold);star(m+d*92,y+30,3,mint)
   line(m+d*51,y+71,m+d*74,y+71,'#79bcd289',1)
  }
  label('声音与振动',m,y+40,24,white)
  label(require('./edition').version,m,y+71,15,'#c3edf9')
  box(x,back.y+3,b,back.h,26,'#269da7')
  box(x,back.y,b,back.h,26,mint)
  label('返回菜单',m,back.y+back.h/2,19,navy)
  const enabled=[!o.muted,!o.musicMuted,o.haptics!==false]
  toggles.forEach((r,i)=>{
   box(r.x,r.y,r.w,r.h,15,'#294968')
   const cy=r.y+r.h/2,cx=x+b-42
   label(r.name,x+42,cy,16,white)
   if(i===2&&!o.canVibrate)label('不可用',cx,cy,14,'#afc6da')
   else{
    box(cx-23,cy-13,46,26,13,enabled[i]?mint:'#667f9a')
    oval(cx+(enabled[i]?10:-10),cy,10,10,enabled[i]?navy:white)
   }
  })
  c.restore()
 }
 function rest(g){
  c.save();c.setTransform(dpr,0,0,dpr,0,0)
  c.fillStyle='#020d24a3';c.fillRect(0,0,W,H)
  c.translate(m,cardY);c.scale(scale,scale)
  box(-166,7,332,435,29,'#010d244f')
  const grad=c.createLinearGradient(0,-12,0,435)
  grad.addColorStop(0,'#235380');grad.addColorStop(.27,'#143660');grad.addColorStop(.76,'#102644');grad.addColorStop(1,'#0b203e')
  box(-166,0,332,435,29,'#91d6f7a8')
  box(-164.7,1.3,329.4,432.4,28,grad)
  // Fine stardust at the top, the player character resting on the edge.
  const halo=c.createRadialGradient(0,6,0,0,6,120)
  halo.addColorStop(0,'#5fe1f350');halo.addColorStop(1,'#339cdb00')
  c.fillStyle=halo;c.fillRect(-125,2,250,140)
  for(let i=0;i<27;i++){
    const ax=-149+(i*103)%297,ay=10+((i*59)%76)
    if(Math.abs(ax)<67)continue
    star(ax,ay,1.1+(i%3)*.48,'#a8dbf888')
  }
  for(let s of [-1,1]){
    star(s*51,9,4.8,'#ffdf96');star(s*63,-1,2.4,'#e0fbff')
  }
  oval(0,3,34,4,'#0c2f54a3')
  label('暂停一下',0,41,23,white)
  label('第 '+g.n+' 阶',0,70,14,'#bfe1f9')
  for(let d of [-1,1]){
   line(43*d,70,66*d,70,'#96caeb69',1)
   star(d*44,70,2.6,'#94e5f5')
  }
  const light=c.createLinearGradient(0,94,0,146);light.addColorStop(0,'#a5ffe7');light.addColorStop(1,'#71efd2')
  box(play.x,play.y+4,play.w,play.h,27,'#268a94')
  box(play.x,play.y,play.w,play.h,27,light)
  poly([-55,111,-55,127,-42,119],navy);label('继续跳跃',11,119,19,navy)
  for(const [i,r] of cells.entries()){
   const {x:px,y:py}=r
   c.save();c.translate(px,py)
   oval(0,0,24.5,24.5,shades[i])
   c.scale(1.23,1.23);icon(i,0,0)
   c.restore()
   if(i===0&&g.unseenLamp)star(px+20,py-18,5,gold)
   label(r.name,px,py+42,Math.max(14,13/scale),'#ecf6ff',true)
  }
  line(-140,366,140,366,'#88ccf039',1)
  label('返回首页',0,398,15,'#adcce8')
  c.restore()
 }
 // Cache just the strip behind the sprout. The scene and its clocks stay frozen.
 const px=Math.floor((m-57*scale)*dpr),py=Math.floor((cardY-70*scale)*dpr)
 const pw=Math.ceil(114*scale*dpr)+2,ph=Math.ceil(88*scale*dpr)+2
 const sleep={sit:1,up:0,step:0,look:0,lift:0,wave:0,sleep:true}
 let tile,hero,age=0,frame=0
 function release(){tile=null}
 function sprout(g){
  if(!hero)hero=require('./sprites')(c).hero
  c.save();c.setTransform(dpr,0,0,dpr,0,0)
  c.translate(m,cardY+5*scale);c.scale(1.04*scale,(1.04+.018*Math.sin(age*2.3))*scale)
  hero(0,0,2.62+age*.76,1,0,false,0,-.06,true,false,sleep,false,g.scarf||0,g.n>=100?1:0)
  c.restore()
 }
 function draw(g,settings,o){
  release()
  if(settings)return sound(o)
  rest(g)
  age=frame=0
  // Some devices lack canvas readback. The still pose works there too.
  if(c.getImageData&&c.putImageData)try{tile=c.getImageData(px,py,pw,ph)}catch(e){}
  sprout(g)
 }
 function tick(g,dt){
  if(!tile)return
  age+=dt
  if(Math.floor(age*12)===frame)return
  frame=Math.floor(age*12)
  c.save();c.setTransform(1,0,0,1,0,0)
  try{c.putImageData(tile,px,py)}catch(e){release()}
  c.restore()
  if(tile)sprout(g)
 }
 function hit(px,py,settings){
  const inside=r=>px>=r.x&&px<=r.x+r.w&&py>=r.y&&py<=r.y+r.h
  if(settings)return inside(back)?'back':toggles.find(inside)?.key
  px=(px-m)/scale;py=(py-cardY)/scale
  if(inside(play))return 'resume'
  if(Math.abs(px)<=143&&Math.abs(py-398)<=25)return 'home'
  return cells.find(r=>Math.abs(px-r.x)<=47&&py>=r.y-33&&py<=r.y+56)?.key
 }
 return {draw,hit,tick,release}
}
