const key='rise-a31-sprint-30-v1'
const {route,shot,point,cap,duration}=require('./route')
const boostKey='rise-a31-boost-v1'
const pref=key+'-hide'
function valid(a,n){
 let last=0
 return n>0&&n<100&&Array.isArray(a)&&a.length===n&&a.every(v=>{
  if(!Array.isArray(v)||v.length!==5||!v.every(Number.isFinite))return false
  const [p,r,l,x,end]=v
  if(p<last||p>=r||r>=l||l>30000||x<0||x>390||end<0||end>390)return false
  last=l
  return true
 })
}
const {trial}=require('./model')
function start(wx,city,boost=false){
 const g=trial('A',0,city,1)
 let best=0,chain=0,failed=false,ghost,off=false
 try{
  const r=wx.getStorageSync(boost?boostKey:key)
  if(Number.isInteger(r?.best)&&r.best>=0&&r.best<=999&&Number.isInteger(r.chain)&&r.chain>=0&&r.chain<=r.best){
   best=r.best;chain=r.chain
   if(!boost&&valid(r.path,best))ghost=r.path
  }
 }catch(e){failed=true}
 try{off=wx.getStorageSync(pref)===true}catch(e){}
 g.sprint={boost,added:0,path:[],ghost,off,best,chain,failed,longest:0,left:boost?20000:30000,end:null,done:false}
 return g
}
function finish(wx,g){
 const s=g.sprint
 if(s.done)return
 s.done=true
 s.high=g.n>s.best
 s.streak=s.longest>s.chain
 const fresh=!s.boost&&g.n===s.best&&!s.ghost&&g.n>0
 if(!s.failed&&(s.high||s.streak||fresh)){
  const path=s.high||fresh?valid(s.path,g.n)?s.path:null:s.ghost||null
  try{wx.setStorageSync(s.boost?boostKey:key,{path,best:Math.max(g.n,s.best),chain:Math.max(s.longest,s.chain)})}
  catch(e){s.failed=true}
 }
}
function land(g,now){
 const s=g.sprint
 if(s.boost){
  const combo=g.perfect>0&&g.perfect%5===0?(g.perfect%10===0?2000:1000):0
  const factor=g.n<=10?1:g.n<=20?.8:g.n<=30?.55:g.n<=50?.3:.15
  const extra=g.reward.meteor?.clock?1500:0
  const ms=10*Math.round(((g.reward.perfect?90:40)+combo/10)*factor)+extra
  s.gain=Math.min(ms,24000-s.left)
  s.end+=s.gain;s.left+=s.gain;s.added+=s.gain
  s.reason=extra?'接住流星':combo?g.perfect+' 连击':g.reward.perfect?'完美':'落稳'
  return
 }
 s.path.push([Math.round(s.release-s.ms),Math.round(s.release),Math.round(now+30000-s.end),g.jump.x,g.x])
 if(s.ghost&&g.n===s.best+1)s.win=g.time
}
function toggle(wx,s){
 s.off=!s.off
 try{wx.setStorageSync(pref,s.off)}catch(e){}
}
function view(c,{W,H,safe,bottom},paint){
 const {box,label,star,line}=require('./art')(c)
 const result=require('./again').view(c,{W,H,safe,bottom})
 const m=W/2,y=safe+78,base=(H+safe-bottom)/2
 const gold='#ffdc79',mint='#92ffdd',white='#fff9e9',navy='#102e51'
 function hit(g,x,h){
  if(g.sprint.done)return result.hit(g,x,h)
  if(g.sprint.ghost&&x>=W-97&&Math.abs(h-y-65)<20)return 'ghost'
  if(x>=W-85&&Math.abs(h-y)<21)return 'leave'
  return h>y+26?'jump':null
 }
 function shadow(g,view,k,ax,ay){
  const s=g.sprint
  if(!s.ghost||s.off)return
  const t=30000-s.left,a=s.ghost
  let i=0
  while(i<a.length&&t>=a[i][2])i++
  s.diff=g.n-i
  const v=a[i],air=v&&t>=v[1],dir=i%2?-1:1
  let x=v?v[3]:a[i-1][4],y=route[i].y,load=0
  if(air){
   const j=shot(i,x,cap((v[1]-v[0])/duration)),p=point(j,j.t*(t-v[1])/(v[2]-v[1]))
   x=p.x;y=p.y
  }else if(v)load=cap((t-v[0])/duration)
  const u=air?(t-v[1])/(v[2]-v[1]):0
  x+=dir*43*Math.cos(u*Math.PI)
  y=(view-y)*k-6
  const top=(safe+163-H*.585)/Math.min(W/390,(H-24)/790)
  if(y<top+58)y=top+58
  if(s.diff< -2)x=50
  c.save()
  if(s.win!=null){
   const u=cap((g.time-s.win)/1.05)
   if(u<1)for(let j=0;j<24;j++){
    const b=j*2.4,r=12+Math.sqrt(u)*(60+j%5*14)
    const px=ax+r*Math.cos(b),py=ay-30+r*Math.sin(b)-u*32
    star(px,py,14*(1-u),j%2?'#119fdf':'#ff8c21')
    star(px,py,9*(1-u),j%2?mint:gold)
   }
  }else{
   c.translate(x,y);const size=s.diff< -1?.62:.79;c.scale(size,size)
   c.globalAlpha*=Math.hypot(ax-x,ay-y)<32?.46:.79
   paint.hero(0,0,g.time,dir,load,air,0,0,true,false,null,true)
   if(y>top+72){box(-28,-89,56,22,11,navy);label('最佳',0,-78,14,mint)}
  }
  c.restore()
 }
 function draw(g){
  const s=g.sprint
  if(s.done)return result.draw(g)
  const hot=s.left<=5000,color=hot?'#ff9978':s.boost&&g.perfect>=5?gold:mint
  if(s.boost){
   const u=cap(1-(g.time-g.landed)/.65)
   if(s.gain&&u>0){
    c.save();c.globalAlpha*=u*.76
    for(const d of [-1,1])for(let i=0;i<8;i++){
     const x=m+d*(m-5-((i*13)%22)),h=y+58+(H-y-60)*((i*.381+1-u)%1)
     line(x,h,x,h+21+20*u,color,2)
     if(i%3===0)star(x,h+22,5,white)
    }
    c.restore()
   }
   box(m-50,y-39,100,24,12,hot?'#9d3929':'#164e72')
   label(hot?'最后冲刺':'极速星航',m,y-28,13,hot?white:gold)
  }
  box(12,y-19,W-24,61,23,'#072749e8')
  label((Math.ceil(s.left/100)/10).toFixed(1)+' 秒',64,y,18,color)
  label(g.n+' 阶',m,y,22,white)
  label('退出',W-50,y,14,white)
  box(31,y+24,W-62,6,3,'#386089')
  box(31,y+24,(W-62)*s.left/(s.boost?24000:30000),6,3,color)
  if(s.boost&&s.gain&&g.time-g.landed<.92){
   const h=y+105-10*(g.time-g.landed)
   box(m-85,h-15,170,30,15,'#103654ed')
   label(s.reason+'  +'+Number((s.gain/1000).toFixed(2))+' 秒',m,h,16,s.gain>=1000?gold:mint)
  }
  if(s.win!=null&&!s.off&&g.time-s.win<1.55){
   c.save();c.globalAlpha*=cap((1.55-g.time+s.win)*3)
   box(m-83,y+91,166,34,17,navy)
   star(m-66,y+108,9,gold);star(m+66,y+108,9,gold)
   label('超越最佳 '+s.best+' 阶',m,y+108,15,gold)
   c.restore()
  }
  if(s.ghost){
   box(W-94,y+47,82,34,17,s.off?'#203959':mint)
   label(s.off?'影子 关':'影子 开',W-53,y+64,14,s.off?white:navy)
  }
  const dx=s.ghost?m-45:m,d=s.diff||0
  box(dx-102,y+49,204,30,15,'#12365aee')
  const lead=!s.ghost||s.off||!s.end?'纪录 '+s.best+' 阶':d===0?'并肩':(d>0?'领先 ':'落后 ')+Math.abs(d)+' 阶'
  label((g.n>s.best?'已破纪录':lead)+'   ·   连续完美 '+g.perfect+' 次',dx,y+64,13,gold)
  if(s.end===null){
   const b=H-bottom-85
   box(m-143,b-37,286,85,23,'#092b51ee')
   label(s.boost?'极速星航 · 按住蓄力，松手跳':'按住蓄力，松手跳跃',m,b-14,17,gold)
   label(s.boost?'落稳 +0.4 秒，完美 +0.9 秒，连击加时':'首次按下计时，落空即结束',m,b+10,13,white)
   label(s.boost?'越往后续时越少 · 最多存 24 秒':s.ghost&&!s.off?'蓝色影子是你的最佳 '+s.best+' 阶':'只算落稳的阶数，主线进度不变',m,b+30,12,mint)
  }
 }
 const modes=['sprint','boost','daily','cityLab','closeHub']
 const rows=[-118,-43,32,107,173]
 function menu(x,h){
  if(Math.abs(x-m)>138)return null
  return modes.find((_,i)=>Math.abs(h-base-rows[i])<(i===4?22:33))
 }
 function hub(t,fromMenu){
  box(0,0,W,H,0,'#071c46a6')
  box(m-149,base-215,298,430,29,'#102850f5')
  label('星际挑战',m,base-184,24,white)
  for(const d of [-1,1])star(m+d*77,base-184,9+2*Math.sin(t*3),mint)
  ;['30 秒挑战','极速星航','每日挑战','30 阶练习'].forEach((title,i)=>{
   const y=base+rows[i]
   box(m-137,y-33,274,66,19,i===1?gold:'#234977')
   label(title,m,y-12,19,i===1?navy:white)
   label(['与最佳影子比一比','20 秒出发 · 落地续时 · 落空结束','45 秒完成 20 跳 · 收集今日印章','城市短途与双线试跳 · 不存档'][i],m,y+15,13,i===1?navy:mint)
   star(m-109,y-10,9,i===1?navy:gold)
  })
  label(fromMenu?'返回菜单':'返回首页',m,base+rows[4],15,white)
 }
 return {hit,draw,shadow,hub,menu}
}
module.exports={start,finish,view,land,toggle}
