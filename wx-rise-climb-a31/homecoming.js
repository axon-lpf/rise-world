const {byId}=require('./city')
const {span}=require('./home-world')
const {gardenY}=require('./spaceway/home-sky')

// Choose one keepsake of each kind with a known first sighting on this route.
function moments(g){
 const {groups}=require('./card').prepare(g)
 const items=[]
 if(g.cityChosen&&!g.from){
  const city=byId(g.city)
  items.push({group:4,id:0,record:{city:g.city},where:'出发的那天',title:city.name,n:0,note:'还记得吗？第一跳，就从这里开始。'})
 }
 for(const group of [2,3]){
  const matches=groups[group].filter(m=>m.n>g.from&&g.memories[m.id].city===g.city)
  const pick=matches.find(m=>m.key===g.homePick)||matches.pop()
  if(pick)items.push(pick)
 }
 return items.sort((a,b)=>a.n-b.n)
}

module.exports=function homecoming(c,screen,y){
 const {W,safe}=screen,x=W/2,floor=gardenY(screen)
 const {box,label,oval,star}=require('./art')(c)
 const gold='#ffe19b',white='#fffbef',navy='#102747ef'
 const seconds=3,short=floor-safe<490,replay=safe+(short?125:150)
 const k=Math.min(W/390,(screen.H-24)/790)
 let last,slides,start,icon
 function current(g){
  if(!slides||last!==g.reward){
   slides=moments(g);last=g.reward
   start=last?.newLamp&&slides.length?g.landed+1.2:-Infinity
  }
  return (g.time-start)/seconds
 }
 function action(g){
  if(current(g)<slides.length)start=-Infinity
  else{slides=moments(g);start=g.time}
 }
 function draw(g){
  const u=current(g)
  if(u<slides.length){
   box(x-55,y,110,42,21,navy)
   label('跳过回忆',x,y+21,14,white)
   if(u<0)return
   const i=Math.floor(u),p=u-i,m=slides[i]
   const fade=span(p,0,.12)*(1-span(p,.84,1))
   const cy=safe+(short?62:72)+9*(1-fade)
   c.save();c.globalAlpha*=fade
   if(!icon)icon=require('./card-art').medals(c)
   oval(x-78,cy,36,36,gold)
   icon(m,x-78,cy,34,g.homeSeed)
   label(m.where||'第 '+m.n+' 阶  ·  '+(m.group===2?'奇遇':'成就'),x+40,cy-16,13,gold)
   label(m.title,x+40,cy+13,23,white)
   label(m.note,x,cy+(short?48:56),Math.min(15,(W-26)/m.note.length),white)
   c.restore()
   slides.forEach((_,j)=>{
    const a=x+20*(j-(slides.length-1)/2)
    if(j===i)star(a,replay+5,6,gold)
    else oval(a,replay+5,2,2,white)
   })
   const dest=(m.group===4?-137:m.group===3?-65:82)*k
   for(let j=0;j<12;j++){
    const f=span(p,.39+j*.014,.84+j*.014),b=Math.sin(f*Math.PI)
    if(b<.01)continue
    const px=x-78+(78+dest)*f+(i%2?91:-36)*b
    const py=cy+(floor-32*k-cy)*f
    if(!j)oval(px,py,18*b,18*b,'#fff2a937')
    star(px,py,(j?5-j*.32:11)*b,j%2?white:gold)
   }
   return
  }
  c.globalAlpha*=span(u-slides.length,0,.14)
  const from=g.from?'第 '+g.from+' 阶':g.cityChosen?byId(g.city).name:'起点'
  const route='从'+from+'到'+(g.homeName||'我的星球')+'  ·  第 999 阶'
  label(g.ribbon?.i===6?'获得归家围巾 · 菜单里穿戴':route,x,safe+46,Math.min(short?12:14,(W-24)/(route.length-3)),gold)
  label('小芽，欢迎回家',x,safe+(short?68:79),short?24:29,white)
  const result=g.legacyWin?'1200 \u9636 \u00b7 \u539f\u8def\u7ebf '+g.legacyWin+' \u5206':g.continued?'续程 '+g.stars+' 分 · 最远 '+g.best+' 连跳':g.from?g.stars+' 分 · 完美 '+g.perfectHits+' 次 · 最远 '+g.best+' 连跳':
   g.stars+' 分 · 全程 '+g.taps+' 跳 · '+(g.taps===g.bestRoute?'个人最佳':'最佳 '+g.bestRoute+' 跳')
  label(result,x,replay-(short?34:38),Math.min(short?14:16,(W-22)/(result.length-4)),white)
  if(!g.from){
   const next=require('./memories').entries.find(e=>e.weight&&!g.memories[e.id]&&require('./revisit').plan(g,e.id))
   const goal=next?'收藏 → 图鉴 · 找「'+next.title+'」':'再次出发 · 挑战更少跳数'
   box(x-108,replay+24,216,25,10,navy)
   label(goal,x,replay+37,13,white)
  }
  if(slides.length){
   box(x-54,replay-18,108,36,18,navy)
   label('重温回忆',x,replay,14,gold)
  }
  for(const d of [-1,1]){
   box(x+d*69-64,y-54,128,42,21,navy)
   label(d<0?'回望旅途':'再次出发',x+d*69,y-33,17,white)
  }
  box(x-133,y,266,50,25,'#97f6df')
  label('回家看看',x,y+25,19,'#112e4b')
 }
 function hit(px,py,g){
  const dx=px-x,w=Math.abs(dx),dy=py-y
  if(current(g)<slides.length)return w<=55&&dy>=0&&dy<=42?'reel':null
  if(slides.length&&w<=54&&Math.abs(py-replay)<=18)return 'reel'
  if(w<=133&&dy>=0&&dy<=50)return 'home'
  if(w>=5&&w<=133&&dy>=-54&&dy<=-12)return dx<0?'look':'depart'
  return null
 }
 return {draw,hit,action}
}
