const {dailyCity}=require('./city')
const {trial}=require('./model')
const key='rise-a31-daily-1',names=['回家的路','城市晨光','云海漫步','月球漫游','火星探险','土星穿环','星际冲刺']
const date=d=>[d.getFullYear(),d.getMonth()+1,d.getDate()].map(v=>String(v).padStart(2,'0')).join('-')
function start(wx,d=new Date()){
 const day=d.getDay(),id=date(d),week=Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/604800000)
 const n=[950,0,50,120,201,406,676][day]+week%3
 const g=trial('A',n,dailyCity(week),1)
 g.homeSeed=1+week%65000
 g.daily={day,id,previous:date(new Date(d.getFullYear(),d.getMonth(),d.getDate()-1)),left:45000,end:null,book:read(wx)}
 return g
}
function read(wx){
 try{
  const b=wx.getStorageSync(key)||{}
  if(typeof b==='object'&&!Array.isArray(b))return {...b}
 }catch(e){}
 return null
}
function finish(wx,g){
 const s=g.daily
 if(s.done)return
 s.done=true
 if(g.success!==20||!s.book)return
 const old=s.book[s.id]||0
 s.previous=old
 if(g.stars<=old)return
 const book={...s.book,[s.id]:g.stars}
 try{wx.setStorageSync(key,book);s.book=book;s.fresh=!old;s.high=!!old}
 catch(e){s.failed=true}
}
function view(c,{W,H,safe,bottom,dpr}){
 const {box,label,star,oval}=require('./art')(c)
 const result=require('./again').view(c,{W,H,safe,bottom})
 const m=W/2,y=safe+72,b=(safe+H-bottom)/2,gold='#ffdb83',mint='#97ffdc',ink='#142d57'
 function stamp(x,h,i,on,t){
  const color=on?[gold,'#ffab84',mint,'#c4dcff','#ff937b','#ffd491','#deafff'][i]:'#57708b'
  oval(x,h,24,24,color);oval(x,h,22,22,ink)
  for(let j=0;j<12;j++)oval(x+19*Math.cos(j*.524),h+19*Math.sin(j*.524),1,1,color)
  oval(x,h,12,12,color)
  c.save();c.translate(x,h);c.rotate(-.45)
  oval(0,0,20,4,color);oval(0,0,16,2,ink);oval(0,-2,11,5,color)
  c.restore()
  if(on)star(x+12,h-12,5+Math.sin(t*4), '#fff')
 }
 function draw(g,t,album){
  const s=g.daily,book=s.book||{},best=book[s.id],win=g.success===20
  c.setTransform(dpr,0,0,dpr,0,0)
  if(!album&&!s.done){
   box(10,y-20,W-20,61,20,'#0b244bea')
   label(Math.ceil(s.left/1000)+' 秒',54,y,17,s.left<6000?'#ffa26c':mint)
   label(g.success+' / 20',m,y,20,'white')
   label('退出',W-48,y,14,'white')
   box(26,y+21,W-52,6,3,'#587695')
   if(s.left>0)box(26,y+21,(W-52)*s.left/45000,6,3,mint)
   box(m-101,y+48,202,28,14,'#112b50ea')
   label(names[s.day]+'   ·   '+g.stars+' 分',m,y+62,14,gold)
   if(!s.end){
    const h=H-bottom-74
    box(m-144,h-48,288,102,22,'#10274bf5')
    label(s.id.slice(5)+'   每日星际挑战',m,h-25,16,gold)
    label('45 秒跳完 20 阶，收集今日印章',m,h,14,'white')
    label(best?'今日最佳 '+best+' 分 · 再试一次':book[s.previous]?'昨日 '+book[s.previous]+' 分 · 今天是新航线':'按住蓄力，松手起跳 · 落空可重试',m,h+26,13,mint)
   }
   return
  }
  if(!album)return result.draw(g)
  c.fillStyle='#081938';c.fillRect(0,0,W,H)
  for(let j=0;j<65;j++)star(j*113%W,j*137%H,2+Math.sin(j+t),'#99ceff88')
  box(m-148,b-209,296,418,29,'#22436c')
  box(m-146,b-207,292,414,28,'#102950')
  label(album?'我的星空印章':win?s.fresh?'点亮今日印章':s.high?'刷新今日最佳':'挑战完成':s.left?'落空了':'时间到',m,b-170,23,gold)
  label(album?'本机收藏 · '+Object.keys(book).length+' 枚':s.id+'   '+names[s.day],m,b-135,14,mint)
  const d=new Date(s.id+'T12:00:00')
  for(let i=0;i<7;i++){
   const x=m+(i<4?i-1.5:i-5)*67,h=b+(i<4?-79:10)
   d.setDate(d.getDate()+(i?1:-6))
   const id=date(d)
   stamp(x,h,d.getDay(),!!book[id],t)
   label(i===6?'今天':id.slice(5),x,h+37,12,book[id]?gold:'#98b5d5')
  }
  label(!s.book||s.failed?'本机读写失败，印章未保存':album?'最近七天 · '+names[s.day]+'今日开放':g.success+' / 20 跳   ·   '+g.stars+' 分   ·   '+(best?'最佳 '+best+' 分':'还差 '+(20-g.success)+' 跳'),m,b+85,14,'white')
  box(m-111,b+110,222,44,22,gold)
  label(album?'挑战今日路线':'再来一局',m,b+132,16,ink)
  label(album?'返回星球':'返回首页',m,b+179,14,mint)
 }
 function hit(g,x,h,album){
  if(!album&&g.daily.done)return result.hit(g,x,h)
  if(album)return Math.abs(x-m)>112?null:Math.abs(h-b-132)<23?'daily':Math.abs(h-b-179)<21?album?'backPlanet':'leave':null
  if(x>W-88&&Math.abs(h-y)<23)return 'leave'
  return h>y+82?'jump':null
 }
 return {hit,draw}
}
module.exports={view,start,finish}
