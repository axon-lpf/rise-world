const destination=require('./destination')
const magic=require('./magic')
const {previews,cap,lastStop,nextStop,visits,duration,minPress,MAX_STAGE,route,windowFor}=require('./route')
const {nextHeart}=require('./model')
const orbit=require('./spaceway/model')
const gold='#ffda72',mint='#94f5db',cream='#fff8e3',navy='#102d50'

function aim(g){
 const flight=orbit.isFlight(g.n)
 const scene=flight?g.spaceway:g
 if(!scene)return null
 let z=flight?orbit.landingWindow(scene):g.zone
 const n=g.n+1
 if(!flight&&n>=200&&magic.pads[n]===1){
  const w=g.hold!=null?magic.width(g):g.phase==='lost'&&g.jump?.span
  if(w)z=windowFor(g.n,g.x,{x:route[n].x,width:w})
 }
 if(!z)return null
 const min=flight?orbit.MIN_PRESS_MS/orbit.CHARGE_MS:minPress/duration
 const other=magic.kindFor(g,n)===3?windowFor(g.n,g.x,{x:magic.far(n),width:magic.branch(n).width}):null
 return {other,center:z.center,lo:cap(z.lo,min,1),hi:cap(z.hi),power:scene.jump?.power??g.missPower}
}
function reviewing(g){
 return g.phase==='ready'&&g.retryAt===g.n&&Number.isFinite(g.missPower)&&!g.daily&&!g.sprint&&!g.tour
}
function goal(g){
 const end=nextStop(g.n)
 if(!end)return
 const heart=nextHeart(g),earn=heart?g.n+heart-g.success:Infinity
 const back=g.retryAt>=g.n?g.retryAt+1:Infinity
 const station=destination(g)
 const target=Math.min(end,earn,back,previews[station?.target]?station.target:Infinity)
 const name=target===MAX_STAGE?'回家':target===earn?'获得复活心':target===back?'再战第 '+target+' 阶':station?.target===target?station.title:visits[target]||'第 '+target+' 阶重试点'
 return {name,target,left:target-g.n,start:lastStop(g.n)}
}

