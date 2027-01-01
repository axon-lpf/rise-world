const titles=['星光为我亮起','连续完美 20 跳','我遇见了星鲸','我跳出了地球','我又破纪录了','我到家了','星海传说','穿过隐藏星门','我接住了星海流星']
const {byId,active}=require('./city')
const wonder=require('./wonder')
module.exports=function highlights(wx,screen){
 const key=i=>'rise-a31-moment-'+i
 let failed=false,shot
 // Cold launch needs neither the album nor its base64 images. Read a record
 // on first use and keep only the facts needed for the gallery and ranking.
 const list=[],unread=new Set()
 function record(i){
  if(i in list)return list[i]
  if(unread.has(i))return
  try{
   const r=wx.getStorageSync(key(i))
   if(r&&[r.n,r.city,r.p,r.t,r.at].every(Number.isInteger)&&r.n>0&&r.n<=999&&active(r.city)){
    const {src,...info}=r
    info.saved=!!src
    return list[i]=info
   }
   return list[i]=null
  }catch(e){failed=true;unread.add(i)}
 }
 // Keep the landing facts immediately. Encode one frame at a time between jumps.
 const pending=[]
 function flush(){
  const task=pending.shift()
  if(!task)return false
  const {cv,r,i}=task
  try{
   const src=cv.toDataURL('image/jpeg',.85)
   if(src.startsWith('data:image/')&&src.length<700000){
    wx.setStorageSync(key(i),{...r,src})
    r.saved=true
   }
  }catch(e){} // Metadata alone can render the illustrated card.
  return true
 }
 function keep(i,g,pic){
  if(!active(g.city))return
  const prior=record(i)
  if(!(i in list)||prior&&(i!==4||prior.n>=g.n))return
  const r={first:i===4&&!g.sprint.best,n:g.n,city:g.city,p:g.sprint?g.sprint.longest:g.perfect,t:Math.floor(g.elapsed),at:Math.floor(Date.now())}
  if(i===5&&g.photos?.home)r.homeStyle=g.photos.home.homeStyle
  if(pic)try{
   const w=screen.width,h=screen.height,d=Math.min(w,h*.64)
   const top=i===3?(h-d)*.76:Math.max((h-d)*.54,h*.27)
   const cv=wx.createOffscreenCanvas?.({type:'2d',width:720,height:720})||wx.createCanvas()
   if(cv!==screen&&cv.toDataURL){
    cv.width=cv.height=720
    cv.getContext('2d').drawImage(screen,(w-d)/2,top,d,d,0,0,720,720)
    pending.push({cv,r,i})
   }
  }catch(e){}
  list[i]=r
  try{wx.setStorageSync(key(i),r)}catch(e){failed=true}
 }
 function tick(g,panel){
  if(panel){flush();return}
  if(pending.length&&g.hold==null&&g.phase!=='air'&&g.time-g.landed>.65)flush()
  if(g.tour||g.daily||g.sprint?.boost)return
  if(g.sprint){
   const s=g.sprint
   if(s.done&&s.high&&!s.failed)keep(4,g)
   return
  }
  if(g.phase==='ready'||g.phase==='won'){
   if(g.reward?.meteor?.type===4)keep(8,g)
   if(g.alt&&g.reward?.prize===10)keep(7,g)
   if(g.perfect===10&&g.flare===5&&!list[0])keep(0,g,true)
   if(g.perfect===20)keep(1,g,true)
   if(g.perfect===100)keep(6,g)
   if(g.n===100)keep(3,g,true)
   if(g.n===999)keep(5,g)
  }
  if(!list[2]&&g.wonder?.step===60&&wonder.age(g)>=2.75&&wonder.age(g)<6)keep(2,g,true)
 }
 let index,order
 function open(step=0){
  while(flush()){}
  if(!step)unread.clear()
  if(!step)order=titles.map((_,i)=>i).filter(i=>record(i)).sort((i,j)=>list[j].at-list[i].at||j-i)
  index=step?(index+step+order.length)%order.length:0
  const r=list[order[index]]
  close()
  if(r?.saved)try{
   const data=wx.getStorageSync(key(order[index]))
   if(!data?.src||data.at!==r.at||data.n!==r.n||data.city!==r.city)return
   const im=wx.createImage()
   im.onerror=()=>{if(shot===im)shot=null}
   im.onload=()=>{if(shot===im)r.image=im}
   shot=im
   im.src=data.src
  }catch(e){shot=null;failed=true}
 }
 function close(){
  shot=null
  for(const r of list)if(r?.image)delete r.image
 }
 function print(c,g){
  const i=order[index],r=list[i],{label,gameTitle,star,box}=require('./art')(c)
  const gold='#ffdf88',white='#fff8df'
  c.save()
  const bg=c.createLinearGradient(0,0,0,480)
  bg.addColorStop(0,['#6e388d','#a74966','#2774ad','#194894','#3c4894','#14655d','#56348a','#362885','#4941b6'][i])
  bg.addColorStop(1,'#060e2b')
  c.fillStyle=bg;c.fillRect(0,0,360,480)
  if(r.image)c.drawImage(r.image,0,0,360,360)
  else{
   for(let j=0;j<64;j++)star((j*53)%360,(j*91)%340,1+j%3,'#ffffff88')
   if(i===5||i===3){
    c.save();c.translate(-10,i===5?-41:-12);c.scale(1.06,1.06)
    require('./photo-art')(c,{...g,photos:{...g.photos,[i===5?'home':'orbit']:r}},i===5?2:0,{moment:true})
    c.restore()
   }else{
    if(i===2)wonder.make(c,360,420)({n:60,wonder:{step:60,start:0},time:3.4},60)
    else{
     if(i===8){
      c.save();c.translate(180,108);c.rotate(-.42)
      for(let j=0;j<3;j++){
       c.save();c.scale(1,.32);c.beginPath();c.arc(0,0,55+j*6,0,Math.PI*2)
       c.strokeStyle=['#7feaff','#c493ff','#fff9c6'][j];c.lineWidth=4;c.stroke();c.restore()
      }
      star(0,0,44,'#c89aff');star(0,0,30,'#fffbde');c.restore()
     }
     if(i===7){
      c.save();c.translate(180,178);c.rotate(Math.PI/4)
      for(let j=0;j<5;j++){
       const h=100-j*6
       box(-h,-h,h*2,h*2,26,['#754df5','#93eefc','#302065','#d1fffa','#221651'][j])
      }
      c.restore()
     }
     for(let j=0;j<16;j++)star(180+114*Math.cos(j*.393),171+114*Math.sin(j*.393),j%2?4:8,gold)
     if(i===6)require('./flow').make(c,360,480).wings(180,76,.8,1)
     if(i!==8)label(i===7?'+10':i===6?'× 100':i===4?r.n+' 阶':i===1?'× 20':'× 5',180,123,i===7?32:42,gold)
    }
    c.save();c.translate(180,258);c.scale(1.8,1.8)
    require('./sprites')(c).hero(0,0,1,1,0,true,0,0,true,false)
    c.restore()
   }
  }
  const shade=c.createLinearGradient(0,265,0,360)
  shade.addColorStop(0,'#0c163600');shade.addColorStop(1,'#0c1636')
  c.fillStyle=shade;c.fillRect(0,265,360,95)
  c.fillStyle='#0c1636';c.fillRect(0,360,360,120)
  label(r.first?"我的首个挑战纪录":titles[i],180,344,28,white)
  label(byId(r.city).name+'出发    ·    第 '+r.n+' 阶',180,382,17,gold)
  label((i===4?'最佳连续完美 ':'连续完美 ')+r.p+' 次    ·    '+Math.floor(r.t/60)+' 分 '+r.t%60+' 秒',180,412,14,white)
  star(134,454,6,gold);gameTitle(187,454,15,white)
  c.restore()
 }
 return {flush,open,close,print,tick,any:()=>titles.some((_,i)=>record(i)),waiting:()=>shot&&!list[order[index]]?.image,
  hint:()=>failed?'本机读写异常，建议保存图片':order.length>1?'‹   轻点卡片左右翻看    '+(index+1)+' / '+order.length+'   ›':'我的高光时刻'}
}
