const {cities,height,horizon,station,stop,nextStation}=require('./journey')
const art=require('./art')
module.exports=({ctx:c,W,H,safe,bottom,earth})=>{
 const {label,oval,line,milk,box,poly,star}=art(c)
 const ink='#16364c',paper='#fffef2',orange='#fc643c',teal='#067d7a'
 const by=H-bottom-53,top=safe+113,d=Math.min(1,W/380,H/730)
 const k=Math.min(W/10.9,(by-top-37)/10.48),ox=W*.711,lip=top+.475*(by-top-37)
 let cam=0,dy=0
 const X=x=>ox+x*k,Y=y=>lip+(cam-y)*k+dy
 const palette=[['#ff8972','#c54a43'],['#ffb760','#d67533'],['#55d2bf','#218c90'],['#71b8fc','#416ace'],['#a994fa','#7356ca']]
 const scenery=require('./scenery')(c,W,H)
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
 function brick(x,y,w,a,idx,lit,win){
  const width=w*k,h=.59*k
  c.save();c.translate(x,y);c.rotate(-a)
  const [col,dark]=lit?['#ffca39','#ed8127']:win?['#ffe468','#eda021']:palette[idx%5]
  box(-width/2,-h/2,width,h,5,ink)
  box(-width/2+1.4,-h/2+1.4,width-2.8,h-2.8,4,dark)
  box(-width/2+1.4,-h/2+1.4,width-2.8,h-5.5,3,col)
  line(5-width/2,3-h/2,width/2-5,3-h/2,'#ffffffa8',1.5)
  if(lit){
   for(let j of [-1,1]){
    oval(j*6*d,-1,1.8*d,2.6*d,ink)
    oval(j*11*d,1,2.35*d,1.25*d,'#fb8853')
   }
   c.beginPath();c.arc(0,-.7,2.35*d,.15,Math.PI-.15);c.strokeStyle=ink;c.lineWidth=1.4;c.stroke()
  }else if(win)coin(0,-1,Math.min(7,h*.39))
  else {for(let j of [-1,1])oval(j*(width/2-7),-1,1.55,1.55,'#ffffffa6')}
  c.restore()
 }
 function spring(m){
  const s=m.s,a=s.shot,t=m.time
  const u=m.hold?1:Math.min(1,m.since/.22),load=1-(1-u)**3
  const start=1-Math.min(1,s.age/9)
  const q=m.hold?m.q:s.phase==='snap'?m.q*start:0
  const l=X(-a.old+(a.old-a.d)*load)
  const bounce=s.phase==='air'?Math.sin(s.age*.5)*Math.exp(-s.age*.074)*.19:0
  const sy=Y(a.y)+k*(.29+q*.97+bounce),base=Y(a.y)+k*1.87
  box(10,base+3,ox-1.75*k-10,8,4,'#528c94')
  line(14,base+5,ox-1.8*k,base+5,'#acdfdc',2)
  box(l-.97*k,base-.07*k,1.94*k,.41*k,4,ink)
  box(l-.83*k,base,1.66*k,.16*k,2,'#518599')
  const r=k*.46
  line(l,base,l,sy,ink,k*.17);line(l-1.5,base,l-1.5,sy,'#8bc4c8',k*.073)
  for(let i=0;i<5;i++){
   const gap=(base-sy-5)/5,y=sy+5+i*gap
   line(l-r,y,l+r,y+gap*.58,ink,6*d)
   line(l-r,y,l+r,y+gap*.58,q>.8?orange:'#ffb721',3.6*d)
   line(l-r,y,l-.15*k,y+gap*.14,paper,1.4*d)
  }
  box(l-1.06*k,sy-1,k*2.12,9*d,4,ink)
  box(l-k,sy,k*2,5*d,3,orange)
  if(s.phase==='ready'||s.phase==='snap'){
   c.globalAlpha=.2+.8*load
   brick(l-(1-load)*k*1.78,sy-.295*k,a.w,0,0,true)
   c.globalAlpha=1
  }
  if(s.phase==='ready'&&m.hold){
   const v=s.velocity(m.q,a.w)
   for(let i=1;i<=(s.score<3?16:10);i++){
    const sec=.065*i
    oval(l+v.x*sec*k,Y(a.y+v.y*sec-s.gravity*sec*sec*.5),3.3-.13*i,3.3-.13*i,(m.view>60?'rgba(255,246,200,':'rgba(8,48,70,')+(.99-i*.032)+')')
   }
  }
 }
 function landscape(m,look){
  const n=look?m.level:m.view
  if(!earth||!earth.active){scenery(n,m.time,m.city,look,m.atmosphere);return}
  if(n>100)scenery(n,m.time,m.city,look,m.atmosphere)
  const ok=earth.draw(c,W,H,n,look)
  if(!ok&&n<=100)scenery(n,m.time,m.city,look,m.atmosphere)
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
 function background(m){
  const s=m.s,n=s.score
  landscape(m,false)
  c.fillStyle=m.view>61?'#061c3e18':'#fffbee1a';c.fillRect(0,0,W,H)
  const base=Y(0),w=s.half*k
  if(base<by+25){
   box(ox-w+2,base+3,w*2-4,k*5.05,5,'#245465')
   box(ox-w+5,base+5,w*2-18,k*5,4,'#36738a')
   for(let j=0;j<6;j++)box(ox-w+12,base+(.55+j*.71)*k,w*.76,k*.33,2,'#a5e5dc')
   box(ox-w-1,base,w*2+2,12,4,ink)
   box(ox-w+1,base,w*2-2,5,2,'#fff0a2')
   box(ox-1.33*k,base+4.77*k,2.66*k,.41*k,5,ink)
  }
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
 const mid=W*.5,sy=safe+24,cy=(safe+H-bottom)/2,card=Math.min(W-26,320)
 const dark='#173749',soft='#e1f1e9'
 function board(h){
  c.fillStyle='#092b45a8';c.fillRect(0,0,W,H)
  box(mid-card/2,cy-h/2,card,h,23,paper)
 }
 function modal(m){
  const n=m.level,name=cities[m.city][0]
  if(m.panel==='look'){
   landscape(m,true)
   attribution(n)
   const real=earth&&earth.visible
   button('close','返回塔顶  ↑',mid,by,172,47,paper,dark,16)
   box(mid-121,sy+18,242,n<=100?91:66,23,dark)
   label(real?earth.label+' · 回望':name+'  ·  '+stop(n)[2],mid,sy+38,17,paper)
   label('第 '+n+' 块     '+height(n)+(real?'  /  '+({street:'街区示意',mixed:'街区与卫星',hd:'星图云影像',sat:'历史影像'})[earth.mode]:'    /    主题插画'),mid,sy+64,13,'#bae7e9')
   if(n<=100)label('理想球面 · 地平线约 '+horizon(n)+' 公里',mid,sy+87,12,'#ffe59b')
   if(!earth||!earth.active||n>107){
    box(mid-89,by-85,178,33,16,'#16364ce8')
    label(n>=115?'那颗蓝星，是家':n>=10?'你从这里出发':'街角的灯，还亮着',mid,by-68,15,milk)
   }
   return
  }
  if(m.panel==='origin'){
   board(386)
   label('选择出发地',mid,cy-159,21)
   label('原创城市插画 · 江湾为虚构样城',mid,cy-130,13,teal)
   const dx=card*.22
   cities.forEach(([title],i)=>{
    const cur=i===m.city,rec=i===m.suggestion&&!!i
    button('city'+i,title+(rec?' · 附近':cur?' · 当前':''),mid+(i%2?dx:-dx),cy-88+44*Math.floor(i/2),
     card*.4,35,rec?'#ffdc89':cur?teal:soft,cur&&!rec?milk:ink)
   })
   const on=earth&&earth.active
   label(m.notice||(on?'选择城市将退出地图模式':'手动选择即可，不影响旅程进度'),mid,cy+84,13,teal)
   if(on&&earth.failed){
    button('retry','重新加载地图',mid-dx,cy+123,card*.4,40,dark,milk,13)
    button('off','改用插画',mid+dx,cy+123,card*.4,40,teal,milk,13)
   }else if(on)button('off','关闭地图并清除位置',mid,cy+123,card-42,40,dark,milk)
   else if(m.locationDenied&&m.canOpenSetting){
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
   board(364)
   label('我的旅程',mid,cy-149,21)
   label('最远 '+m.farthest+' 块  ·  '+height(m.farthest),mid,cy-110,18,teal)
   label('地面起步纪录  '+m.best+' 块   /   '+m.high+' 分',mid,cy-79,13)
   label('本次从 '+m.base+' 块起步，连搭 '+m.s.score+' 块',mid,cy-45,14)
   label('3、5 块到站，此后每 5 块自动存档',mid,cy-15,13,teal)
   label('重新出发会结束当前挑战',mid,cy+10,12,'#8c5e45',false)
   button('resume','从 '+station(m.farthest)+' 块出发',mid,cy+49,card-52,40,teal,milk,16)
   button('again','从地面重新挑战',mid,cy+98,card-52,38,soft)
   button('close','返回',mid,cy+146,108,32)
  }
 }
 function hud(m){
  const s=m.s,n=m.level,ready=s.phase==='ready',done=s.phase==='end',fall=s.phase==='fall'
  const fg=m.view>57?paper:ink
  const base=station(m.farthest),to=nextStation(n)
  if(done){
   board(310)
   label(s.reason,mid,cy-121,18,teal)
   label('第 '+n+' 块',mid,cy-78,32)
   label(height(n)+'  ·  '+(earth&&earth.visible?'地图俯瞰':stop(n)[2]),mid,cy-40,16,teal)
   label('连搭 '+s.score+' 块    '+m.pts+' 分    最远 '+m.farthest+' 块',mid,cy-7,14)
   const advice=/左|小/.test(s.reason)?'下次晚一点松':/右|过头/.test(s.reason)?'下次早一点松':'试试往另一侧接'
   label(m.unsaved?'存档失败，退出后可能丢失进度':advice,mid,cy+24,13,'#a3472c')
   button('resume',base?'从 '+base+' 块继续':'再来一局',mid,cy+71,card-42,46,orange,milk,18)
   button(base?'again':'origin',base?'从地面重来':'选择出发地',mid-card*.21,cy+122,card*.4,37,soft)
   button(n?'look':'route',n?'回望':'我的旅程',mid+card*.21,cy+122,card*.4,37,soft)
   return
  }
  button('mute','',32,sy,36,32)
  for(let i=0;i<4;i++){const amp=m.muted?2:[4,8,6,3][i];line(25+i*5,sy-amp,25+i*5,sy+amp,ink,2.6)}
  if(m.muted)line(23,sy-9,41,sy+9,ink,2)
  button('origin',(earth&&earth.active?'地图':cities[m.city][0])+' ▾',89,sy,69,32)
  button('route','旅程',156,sy,55,32)
  label(String(n),mid,sy+43,40*d,fg)
  label(height(n),mid-78*d,sy+44,15*d,fg)
  if(m.stageName)label(m.stageName,mid,sy+66,12*d,fg)
  coin(mid+51*d,sy+43,9*d);label(m.pts+' 分',mid+85*d,sy+44,14*d,fg)
  const delta=s.center(),offer=s.starX()!==null
  let hint=fall?s.reason:m.until>m.time?m.msg:!ready?'':!s.score?'按住蓄力，松手弹上去':
   Math.abs(delta)>.27?(delta<0?'重心偏左':'重心偏右'):s.score<4?(s.shot.d>s.shot.old?'远了，多压一点':'近了，轻一点'):
   offer?'对准星星可加分':'再搭 '+(to-n)+' 块到观景台'
  if(m.intro)hint='从 '+m.base+' 块出发 · '+(earth&&earth.visible?'地图俯瞰':stop(n)[2])
  if(m.unsaved)hint='暂时无法存档'
  label(hint,n>=3?mid-16*d:mid,sy+103,15*d,fg)
  if(m.stageUntil>m.time&&!(m.stageFxUntil>m.time)){
   box(mid-145*d,sy+130,290*d,27*d,13*d,'#173749d9')
   label(m.stageWelcome||m.stageName,mid,sy+130,12*d,paper)
  }
  // Secondary sightseeing action belongs with the top navigation, not in the
  // middle of the charge hint. Keep it quiet and compact so the play field
  // remains visually focused on the next brick.
  if(n>=3&&ready&&!m.hold)button('look','看风景',W-48*d,sy,68*d,31*d,'#fffef2cc',ink,12*d)
  // Keep the full play field touchable. Reserve the bottom for progress.
  const w=Math.min(242,W*.68),y=by+(m.hold?4:0)
  box(mid-w*.5,y-21,w,51,25,ready?'#b6442a':ink)
  box(mid-w*.5,y-26,w,51,25,ready?orange:'#477586')
  label(m.hold?'松手弹出':ready?'按住蓄力':fall?'失衡了':s.impact?'稳住…':'接住它！',mid,y,19,paper)
  const local=earth&&earth.active&&n<=10?'   ·   街区 '+n+'/10':''
  const info='连搭 '+s.score+' 块   ·   '+(m.base?'起点 '+m.base+' 块':'最高 '+m.best+' 块')+'   ·   下一站 '+to+local
  label(info,mid,by+40,12,ink)
 }
 function fx(m){
  const stageLeft=Math.max(0,m.stageFxUntil-m.time),collapseLeft=Math.max(0,m.collapseFxUntil-m.time)
  if(stageLeft){
   const total=3.4,p=1-stageLeft/total,fade=p<.18?p/.18:stageLeft<.65?stageLeft/.65:1
   c.save();c.globalAlpha=.9*fade
   c.fillStyle='#fff6cf2b';c.fillRect(0,0,W,H)
   for(let i=0;i<18;i++){
    const a=i*.349+m.stageFxAt*2,r=(26+p*116)*d
    star(mid+Math.cos(a)*r,cy+Math.sin(a)*r*.55,((i%3)+2)*d,i%2?'#ffb62e':'#fff3b0')
   }
   box(mid-146*d,cy-66*d,292*d,132*d,22*d,'#173749e8')
   label('抵达新高度',mid,cy-35*d,15*d,'#ffdb77')
   label(m.stageName,mid,cy+1*d,27*d,paper)
   label('新的风景，正在展开',mid,cy+39*d,13*d,'#c6eef0')
   c.restore()
  }
  if(collapseLeft){
   const p=collapseLeft/(m.collapseFxUntil-m.collapseFxAt||1),shake=Math.sin(m.time*95)*7*d*p
   c.save();c.globalAlpha=.68*p
   c.fillStyle='#741f2b';c.fillRect(0,0,W,H)
   c.globalAlpha=.98*p
   box(mid-126*d+shake,cy-48*d,252*d,96*d,18*d,'#321b2be8')
   label('塔倒了',mid+shake,cy-7*d,31*d,'#ff9274')
   label('稳住，下一次会更高',mid+shake,cy+28*d,13*d,paper)
   c.restore()
  }
 }
 function draw(m){
  buttons.length=0
  if(m.panel==='look'){modal(m);return}
  const {s,time:t,hold}=m,n=s.score,ready=s.phase==='ready',done=s.phase==='end',fall=s.phase==='fall'
  cam=m.cam;dy=m.shake*k*Math.sin(t*84)
  background(m)
  spring(m)
  if(s.phase==='air'&&!s.impact)m.trail.forEach((p,i)=>oval(X(p.x),Y(p.y),.16*i,.16*i,'#fffdf1cc'))
  for(const p of s.pieces){
   const pos=p.b.translation(),y=Y(pos.y)
   if(y>H+2*k)continue
   brick(X(pos.x),y,p.w,s.angle(p),p.level,p===s.active,p.star)
  }
  const offset=s.center()
  if(!done&&!fall){
   const y=Y(s.top())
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
    if(m.view>45||(earth&&earth.visible))box(ox-40*d,y-48*d,80*d,26*d,12*d,paper)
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
