// A short rest on any of seven consecutive pads can receive the same echo.
// Its entire lifetime belongs to this trip. It has no save slot or input area.
const {active,length}=require('./journey')
const {byId}=require('./city')
const {collection}=require('./souvenirs')
const windows=[260,350,500,670,740]
function message(g,at){
 const [stamp,moon]=collection(g)
 const {plant,light}=g.homeStyle
 switch(at){
  case 260:return moon?
   ['moon','那块月岩，今晚又发光了。','#c6baff',.83,moon]:
   ['star','院子里的一颗星，追上你了。','#ffdc90',.92]
  case 350:return ['leaf',['家里的树，又长出一片新叶。','一瓣樱花，乘风来找你了。','院子里的枫叶，红到叶尖了。'][plant],['#8cebae','#ffb4d4','#ffc069'][plant],1.06,plant]
  case 500:return ['wings','花丛里的蝴蝶，飞到这里了。','#82f8ff',1.14]
  case 670:return ['light',['树梢的星光，一闪一闪。','风一吹，树上的花灯就摇起来。','听，树梢的风铃响了。'][light],['#ffd782','#ffac8d','#85f7ff'][light],light===2?1:.91,light]
  case 740:{
   const city=stamp?.city
   return ['stamp',city==null?'故乡的邮票上，落了一粒星尘。':(city?byId(city).name:'街角')+'的晚风，藏在邮票里。','#ffe1a5',.79,stamp]
  }
 }
}
function receiver(){
 let zone=0,seen=false,hinted=false,landing,start,art,quiet,rang,cancelled
 function tick(g){
  if(g.tour)return
  const at=windows.find(n=>g.n>=n&&g.n<n+7)
  if(zone!==at){zone=at;seen=hinted=false;landing=null}
  if(!at||!g.reward||g.reward===cancelled||g.phase!=='ready'||g.hold!==null)return
  if(landing!==g.reward){
   if(seen)return
   landing=g.reward
   const e=g.skyEvent
   // Leave an uninterrupted beat for fresh encounters, the first crown and turns.
   start=Math.max(g.landed,active(g)?g.trip.start+length:g.landed,
    e?.kind==='crown'&&!e.repeat?e.start+e.duration-.35:g.landed)
   quiet=hinted||(at>=500&&g.n===at)||!!g.reward.event||start>g.landed
   art=message(g,at)
   rang=false
  }
  const age=g.time-start
  if(age<(quiet?1.23:.08)||age>7.4)return
  hinted=true
  const ring=age>=2.08&&!rang
  if(ring)seen=rang=true
  return {age,quiet,art,ring}
 }
 return {tick,cancel(){cancelled=landing}}
}
module.exports={windows,message,receiver}
