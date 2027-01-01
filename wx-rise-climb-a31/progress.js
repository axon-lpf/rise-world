const {active,timed}=require('./city')
const magic=require('./magic')
const {trial,earned}=require('./model')
const score=require('./score')
const memories=require('./memories')
const journey=require('./journey')
const {homeSeed}=require('./rewards')
const {cleanName}=require('./planet')
const {style}=require('./home-style')
const photos=require('./photos')
const {MAX_STAGE,stops,route,padAt,windowFor,cap,visits}=require('./route')
const PREVIEW_START=require('./preview-start')
const {isFlight,isExit,shifts,orbitIntro,offset30,offset36,pilot}=require('./spaceway/model')
const key='rise-climb-a-999-a8-'+PREVIEW_START+(PREVIEW_START===90?'-v5-contact':'-v1')
const stats=['n','peak','from','city','cityChosen','stars','combo','perfect','best','success','spent','perfectHits','misses','taps','guideCharges','musicUnlocked','bonusHearts']
const backupKey=key+'-checkpoint'
let serial=0
const blocked=new WeakSet()
const order=d=>Number.isSafeInteger(d?.serial)&&d.serial>0&&d.serial<Number.MAX_SAFE_INTEGER?d.serial:0
function write(wx,k,data){
 try{wx.setStorageSync(k,data);return true}catch(e){console.warn('进度保存失败',e.message);return false}
}
function save(wx,g,checkpoint=false){
 if(g.crossing||g.sprint||g.daily||g.city>=4&&!g.cityChosen||!active(g.city)||g.tour||g.readIssue||blocked.has(wx)||!wx.setStorageSync)return false
 const data=encode(g)
 data.serial=++serial
 const ok=write(wx,key,data)
 if(!ok||checkpoint||stops.includes(g.n)||g.loss||g.reward?.photo){
  const backed=write(wx,backupKey,data)
  return ok||backed
 }
 return true
}
function restore(d){
 try{
  if(!d||!stats.every(k=>Number.isInteger(d[k])&&d[k]>=0)||
   d.peak>MAX_STAGE||d.n>d.peak||!stops.includes(d.from)||d.from>=MAX_STAGE||!active(d.city)||d.cityChosen>1||d.guideCharges>3||
   !require('./rail').valid(d)||d.perfectHits>d.success||!magic.valid(d)||d.stars!==(d.carry?d.carry.rail+d.carry.prizes:0)+d.success+(d.railBonus??0)+2*d.perfectHits+(d.extra??0)+(d.prizes??0)||
   !Number.isInteger(d.extra??0)||(d.extra??0)<0||(d.extra??0)%2||(d.extra??0)>Math.max(0,d.perfectHits-10)*2||
   !Number.isInteger(d.flare??0)||(d.flare??0)<0||(d.flare??0)>5||
   (d.flare&&(d.loss||d.perfectHits<10||d.success<15-d.flare))||
   !Number.isFinite(d.x)||
   !Number.isFinite(d.elapsed)||d.elapsed<0||
   (d.loss!=null&&typeof d.loss!=='string'))return null
  // No marker predates authored pads. Version 1 uses the first authored
  // layout, version 2 the revised approaches to Neptune and the Sun.
  // Reserved IDs had no main save before the five Earth routes shipped.
  if(d.city>=4?d.earth!==1||!d.cityChosen:d.earth!=null)return null
  if(d.ascent!=null&&(d.ascent!==1||d.city<1||d.city>3||!d.cityChosen))return null
  if(d.riverwalk!=null&&(d.riverwalk!==1||d.ascent!==1))return null
  const ascent=d.riverwalk?2:d.ascent
  const pad=padAt({city:d.city,ascent},d.n),original=pad.kind&&d.rhythm==null
  const previous=pad.previousX!=null&&d.rhythm===1
  // Version 3 preserves local foot positions on the latest moved pads.
  const shifted=pad.priorX!=null&&d.rhythm!==3
  const dx=pad.tune||0
  const foot=d.ascent?d.x+(pad.x-route[d.n].x):d.x
  const offset=foot-(original?pad.oldX:previous?pad.previousX:shifted?pad.priorX:pad.x-dx)
  if(d.alt?Math.abs(d.x-magic.far(d.n))>magic.radius(d.n):Math.abs(offset)>(original?pad.oldWidth:previous?pad.previousWidth:pad.width)/2)return null
  const g=trial('A',d.from,d.city,d.cityChosen,ascent)
  for(const k of stats)g[k]=d[k]
  if(timed(g,d.daylight))g.daylight=d.daylight
  if(d.n===MAX_STAGE&&Number.isSafeInteger(d.legacyWin)&&d.legacyWin>0&&d.legacyWin<=20000)g.legacyWin=d.legacyWin
  if(Number.isInteger(d.legacyBest)&&d.legacyBest>0&&d.legacyBest<=9999)g.legacyBest=d.legacyBest
  if(d.carry)g.carry={...d.carry}
  g.continued=!!d.carry||d.continued===true||!!g.legacyWin
  if(Number.isInteger(d.legacyPeak)&&d.legacyPeak<=1200&&require('./stages')(d.legacyPeak)<=g.peak)g.legacyPeak=d.legacyPeak
  g.starBest=Math.max(g.stars,Number.isInteger(d.starBest)&&d.starBest<=20000?d.starBest:0)
  g.luck=d.luck||0;g.luckyPoints=d.luckyPoints||0
  g.meteors=d.meteors||0;g.alt=!!d.alt;g.prizes=d.prizes||0
  g.flare=d.flare||0;g.extra=d.extra||0
  require('./ripple').restore(g,d)
  // A legacy peak proves the stamp, but cannot identify its original city.
  if(g.peak>=30&&active(d.stampCity))g.stampCity=d.stampCity
  if(Number.isInteger(d.unseenLamp)&&d.unseenLamp>0&&d.unseenLamp<=g.peak&&visits[d.unseenLamp])g.unseenLamp=d.unseenLamp
  score.restore(g,d)
  // Pre-A12 saves have no collection flags. Only infer verifiable unlocks.
  g.auroraTail=d.auroraTail===true||g.perfect>=20
  g.century=d.century===true||g.best>=100
  const record=Number.isInteger(d.record)&&d.record>0&&d.record<=Math.max(g.peak,g.legacyPeak||0,g.best)?d.record:0
  if(g.peak===MAX_STAGE){
   if(Number.isInteger(d.bestRoute)&&d.bestRoute>=600&&d.bestRoute<=9999)g.bestRoute=d.bestRoute
   if(g.n===MAX_STAGE&&!g.from&&!g.continued&&g.taps>=g.success)g.bestRoute=Math.min(g.taps,g.bestRoute||g.taps)
  }
  g.record=Math.max(record,g.best,g.century?100:0)
  memories.restore(g,d)
  require('./scarf').restore(g,d)
  g.photos=photos.restore(g,d)
  journey.restore(g,d)
  g.hearts=earned(g.success)+g.bonusHearts-g.spent
  if(g.hearts<0)return null
  g.x=g.landingX=d.alt?d.x:original||previous||shifted?pad.x+cap(offset,11-pad.width/2,pad.width/2-11):foot+dx
  g.elapsed=d.elapsed
  if(Number.isFinite(d.padPhase)&&d.padPhase>=0&&d.padPhase<2*Math.PI)g.padPhase=d.padPhase
  g.homeName=cleanName(d.homeName)
  g.homeStyle=style(d.homeStyle)
  g.homePick=require('./card').clean(g,d.homePick)
  if(g.peak>=780)g.homeSeed=Number.isInteger(d.homeSeed)&&d.homeSeed>0&&d.homeSeed<=65535?d.homeSeed:homeSeed(g)
  if((isFlight(g.n)||isExit(g.n))&&d.space?.n===g.n&&Number.isFinite(d.space.x)&&Number.isFinite(d.space.z)){
   const n=g.n
   let z=d.space.z
   if(d.spacing!==30&&d.spacing!==36)z+=offset30[n]||0
   if(d.rhythm!==3)z+=shifts[n]||0
   if(d.relief!==1)z+=require('./spaceway/terrain').offsets[n]||0
   if(d.spacing===36)z-=pilot[n]||0
   g.spaceResume={...d.space,z:z+(offset36[n]||0)}
  }
  // The old side-view x has no physical meaning on a rear-view platform.
  if(isExit(g.n)&&!g.spaceResume)g.x=g.landingX=pad.x
  // Older saves lack the release sample. Never infer it from the loss text.
  if((d.loss||d.retryAt===g.n)&&Number.isFinite(d.missPower)&&d.missPower>=0&&d.missPower<=1)g.missPower=d.missPower
  if(!d.loss&&Number.isInteger(d.retryAt)&&d.retryAt>=g.n&&d.retryAt<=g.peak&&d.retryAt<MAX_STAGE&&d.retryAt<g.n+5)g.retryAt=d.retryAt
  if(g.n===MAX_STAGE){g.phase='won';g.zone=null}
  else{
   g.zone=windowFor(g.n,g.x,padAt(g,g.n+1))
   if(d.loss){g.phase='lost';g.loss=d.loss}
  }
  // Only a cold launch with a validated save should offer a resume choice.
  g.relays={...d.relays};g.riftExit=d.riftExit||0;g.railBonus=d.railBonus||0;g.flights=(d.flights||[]).slice();g.rail=d.rail||0;g.riftSeen=g.n===722&&g.rail===3
  g.sling=!!d.sling;g.beam=!!d.beam
  g.restored=true
  return g
 }catch(e){return null}
}
// An unreadable slot may be the newest one. Never fall through to migration.
function inspect(wx){
 for(const k of PREVIEW_START?[key]:[key,key.replace('-999-','-1200-')]){
  let pair
  try{pair=[wx.getStorageSync(k),wx.getStorageSync(k+'-checkpoint')]}
  catch(e){return {issue:'read'}}
  if(pair.every(d=>d==null||d===''))continue
  const [primary,backup]=pair
  for(const d of pair.sort((a,b)=>order(b)-order(a))){
   let g
   try{g=k===key?restore(d):require('./migrate')(d,restore)}catch(e){continue}
   if(!g)continue
   if(d===backup&&d!==primary)g.recovered=true
   return {g,legacy:k!==key,seq:order(d)}
  }
  return {issue:'bad'}
 }
 return {}
}
function load(wx,fallback=0){
 const {g,legacy,seq,issue}=inspect(wx)
 if(issue){
  blocked.add(wx)
  return Object.assign(trial('A',0,0,0),{readIssue:issue})
 }
 blocked.delete(wx)
 if(!g)return trial('A',fallback,0,fallback>0?1:0)
 serial=Math.max(serial,seq)
 if(legacy)save(wx,g,true)
 return g
}
// Only after explicit confirmation. Refuse if a valid save has reappeared.
function replaceBad(wx,next){
 if(!blocked.has(wx)||inspect(wx).issue!=='bad')return false
 blocked.delete(wx)
 if(save(wx,next,true))return true
 blocked.add(wx)
 return false
}
function encode(g){
 const data={sparks:g.sparks,ripple:g.ripple,scarf:g.scarf,threadBest:g.threadBest,luck:g.luck,luckyPoints:g.luckyPoints,meteors:g.meteors,prizes:g.prizes,alt:g.alt,extra:g.extra,flare:g.loss?0:g.flare,x:g.x,elapsed:g.elapsed,loss:g.loss,auroraTail:g.auroraTail,century:g.century,songs:g.songs,memories:{...g.memories}}
 if(g.loss){
  const power=(isFlight(g.n)?g.spaceway?.jump:g.jump)?.power??g.missPower
  if(Number.isFinite(power))data.missPower=power
 }else if(g.retryAt>=g.n){
  data.retryAt=g.retryAt
  if(g.retryAt===g.n&&Number.isFinite(g.missPower))data.missPower=g.missPower
 }
 if(g.n===MAX_STAGE&&g.legacyWin)data.legacyWin=g.legacyWin
 if(g.carry)data.carry={...g.carry}
 if(g.continued)data.continued=true
 if(g.legacyPeak)data.legacyPeak=g.legacyPeak
 if(g.legacyBest)data.legacyBest=g.legacyBest
 if(g.starBest)data.starBest=g.starBest
 if(g.bestRoute)data.bestRoute=g.bestRoute
 if(g.railBonus)data.railBonus=g.railBonus
 if(g.relays&&Object.keys(g.relays).length)data.relays={...g.relays}
 if(g.beam&&g.n===696&&g.rail===3&&!g.loss)data.beam=true
 if(g.sling&&g.n===826&&g.rail===3&&!g.loss)data.sling=true
 if(g.riftExit)data.riftExit=g.riftExit
 if(g.flights?.length)data.flights=g.flights.slice()
 if(g.rail&&!g.loss)data.rail=g.rail
 data.trip=journey.save(g)
 data.record=Math.max(g.record,g.best)
 // Keep the breathing deck in sync across restarts without advancing other animations.
 data.padPhase=((g.padPhase||0)+g.time*2.7)%(2*Math.PI)
 if(g.homeSeed)data.homeSeed=g.homeSeed
 if(g.homeName)data.homeName=cleanName(g.homeName)
 data.homeStyle=style(g.homeStyle)
 if(g.homePick)data.homePick=g.homePick
 if(g.unseenLamp)data.unseenLamp=g.unseenLamp
 if(g.stampCity!=null)data.stampCity=g.stampCity
 if(g.city>=4)data.earth=1
 if(g.n<10&&g.ascent&&!g.crossing&&!g.tour&&!g.daily&&!g.sprint){
  // Keep the old pad-relative offset readable when switching builds.
  data.ascent=1
  if(g.ascent===2)data.riverwalk=1
  data.x+=route[g.n].x-padAt(g,g.n).x
 }
 if(timed(g))data.daylight=g.daylight
 data.photos=g.photos
 // Persist side-view foot positions in A38 coordinates, in both directions.
 if(!g.alt&&route[g.n].tune)data.x-=route[g.n].tune
 if(route[g.n].priorX!=null||shifts[g.n])data.rhythm=3
 else if(route[g.n].kind)data.rhythm=route[g.n].previousX==null?1:2
 const orbit=g.spaceway
 const resume=orbit&&g.n===orbit.base+orbit.n?{n:g.n,x:orbit.x,z:orbit.z}:g.spaceResume
 // Save in A35 coordinates so switching builds preserves the foot position.
 if(resume?.n===g.n){
  data.space={...resume,z:resume.z-(offset36[g.n]||0)}
  data.spacing=30;data.relief=1
 }
 for(const k of stats)data[k]=g[k]
 // A cold restart resumes on the pad. Only confirmed misses consume the jump.
 if(g.phase==='air'){
  if(g.loss){
   data.misses++
   if(data.misses%2===0)data.guideCharges=Math.min(3,data.guideCharges+1)
  }else{
   data.taps=Math.max(0,data.taps-1)
   if(g.n>=30&&g.guideActive&&!orbitIntro(g)&&!require('./moon').kind(g)&&!magic.pads[g.n+1])data.guideCharges=Math.min(3,data.guideCharges+1)
  }
 }
 return JSON.parse(JSON.stringify(data))
}
module.exports={save,load,encode,restore,key,replaceBad}
