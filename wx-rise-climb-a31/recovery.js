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
 const {box,label}=require('./art')(c)
 const mid=W/2,w=button().w+32
 function loss(g){
  const first=button(),choice=g.hearts>0,other=choice?button(true):first
  const again=g.retryAt===g.n
  const base=lastStop(g.n),top=first.y-149
  const over=g.loss==='跳远了'||g.loss==='越过了踏板'
  const z=aim(g)
  c.save()
  c.fillStyle='#051d40a8';c.fillRect(0,0,W,H)
  const shade=c.createLinearGradient(0,top,0,other.y+65)
  shade.addColorStop(0,'#204775');shade.addColorStop(1,'#0b2446')
  box(mid-w/2,top,w,other.y+80-top,25,'#92dbea')
  box(mid-w/2+1.5,top+1.5,w-3,other.y+77-top,24,shade)
  label('第 '+g.n+' 阶' + (choice?'    ♥ '+g.hearts:''),mid,top+29,16,mint)
  label(again?'再试第 '+(g.n+1)+' 阶':z?.other&&z.power>z.hi&&z.power<z.other.lo?'落在两台之间':over?'跳远了':'差一点就到了',mid,top+72,26,cream)
  label(z?.other?'短按跳近台，长按跳远台':'下一跳，'+(over?'早点放开':'多按一会儿'),mid,top+112,18,gold)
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
  if(g.phase!=='ready'||g.tour||g.hold!==null||g.rift)return
  const y=H-Math.max(10,bottom)-27
  const fork=magic.kindFor(g,g.n+1)===3&&magic.branch(g.n+1)
  if(reviewing(g)){
   if(require('./spaceway/relay').enabled(g)||g.n===722&&!g.riftSeen)return
   const z=aim(g)
   if(!z)return
   const tip=fork?'短按跳近台，长按跳远台':g.missPower<z.lo?'这次多按一会儿':g.missPower>z.hi?'这次早点松手':'瞄准踏板中心'
   box(mid-102,y-16,204,32,16,'#102954ea')
   label(tip,mid,y,14,cream)
   return
  }
  if(require('./home-glimpse').current(g))return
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
   label(moon===2?'把握起跳时机，发动星跃':'把握起跳时机，跳得更高',mid,y,14,mint)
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
   label(g.n===42?'多按一会儿，可飞到 45 阶':'对准金心 · 借风高跳',mid,y,14,mint)
   return
  }
  const next=goal(g)
  if(!next)return
  const cleared=g.reward?.passedMiss&&g.time-g.landed<1.3
  if(!cleared&&next.left!==1)return
  if(!cleared&&g.n>=10&&next.name==='获得复活心')return
  const station=next.target===MAX_STAGE||previews[next.target]&&next.name===previews[next.target]
  const text=cleared?'越过第 '+g.n+' 阶啦！':station?destination(g).text:'再跳 1 阶 · '+next.name
  const width=Math.min(W-20,38+text.length*14)
  c.save()
  c.globalAlpha*=1-cap(mix/.6)
  box(mid-width/2,y-16,width,32,16,cleared?'#11605c':'#0a2c50e0')
  label(text,mid,y,14,station||cleared?gold:cream)
  c.restore()
 }
 return {loss,draw}
}
module.exports.reviewing=reviewing
module.exports.goal=goal
module.exports.aim=aim
