const golden='#ffdd80',mint='#8effdc',white='#fff9ed',ink='#10294b'
function record(g){
 const s=g.daily||g.sprint
 if(!s||g.phase!=='ready')return
 if(g.perfect>(s.longest||0)){s.longest=g.perfect;s.last=g.success}
 if(g.reward?.meteor?.clock)s.catches=(s.catches||0)+1
}
function note(g){
 const s=g.daily||g.sprint,n=g.success
 if(s.failed||g.daily&&!s.book)return '本机存储不可用，本局仅展示成绩'
 if(g.daily){
  if(n<20)return '再落稳 '+(20-n)+' 跳，就能完成今日路线'
  if(s.fresh)return '点亮今日印章，收下 '+g.stars+' 分'
  if(s.high)return '比今日最佳多了 '+(g.stars-s.previous)+' 分'
  return g.stars===s.previous?'追平今日最佳 '+g.stars+' 分':'距今日最佳还差 '+(s.previous-g.stars)+' 分'
 }
 if(s.high&&s.best)return '刷新纪录！比上次最佳多跳了 '+(n-s.best)+' 阶'
 if(n&&n===s.best)return '追平纪录，再跳 1 阶就能超越'
 if(g.perfect%10===9)return '连续完美 '+g.perfect+' 次，再完美一次就能爆发'
 if(!n)return !s.left?'首次按下就开始计时，记得松手':g.loss==='跳远了'?'第一跳蓄力过长，试试早点松手':'第一跳差一点，试试多按一会儿'
 if(s.high)return '首个纪录已记下，下次挑战 '+(n+1)+' 阶'
 if(s.best-n<=3)return '再跳 '+(s.best+1-n)+' 阶，就能刷新纪录'
 if(s.streak)return '连续完美 '+s.longest+' 次，刷新连击纪录'
 if(g.phase==='lost'&&g.loss)return g.loss==='跳远了'?'第 '+(n+1)+' 跳飞远了，试试早点松手':'第 '+(n+1)+' 跳偏短，试试多蓄一点力'
 return '本局离个人最佳还差 '+(s.best-n)+' 阶'
}
function view(c,{W,H,safe,bottom}){
 const {box,label,star,oval,line}=require('./art')(c)
 const hero=require('./sprites')(c),m=W/2,b=(safe+H-bottom)/2
 function hit(g,x,y){
  const s=g.daily||g.sprint
  if(Math.abs(x-m)>122)return null
  if(Math.abs(y-b-89)<26)return g.daily?'daily':s.boost?'boost':'sprint'
  if(Math.abs(y-b-145)<22&&Math.abs(x-m)>6)return x<m?'detail':'leave'
  return null
 }
 function draw(g){
  const card=Math.min(W-26,Math.round(W*.91),390)
  const s=g.daily||g.sprint,n=g.success,h=s.detail,win=g.daily&&n===20
  const mode=g.daily?'每日挑战':s.boost?'极速星航':'30 秒挑战'
  const cause=win?'挑战完成':g.phase==='lost'?'落空结束':'时间到'
  const t=Date.now()/1000
  c.save()
  c.fillStyle=g.daily?'#071e3e':'#061739a6';c.fillRect(0,0,W,H)
  const sky=c.createLinearGradient(0,b-186,0,b+186)
  sky.addColorStop(0,'#254e89');sky.addColorStop(.58,'#102952');sky.addColorStop(1,'#0a1e42')
  box(m-card/2,b-194,card,388,30,'#91dcff')
  box(m-card/2+1,b-193,card-2,386,29,sky)
  for(let i=0;i<30;i++)star(m-128+i*89%256,b-155+i*43%192,1.8+Math.sin(i+t*3),'#a3dfff66')
  label(h?'本局表现':mode+'   ·   '+cause,m,b-161,17,mint)
  if(h){
   c.save();c.translate(m,b-62);c.scale(1.35,1.35)
   hero.hero(0,0,t,1,0,true,0,-.13,true,false);c.restore()
   for(const d of [-1,1])for(let i=0;i<3;i++)star(m+d*(65+i*19),b-87-16*Math.sin(i+t),5+i,golden)
   const k=s.longest||0
   label(k?'连续完美 '+k+' 次':n?'成功落稳 '+n+' 跳':'第一次起跳',m,b-36,21,golden)
   label(k?(k===1?'第 '+s.last+' 跳完美落地':'第 '+(s.last-k+1)+' 至 '+s.last+' 跳，连续命中中心'):note(g),m,b-6,14,white)
   label(g.daily?'本局 '+g.stars+' 分   ·   完美 '+g.perfectHits+' 次':s.boost?'接住流星 '+(s.catches||0)+' 次   ·   续时 '+(s.added/1000).toFixed(1)+' 秒':'完美 '+g.perfectHits+' 次   ·   本局 '+n+' 阶',m,b+26,14,mint)
  }else{
   const high=s.high&&!s.failed
   for(const d of [-1,1]){
    for(let i=0;i<4;i++)star(m+d*(82+i*13),b-83-20*Math.sin(i*.8+t),4+i,high?golden:mint)
   }
   label(n+(g.daily?' / 20':' 阶'),m,b-92,g.daily?39:48,white)
   label(note(g),m,b-33,Math.min(15,264/note(g).length),golden)
   const goal=g.daily?20:Math.max(n+1,s.best+1)
   box(m-110,b-1,220,6,3,'#375579')
   if(n)box(m-110,b-1,220*n/goal,6,3,mint)
   star(m+110,b+2,8,golden)
   label(g.daily?'本局 '+g.stars+' 分   ·   完美 '+g.perfectHits+' 次':'下个目标 '+goal+' 阶   ·   完美 '+g.perfectHits+' 次',m,b+29,15,mint)
  }
  box(m-122,b+64,244,51,25,golden)
  label('再来一局',m,b+89,19,ink)
  label(h?'返回成绩':'本局表现',m-65,b+145,15,white)
  line(m,b+136,m,b+154,'#5285ae',1)
  label('返回首页',m+65,b+145,15,white)
  c.restore()
 }
 return {hit,draw}
}
module.exports={record,note,view}
