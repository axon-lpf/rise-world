const {visits}=require('./route')
const {plan,firstStop}=require('./revisit')
const {tracks,savedMask}=require('./score')
const {entries}=require('./memories')
const levels=require('./music-levels')
const {byId}=require('./city')
const art=require('./art')
const fullRoute=require('./preview-start')===0
const stops=Object.keys(visits).map(Number)
const postcards=require('./postcards')
const {encounters,feats}=require('./planet')
const tabNames=['足迹','乐章','图鉴']
const sections=['连跳成就','城市云海','地月航线','星际远行']
const covers=[30,60,100,120,200,360,660,780,900,935]
const albumNames=['城市','云海','地球轨道','月面','火星','行星之间','太阳系边缘','星际航行','个人星球','连跳纪念']
const cream='#fff8df',gold='#ffda86',aqua='#90f4e2',white='#f2fbff',dim='#a1bad1'
const inside=(r,x,y)=>x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h
const midX=r=>r.x+r.w/2,midY=r=>r.y+r.h/2
const row=(x,y,w,h)=>({x,y,w,h})
function grid(r,cols,rows,gap){
 const w=(r.w-(cols-1)*gap)/cols,h=(r.h-(rows-1)*gap)/rows
 return Array.from({length:cols*rows},(_,i)=>row(r.x+i%cols*(w+gap),r.y+Math.floor(i/cols)*(h+gap),w,h))
}

