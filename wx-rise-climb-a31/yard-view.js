const life=require('./life')
const {span}=require('./home-world')
const {stages}=require('./planet-growth')
const cream='#fff8de',mint='#8cf3db',ink='#112e50'
module.exports=function yardView(c,{W,H,safe,bottom},garden,sprite){
 const {oval,star,line,box,label,poly}=require('./art')(c)
 const sky=require('./yard-sky')(c,W,H)
 const road=require('./yard-path')(c,sky.glow)
 const top=safe+38,foot=H-bottom-16,small=foot-top<580
 const mid=W/2,width=Math.min(W-32,396),left=mid-width/2
 const btn=(width-16)/3,bar=foot-(small?44:49)
 const shore=top+(bar-top)*.655
 const k=Math.min((W-6)/337,(shore-top-75)/158,1.46)
 let ground=shore
 let s=null,last=null,levels,visitor,actor,camera,direct
 let day,cloudY,gift
 function today(d=new Date()){
  day=Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000%5
  gift=['云上睡着一只猫','星星花开了','流星雨来了','小旅人来访','收到一封信'][day]
  return gift
 }
 function moment(t){
  const y=cloudY=(top+82+ground-80*k)/2
  const a=t-s.tap,b=a<4,h=Math.sin(t*3),g='#ffcd74',r='#ff7494'
  if(day===2)for(let i=0;i<12;i++){
   const u=(t*(b?.85:.42)+i*.37)%1,x=W*((i*.62)%1+.4-u*.8),v=top+u*(ground-top)
   line(x,v,x+51,v-51,'#fff7c775',2);star(x,v,5,cream)
  }
  c.save();c.translate(mid,y+3*h)
  oval(0,15,44,8,'#b9e3ff');oval(-22,10,17,9,cream);oval(13,11,23,10,cream)
  for(let i of [-1,1])star(i*43,h*7-10,4+h,g)
  if(!day){
   line(22,-1,29,-9+h*3,g,7)
   oval(29,-9+h*3,4,4,cream)
   oval(10,1,18,11,g);poly([-27,-6,-25,-23,-11,-10,-2,-23,1,-4],g)
   oval(-13,-3,15,13,g)
   for(let x of [-19,-7])oval(x,-4,2,b?3:1,ink)
   for(let i of [-1,1]){oval(-13+i*11,-1,3,2,'#ff9277');oval(-13+i*6,9,5,3,cream)}
   oval(-13,0,2,1,r);label(b?'喵':'Z',17,-17,14,cream)
  }
  if(day===1){
   line(0,9,0,-9,mint,4)
   c.rotate(h*.13);c.translate(0,-10)
   for(let i=0;i<6;i++){c.rotate(1.047);oval(0,-11,7,b?14:10,r)}
   oval(0,0,8,8,g)
  }
  if(day===2)star(0,-8,18,g)
  if(day===3){
   line(0,-21,6,-32,mint,2);oval(6,-32,4,4,g)
   oval(0,-7,21,21,cream);oval(0,-8,18,15,ink)
   for(let x of [-7,7])oval(x,-9,2,4,mint)
   oval(0,8,10,3,r);oval(-10,-14,4,2,'#719bb6')
   oval(23,b?-10+h*8:3,5,6,g)
  }
  if(day===4){
   box(-21,-20,42,29,4,g);poly([-21,-20,21,-20,0,b?-32:0],cream);if(b)box(-16,-28,32,20,3,cream);heart(0,-4,.64)
  }
  if(b)for(let i of [-1,1])heart(i*35,-8-a*9,.7)
  c.restore()
  box(mid-119,y+25,238,27,14,'#102749cf')
  label(b?['呼噜呼噜，认得你的脚步','给你留了最亮的一朵','愿望飞向了第 '+s.peak+' 阶','我也想看看你的 '+s.count+' 件收藏','致小芽：飞得再远，也有灯等你'][day]:gift+' · 点一点',mid,y+38,13,cream)
 }
 function open(state,fromWin,sky){
  direct=fromWin
  today();s=life.start();s.peak=state.peak;s.count=state.total;last=null;actor=camera=null
  if(day===2)s.hour=46
  else if(direct){s.hour=sky===1?37:44;s.x=-65}
  visitor=state.peak<999
  levels={}
  for(const e of stages)if(state.peak>=e.n)levels[e.n]=1
 }
 function close(){s=null}
 function heart(x,y,size){
  c.save();c.translate(x,y);c.scale(size,size)
  c.beginPath();c.moveTo(0,8)
  c.bezierCurveTo(-18,-5,-6,-14,0,-6)
  c.bezierCurveTo(6,-14,18,-5,0,8)
  c.fillStyle='#ff6680';c.fill();c.lineWidth=1.4;c.strokeStyle=cream;c.stroke()
  oval(-4,-5,1.4,1.8,'white');c.restore()
 }
 function sprout(p){
  const {x,t,dir,night:n}=s
  const y=road.path(x,levels[780]),scale=1.16
  actor={x:camera.x+x*camera.z,y:ground+(y-24*scale-p.up)*camera.z}
  c.save();c.translate(x,y)
  oval(0,1,29-6*p.up/10,5,'#203c5359')
  if(visitor){
   const v=c.createLinearGradient(0,-109,0,4)
   v.addColorStop(0,'#83ffff00');v.addColorStop(1,'#69fff89b')
   poly([-36,-109,36,-109,23,3,-23,3],v)
   oval(0,1,24,3.5,'#afffff');oval(0,1,20,2,'#3eaed9')
   for(let i=0;i<9;i++){
    const a=(t*.43+i*.618)%1
    star(Math.sin(i*3.51)*31,-69*a,3.7*Math.sin(a*Math.PI),'#daffff')
   }
   c.globalAlpha*=.9
  }
  c.scale(scale,scale)
  sprite.hero(0,0,t,dir,0,false,0,0,p.wave>.08,false,p)
  c.restore()
  if(p.wave){
   const a=t-s.hello
   for(let i=0;i<3;i++){
    const u=span(a,i*.15,1.1+i*.15)
    if(u<=0||u>=1)continue
    const x1=x+dir*(24+i*9-9*u),y1=y-51-43*u
    heart(x1,y1,(i===1?1.1:.73)*Math.sin(Math.PI*u))
   }
  }
  if(p.sleep)for(let i=0;i<3;i++){
   const a=(t*.53+i/3)%1
   const dx=x+dir*(23+14*a),dy=y-38-33*a
   c.save();c.globalAlpha*=Math.sin(Math.PI*a)
   oval(dx,dy,4+3*a,4+3*a,'#20356367')
   label('z',dx,dy-1,10+7*a,cream)
   c.restore()
  }
  if(n<.91){
   const u=1-p.sit
   c.save();c.globalAlpha*=1-span(n,.3,.91)
   const bx=x+dir*(35*u+16*Math.sin(t*2)*u+7)-dir*8*p.sit
   const by=y-73+u*12*Math.sin(t*4)+4*p.sit
   road.butterfly(bx,by,t,.79)
   c.restore()
  }
 }
 function scene(state,style,p){
  const {t,night:n}=s
  sky.paint(s,style,state.seed,state.peak)
  const approach=direct?1-span(t,0,1.12):0
  ground=shore+(H-Math.max(bottom,10)-210-shore)*approach
  const z=k*(1+.065*span(t,0,1.5)+.17*p.sit-.14*approach)
  camera={z,x:mid-s.x*(z-k)*1.21*(1-approach)}
  c.save();c.translate(camera.x,ground);c.scale(z,z)
  sky.glow(-10,-12,151,n>.5?'#669bf3':'#fff4c0')
  garden(t,state.seed,5,state.origin,levels,state.records,style,s)
  road.draw(s,state.peak)
  if(n){
   const v=c.createLinearGradient(0,-107,0,89)
   v.addColorStop(0,'#20155e00');v.addColorStop(.67,'#1010604a');v.addColorStop(1,'#16336000')
   c.save();c.globalAlpha*=n;c.fillStyle=v;c.fillRect(-212,-107,424,196)
   if(levels[999])sky.glow(82,-25,23,style.light===2?'#8ffcff':'#ffd873')
   c.restore()
  }
  sprout(p)
  c.restore()
  if(s.flight&&!s.flight.meteor){
   const a=t-s.flight.at
   for(let i=0;i<5;i++){
    const f=span(a,i*.084,2.79+i*.1)
    if(f<=0||f>=1)continue
    c.save();c.globalAlpha*=span(f,0,.12)*(1-span(f,.67,1))
    road.butterfly(s.flight.x*W+(i-2)*59*f+21*Math.sin(f*8+i)*f,s.flight.y*H-142*f+17*Math.sin(f*12+i),t+i,(.62+i*.085)*k)
    c.restore()
   }
  }
 }
 function glyph(i,x,y,color,t){
  c.save();c.translate(x,y)
  if(i===0){
   for(const a of [-1,1]){
    c.save();c.translate(a*4,a*2);c.rotate(a*.32)
    oval(0,-2,3,4.6,color);oval(0,5,2.4,2.2,color);c.restore()
   }
  }else if(i===1){
   box(-8,-4,13,10,3,color);line(-8,8,7,8,color,1.7)
   c.beginPath();c.arc(6,0,3,0,Math.PI*2);c.strokeStyle=color;c.lineWidth=1.6;c.stroke()
   for(const a of [-1,1])line(a*2,-6,a*2+Math.sin(t*3),-9,color,1)
  }else{
   star(-1,0,8,color);star(6,-6,3,color);star(5,6,2,color)
  }
  c.restore()
 }
 function controls(g,p){
  const {t,phase,mode}=s
  const v=c.createLinearGradient(0,0,0,H)
  v.addColorStop(0,'#03163296');v.addColorStop((top+35)/H,'#06143e58')
  v.addColorStop((top+119)/H,'#08153900');v.addColorStop((bar-112)/H,'#08153900')
  v.addColorStop(bar/H,'#081936eb');v.addColorStop(1,'#081731')
  c.fillStyle=v;c.fillRect(0,0,W,H)
  const ty=top+19,x=left+width-39
  box(left,top,68,38,19,'#102749ad')
  line(left+18,ty-5,left+13,ty,cream);line(left+13,ty,left+18,ty+5,cream)
  label(direct?'成绩':'星球',left+41,ty,14,cream)
  const title=g.homeName||'小芽的院子'
  label(title,mid,ty,Math.min(small?19:22,(width-165)/title.length),cream)
  box(x-40,top,79,38,19,'#102749be')
  if(phase===3){
   oval(x-22,ty,8,8,'#ffe998');oval(x-19,ty-3,7,7,'#203358');star(x-15,ty-4,3,cream)
  }else{
   oval(x-22,ty,5,5,'#ffe887')
   for(let i=0;i<8;i++){
    const a=i*Math.PI*.25
    line(x-22+7*Math.cos(a),ty+7*Math.sin(a),x-22+9*Math.cos(a),ty+9*Math.sin(a),'#ffe887',1.7)
   }
  }
  label(life.names[phase],x+4,ty,14,cream);label('›',x+28,ty-1,19,mint)
  box(left,top+47,86,36,18,'#102749be')
  label(require('./edition').visit,left+43,top+65,14,mint)
  if(visitor)label('星光投影   ·   第 999 阶小芽回家',mid+44,top+65,small?10:12,cream)
  const hint=p.wave>.15?'小芽在和你打招呼':mode==='stars'?(s.night<.45?'等一等，星星就要出来了':'轻点夜空，划过一颗流星'):
   mode==='rest'?'小芽睡着了，轻点它就能叫醒':t<6?'点点小芽，或在小路上选个地方':
   s.night>.44?'萤火虫亮了，点夜空看流星':'轻点天空，放飞蝴蝶'
  label(hint,mid,bar-24,small?12:13,'#f7f3d9')
  const selected=['walk','rest','stars'].indexOf(mode)
  for(let i=0;i<3;i++){
   const x=left+i*(btn+8),w=btn,cy=(foot+bar)/2
   const active=selected===i,color=active?ink:cream
   box(x,bar,w,foot-bar,24,active?mint:'#436282')
   if(!active)box(x+1,bar+1,w-2,foot-bar-2,24,'#193251')
   glyph(i,x+w/2-(i===2?24:19),cy,color,t)
   label(['散步','歇脚','看星星'][i],x+w/2+10,cy,small?14:15,color)
  }
 }
 function landscape(style,state,t){
  life.tick(s,last===null?0:Math.max(0,Math.min(t-last,.05)))
  last=t
  const p=life.pose(s)
  scene(state,style,p)
  return p
 }
 function draw(g,state,t){
  const p=landscape(g.homeStyle,state,t)
  controls(g,p);moment(s.t)
 }
 function hit(x,y){
  const choose=(kind,x,y)=>({planet:'life',kind,x,y})
  if(y>=top-5&&y<=top+44){
   if(x<=left+72)return direct?'continue':{planet:'leaveYard'}
   if(x>=left+width-82)return choose('time')
  }
  if(x>=left&&x<=left+86&&y>=top+47&&y<=top+83)return 'friends'
  if(y>=bar-4&&y<foot+5){
   for(let i=0;i<3;i++){
    const a=x-left-i*(btn+8)
    if(a>=0&&a<=btn)return choose(['walk','rest','stars'][i])
   }
   return null
  }
  if(Math.abs(x-mid)<(y>cloudY+24?119:48)&&y>cloudY-36&&y<cloudY+52)return choose('gift')
  if(!actor||y<top+52||y>=bar-41)return null
  if(Math.hypot(x-actor.x,y-actor.y)<Math.max(25,36*camera.z))return choose('hello')
  if(y<ground-78*camera.z)return choose('sky',x/W,y/H)
  if(y<=ground+54*camera.z)return choose('walk',(x-camera.x)/camera.z)
  return null
 }
 function pick(a){if(a.kind==='gift')s.tap=s.t;else if(s)life.action(s,a.kind,a.x,a.y)}
 return {today,draw,landscape,hit,open,close,pick,active:()=>!!s}
}
