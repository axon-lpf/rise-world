const {cities,height,horizon,station,stop,mapStop,nextStation,planetName,destination,encounterAt}=require('./journey')
const art=require('./art')
const discoveries=require('./discoveries')
module.exports=({ctx:c,W,H,safe,bottom,earth,menu,orbits})=>{
 const {label,oval,line,milk,box,poly,star}=art(c)
 const ink='#16364c',paper='#fffef2',orange='#fc643c',teal='#067d7a'
 const by=H-bottom-53,top=safe+113,d=Math.min(1,W/380,H/730)
 const k=Math.min(W/10.9,(by-top-37)/10.48),ox=W*.711,lip=top+.475*(by-top-37)
 let cam=0,dy=0,spaceView=0
 const X=x=>ox+x*k,Y=y=>lip+(cam-y)*k+dy
 const palette=[['#ff8972','#c54a43'],['#ffb760','#d67533'],['#55d2bf','#218c90'],['#71b8fc','#416ace'],['#a994fa','#7356ca']]
 const events=require('./events')(c,W,H,orbits)
 const darkSky=m=>m.view>57||(!(earth&&earth.visible)&&m.atmosphere.period.id==='night')
 c.lineCap='round';c.lineJoin='round'
 function coin(x,y,r){
  const v=[]
  for(let j=0;j<10;j++){
   const a=j*Math.PI/5-Math.PI/2,l=r*(j%2?.54:1)
   v.push(x+Math.cos(a)*l,y+Math.sin(a)*l)
  }
  poly(v,'#ffdf36');c.lineWidth=Math.max(1,r*.16);c.strokeStyle='#bc660a';c.stroke()
  star(x-r*.17,y-r*.26,r*.28,'#ffffdf')
 }
 function heart(x,y,r){
  c.save();c.translate(x,y);c.scale(r/10,r/10)
  c.beginPath();c.moveTo(0,9)
  c.bezierCurveTo(-22,-6,-5,-14,0,-5)
  c.bezierCurveTo(5,-14,22,-6,0,9)
  c.fillStyle='#ff6471';c.fill();c.strokeStyle='#962f4e';c.lineWidth=1.5;c.stroke()
  oval(-4,-4,2,1.25,paper);c.restore()
 }
 function ripple(x,y,progress,radius){
  if(progress<0||progress>=1)return
  c.save()
  c.translate(x,y);c.scale(1,.26)
  c.globalAlpha=(1-progress)**2
  const r=radius*(1-(1-progress)**3)
  for(const side of [0,Math.PI]){
   c.beginPath();c.arc(0,0,r,side-.94,side+.94)
   c.lineWidth=4*d;c.strokeStyle='#ff9d2f';c.stroke()
   c.lineWidth=2*d;c.strokeStyle=paper;c.stroke()
  }
  c.restore()
 }
 function brick(x,y,w,a,idx,lit,win,pressure=0){
  const width=w*k,h=.59*k
  c.save();c.translate(x,y);c.rotate(-a)
  if(pressure)c.scale(1+.088*pressure,1-.21*pressure)
  const [col,dark]=lit?['#ffca39','#ed8127']:win?['#ffe468','#eda021']:palette[idx%5]
  box(-width/2,-h/2,width,h,5,ink)
  box(-width/2+1.4,-h/2+1.4,width-2.8,h-2.8,4,dark)
  box(-width/2+1.4,-h/2+1.4,width-2.8,h-5.5,3,col)
  const space=Math.min(1,Math.max(0,(spaceView-65)/35))
  if(space>0){
   const shine=c.createLinearGradient(-width/2,-h/2,width/2,h/2)
   shine.addColorStop(0,'rgba(203,232,255,'+(.32*space)+')')
   shine.addColorStop(.45,'rgba(156,202,255,0)')
   shine.addColorStop(1,'rgba(10,26,67,'+(.22*space)+')')
   box(-width/2+1.5,-h/2+1.5,width-3,h-5.5,3,shine)
  }
  line(5-width/2,3-h/2,width/2-5,3-h/2,'#ffffffa8',1.5)
  if(lit){
   for(let j of [-1,1]){
    if(pressure>.66){
     line(j*8*d,-3*d,j*4*d,-1*d,ink,1.8*d)
     line(j*4*d,-1*d,j*8*d,.5*d,ink,1.8*d)
    }else oval(j*6*d,-1,1.8*d,(2.6-.85*pressure)*d,ink)
    oval(j*11*d,1,2.35*d,1.25*d,'#fb8853')
   }
   c.beginPath();c.arc(0,-.7,2.35*d,.15,Math.PI-.15);c.strokeStyle=ink;c.lineWidth=1.4;c.stroke()
  }else if(win)coin(0,-1,Math.min(7,h*.39))
  else {for(let j of [-1,1])oval(j*(width/2-7),-1,1.55,1.55,'#ffffffa6')}
  c.restore()
 }
 function spring(m,base){
  const s=m.s,a=s.shot,t=m.time
  const u=m.hold?1:Math.min(1,m.since/.22),load=1-(1-u)**3
  // A seated pad, accelerating rebound and damped free spring. Physics
  // still takes over at the exact uncompressed launch position.
  const tap=m.hold?Math.min(1,(t-m.pressAt)/.11):1
  const tick=m.hold?Math.max(0,1-(t-m.tickAt)/.094):0
  const pressure=.14+.86*m.q+.094*Math.sin(tap*Math.PI)+.026*tick
  const q=m.hold?pressure:s.phase==='snap'?pressure*Math.cos(s.age*Math.PI/18):0
  const l=X(-a.old+(a.old-a.d)*load)
  const bounce=s.phase==='air'?-Math.sin(s.age*.30)*Math.exp(-s.age*.069)*(.19+.23*a.q):0
  const sy=Y(a.y)+k*(.295+q*1.03+bounce)
  box(10,base+.04*k,ox-1.16*k-10,.22*k,4,'#528c94')
  line(14,base+.10*k,ox-1.24*k,base+.10*k,'#acdfdc',2)
  box(l-.97*k,base-.07*k,1.94*k,.41*k,4,ink)
  box(l-.83*k,base,1.66*k,.16*k,2,'#518599')
  const r=k*(.46+.085*q)
  if(m.hold){
   for(const side of [-1,1]){
    const x=l+side*k*(1.31+.34*tick)
    const size=k*(.06+.11*m.q+.04*tick)
    for(const j of [-1,1]){
     const y=sy+k*(-.15+.27*j)
     line(x,y,x+side*size*1.35,y+j*size,ink,4*d)
     line(x,y,x+side*size*1.35,y+j*size,'#ffe35b',2.3*d)
    }
   }
  }
  if(s.phase==='air')ripple(l,Y(a.y)+.35*k,s.age/47,k*(1.92+.73*a.q))
  line(l,base,l,sy,ink,k*.17);line(l-1.5,base,l-1.5,sy,'#8bc4c8',k*.073)
  for(let i=0;i<5;i++){
   const gap=(base-sy-5)/5,y=sy+5+i*gap
   line(l-r,y,l+r,y+gap*.58,ink,6*d)
   const lit=q>(i+1)*.19
   line(l-r,y,l+r,y+gap*.58,lit?(tick>.6?'#fff4a7':orange):'#ffb721',3.6*d)
   line(l-r,y,l-.15*k,y+gap*.14,paper,1.4*d)
  }
  box(l-1.06*k,sy-1,k*2.12,9*d,4,ink)
  box(l-k,sy,k*2,5*d,3,orange)
  if(s.phase==='ready'||s.phase==='snap'){
   c.globalAlpha=.2+.8*load
   brick(l-(1-load)*k*1.78,sy-.295*k*(1-.21*q),a.w,0,0,true,false,q)
   c.globalAlpha=1
  }
  if(s.phase==='air'&&s.age<38){
   const f=s.age/38
   c.save();c.globalAlpha=(1-f)**2
   for(const side of [-1,1])for(let j=0;j<3;j++){
    const x=l+side*(.76+.28*j+.68*f)*k,y=sy-(.24+f*(.94-j*.18))*k
    line(x,y,x+side*(.12+j*.08)*k,y-(.42-j*.09)*k,j===1?'#ffb62e':paper,3*d)
   }
   c.restore()
  }
  if(s.phase==='ready'&&m.hold){
   const v=s.velocity(m.q,a.w)
   const pulse=t*9%5
   const dots=s.score<3?16:Math.max(10,18-m.level)
   for(let i=1;i<=dots;i++){
    const sec=.065*i
    const x=l+v.x*sec*k,y=Y(a.y+v.y*sec-s.gravity*sec*sec*.5),r=3.3-.13*i
    oval(x,y,r+.9,r+.9,darkSky(m)?'#0b264ab5':'#fffef7a6')
    oval(x,y,r,r,(darkSky(m)?'rgba(255,246,200,':'rgba(8,48,70,')+(.99-i*.032)+')')
    if(Math.abs(i%5-pulse)<.52)oval(x,y,r*.77,r*.77,'#ffb53d')
   }
   if(m.q>.42)for(let j=0;j<4;j++){
    const f=(t*1.75+j*.25)%1,x=l+(j%2?1:-1)*k*(1.4+.54*f)
    star(x,sy-k*(.24+f*.94),(m.q-.42)*8*d*Math.sin(Math.PI*f),j<2?'#ffae21':paper)
   }
  }
 }
 function landscape(m,look,override){
  const n=override==null?(look?m.level:m.view):override
  const at=look?m.lookAt:m.eventAt
  const elapsed=at==null?Infinity:m.time-at
  const drawScene=()=>scenery(n,m,look,elapsed)
  if(!earth||!earth.active){drawScene();return}
  if(n>100)drawScene()
  const ok=earth.draw(c,W,H,n,look)
  if(!ok&&n<=100)drawScene()
 }
 function attribution(n){
  if(!earth||!earth.active)return
  if(earth.visible){
   const y=by-55
   box(mid-123,y-12,246,23,11,'#102a3eeb')
   const credit={street:'OpenFreeMap · © OSM',sat:'© EOX 2016',hd:'星图云',mixed:'© OSM · EOX'}
   label('图宽约 '+earth.width+'  ·  '+credit[earth.mode],mid,y,11,paper)
  }else if(n<=100){
   const text=earth.failed?'影像不可用 · 当前为插画':'地图加载中 · 当前为插画'
   box(mid-99,by-64,198,25,12,ink)
   label(text,mid,by-51,12,paper)
  }
 }
 function background(m,rail){
  const s=m.s,n=s.score
  landscape(m,false)
  c.fillStyle=m.view>61?'#061c3e18':'#fffbee1a';c.fillRect(0,0,W,H)
  foundation(m,Y(0),s.half*k,rail-.28*k)
  for(let j=0;j<21;j++)line(ox,lip-3.82*k+j*k*.19,ox,lip-3.75*k+j*k*.19,'#41939370',1.6)
  if(!m.base&&m.previous&&n<=m.previous){
   const y=Y(m.previous*s.h)
   if(y>top+24&&y<by-35){
    for(let x=W*.28;x<W;x+=8)line(x,y,x+3,y,'#ca5539',1.8)
    const width=60*d
    box(W*.28-width-3,y-12*d,width,21*d,7,'#fff9e5')
    label('纪录 '+m.previous,W*.28-3-width/2,y-d,Math.round(12*d),'#b7472b')
   }
  }
 }
 // The checkpoint and its saved bricks scroll through a fixed lift shoe.
 // Keep the visible courses the same height as the live physics bricks.
 function foundation(m,y,w,edge){
  if(y>=edge)return
  const row=m.s.h*k,left=ox-w,width=w*2
  const deck=y+.31*k,count=Math.min(m.base,Math.max(0,Math.ceil((edge-deck)/row)))
  const foot=deck+row*count
  c.save();c.beginPath();c.moveTo(left-12,y);c.lineTo(ox+w+12,y)
  c.lineTo(ox+w+12,edge);c.lineTo(left-12,edge);c.closePath();c.clip()
  if(foot<edge){
   box(left+2,foot,width-4,edge-foot+3,2,'#20495c')
   box(left+5,foot,width-16,edge-foot+3,2,'#326d82')
   line(left+7,foot,left+7,edge,'#5c9ba7',2)
   for(let i=0;foot+(i+.9)*k*.75<edge;i++){
    const h=foot+(i+.4)*k*.75
    for(const dx of [-.41,.02])box(ox+dx*k,h,k*.31,k*.28,2,i%4===1?'#ffe5a0':'#a5e5dc')
   }
  }
  for(let i=0;i<count;i++){
   const h=deck+row*i,[col,shade]=palette[(m.base-i-1)%palette.length]
   box(left,h,width,row+.7,3,ink)
   box(left+1.5,h+1,width-3,row-2,3,shade)
   box(left+1.5,h+1,width-3,row-5,3,col)
   box(left+1,h+1,width-2,row-2,3,'#14385a39')
   line(left+7,h+3,ox+w-8,h+3,'#ffffff85',1.6)
   for(const sign of [-1,1])oval(ox+sign*(w-6),h+row*.48,1.6,1.6,ink)
  }
  if(count&&foot<edge)box(left-4,foot-2,width+8,6,3,ink)
  box(left-1,y,width+2,.34*k,4,ink)
  box(left+1,y,width-2,.17*k,2,'#fff0a2')
  c.restore()
 }
 function liftShoe(rail){
  const y=rail-.07*k
  box(ox-1.01*k,y-.23*k,2.02*k,.34*k,3,ink)
  box(ox-.89*k,y-.16*k,1.78*k,.13*k,2,'#548897')
  box(ox-1.33*k,y,2.66*k,.41*k,4,ink)
  box(ox-.81*k,y+.09*k,1.62*k,.18*k,2,'#417283')
  line(ox-.65*k,y+.13*k,ox+.65*k,y+.13*k,'#92d9cf',1.5)
  for(const side of [-1,1])oval(ox+side*1.07*k,y+.19*k,.066*k,.066*k,'#ffd577')
 }
 const buttons=[]
 function button(key,text,x,y,w,h,bg=paper,fg=ink,fs=14){
  if(bg)box(x-w/2,y-h/2,w,h,h/2,bg)
  label(text,x,y,fs,fg)
  buttons.push({key,x,y,w,h})
 }
 function hit(x,y){
  for(let i=buttons.length-1;i>=0;i--){
   const b=buttons[i]
   if(Math.abs(x-b.x)<=b.w/2+2&&Math.abs(y-b.y)<=b.h/2+3)return b.key
  }
  return ''
 }
 const mid=W*.5,cy=(safe+H-bottom)/2,card=Math.min(W-26,320)
 // Fit the whole row to the left of the native WeChat capsule, including
 // hit padding. The web preview and older clients can lack its rectangle.
 const capsule=menu&&menu.left>W/2&&menu.left<W&&menu.height>0&&Number.isFinite(menu.top)
 const sy=capsule?Math.max(safe+17,menu.top+menu.height/2):safe+24
 const cardBottom=sy+65+89*d
 const scenery=require('./scenery')(c,W,H,orbits,{width:W,cardBottom,top:sy+117,bottom:lip-3.22*k})
 const navScale=Math.min(1,((capsule?menu.left:W-98)-18)/240)
 const navX=x=>10+x*navScale
 function navigation(m,look){
  const soundX=navX(18)
  button('mute','',soundX,sy,36*navScale,32)
  for(let i=0;i<4;i++){
   const amp=m.muted?2:[4,8,6,3][i],x=soundX-7.5+i*5
   line(x,sy-amp,x,sy+amp,ink,2.6)
  }
  if(m.muted)line(soundX-9,sy-9,soundX+9,sy+9,ink,2)
  const size=14*Math.min(1,navScale+.07)
  button('origin',(earth&&earth.active?'地图':cities[m.city][0])+' ▾',navX(76),sy,68*navScale,32,paper,ink,size)
  button('route','旅程',navX(142),sy,52*navScale,32,paper,ink,size)
  if(look)button('look','看风景',navX(207),sy,66*navScale,32,paper,ink,size)
 }
 const dark='#173749',soft='#e1f1e9'
 function board(h,offset=0){
  c.fillStyle='#092b45a8';c.fillRect(0,0,W,H)
  box(mid-card/2,cy-h/2+offset,card,h,23,paper)
 }
 function modal(m){
  const n=m.level,name=cities[m.city][0]
  if(m.panel==='starMap'){
   const page=m.mapPage,chapter=discoveries.chapters[page],nodes=chapter.nodes
   const found=discoveries.progress(m.farthest,page),selected=nodes[m.mapSelection]
   c.fillStyle='#0b2240';c.fillRect(0,0,W,H)
   board(392)
   label('我的星图',mid,cy-168,20)
   discoveries.chapters.forEach((ch,i)=>button(i?'mapSecond':'mapFirst',ch.name,
    mid+(i-.5)*(card-34)/2,cy-128,(card-42)/2,33,page===i?teal:soft,page===i?paper:ink))
   const w=card-28
   box(mid-w/2,cy-101,w,105,15,'#102944')
   for(let i=0;i<38;i++)oval(mid-w*.46+(i*43%101)*w*.009,cy-94+(i*61%87),.8,.8,'#afd4f46f')
   const points=nodes.map((node,i)=>[mid+w*(i-1.5)/4,cy+[-54,-79,-45,-68][i]])
   for(let i=0;i<points.length;i++){
    const [x,y]=points[i]
    if(i)line(...points[i-1],x,y,i<found?'#ffd780':'#4b6986',1.5)
   }
   nodes.forEach((node,i)=>{
    const [x,y]=points[i],active=i===m.mapSelection,lit=i<found
    if(active)oval(x,y,19,19,'#ffd66b47')
    oval(x,y,11,11,lit?'#ffda86':'#294864')
    star(x,y,7,lit?'#9b4915':'#8aa2be')
    label(lit?node.name:'未发现',x,y+23,11,active?'#ffdc88':'#e4f2ff')
    if(lit)buttons.push({key:'mapNode'+i,x,y:y+6,w:w/4-5,h:45})
    button('mapNode'+i,node.at+' 块',x,cy+53,w/4-5,34,active?teal:lit?soft:'#eeeedd',active?paper:lit?ink:'#69747b',12)
   })
   const status=m.farthest>=chapter.end?'航迹完成':found===4?'终点 · 第 '+chapter.end+' 块':'已发现'
   label(status+'  '+found+'/4',mid,cy+21,13,teal)
   label(selected?selected.hint:'到达第 '+nodes[0].at+' 块，点亮第一颗星',mid,cy+90,13,ink)
   if(selected)button('replayNode','重看'+selected.name,mid,cy+128,card-72,38,teal,paper,15)
   button('backRoute','返回旅程',mid,cy+(selected?169:141),146,32)
   return
  }
  if(m.panel==='skyReplay'){
   const node=discoveries.chapters[m.mapPage].nodes[m.mapSelection]
   const view={...m,level:node.at,view:node.at,discoveryAt:m.lookAt,discoveryStep:node.at}
   landscape(view,true)
   events(view,true,0,false)
   box(mid-123,sy+18,246,66,22,dark)
   label(node.name+' · '+node.at+' 块',mid,sy+39,17,paper)
   label(node.hint,mid,sy+64,13,'#bcdeef')
   button('replayNode','再看一次',mid,by-55,120,34,dark,paper,14)
   button('returnMap','返回星图',mid,by,174,45,paper,dark,16)
   return
  }
  if(m.panel==='originLook'){
   landscape(m,true,0)
   attribution(0)
   box(mid-115,sy+18,230,63,20,dark)
   label('出发地 · '+(earth&&earth.visible?earth.label:cities[m.city][0]),mid,sy+38,17,paper)
   label('旅程停在第 '+m.level+' 块',mid,sy+61,13,milk)
   button('backLook','返回当前风景',mid,by,182,47,paper,dark,16)
   return
  }
  if(m.panel==='look'){
   landscape(m,true)
   events(m,true,0,earth&&earth.visible)
   attribution(n)
   const real=earth&&earth.visible,visit=encounterAt(n)
   button('close',m.s.phase==='end'?'返回结算':'返回塔顶  ↑',mid,by,172,47,paper,dark,16)
   box(mid-121,sy+18,242,n<=100?91:66,23,dark)
   const crossing=discoveries.crossing(n)
   label(real?earth.label+' · 看风景':crossing?crossing.name:n>107?m.stageName:name+'  ·  '+(visit?visit.name:stop(n)[2]),mid,sy+38,17,paper)
   const source=real?({street:'街区示意',mixed:'街区与卫星',hd:'星图云影像',sat:'历史影像'})[earth.mode]:n>107?'幻想星海':'主题插画'
   label('第 '+n+' 块  ·  '+height(n)+'  /  '+source,mid,sy+64,13*d,'#bae7e9')
   if(n<=100)label('理想球面 · 地平线约 '+horizon(n)+' 公里',mid,sy+87,12,'#ffe59b')
   button('originLook','回看起点',mid,by-32,110,29,dark,milk,13)
   if(!earth||!earth.active||n>107){
    box(mid-89,by-85,178,33,16,'#16364ce8')
    label(n>=1000&&m.planet?planetName(m.planet):n>=115?'那颗蓝星，是家':n>=10?'你从这里出发':'街角的灯，还亮着',mid,by-68,15,milk)
   }
   return
  }
  if(m.panel==='origin'){
   board(386)
   label('选择出发地',mid,cy-159,21)
   label(require('./weather-config').endpoint?'选城发送城市名 · Open-Meteo.com':'原创城市插画 · 江湾为虚构样城',mid,cy-130,13,teal)
   const dx=card*.22
   cities.forEach(([title],i)=>{
    const cur=i===m.city,rec=i===m.suggestion&&!!i
    button('city'+i,title+(rec?' · 附近':cur?' · 当前':''),mid+(i%2?dx:-dx),cy-88+44*Math.floor(i/2),
     card*.4,35,rec?'#ffdc89':cur?teal:soft,cur&&!rec?milk:ink)
   })
   const on=earth&&earth.active
   label(m.notice||(on?'选择城市将退出地图模式':'手动选择即可，不影响旅程进度'),mid,cy+84,Math.min(13,(card-18)/Math.max(1,m.notice.length)),teal)
   if(on&&earth.failed){
    button('retry','重新加载地图',mid-dx,cy+123,card*.4,40,dark,milk,13)
    button('off','改用插画',mid+dx,cy+123,card*.4,40,teal,milk,13)
   }else if(on)button('off','关闭地图并清除位置',mid,cy+123,card-42,40,dark,milk)
   else if(m.locationDenied&&m.canOpenSetting&&!m.pending){
    button('setting','打开位置权限设置',mid-dx,cy+123,card*.4,40,dark,milk,13)
    button('demo','上海示例',mid+dx,cy+123,card*.4,40,teal,milk)
   }
   else if(earth&&!m.pending){
    button('demo','上海示例',mid-dx,cy+123,card*.4,40,teal,milk)
    button('consent','开启附近街区',mid+dx,cy+123,card*.4,40,dark,milk,13)
   }
   else if(m.canLocate&&!m.pending)button('consent','用所在城市推荐',mid,cy+123,card-42,40,dark,milk)
   else if(m.pending)label('等待授权…',mid,cy+123,13,teal)
   else label('当前设备支持手动选城',mid,cy+123,13,ink)
   button('close','返回',mid,cy+166,120,31)
  }else if(m.panel==='consent'){
   if(earth){
    board(376)
    label('从附近出发',mid,cy-151,21)
    const lines=['只获取一次位置，不跟踪、不写入存档。','OpenFreeMap、EOX 可见区域和 IP。','近景为地图示意，远景为历史影像。','可随时关闭，或选择插画继续游戏。']
    lines.forEach((s,i)=>label(s,mid,cy-108+i*25,12,ink,false))
    label('OpenFreeMap · © OpenMapTiles · © OSM',mid,cy-10,11,teal)
    label('EOxCloudless · cloudless.eox.at',mid,cy+6,11,teal)
    label('EOX IT Services GmbH · CC BY 4.0',mid,cy+23,11,teal)
    label('Contains modified Copernicus Sentinel',mid,cy+42,11,teal)
    label('data 2016 & 2017',mid,cy+57,11,teal)
    button('locate','同意并加载附近影像',mid,cy+97,card-46,46,teal,milk,16)
    button('origin','返回',mid,cy+149,145,34)
    return
   }
   board(290)
   label('推荐附近的城市主题',mid,cy-108,19)
   ;['仅在你点击同意后获取一次模糊位置。','本机匹配附近约 36 公里内的城市中心，','只保存选中的主题，不保存或分享坐标。','也可以直接手选，不影响游戏。'].forEach((s,i)=>label(s,mid,cy-64+i*26,12,ink,false))
   button('locate','同意并定位',mid,cy+62,card-50,43,teal,milk,16)
   button('origin','手动选择',mid,cy+111,136,32)
  }else{
   const saved=station(m.farthest)
   board(384)
   label('我的旅程',mid,cy-161,21)
   label('最远 '+m.farthest+' 块  ·  '+height(m.farthest),mid,cy-128,17,teal)
   label('地面起步纪录    '+m.best+' 块  /  '+m.high+' 分',mid,cy-100,13)
   label('单局最高分（含复活）    '+m.runHigh+' 分',mid,cy-78,13)
   box(mid-card/2+17,cy-58,card-34,58,13,soft)
   label('本局累计 '+m.built+' 块   ·   剩 '+m.revives+' 次复活',mid,cy-40,14,teal)
   label(m.goal?'累计 5、20 块各得一颗心':'本局两颗心已全部领到',mid,cy-17,12,ink,false)
   button('starMap','我的星图 · 已发现 '+discoveries.count(m.farthest)+'/'+discoveries.nodes.length,mid,cy+17,card-52,28,soft,teal,13)
   if(saved)button('resume','从 '+saved+' 块出发',mid,cy+54,card-52,40,teal,milk,16)
   button('again','从地面重开 · 清分',mid,cy+(saved?103:76),card-52,40,saved?soft:teal,saved?ink:milk,16)
   if(m.canVibrate)button('haptics',m.haptics?'震动 · 开':'震动 · 关',mid-61,cy+151,104,34,soft,teal,14)
   button('close','返回',mid+(m.canVibrate?61:0),cy+151,104,34)
  }
 }
 function tutorial(m){
  const {start,end}=m.guide
  const y=sy+95+26*d,span=226*d,x=mid-span/2
  box(x-12*d,y-11*d,span+24*d,22*d,11*d,dark)
  line(x,y,x+span,y,'#5a7785',5*d)
  if(m.q>0)line(x,y,x+span*m.q,y,'#ffb844',5*d)
  box(x+span*start,y-7*d,span*(end-start),14*d,5*d,'#31ce8e')
  const dot=x+span*m.q
  oval(dot,y,6.7*d,6.7*d,ink)
  oval(dot,y,5*d,5*d,paper)
 }
 function hud(m){
  const s=m.s,n=m.level,ready=s.phase==='ready',done=s.phase==='end',fall=s.phase==='fall'
  const fg=darkSky(m)?paper:ink
  const to=nextStation(n)
  if(done){
   const route=n>=3
   const offerAd=route&&m.pts>0&&!m.revives&&m.canWatchAd&&!m.adUsed
   const from=station(n),goal=destination(n,m.farthest),left=goal.at-n
   const advice=/左|小/.test(s.reason)?'下次晚一点松':/右|过头/.test(s.reason)?'下次早一点松':'下一块尽量对准塔心'
   const canRevive=m.revives>0
   board(offerAd?374:352,offerAd?-5:-16)
   label(s.reason+' · '+advice,mid,cy-164,14,teal)
   label(n?'第 '+n+' 块':'从地面出发',mid,cy-128,29)
   label(height(n)+'  ·  '+(earth&&earth.visible?'地图俯瞰':stop(n)[2]),mid,cy-99,14,teal)
   const close=left<=2&&s.score>0
   box(mid-card/2+18,cy-80,card-36,65,15,close?'#ffebc1':soft)
   const title=close?'刚才离'+goal.name+'只差 '+left+' 块':'下一站 · '+goal.name
   label(title,mid,cy-60,Math.min(17,(card-46)/title.length),close?'#a3472c':ink)
   label((from?'从第 '+from+' 块继续':'从地面出发')+'，还要搭 '+(goal.at-from)+' 块',mid,cy-34,14,ink,false)
   label('本局 '+m.pts+' 分    累计 '+m.built+' 块    连搭 '+s.score+' 块',mid,cy+4,13)
   const warning=m.unsaved?'存档失败，退出后可能丢失进度':''
   if(offerAd){
    label(m.adNotice||warning||'视频复活保留累计，连搭归零',mid,cy+26,13,'#a3472c')
    button(m.adPending?'cancelAd':'adRevive',m.adPending?'取消加载':'看完视频 · 保留 '+m.pts+' 分',mid,cy+65,card-42,43,orange,milk,16)
    button('restart','免费重开 · 清分',mid-card*.21,cy+113,card*.4,35,soft,ink,13)
    button('again','从地面重来',mid+card*.21,cy+113,card*.4,35,soft)
    button('look','看风景',mid,cy+151,112,28,soft,ink,13)
    return
   }
   const note=canRevive?'剩 '+m.revives+' 颗心 · 复活保留累计，连搭归零':m.pts?'开新局清空分数和奖励进度':''
   label(warning||note,mid,cy+27,13,'#a3472c')
   const primary=canRevive?'用 1 颗心 · 保留 '+m.pts+' 分':route?'从 '+from+' 块开新局':'从地面再来'
   button(canRevive?'revive':route?'restart':'again',primary,mid,cy+71,card-42,46,orange,milk,17)
   button(route?'again':'origin',route?'从地面重来':'选择出发地',mid-card*.21,cy+126,card*.4,37,soft)
   button(n>=3?'look':'route',n>=3?'看风景':'我的旅程',mid+card*.21,cy+126,card*.4,37,soft)
   return
  }
  navigation(m,n>=3&&ready&&!m.hold)
  label(String(n),mid,sy+43,Math.min(40,128/String(n).length)*d,fg)
  label(height(n),mid-100*d,sy+44,15*d,fg)
  coin(mid+64*d,sy+43,9*d);label(m.pts+' 分',mid+111*d,sy+44,14*d,fg)
  const arriving=m.stageFxUntil>m.time
  const visit=encounterAt(n),guide=m.guide&&n<3&&ready
  let sceneTitle=n>=120&&n<680?'太阳系 · '+m.stageName:m.stageName
  if(visit&&visit.at!==3&&visit.at!==10){
   if(m.eventAt!=null&&m.time-m.eventAt<3.85)sceneTitle=visit.name
   else if(earth&&earth.visible)sceneTitle=n<=10?mapStop(n)[2]:'地图俯瞰'
   else sceneTitle=stop(n)[2]
  }
  if(guide)sceneTitle=n?'再搭 '+(3-n)+' 块 · 气球小猫':'人间起点 · 第 3 块遇见小猫'
  const delta=s.center(),offer=s.starX()!==null
  const busy=m.until>m.time
  let hint=busy?m.msg:''
  if(ready&&!m.hold&&!guide){
   const goal=destination(n,m.farthest),left=goal.at-n
   const target='再搭 '+left+' 块 · '+goal.name
   // A quick player may start the next throw before the reward fades.
   if(busy&&left<=2)sceneTitle=target
   if(!busy){
    if(m.intro&&m.reviveAt!=null&&m.time-m.reviveAt<1.25)hint='复活成功 · 已保留 '+m.pts+' 分'
    else if(Math.abs(delta)>.27)hint=delta<0?'重心偏左':'重心偏右'
    else if(!s.score||left<=2)hint=target
    else if(s.score<4)hint=s.shot.d>s.shot.old?'远了，多压一点':'近了，轻一点'
    else hint=offer&&n>=30?'对准星星可加分':target
   }
  }
  if(!arriving)label(sceneTitle,mid,sy+69,13*d,fg)
  if(m.hold&&!busy)hint=m.q>=1?'蓄力已满':n<6?'看准弧线，松手弹出':''
  if(guide){
   if(m.hold||m.until<=m.time){
    const {start,end}=m.guide
    hint=m.q<start?'白点进绿区时松手':m.q<=end?'松手！':'已过绿区'
   }
   tutorial(m)
  }
  if(m.unsaved)hint='暂时无法存档'
  if(!arriving&&!fall){
   const reward=m.gift&&m.until>m.time&&hint===m.chainTitle
   if(reward){
    box(mid-107*d,sy+95-16*d,214*d,32*d,16*d,'#13354df5')
    heart(mid-85*d,sy+95,10*d)
   }
   label(hint,mid+(reward?9*d:0),sy+95,15*d,reward?'#ffdf82':fg)
   const discoveryAge=m.discoveryAt==null?Infinity:m.time-m.discoveryAt
   const discovery=discoveries.at(m.discoveryStep)
   if(discovery&&discoveryAge>=0&&discoveryAge<1.65&&!m.hold){
    const y=sy+95+(reward?29:24)*d
    box(mid-87*d,y-11*d,174*d,22*d,11*d,'#13354df5')
    label('星图点亮 · '+discovery.name,mid,y,13*d,'#ffe29b')
   }
  }
  // Keep the full play field touchable. Reserve the bottom for progress.
  const push=m.hold?.48+.52*m.q:s.phase==='snap'?(1-s.age/9)*(.48+.52*m.q):0
  const recoil=s.phase==='air'&&s.age<38?Math.sin(s.age*.22)*Math.exp(-s.age*.08):0
  const w=Math.min(242,W*.68)*(1+.052*push-.034*recoil),y=by+5*push-6*recoil
  box(mid-w*.5,by-21,w,51,25,ready?'#b6442a':ink)
  box(mid-w*.5,y-26,w,51,25,ready?orange:'#477586')
  if(m.hold&&!guide){
   const span=w-42
   box(mid-span/2,y+13,span,4,2,'#b44029a8')
   if(m.q>0)box(mid-span/2,y+13,span*m.q,4,2,'#ffe78c')
   oval(mid+span*(m.q-.5),y+15,3.2,3.2,paper)
  }
  label(m.hold?'松手弹出':ready?'按住蓄力':fall?'失衡了':s.impact?'稳住…':'接住它！',mid,y,19,paper)
  const status=m.goal?'再搭 '+(m.goal-m.built)+' 块得复活':'存档点 · '+to+' 块'
  const size=Math.min(12,W/28)
  heart(mid-117*d,by+40,9*d)
  label('× '+m.revives,mid-94*d,by+40,size,ink)
  label(status,mid,by+40,size,teal)
  label('连搭 '+s.score,mid+106*d,by+40,size,ink)
 }
 function fx(m){
  if(m.panel)return
  const life=m.reviveAt==null?2:m.time-m.reviveAt
  if(life<1.05&&m.s.phase==='ready'&&!m.hold){
   c.save();c.globalAlpha=Math.min(1,(1.05-life)*3)
   const x=ox,y=Y(0)-62-life*45
   for(let i=0;i<8;i++){
    const a=i*Math.PI/4,r=(14+life*32)*d
    star(x+Math.cos(a)*r,y+Math.sin(a)*r,4*d,'#ffd342')
   }
   heart(x,y,(13+7*Math.sin(life*3))*d);c.restore()
  }
  if(m.stageFxUntil>m.time){
   const t=m.time-m.stageFxAt,fade=Math.min(1,(m.stageFxUntil-m.time)/.28)
   const y=sy+65+(47-13*Math.exp(-12*t))*d
   c.save();c.globalAlpha=fade
   box(mid-125*d,y-41*d,250*d,84*d,22*d,'#13354df5')
   box(mid-42*d,y-42*d,84*d,4*d,2*d,'#ffcd61')
   for(let i=0;i<12;i++){
    const x=(125+(i%3)*9+13*Math.sin(t*4+i))*d
    star(mid+(i%2?x:-x),y+(i%6-2.5)*13*d,(4+2*Math.cos(i+t*6))*d,i%3?'#ffbe3a':paper)
   }
   label('抵达 · '+m.stageName,mid,y-21*d,20*d,'#ffdf82')
   const finished=m.routeAt!=null&&m.time-m.routeAt<2.2
   const third=m.discoveryStep===260&&m.discoveryAt===m.stageFxAt
   const chapter=finished&&discoveries.chapters.find(ch=>ch.end===m.level)
   label(chapter?chapter.name+' · 航迹完成 4/4':third?'星图点亮 · 小行星带 3/4':m.stageWelcome,mid,y+3*d,14*d,paper)
   label(m.chainTitle||'第 '+m.level+' 块 · 已到站',mid,y+25*d,13*d,m.gift?'#ffcf9d':'#9aead9')
   c.restore()
   if(finished&&!m.hold){
    const f=Math.min(1,Math.max(0,(t-1.4)/.54)),u=f*f*(3-2*f)
    let prev
    c.save();c.globalAlpha=1-u*u
    for(let i=0;i<4;i++){
     const v=Math.min(1,Math.max(0,(t-.16-i*.17)/.22))
     if(!v)break
     const x=(mid+(i-1.5)*48*d)*(1-u)+navX(142)*u
     const py=(y+[71,57,78,61][i]*d)*(1-u)+sy*u
     if(prev)line(prev.x,prev.py,prev.x+v*(x-prev.x),prev.py+v*(py-prev.py),'#ffe594',2*d)
     oval(x,py,11*v*d,11*v*d,'#f9bd4c40')
     star(x,py,(7+4*Math.sin(Math.PI*v))*d*v,'#ffdb6e')
     oval(x,py,2*v*d,2*v*d,paper)
     prev={x,py}
    }
    c.restore()
   }
  }
  if(m.s.phase==='fall'){
   const collapse=m.s.reason==='塔倒了',t=m.time-m.fallAt
   const x=mid+(collapse?Math.sin(t*76)*6*d*Math.exp(-6*t):0)
   c.save()
   if(collapse){c.globalAlpha=.32*Math.exp(-5*t);c.fillStyle='#ab2034';c.fillRect(0,0,W,H)}
   c.globalAlpha=Math.min(1,Math.max(0,(1.08-t)/.2))
   box(x-86*d,sy+106-23*d,172*d,46*d,21*d,collapse?'#61273a':'#173749eb')
   label(m.s.reason,x,sy+106,22*d,collapse?'#ffb790':paper)
   c.restore()
  }
 }
 function draw(m){
  spaceView=m.view
  buttons.length=0
  if(m.panel==='look'||m.panel==='originLook'||m.panel==='starMap'||m.panel==='skyReplay'){modal(m);return}
  const {s,time:t,hold}=m,n=s.score,ready=s.phase==='ready',done=s.phase==='end',fall=s.phase==='fall'
  cam=m.cam;dy=m.shake*k*Math.sin(t*84)
  // Both supports stay level as the camera catches up to a new landing.
  const rail=lip+(s.launchOffset+1.87)*k+dy
  background(m,rail)
  events(m,false,cardBottom,earth&&earth.visible)
  spring(m,rail)
  if(s.phase==='air'&&!s.impact)m.trail.forEach((p,i)=>oval(X(p.x),Y(p.y),.16*i,.16*i,'#fffdf1cc'))
  c.save();c.beginPath();c.moveTo(0,0);c.lineTo(W,0);c.lineTo(W,rail);c.lineTo(0,rail);c.closePath();c.clip()
  for(const p of s.pieces){
   const pos=p.b.translation(),y=Y(pos.y)
   if(y>rail+2*k)continue
   const flying=p===s.active&&s.phase==='air'&&!s.impact
   const squash=flying?-.6*Math.sin(Math.PI*Math.min(1,s.age/30)):0
   brick(X(pos.x),y,p.w,s.angle(p),m.base+p.level,p===s.active,p.star,squash)
  }
  c.restore()
  liftShoe(rail)
  const offset=s.center()
  if(!done&&!fall){
   const y=Y(s.top())
   if(s.impact&&m.hitAt!=null){
    const pos=s.active.b.translation()
    ripple(X(pos.x),Y(pos.y-s.h/2),(t-m.hitAt)/.22,k*2.35)
   }
   if(n){
    const x=X(offset),col=Math.abs(offset)>.36?'#cf4627':m.view>68?paper:ink
    line(x,y+7,x,Math.min(Y(0)+8,y+3*k),'#ffffe7be',1.7)
    poly([x,y+2,x-5,y-6,x+5,y-6],col)
   }
   if(s.starX()!==null&&!s.impact){
    const x=X(s.starX()),cy=y-14*d
    oval(x,cy,15*d,15*d,'#fff8bf94')
    coin(x,cy,(11+Math.sin(t*6))*d)
   }
   if(!n&&ready&&!hold){
    if(m.previous||darkSky(m)||m.view>45||(earth&&earth.visible))box(ox-40*d,y-48*d,80*d,26*d,12*d,paper)
    label('落在这里',ox,y-34*d,14*d,ink)
    poly([ox-6,y-20*d,ox+6,y-20*d,ox,y-12*d],m.view>70?milk:teal)
   }
   if(m.burst&&m.since<.52){
    const a=m.burst,u=m.since/.52
    c.globalAlpha=1-u
    for(let i=0;i<10;i++){
     const rad=i*.628,r=k*(.63+u*1.5)
     star(X(a.x)+Math.cos(rad)*r,Y(a.y)+r*Math.sin(rad)-u*15,(a.perfect||a.star?6:3)*d,i%2?'#ff9e25':paper)
    }
    c.globalAlpha=1
   }
  }
  box(0,by+14,W,H-by,1,paper)
  if(!done&&!m.panel)attribution(m.level)
  hud(m)
  fx(m)
  if(m.panel){buttons.length=0;modal(m)}
 }
 return {draw,hit}
}
