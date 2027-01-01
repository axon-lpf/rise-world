const {snapshot,detail,categories,totals,cleanName,places}=require('./planet')
const {span}=require('./home-world')
const growth=require('./planet-growth')
const souvenirs=require('./souvenirs')
const {byId}=require('./city')
const cream='#fff5d8',snow='#ecf9ff',gold='#ffdb88',mint='#84f1df',dim='#a7cbe7'
const colors=[gold,mint,'#bdb4ff','#ffaf80']
const names=['晚风岛','云朵小镇','月光湾','薄荷星','落日花园','风铃海','蓝鲸港','星雨森林','小芽的家','长夏星','拾光岛','初雪湾']
const rect=(x,y,w,h)=>({x,y,w,h})
const inside=(r,x,y)=>x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h
const mx=r=>r.x+r.w/2,my=r=>r.y+r.h/2
const frac=x=>x-Math.floor(x)
module.exports=function planetView(c,{W,H,safe,bottom},paint,scenery){
 const {box,label,oval,line,star,poly}=require('./art')(c)
 const {gradient,dust}=paint
 const decor=require('./planet-art')(c),garden=require('./home-garden')(c),sprite=require('./sprites')(c)
 const mid=W/2,end=H-bottom-12,top=safe+39,small=end-top<580,narrow=W<360
 const w=Math.min(W-(narrow?24:36),404),x=mid-w/2,gap=small?6:9
 const btnH=small?43:48
 const usable=w-3*gap
 const replay=rect(x,end-btnH,usable*.298,btnH)
 const dress=rect(x+replay.w+gap,replay.y,usable*.196,btnH)
 const yard=rect(dress.x+dress.w+gap,replay.y,usable*.208,btnH)
 const resume=rect(yard.x+yard.w+gap,replay.y,usable*.298,btnH)
 const visit=require('./yard-view')(c,{W,H,safe,bottom},garden,sprite)
 let resident=null
 const sky=require('./garden-sky')(c)
 const studio=require('./style-view')(c,{W,H,safe,bottom},garden,decor,sprite,background)
 let savedAt=null
 const panelH=small?54:67
 const panel=rect(x,replay.y-gap-panelH,w,panelH)
 const tabs=Array.from({length:5},(_,i)=>rect(x+i*w/5,panel.y-(small?48:59),w/5,small?48:59))
 const exhibit=require('./souvenir-view')(c,{W,H,safe,bottom},decor)
 let tokens=[]
 const back=rect(x,top,narrow?57:64,39),card=rect(x+w-(narrow?58:67),top,narrow?58:67,39)
 const rename=rect(card.x-(narrow?48:55),top,narrow?44:50,39)
 const skyTop=top+(small?55:72),skyH=tabs[0].y-skyTop
 const title=rect(x+back.w,top,rename.x-x-back.w,40)
 const modal=rect(x,top+(end-top)/2-(small?149:169),w,small?298:338)
 const field=rect(x+15,modal.y+54,w-30,47)
 const presets=Array.from({length:6},(_,i)=>rect(x+14+(i%3)*(w-21)/3,modal.y+117+Math.floor(i/3)*(small?41:49),(w-21)/3-7,small?35:41))
 const save=rect(mid+4,modal.y+modal.h-61,w/2-18,45)
 const cancel=rect(x+14,save.y,save.w,45)
 const more=rect(mid-74,save.y-(small?40:48),148,38)
 let state=null,group=0,index=0,epoch=null,picked=null,editing=false,draft='',page=0
 const size=Math.min((W-20)/342,skyH/424,1.12)
 const shoreY=tabs[0].y-(small?24:30)-size*42
 let projection=null,growingSince=null,events=[]
 const button=(r,col,radius=r.h/2)=>box(r.x,r.y,r.w,r.h,radius,col)
 function arrow(px,y,d,col){
  line(px-d*3,y-5,px+d*2,y,col,2)
  line(px+d*2,y,px-d*3,y+5,col,2)
 }
 function open(g,fromGlimpse){
  state=snapshot(g);state.gift=visit.today()
  state.intro=fromGlimpse&&g.n===3&&g.peak===3&&g.unseenLamp===3&&g.reward?.newLamp
  state.records=souvenirs.collection(g)
  state.comet=!!(g.meteors&require('./meteor').rareMask)
  try{if(typeof wx!=='undefined'&&wx.getStorageSync('rise-a31-moment-8')?.n)state.comet=true}catch(e){}
  tokens=[];exhibit.close();studio.close();visit.close();resident=null;savedAt=null
  state.origin=g.photos?.home?.city
  state.arrival=places.indexOf(g.unseenLamp)
  events=growth.sequence(state,decor.lampTime)
  growingSince=null
  group=0;index=Math.max(0,state.groups[0].length-1)
  projection=epoch=picked=null;editing=false
 }
 function close(){state=null;editing=false;exhibit.close();studio.close();visit.close()}
 function background(t,mode,edge=tabs[0].y){
  if(mode){
   c.fillStyle='#071733';c.fillRect(0,0,W,H)
   sky(mode,t,W,edge)
   const shade=gradient(0,0,0,skyTop+35,'#050e2dd9','#061333ab','#0813378a','#06143800')
   c.fillStyle=shade;c.fillRect(0,0,W,skyTop+35)
   return
  }
  c.fillStyle=gradient(0,0,W*.25,H,'#060e2a','#151e57','#0b2e53','#081932')
  c.fillRect(0,0,W,H)
  const cy=skyTop+skyH*.5
  c.save();c.translate(mid,cy);c.rotate(-.56);c.scale(1,.46)
  for(let i=0;i<8;i++){
   const px=W*(i/5-.65)+Math.cos(i+t*.16)*12
   decor.glow(px,38*Math.sin(i*1.4+t*.08),W*.51,i%2?'#6a5ad23a':'#337be944')
  }
  c.restore()
  dust(W,H,t,132)
  for(let i=0;i<60;i++){
   const p=frac(.015*t+i*.618)
   const u=frac(i*7.913)
   const xx=W*u,yy=cy+(.5-u)*W*.6+(p-.5)*148
   const s=(1+Math.sin(t*1.72+i))*.53
   oval(xx,yy,s+.13,s+.13,i%2?'#dec9ff80':'#fff6cb96')
  }
  const v=gradient(0,edge-44,0,120,'#091a3800','#071733ab','#071733f5')
  c.fillStyle=v;c.fillRect(0,edge-44,W,H)
 }
 function ray(event,age){
  const [lx,ly]=decor.points[event.lamp]
  const ax=mid+projection.s*lx,ay=projection.cy+projection.s*ly
  const bx=mid+size*event.x,by=shoreY+size*event.y
  const u=age/.6
  if(u<1.36)for(let i=15;i>=0;i--){
   const p=u-i*.022
   if(p<0||p>1)continue
   const x=ax+(bx-ax)*p+Math.sin(Math.PI*p)*size*(bx<mid?44:-44)
   const y=ay+(by-ay)*p*p
   if(!i){decor.glow(x,y,20,'#fedb76f0');star(x,y,7,cream)}
   else oval(x,y,3-i*.17,3-i*.17,i%3?gold:cream)
  }
  const f=span(age,.51,1.3)
  if(f>0){
   c.save();c.globalAlpha*=1-f
   decor.glow(bx,by,40*size,'#ffdf5deb')
   for(let i=0;i<10;i++){
    const a=i*2.4,r=size*(12+i*3)*Math.sqrt(f)
    star(bx+Math.cos(a)*r,by+Math.sin(a)*r-f*23,4.7*(1-f),i%2?gold:mint)
   }
   c.restore()
  }
 }
 function portrait(t,age,style){
  if(growingSince===null)growingSince=t
  const gardenFrame=growth.frame(events,t-growingSince,state.skip)
  const tall=state.peak>=900&&(style?.roof===2||style?.plant===2)
  const r=Math.min(W*.289,skyH/(tall?4.67:4.3))
  const cy=skyTop+skyH*(tall?.354:.379)+Math.sin(t*1.2)*2
  const s=r/100*(.94+.06*span(age,0,.75))
  c.save();c.translate(mid,cy);c.scale(s,s)
  projection={s,cy}
  if(state.comet){
   const a=t*.91,px=122*Math.cos(a),py=64*Math.sin(a)-px*.36
   for(let i=1;i<=12;i++){
    const b=a-i*.037,u=122*Math.cos(b)
    oval(u,64*Math.sin(b)-u*.36,5-i*.33,5-i*.33,i%2?'#ac90ff':'#67efff')
   }
   star(px,py,17,'#bb91ff');star(px,py,11,'#fff8c6')
  }
  decor.draw(state,t,age,group,index,t-picked,scenery,gardenFrame.levels,style?.sky)
  c.restore()
  c.save();c.translate(mid,shoreY);c.scale(size,size)
  tokens=garden(t,state.seed,age,state.origin,gardenFrame.levels,state.records,style)
  const arrived=gardenFrame.levels[999]
  resident=null
  if(arrived){
   c.globalAlpha*=arrived
   const dx=-61+11*Math.sin(age*.91),front=Math.cos(age*.91)>0?1:-1
   resident={x:mid+size*dx,y:shoreY-27*size}
   sprite.hero(dx,-3,t,front,0,false,0,0,false,false,{wave:0,sleep:false,look:0,sit:0,step:Math.sin(age*6)*.6,lift:Math.cos(age*6)*.6,up:1.5*Math.abs(Math.sin(age*6))})
  }
  c.restore()
  for(const {event,age} of gardenFrame.rays)ray(event,age)
  const y=tabs[0].y-(small?12:16)
  const d=small?108:123
  for(const sign of [-1,1]){
   line(mid+sign*d,y,mid+sign*(d+16),y,'#83ebcf69',1.3)
   star(mid+sign*d,y,3.5,mint)
  }
  const finished=events.length&&(state.skip||t-growingSince>events[events.length-1].time+5.4)
  const hint=finished?gardenFrame.title+' · 轻点回看':gardenFrame.caption
  if(savedAt===-1)savedAt=t
  label(savedAt!==null&&t-savedAt<2.3?'装扮已保存':hint,mid,y,small?11:12,mint)
 }
 function icon(k,px,py,col){
  c.save();c.translate(px,py)
  if(!k){
   oval(0,0,7,7,col+'33');star(0,0,8,col)
  }else if(k===1){
   oval(-3,4,4,2.9,col);line(0,4,0,-7,col,2);poly([0,-7,6,-5,6,-1,0,-3],col)
  }else if(k===2){
   for(const [x,y] of [[-6,3],[2,-5],[7,4]]){line(x,y,2,-5,col,1);star(x,y,4,col)}
  }else if(k===3)poly([-8,-4,-4,-1,0,-7,4,-1,8,-4,6,5,-6,5],col)
  else{
   poly([0,-8,7,-2,0,7,-7,-2],col)
   poly([0,-8,0,7,-3,-2],'#fffbd9')
   line(-6,-2,6,-2,'#dc753d',1)
  }
  c.restore()
 }
 function details(g,options,age){
  const list=state.groups[group],color=colors[group]
  box(x,tabs[0].y,w,panel.h+tabs[0].h,17,'#102846ed')
  tabs.forEach((r,i)=>{
   const chosen=i===group,cy=my(r),cx=mx(r)
   if(chosen)box(r.x+3,r.y+3,r.w-6,r.h-4,13,'#285170')
   const count=i===4?state.records.filter(Boolean).length:state.groups[i].length
   const tint=i===4?gold:colors[i]
   icon(i,cx-(narrow?15:17),cy-8,tint)
   label(i===4?'信物':categories[i],cx+8,cy-8,narrow?12:14,chosen?cream:i===4?gold:snow)
   label(count+' / '+(i===4?3:totals[i]),cx,cy+11,small?11:12,chosen||i===4?tint:dim)
   if(chosen)box(cx-14,panel.y-2,28,2,1,colors[i])
  })
  const first=state.arrival,count=list.length
  const batch=group===0&&first>=0&&count-first>1&&age<decor.lampTime(count-1,count,first)+.25
  const [name,note]=batch?
   ['从第 '+places[first]+' 阶到第 '+places[count-1]+' 阶',(count-first)+' 盏灯，连成回家的路']:
   detail(g,state,group,index)
  const cy=my(panel)
  if(list.length>1){
   arrow(x+21,cy,-1,color);arrow(x+w-21,cy,1,color)
  }
  label(name,mid,cy-10,small?14:16,color)
  const song=options.listening,playing=song?.playing&&!song.failed&&song.selected===list[index]
  const caption=group!==1||!list.length?note:options.musicMuted?'菜单里可开启音乐':
   playing?'正在播放  ·  轻点曲名暂停':'轻点曲名或音符播放'
  label(caption,mid,cy+12,narrow?10.5:12,'#c6e2f7',false)
  button(replay,'#224363');button(resume,cream)
  button(dress,'#245065');button(yard,mint)
  label('装扮',mx(dress),my(dress),narrow?13:15,mint)
  label('院子',mx(yard),my(yard),narrow?14:15,'#112e49')
  label(state.total?'重放点亮':state.fromMenu?'返回菜单':'返回收藏馆',mx(replay),my(replay),narrow?13:14,snow)
  label(g.phase==='won'?'返回成绩':'继续跳跃',mx(resume),my(resume),narrow?13:15,'#112e49')
 }
 function editor(){
  c.fillStyle='#020d23c9';c.fillRect(0,0,W,H)
  button(modal,'#173452',22)
  label('给星球取名',mid,modal.y+29,19,cream)
  button(field,'#091e39',12)
  label(draft||'选择名字',mid,my(field),17,draft?mint:dim)
  if(typeof wx!=='undefined'&&wx.showModal)label('输入',field.x+field.w-24,my(field),12,dim)
  presets.forEach((r,i)=>{
   const s=names[page*6+i]
   button(r,s===draft?mint:'#295070',10)
   label(s,mx(r),my(r),narrow?13:14,s===draft?'#13314d':snow)
  })
  label('换一组',mid,my(more),14,mint)
  button(cancel,'#294967');button(save,draft?cream:'#294967')
  label('取消',mx(cancel),my(cancel),16,snow)
  label('保存名字',mx(save),my(save),16,draft?'#162f49':dim)
 }
 const play=rect(mid-Math.min(w-18,274)/2,end-103,Math.min(w-18,274),51)
 const expand=rect(mid-95,end-48,190,46)
 let seedView
 function introduction(g,t,age){
  if(!seedView)seedView=require('./first-bloom')(c,decor)
  background(t,g.homeStyle?.sky,play.y)
  seedView(mid,top,play.y,t,age,g.homeStyle?.plant)
  button(play,gold)
  label('继续跳跃',mid-7,my(play),19,'#142945')
  arrow(mid+49,my(play),1,'#142945')
  label('查看完整星球',mid,my(expand),14,mint)
 }
 function draw(g,t,options){
  if(epoch===null)epoch=t
  if(picked===null)picked=t
  if(state.intro)return introduction(g,t,t-epoch)
  if(visit.active()){visit.draw(g,state,t);return}
  if(studio.active()){studio.draw(state,t);return}
  background(t,g.homeStyle?.sky)
  const light=g.starBest||g.stars
  if(light>=30){
   // Seven stars trace the sprout carried home by this traveller.
   const path=[[0,12],[0,0],[-13,-2],[-19,-11],[0,0],[8,-10],[19,-11],[14,0],[0,0]]
   const level=[30,120,300,600,1200,2400,4000].filter(n=>light>=n).length
   c.save();c.translate(x+w-51,skyTop+24)
   const end=[1,2,3,5,6,7,9][level-1]
   for(let i=1;i<end;i++)line(...path[i-1],...path[i],'#b0fbeac7',1.3)
   for(let i=0;i<Math.min(8,end);i++){
    if(i===4)continue
    const [u,v]=path[i]
    decor.glow(u,v,9,'#ffda78aa');star(u,v,3.7+Math.sin(t*2+i),i%2?mint:gold)
   }
   label('星芽 '+level+' / 7',0,27,12,gold)
   c.restore()
  }
  portrait(t,t-epoch,g.homeStyle)
  const ty=my(back)
  button(back,'#203965ce');arrow(x+14,ty,-1,mint)
  label('返回',mx(back)+6,ty,14,snow)
  button(rename,'#203965ce')
  label(g.homeName?'改名':'命名',mx(rename),ty,14,mint)
  button(card,'#ffde94')
  const cx=mx(card)-17
  box(cx-8,ty-6,16,12,2,'#775234')
  box(cx-6.5,ty-4.5,13,9,1,'#ffde94')
  oval(cx-3,ty,2.4,2.4,'#775234')
  for(const d of [-2,2])line(cx+1,ty+d,cx+5,ty+d,'#775234',1.2)
  label('名片',mx(card)+9,ty,14,'#392b3d')
  const name=g.homeName||'我的星球'
  label(name,mx(title),ty,Math.min(small?21:23,(title.w-7)/name.length),cream)
  const total=state.total+' / '+totals.reduce((a,b)=>a+b,0)
  const caption=light>=30?'最高 '+light+' 分  ·  '+(light>=4000?'星芽已点亮':([120,300,600,1200,2400,4000].find(v=>v>light))+' 分点亮下一星'):g.bestRoute?'全程最佳 '+g.bestRoute+' 跳  ·  点亮 '+total:state.peak>=999&&state.origin!=null?'点亮 '+total+'   ·   来自'+byId(state.origin).name+'的灯':
   state.peak>=3&&state.peak<100?'足迹点亮 '+state.groups[0].length+' 盏灯   ·   收藏 '+total:
   '点亮 '+total+'   ·   '+(state.seed?'最高 '+state.peak+' 阶':'第 780 阶看见海岸')
  label(caption,mid,top+(small?51:58),small?11:12,'#b7daf1',false)
  details(g,options,t-epoch)
  box(x,skyTop+12,78,32,16,'#123561ea');label('星空印章',x+39,skyTop+28,13,gold)
  if(editing)editor()
  if(exhibit.active())exhibit.draw(t)
 }
 function hit(px,py){
  const at=r=>inside(r,px,py)
  if(state.intro)return at(play)?'continue':at(expand)?{planet:'expand'}:null
  if(visit.active())return visit.hit(px,py)
  if(studio.active())return studio.hit(px,py)
  if(exhibit.active())return exhibit.hit(px,py)
  if(editing){
   if(at(cancel))return {planet:'cancel'}
   if(at(save))return draft?'saveName':null
   if(at(more))return {planet:'more'}
   if(at(field))return 'typeName'
   const i=presets.findIndex(at)
   return i>=0?{planet:'draft',value:names[page*6+i]}:null
  }
  if(px>=x&&px<x+78&&Math.abs(py-skyTop-28)<18)return 'album'
  if(at(back))return {planet:'back'}
  if(at(rename))return {planet:'edit'}
  if(at(card))return {photo:'card'}
  if(at(yard))return {planet:'yard'}
  if(at(dress))return {planet:'dress'}
  if(at(resume))return 'continue'
  const tab=tabs.findIndex(at)
  if(tab===4){
   const [,moon,ice]=state.records
   const index=!moon&&state.peak>=124?1:ice?2:moon?1:0
   return {planet:'souvenir',index}
  }
  if(tab>=0)return {planet:'group',tab}
  if(at(panel)){
   if(group===1&&state.groups[1].length&&Math.abs(px-mid)<w/2-48)return {planet:'select',tab:1,index}
   if(state.groups[group].length>1)return {planet:'step',by:px<mid?-1:1}
  }
  if(at(replay))return {planet:state.total?'replay':'back'}
  if(projection&&py>=skyTop&&py<tabs[0].y){
   let best=21,hit=null
   for(const [tab,id,lx,ly] of decor.targets){
    const d=Math.hypot(px-mid-lx*projection.s,py-projection.cy-ly*projection.s)
    if(d<best){best=d;hit={planet:'select',tab,index:state.groups[tab].indexOf(id)}}
   }
   if(hit)return hit
   for(const token of tokens){
    const d=Math.hypot(px-mid-token.x*size,py-shoreY-token.y*size)
    if(d<Math.max(size*21,17))return {planet:'souvenir',index:token.i}
   }
   if(resident&&Math.hypot(px-resident.x,py-resident.y)<Math.max(19,size*27))return {planet:'yard'}
   if(state.peak>=3&&Math.abs(px-mid)<size*168&&py>=shoreY-size*88)return {planet:'grow'}
  }
  return null
 }
 function pick(action,g){
  if(state&&['select','group','step','edit','souvenir','dress','yard'].includes(action.planet)){
   state.arrival=-1;state.skip=true
  }
  switch(action.planet){
   case 'open':open(g,action.fromGlimpse);state.fromMenu=!!action.fromMenu;break
   case 'expand':
    state.intro=false;state.skip=true;state.arrival=-1
    epoch=picked=null
    break
   case 'yard':visit.open(state,action.direct,g.homeStyle.sky);break
   case 'life':visit.pick(action);break
   case 'leaveYard':visit.close();break
   case 'dress':savedAt=null;studio.open(g);break
   case 'tabStyle':case 'swatch':case 'cancelStyle':case 'resetStyle':studio.pick(action);break
   case 'back':close();break
   case 'souvenir':exhibit.show(g,state.records,action.index);break
   case 'putBack':exhibit.close();break
   case 'replay':
    epoch=null;state.skip=false
    state.arrival=group===0&&state.groups[0].length?0:-1
    events=growth.sequence(state,decor.lampTime,group!==0)
    growingSince=null
    break
   case 'grow':
    state.skip=false;state.arrival=-1
    events=growth.sequence(state,decor.lampTime,true)
    growingSince=null
    break
   case 'group':group=action.tab;index=Math.max(0,state.groups[group].length-1);picked=null;break
   case 'select':group=action.tab;index=action.index;picked=null;break
   case 'step':{
    const l=state.groups[group].length
    index=(index+l+action.by)%l;picked=null;break
   }
   case 'edit':editing=true;page=0;draft=g.homeName;break
   case 'cancel':editing=false;break
   case 'more':page=1-page;break
   case 'draft':draft=cleanName(action.value);break
  }
  if(group===1&&['step','select','group'].includes(action.planet))return state.groups[1][index]
 }
 function typeName(api){
  if(!editing||!api.showModal)return
  api.showModal({title:'输入星球名字',editable:true,placeholderText:'限 8 个汉字、字母或数字',content:draft,
   success(res){if(editing&&res.confirm&&cleanName(res.content))draft=cleanName(res.content)}})
 }
 function saveName(g){
  if(!editing||!draft)return false
  g.homeName=draft
  editing=false
  return true
 }
 function saveStyle(g,saveRun){
  if(!studio.apply(g,saveRun))return false
  savedAt=-1;return true
 }
 return {draw,hit,pick,close,typeName,saveName,saveStyle,active:()=>!!state}
}