// UI state stays local. All tabs and hit tests use the same safe-area layout.
module.exports=function gallery(c,{W,H,safe,bottom,dpr,capsule},scenery,light){
 const {box,oval,label,star,line,poly}=art(c)
 const paint=require('./gallery-art')(c,light)
 const {gradient,planet,dust,lock,badge,scene}=paint
 const personal=require('./planet-view')(c,{W,H,safe,bottom},paint,scenery)
 const photos=require('./photo-view')(c,{W,H,safe,bottom},paint)
 const home=require('./home-world').makeWorld(c)
 const top=Math.max(safe+40,(capsule?.bottom||0)+8),end=H-bottom-12,small=end-top<580,narrow=W<360
 const gap=small?7:11,w=Math.min(404,W-(narrow?24:36)),x=(W-w)/2,mid=W/2
 const link=row(x+w-(narrow?98:110),top+(small?-3:1),narrow?98:110,small?36:42)
 const photoW=narrow?70:82
 const photoLink=row(link.x-photoW-6,link.y,photoW,link.h)
 const tabs=grid(row(x,top+(small?56:72),w,small?38:44),3,1,0)
 const y=tabs[0].y+tabs[0].h+gap,btnH=small?44:50,switchH=small?36:40
 const toggles=grid(row(x,end-btnH-gap-switchH,w,switchH),3,1,7)
 const resume=row(x,end-btnH,w,btnH)
 const settings=row(x,toggles[0].y,fullRoute?(w-10)/2:w,switchH)
 const change=row(x+settings.w+10,settings.y,settings.w,switchH)
 let expanded=false,fromMenu=false
 const h=toggles[0].y-gap-y,footerH=Math.min(86,Math.round(h*.18))
 const footer=row(x,y+h-footerH,w,footerH)
 const shelf=row(x,y,w,h-footerH-gap)
 const chapters=grid(row(x,y,w,small?34:40),3,1,6)
 const names=['从地球出发','穿过太阳系','飞向家园']
 const offset=chapters[0].h+gap
 const places=grid(row(x,y+offset,w,shelf.h-offset),2,4,small?5:8),songs=grid(shelf,2,Math.ceil(tracks.length/2),small?4:8)
 const groups=grid(row(x,y,w,small?32:38),4,1,4)
 const start=y+groups[0].h+gap
 const picH=Math.round((y+h-start)*.45)
 const picture=row(x,start,w,picH)
 const tourButton=row(x+w-(narrow?65:77),midY(footer)-20,narrow?60:69,40)
 const searchButton=row(x+w-89,picture.y+8,81,37)
 const reportView=require('./revisit-view')(c,{W,H,safe,bottom,dpr},paint,scenery)
 const events=grid(row(x,start+picH+gap,w,y+h-start-picH-gap),2,3,small?5:8)
 let tab=0,place=0,memory=0
 const fill=(r,color,radius=14)=>box(r.x,r.y,r.w,r.h,radius,color)
 function text(str,x,y,size,color,bold=true){
  c.font=(bold?'bold ':'')+size+'px "PingFang SC", "Microsoft YaHei", sans-serif'
  c.textAlign='left';c.textBaseline='middle';c.fillStyle=color;c.fillText(str,x,y)
 }
 function tile(r,on,active){
  if(active){
   fill(r,'#6bdccc',12)
   box(r.x+1.3,r.y+1.3,r.w-2.6,r.h-2.6,11,'#164c63')
  }else fill(r,on?'#244b6b':'#152e4b',12)
 }
 function open(g,route){
  fromMenu=route==='shelf'
  expanded=false
  personal.close()
  photos.close()
  tab=0
  const last=(g.unseenLamp||g.n<stops[0])?g.peak:g.n
  place=Math.max(0,stops.filter(n=>n<=last).length-1)
  memory=0
  for(let i=0;i<entries.length;i++)if(g.memories[entries[i].id])memory=i
  const latest=entries.findIndex(e=>e.id===g.trip?.id)
  if(latest>=0&&g.memories[g.trip.id])memory=latest
  if(g.peak===999){
   const missing=entries.findIndex(e=>e.weight&&plan(g,e.id))
   if(missing>=0)memory=missing
  }
 }
 function pick(hit,g){
  if(hit.settings){expanded=!expanded;return}
  if(hit.photo)return photos.pick(hit,g)
  if(hit.planet)return personal.pick(hit,g)
  if(hit.tab!=null)tab=hit.tab
  if(hit.place!=null)place=hit.place
  if(hit.memory!=null)memory=hit.memory
  if(hit.group!=null)memory=hit.focus
 }
 function header(g,mask,t){
  c.fillStyle=gradient(0,0,W*.3,H,'#101c42','#103655','#0c233f')
  c.fillRect(0,0,W,H)
  dust(W,top+68,t,42)
  const ty=top+(small?13:20)
  const px=link.x+(narrow?15:19),py=midY(link)
  fill(photoLink,'#224564',link.h/2)
  const ax=photoLink.x+(narrow?15:18)
  box(ax-8,py-5,16,11,2,gold);box(ax-4,py-8,8,5,1.5,gold)
  oval(ax,py,4.2,4.2,'#173a55');oval(ax,py,2.4,2.4,cream)
  label('纪念照',midX(photoLink)+10,py,narrow?12:14,cream)
  if(g.unseenLamp){
   fill(link,gold,link.h/2)
   box(link.x+1.5,link.y+1.5,link.w-3,link.h-3,link.h/2,'#303e6b')
  }else fill(link,'#235478',link.h/2)
  if(g.homeSeed)home(px,py,narrow?8:9,g.homeSeed,Math.max(900,g.peak),t,0,true)
  else planet(px,py,narrow ? .32 : .37,t)
  if(g.unseenLamp)star(px-6,py+5,5+Math.sin(t*4),gold)
  label('我的星球',midX(link)+8,py,narrow?11:13,cream)
  line(x+w-14,py-4,x+w-10,py,aqua,1.7)
  line(x+w-10,py,x+w-14,py+4,aqua,1.7)
  star(x+6,ty,7,gold)
  text('星际收藏馆',x+16,ty,Math.min(small?20:23,(photoLink.x-x-22)/5),cream)
  const found=encounters.filter(e=>g.memories[e.id]).length
  const earned=feats.filter(e=>g.memories[e.id]).length
  const stats=tab===0&&g.continued&&!g.legacyWin?'续程 '+g.stars+' 分   ·   最佳 '+g.record+' 连跳':tab===0&&g.legacyBest?'旧航线 '+g.legacyBest+' 跳   ·   新航线 '+(g.bestRoute?g.bestRoute+' 跳':'待挑战'):tab===0&&g.bestRoute?'全程最佳 '+g.bestRoute+' 跳    ·    最佳 '+g.record+' 连跳':tab===2?'奇遇 '+found+'/'+encounters.length+'    ·    成就 '+earned+'/'+feats.length:'最高 '+g.peak+' 阶     ·     最佳 '+g.record+' 连跳'
  text(expanded?require('./edition').description:stats,x+1,ty+(small?25:31),narrow?12:13,'#b3d6e9',false)
  const counts=[stops.filter(n=>n<=g.peak).length,tracks.filter((_,i)=>mask&(1<<i)).length,found+earned]
  const totals=[stops.length,tracks.length,entries.length]
  box(x,tabs[0].y,w,tabs[0].h,tabs[0].h/2,'#0618309e')
  tabs.forEach((r,i)=>{
   const selected=i===tab,tx=midX(r),ty=midY(r)
   if(selected)box(r.x+3,r.y+3,r.w-6,r.h-6,r.h/2-3,aqua)
   label(tabNames[i],tx-(narrow?20:22),ty,narrow?13:15,selected?'#083b50':white)
   label(counts[i]+'/'+totals[i],tx+18,ty+1,narrow?11:12,selected?'#195668':'#abcede')
  })
 }
 function footprints(g){
  const next=stops.findIndex(n=>n>g.peak)
  const page=Math.floor(place/8)
  chapters.forEach((r,i)=>{
   fill(r,i===page?'#285d78':'#0b263f',11)
   label(names[i],midX(r),midY(r),narrow?13:14,i===page?cream:dim)
   if(i===page)box(midX(r)-15,r.y+r.h-3,30,2,1,aqua)
  })
  places.forEach((r,j)=>{
   const i=page*8+j
   if(i>=stops.length)return
   const n=stops[i],on=n<=g.peak,focus=place===i,cy=midY(r)
   const radius=Math.min(narrow?14:20,r.h*.34),cx=r.x+radius+(narrow?5:6)
   if(!on&&!focus&&i!==next){
    star(cx,cy,4,'#678ca9')
    text(n+' 阶',cx+radius+5,cy,small?13:14,'#93afc6',false)
    return
   }
   if(focus)tile(r,on,true)
   else if(on)fill(r,'#9acbff0e',10)
   oval(cx,cy,radius+1.4,radius+1.4,on?gold:'#53728f')
   if(on)scenery.stamp(n,cx,cy,radius,g.homeSeed)
   else{
    oval(cx,cy,radius,radius,'#163453')
    star(cx,cy,radius*.45,'#688ca7')
   }
   const tx=cx+radius+(narrow?5:6)
   text('第 '+n+' 阶',tx,cy-(small?9:10),small?12:13,on?gold:'#8caac5',false)
   text(visits[n],tx,cy+(small?8:10),Math.min(narrow?14:16,(r.x+r.w-tx-4)/visits[n].length),on?white:'#c1d7ec')
  })
  const n=stops[place],on=n<=g.peak,cy=midY(footer),cx=x+(small?27:38),radius=small?17:25
  fill(footer,gradient(x,0,w,0,'#245977','#193954'))
  if(on){
   oval(cx,cy,radius+2,radius+2,gold)
   scenery.stamp(n,cx,cy,radius,g.homeSeed)
  }else lock(cx,cy,1.3,'#b6d0dc')
  const tx=cx+radius+(small?10:14)
  const route=fullRoute&&on&&plan(g,n)
  const space=(route?tourButton.x:x+w)-tx-5
  const title=visits[n]+'  ·  第 '+n+' 阶'
  text(title,tx,cy-(small?10:12),Math.min(small?13:15,space/(title.length-3)),on?gold:white)
  const story=n===3&&g.unseenLamp===3?'小猫把第一束光送到了你的星球。':postcards[n]
  const note=on?story:'到达第 '+n+' 阶，点亮这枚足迹。'
  text(note,tx,cy+(small?10:13),Math.min(narrow?11:12,space/note.length),'#d4ecf8',false)
  if(route){
   fill(tourButton,aqua,13)
   label('重游',midX(tourButton),cy-7,14,'#103854')
   label((route.end-route.from)+' 跳',midX(tourButton),cy+8,10,'#195574')
  }
 }
 function playIcon(cx,cy,playing,color){
  if(playing){
   for(const dx of [-5,2])box(cx+dx,cy-6,3,12,1,color)
  }else poly([cx-4,cy-6,cx-4,cy+6,cx+6,cy],color)
 }
 function album(options,mask,g){
  const ui=options.listening,song=ui?.selected??-1
  const muted=options.musicMuted,playing=ui?.playing&&!ui.failed
  songs.forEach((r,i)=>{
   const on=!!(mask&(1<<i)),focus=on&&song===i
   const compact=r.h<56
   const cy=midY(r),radius=Math.min(narrow?15:19,r.h*.32),cx=r.x+radius+(narrow?9:12)
   tile(r,on,focus)
   if(on){
    oval(cx,cy,radius+1.5,radius+1.5,focus?aqua:gold)
    scenery.stamp(covers[i],cx,cy,radius,g.homeSeed)
    if(!muted){
     oval(cx,cy,radius,radius,'#04132166')
     playIcon(cx,cy,focus&&playing,cream)
    }
   }else{
    oval(cx,cy,radius,radius,'#203e5c')
    lock(cx,cy,.9)
   }
   const tx=cx+radius+(narrow?8:11)
   text(tracks[i].title,tx,cy-(compact?8:10),narrow?13:15,focus?aqua:on?white:dim)
   const where=on?albumNames[i]:tracks[i].start==null?'连跳 10 次':i===0?'城市 · 10 连跳':albumNames[i]+' · '+tracks[i].start+' 阶'
   text(where,tx,cy+(compact?9:11),narrow?10:11,on?'#cbe5ef':'#94b7d1',false)
  })
  const cy=midY(footer)
  fill(footer,'#0a203c')
  if(song<0||muted){
   label(song<0?'10 连跳收藏乐章':'音乐已关闭',mid,cy-10,14,cream)
   label(song<0?'保持连跳进入下一区域，继续收集':'在设置中打开音乐即可回听',mid,cy+11,12,dim,false)
   return
  }
  if(ui.available.length>1)for(const d of [-1,1]){
   const px=mid+d*(w/2-31)
   line(px-3*d,cy-6,px+3*d,cy,white,2.2)
   line(px+3*d,cy,px-3*d,cy+6,white,2.2)
  }
  oval(mid-57,cy,17,17,aqua)
  playIcon(mid-57,cy,playing,'#103854')
  label(ui.failed?'点按重试':tracks[song].title,mid+4,cy,14,white)
  const bars=levels[tracks[song].file]
  for(let i=0;i<7;i++){
   const v=playing?parseInt(bars[(Math.floor(ui.seconds*10)+i)%bars.length],16):0
   const h=3+v*(1-.13*Math.abs(3-i))
   box(mid+48+4*i,cy-h/2,2.4,h,1.2,playing?aqua:'#588297')
  }
 }
 function wonders(g,t){
  const chosen=entries[memory],m=g.memories[chosen.id]
  const group=Math.floor(memory/6)
  groups.forEach((r,i)=>{
   const selected=i===group
   fill(r,selected?'#296887':'#0a2442',9)
   label(sections[i],midX(r),midY(r),narrow?13:14,selected?cream:dim)
   if(selected)box(midX(r)-12,r.y+r.h-3,24,2,1,aqua)
  })
  scene(m&&chosen.id,picture,t)
  const route=fullRoute&&!m&&chosen.weight&&plan(g,chosen.id)
  const why=route&&g.peak===999?'还没遇见 · 重游 '+(route.end-route.from)+' 跳寻找':!m?(chosen.weight?(route?'重游 '+(route.end-route.from)+' 跳':'第 '+firstStop(chosen)+' 阶起')+'  ·  ':'尚未达成  ·  ')+chosen.condition:m===true?'已收藏  ·  '+chosen.condition:
    (chosen.weight?'初遇  ·  ':'达成  ·  ')+byId(m.city).name+'出发  ·  第 '+m.n+' 阶'
  const py=picture.y+picture.h
  label(chosen.title,mid,py-(small?34:46),small?16:20,cream)
  label(why,mid,py-(small?14:20),small?12:14,m?aqua:dim,false)
  if(route){
   fill(searchButton,aqua,19)
   label('去寻找',midX(searchButton),midY(searchButton),14,'#103854')
  }
  events.forEach((r,i)=>{
   const index=group*6+i,e=entries[index],on=!!g.memories[e.id],cy=midY(r),radius=small?15:19
   const cx=r.x+radius+(narrow?9:13)
   tile(r,on,index===memory)
   if(on)badge(e.id,cx,cy,radius)
   else{
    oval(cx,cy,radius,radius,'#24435e')
    lock(cx,cy,.87)
   }
   const tx=cx+radius+(narrow?8:11)
   text(e.title,tx,cy-9,Math.min(narrow?14:16,(r.x+r.w-tx-4)/e.title.length),on?cream:dim)
   text(e.condition,tx,cy+10,Math.min(narrow?12:13,(r.x+r.w-tx-3)/e.condition.length),on?'#c3e8f8':'#94b0c9',false)
  })
 }
 function controls(g,options){
  const states=[!options.muted,!options.musicMuted,options.haptics!==false]
  if(!expanded){
   fill(settings,'#193b59',20)
   label('声音与振动',midX(settings),midY(settings),14,white)
   if(fullRoute){
    fill(change,'#193b59',20)
    label(fromMenu?'返回菜单':'返回首页',midX(change),midY(change),14,white)
   }
  }else toggles.forEach((r,i)=>{
   const disabled=i===2&&options.canVibrate===false
   const on=states[i]&&!disabled,cy=midY(r)
   fill(r,'#1c3b56',r.h/2)
   label(['音效','音乐','振动'][i],midX(r)-(narrow?16:18),cy,narrow?12:13,on?white:dim)
   if(disabled)label('不可用',midX(r)+19,cy,10,dim)
   else{
    const cx=midX(r)+18
    box(cx-14,cy-8,28,16,8,on?'#51d7b8':'#60819a')
    oval(cx+(on?6:-6),cy,6,6,white)
   }
  })
  const primary=row(x,resume.y,w-(expanded?88:112),btnH)
  fill(primary,cream,btnH/2)
  label(g.phase==='won'?'返回成绩':'继续跳跃',midX(primary),midY(primary),17,'#123652')
  if(!expanded){
   box(x+w-104,resume.y,104,btnH,btnH/2,'#205878')
   label('小芽装扮',x+w-52,midY(resume),14,aqua)
  }else{
   box(x+w-80,resume.y,80,btnH,btnH/2,'#245372')
   label('收起',x+w-40,midY(resume),14,white)
  }
 }
 function draw(g,options={},t=0){
  c.save()
  c.setTransform(dpr,0,0,dpr,0,0)
  if(photos.active()){photos.draw(g,t);c.restore();return}
  if(personal.active()){personal.draw(g,t,options);c.restore();return}
  const mask=savedMask(g)
  header(g,mask,t)
  if(tab===0)footprints(g)
  if(tab===1)album(options,mask,g)
  if(tab===2)wonders(g,t)
  controls(g,options)
  c.restore()
 }
 function hit(px,py,g,options={}){
  if(photos.active())return photos.hit(px,py,g)
  if(personal.active())return personal.hit(px,py)
  const within=r=>inside(r,px,py)
  if(within(photoLink))return {photo:'open'}
  if(within(link))return {planet:'open'}
  if(within(resume)){
   if(!expanded&&px>=x+w-104)return 'closet'
   if(expanded&&px>=x+w-80)return {settings:true}
   return expanded&&px>x+w-88?null:'continue'
  }
  if(!expanded&&within(settings))return {settings:true}
  if(!expanded&&fullRoute&&within(change))return fromMenu?'backMenu':'chooseCity'
  const toggle=expanded?toggles.findIndex(within):-1
  if(toggle>=0)return ['sound','musicSwitch',options.canVibrate===false?null:'haptics'][toggle]
  const page=tabs.findIndex(within)
  if(page>=0)return {tab:page}
  if(fullRoute&&tab===0&&within(tourButton)&&plan(g,stops[place]))return {revisit:stops[place]}
  if(tab===2){
   if(fullRoute&&within(searchButton)&&plan(g,entries[memory].id))return {revisit:entries[memory].id}
   const group=groups.findIndex(within)
   if(group>=0){
    const first=group*6
    let focus=first
    for(let j=first;j<first+6;j++){
     const e=entries[j]
     if(g.memories[e.id])focus=j
     if(e.id===g.trip?.id)break
    }
    return {group,focus}
   }
  }
  const i=[places,songs,events][tab].findIndex(within)
  if(tab===0){
   const page=chapters.findIndex(within)
   if(page>=0)return {place:Math.max(page*8,Math.min(page*8+7,stops.filter(n=>n<=g.peak).length-1))}
   const index=Math.floor(place/8)*8+i
   return i<0||index>=stops.length?null:{place:index}
  }
  if(tab===2)return i<0?null:{memory:Math.floor(memory/6)*6+i}
  if(options.musicMuted||!g.musicUnlocked)return null
  if(i>=0)return savedMask(g)&(1<<i)?i:null
  if(within(footer)){
   if(options.listening?.available.length>1&&Math.abs(px-mid)>w/2-60)return px<mid?'prevTrack':'nextTrack'
   return 'music'
  }
  return null
 }
 return {draw,hit,open,pick,personal,photos,report:reportView.draw,reportHit:reportView.hit}
}
