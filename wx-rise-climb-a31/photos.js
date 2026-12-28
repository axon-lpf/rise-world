// Store the first landing facts, never screenshots or a share history.
const ids=['orbit','crown','home']
const {style}=require('./home-style')
const titles=['初入太空','百跳星冠','抵达新家']
const goals=['到达第 100 阶','连续跳跃 100 阶','到达第 999 阶']
function flight(g){
 return g.railBonus||g.carry?{...(g.carry?{carry:g.carry}:{}),railBonus:g.railBonus||0,success:g.success,flights:g.flights.slice(),relays:{...g.relays},...(g.riftExit?{riftExit:g.riftExit}:{})}:{}
}
function capture(g){
 if(g.n!==100&&g.combo!==100&&g.n!==999)return false
 const facts={...flight(g),n:g.n,city:g.city,from:g.from,perfect:g.perfectHits,stars:g.stars,...(g.luckyPoints?{luck:g.luck,luckyPoints:g.luckyPoints}:{}),...(g.meteors?{meteors:g.meteors}:{}),...(g.prizes?{prizes:g.prizes}:{}),...(g.extra?{extra:g.extra}:{})}
 let fresh=false
 function keep(id){
  if(g.photos[id])return
  // A later lunar trip may change the garden, never the first home portrait.
  const record=id==='home'?{...facts,moonRock:!!g.memories.moonBuggy,homeStyle:style(g.homeStyle)}:facts
  g.photos={...g.photos,[id]:record}
  fresh=true
 }
 if(g.n===100)keep('orbit')
 if(g.combo===100)keep('crown')
 if(g.n===999)keep('home')
 return fresh
}
function restore(g,d){
 const photos={}
 const crown=g.memories.crown
 for(const id of ids){
  const chain=id==='crown'
  const n=chain?crown?.n||0:id==='orbit'?100:999
  if(chain?!crown&&!g.century:g.peak<n)continue
  let p=d.photos?.[id]
  if(p&&p.railBonus==null&&d.railBonus&&p.n===d.n&&p.stars===d.stars&&p.perfect===d.perfectHits&&p.from===d.from&&p.city===d.city)p={...p,...flight(d)}
  if(p?.legacy===true&&Number.isInteger(p.original)&&p.original>=100&&p.original<=1200&&require('./stages')(p.original)===p.n&&p.n<=g.peak&&(!n||n===p.n)&&(p.city==null||Number.isInteger(p.city)&&p.city>=0&&p.city<=3)){
   photos[id]={...p};continue
  }
  if(p&&Number.isInteger(p.n)&&p.n>=100&&p.n<=g.peak&&(!n||p.n===n)&&
   Number.isInteger(p.city)&&p.city>=0&&p.city<4&&
   Number.isInteger(p.from)&&p.from>=0&&p.from<p.n&&
   Number.isInteger(p.perfect)&&p.perfect>=0&&p.perfect<=(p.carry?p.success:p.n-p.from)&&
   Number.isInteger(p.extra??0)&&(p.extra??0)>=0&&!(p.extra%2)&&(p.extra??0)<=2*Math.max(0,p.perfect-10)&&
   require('./magic').valid(p)&&(!p.railBonus&&!p.carry||Number.isInteger(p.success)&&p.success>=p.perfect&&require('./rail').valid({...p,perfectHits:p.perfect}))&&p.stars===(p.railBonus||p.carry?p.success+p.railBonus+(p.carry?p.carry.rail+p.carry.prizes:0):p.n-p.from)+2*p.perfect+(p.extra??0)+(p.prizes??0)&&(!chain||(p.carry?p.success:p.n-p.from)>=100)){
   photos[id]={...flight(p),n:p.n,city:p.city,from:p.from,perfect:p.perfect,stars:p.stars,...(p.luckyPoints?{luck:p.luck,luckyPoints:p.luckyPoints}:{}),...(p.meteors?{meteors:p.meteors}:{}),...(p.prizes?{prizes:p.prizes}:{}),...(p.extra?{extra:p.extra}:{})}
   if(id==='home'&&typeof p.moonRock==='boolean')photos[id].moonRock=p.moonRock
   if(id==='home'&&p.homeStyle)photos[id].homeStyle=style(p.homeStyle)
  }else{
   // A previous high score does not prove which city that trip began in.
   const rec={n}
   if(chain&&Number.isInteger(crown?.city))rec.city=crown.city
   else if(id==='orbit'&&crown?.n===100&&(!p||p.city===crown.city))rec.city=crown.city
   if(id==='home'&&g.n===999&&!p)Object.assign(rec,{...flight(d),city:g.city,from:g.from,perfect:g.perfectHits,stars:g.stars,...(g.luckyPoints?{luck:g.luck,luckyPoints:g.luckyPoints}:{}),...(g.meteors?{meteors:g.meteors}:{}),...(g.prizes?{prizes:g.prizes}:{}),...(g.extra?{extra:g.extra}:{})})
   photos[id]=rec
  }
 }
 return photos
}
module.exports={ids,titles,goals,capture,restore}
