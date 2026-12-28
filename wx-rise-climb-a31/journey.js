// Each entry is an area-specific draw. Lower weights are rarer.
const roster=[
 ['rainbow','海湾彩虹','城市与云海',6,73,2],
 ['balloons','热气球群','城市与海湾',6,49,5],
 ['fireworks','暮色烟花','日落海湾',21,46,2],
 ['airliner','穿云客机','海湾与云海',31,76,4],
 ['wildGeese','候鸟归途','城市与云海',6,69,4],
 ['sunHalo','日晕','云海上空',52,83,2],
 ['liftOff','火箭升空','大气层边缘',84,92,4],
 ['station','轨道空间站','地月航线',113,117,2],
 ['formation','卫星列队','近地轨道',104,108,3],
 ['moonBuggy','月球车','月面',124,139,4],
 ['astronaut','月面行者','月面',124,139,2],
 ['probePass','深空探测器','月海与深空',141,891,4],
 ['vortex','沙尘旋风','火星赤境',180,218,3],
 ['marsBuggy','火星车','火星赤境',180,218,2],
 ['twinComet','冰蓝双尾彗','深空',240,899,4],
 ['nova','超新星','深空与新家',240,995,1],
 ['visitor','星际访客','深空与新家',219,995,4],
 ['ringLight','星环点灯','个人星球',937,995,3]
].map(([id,title,condition,lo,hi,weight])=>({id,title,condition,lo,hi,weight}))
const byKey=Object.fromEntries(roster.map(e=>[e.id,e]))
const {visits}=require('./route')
const {nearTurn,BOUNDARY}=require('./spaceway/model')
const length=4.25
const surface=id=>id==='moonBuggy'||id==='astronaut'||id==='vortex'||id==='marsBuggy'
const fits=(e,n)=>e.lo<=n&&n<=e.hi&&
 !(e.id==='twinComet'&&n>=313&&n<=386)&&
 !(e.id==='probePass'&&((n>=180&&n<240)||(n>=531&&n<=600)))
function blocked(g){
 const {n,combo:c,perfect:p,reward:r}=g
 if(g.phase!=='ready'||n<6||n>995||n>=95&&n<=103)return true
 if((!g.tour&&(n>=713&&n<=726||n>=741&&n<=755))||nearTurn(n)||n>=416&&n<=422||Math.abs(n-BOUNDARY)<=4||Math.abs(n-760)<=2)return true
 if(visits[n]||visits[n+1]||visits[n+2])return true
 if(g.encounter&&g.time-g.encounter.start<(g.encounter.step===30?3.95:3.5))return true
 if(g.skyEvent&&g.time-g.skyEvent.start<g.skyEvent.duration)return true
 if(r&&(r.event||r.stage||r.guide||r.music||r.heart||r.bonusHeart||r.newTail||r.chain))return true
 for(const d of [1,2]){
  if((c+d)%30===0||(c+d)%50===0||p+d===10||p+d===20)return true
 }
 return false
}
function choose(g,random){
 let pool=roster.filter(e=>fits(e,g.n)&&e.id!==g.trip?.id)
 if(!pool.length)return
 if(g.tour?.target&&!g.trip)return pool.find(e=>e.id===g.tour.target)
 if(g.tour||!g.trip&&g.from===0&&g.n<8){
  const unseen=pool.filter(e=>!g.memories[e.id])
  if(unseen.length)pool=unseen
 }
 // Unseen entries have a head start. No second roll during rendering.
 const weight=e=>e.weight*(g.memories[e.id]?1:3)
 let ticket=random()*pool.reduce((s,e)=>s+weight(e),0)
 return pool.find(e=>(ticket-=weight(e))<0)||pool[pool.length-1]
}
function landed(g,random=Math.random){
 const {n,time,trip}=g
 if(trip){
  const r=g.reward
  if(g.phase==='won'||r&&(r.stage||r.event||r.bonusHeart||r.newTail||r.music||r.heart))trip.ended=true
  if(n<trip.next||time-trip.start<12)return
 }
 if(blocked(g))return
 const first=!trip&&g.from===0&&n<8
 // The handoff is deliberately quiet. Don't spend that time as a pity
 // timer and force a constellation on the very first pad after it.
 const orbit=n>=104&&n<120
 const near=n>=84&&n<220&&!orbit
 const late=!orbit&&trip&&n-trip.next>=4
 const wanted=g.tour?.target
 const seeking=wanted&&!trip
 if(seeking){
  const entry=byKey[wanted]
  if(!fits(entry,n))return
  // Don't postpone the last eligible landing into a protected milestone.
  if(n<Math.min(entry.lo+2,g.tour.end)&&fits(entry,n+1)&&
   !blocked({n:n+1,phase:'ready',combo:g.combo+1,perfect:g.perfect+1})&&random()>=.56)return
 }else if(!late&&random()>=(first?(n===7?1:.58):near?.67:.43))return
 const event=choose(g,random)
 if(!event)return
 const id=event.id,fresh=!g.memories[id]
 const gap=id==='formation'?9:n<30?9+Math.floor(random()*4):n<240?9+Math.floor(random()*5):16+Math.floor(random()*12)
 g.trip={id,n,start:time,next:n+gap,dir:random()<.5?1:-1,fresh}
 if(fresh)g.memories={...g.memories,[id]:{n,city:g.city}}
}
function active(g){
 const e=g.trip
 if(!e||e.ended||g.phase==='lost'||g.phase==='won')return null
 const age=g.time-e.start
 return age>=0&&age<length?e:null
}
// Resume the cooldown without replaying an event on cold launch.
function save(g){
 const trip=g.trip
 return trip?{id:trip.id,n:trip.n,next:trip.next,age:Math.min(12,g.time-trip.start)}:null
}
function restore(g,d){
 const e=d.trip
 if(e&&byKey[e.id]&&g.memories[e.id]&&Number.isInteger(e.n)&&e.n>0&&e.n<=g.peak&&
   Number.isInteger(e.next)&&e.next>e.n&&e.next<=e.n+27&&Number.isFinite(e.age)&&e.age>=0){
  g.trip={id:e.id,n:e.n,next:e.next,start:g.time-Math.min(12,e.age),ended:true}
 }
}
module.exports={roster,byKey,surface,landed,active,blocked,choose,fits,length,save,restore}