module.exports=function recovery(c,{W,H,bottom},button){
 const {box,label,star,oval,line}=require('./art')(c)
 const mid=W/2,w=button().w+32
 function track(y,z,p,miss){
  const width=w-70,x=mid-width/2
  box(x,y-5,width,10,5,'#061c34')
  box(x+z.lo*width,y-5,(z.hi-z.lo)*width,10,5,gold)
  if(z.other)box(x+z.other.lo*width,y-5,(z.other.hi-z.other.lo)*width,10,5,'#ce90ff')
  const px=x+cap(p)*width
  oval(px,y,9,9,'#0b2341')
  oval(px,y,7,7,miss?'#ff857b':'#ffffff')
  if(miss){
   for(const d of [-1,1])line(px-3,y+d*3,px+3,y-d*3,cream,1.7)
  }
 }
 function loss(g){
  const first=button(),choice=g.hearts>0,other=choice?button(true):first
  const again=g.retryAt===g.n
  const base=lastStop(g.n),top=first.y-215
  const over=g.loss==='跳远了'||g.loss==='越过了踏板'
  const z=aim(g),known=Number.isFinite(z?.power)
  c.save()
  c.fillStyle='#051d40a8';c.fillRect(0,0,W,H)
  const shade=c.createLinearGradient(0,top,0,other.y+65)
  shade.addColorStop(0,'#204775');shade.addColorStop(1,'#0b2446')
  box(mid-w/2,top,w,other.y+80-top,25,'#92dbea')
  box(mid-w/2+1.5,top+1.5,w-3,other.y+77-top,24,shade)
  label('第 '+g.n+' 阶' + (choice?'    ♥ '+g.hearts:''),mid,top+29,16,mint)
  label(again?'再试第 '+(g.n+1)+' 阶':z?.other&&z.power>z.hi&&z.power<z.other.lo?'落在两台之间':over?'跳远了':'差一点就到了',mid,top+72,26,cream)
  label(z?.other?'短按跳近台，长按跳远台':'下一跳，'+(over?'早点放开':'多按一会儿'),mid,top+112,18,gold)
  if(known){
   track(top+151,z,z.power,true)
   if(again){const x=mid+(z.center-.5)*(w-70);star(x,top+138,7,cream)}
   label(again?'红点是上次 · 对准亮区':z.other?'红点是上次蓄力 · 金色近，紫色远':'红点是上次蓄力 · 目标在金色区',mid,top+183,14,'#d4ecff')
  }else label('再试时，留意金色目标区',mid,top+165,15,'#d4ecff')
  if(choice){
   box(first.x,first.y,first.w,first.h,22,gold)
   label('用 1 颗心原地复活',mid,first.y+20,18,navy)
   label('保留 '+g.stars+' 分 · 连跳重置' + (g.hearts===1?' · 最后 1 颗':''),mid,first.y+43,14,'#494135')
  }
  box(other.x,other.y,other.w,other.h,22,choice?'#22496c':mint)
  const restart=base?'从第 '+base+' 阶重试':g.n?'从起点重试':'再试一次'
  label(restart,mid,other.y+20,18,choice?cream:navy)
  label(choice?'分数和心清零':(g.stars?'清分 · ':'')+'保留最高阶和收藏',mid,other.y+43,14,choice?'#c3e1fa':navy)
  c.restore()
 }
 function draw(g,mix=0){
  if(g.phase!=='ready'||g.tour||reviewing(g))return
  const y=H-Math.max(10,bottom)-27
  const fork=magic.kindFor(g,g.n+1)===3&&magic.branch(g.n+1)
  if(g.hold!==null||require('./home-glimpse').current(g))return
  const age=g.time-g.landed
  if((g.ribbon?.t===g.landed&&age<2.1)||(g.n===100&&age<1.2))return
  if(g.peak<3&&g.from===0||mix>=.6)return
  if(fork){
   box(mid-108,y-17,216,34,17,'#132b52ef')
   label('短按跳近台 · 长按拿奖励',mid,y,13,cream)
   return
  }
  const moon=require('./moon').kind(g)
  if(moon){
   box(mid-105,y-15,210,30,15,'#102954ea')
   label(moon===2?'对准蓝色区 · 发动星跃':'月面踏板 · 蓝色区高跳',mid,y,14,mint)
   return
  }
  if(g.n>=97&&g.n<100||g.n===100||g.n===119){
   const title=g.n===100?'进入轨道 · 蓄力变快了':destination(g).text
   box(mid-92,y-15,184,30,15,'#102954dc')
   label(title,mid,y,14,gold)
   return
  }
  if([35,42,50,58].includes(g.n)&&!g.daily&&!g.sprint){
   box(mid-100,y-16,200,32,16,'#112f50e8')
   label(g.n===42?'多按到青区 · 飞到 45 阶':'对准金心 · 借风高跳',mid,y,14,mint)
   return
  }
  const next=goal(g)
  if(!next)return
  const cleared=g.reward?.passedMiss&&g.time-g.landed<1.3
  if(!cleared&&g.n>=10&&next.name==='获得复活心')return
  if(!cleared&&next.left!==1&&g.retryAt<g.n&&age<1.8)return
  const text=cleared?'越过第 '+g.n+' 阶啦！':'再跳 '+next.left+' 阶 · '+next.name
  if(!cleared&&next.left===1&&(next.target===MAX_STAGE||previews[next.target]&&next.name===previews[next.target])){
   box(mid-102,y-15,204,30,15,'#102954ed')
   label(destination(g).text,mid,y,14,gold)
   return
  }
  const width=Math.min(W-20,92+text.length*13),x=mid-width/2
  c.save()
  c.globalAlpha*=1-cap(mix/.6)
  box(x,y-16,width,32,16,cleared?'#11605c':'#0a2c50e0')
  const count=next.target-next.start,dx=54/Math.max(1,count-1)
  if(cleared)star(x+39,y,10,gold)
  else for(let i=0;i<count;i++){
   const px=x+39+(i-(count-1)/2)*dx,lit=next.start+i<g.n
   if(lit)star(px,y,5,gold)
   else if(i===count-1)star(px,y,6,mint)
   else oval(px,y,3,3,'#6089a3')
  }
  label(text,mid+32,y,13,cleared?gold:cream)
  c.restore()
 }
 return {loss,draw}
}
module.exports.reviewing=reviewing
module.exports.goal=goal
module.exports.aim=aim
