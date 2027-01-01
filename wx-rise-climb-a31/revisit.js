// A short trip never becomes the active main save. Only bank() can send
// first sightings and earned tracks back across the boundary.
const {trial}=require('./model')
const {visits}=require('./route')
const {byKey,blocked,fits,active}=require('./journey')

function firstStop(e){
 for(let n=e.lo;n<=e.hi;n++){
  if(fits(e,n)&&!blocked({n,phase:'ready',combo:3,perfect:3}))return n
 }
}

function plan(main,key){
 if(main.tour||!['ready','won'].includes(main.phase))return null
 const limit=main.peak
 if(Number.isInteger(key)&&visits[key]&&key<=limit){
  // At the last unlocked stop, replay the approach, including the last jump home.
  const from=key===limit?Math.max(0,key-12):key
  return {from,end:Math.min(limit,from+12),place:key,title:visits[key]}
 }
 const e=byKey[key]
 if(!e||main.memories[key])return null
 const n=firstStop(e)
 if(!n||n>limit)return null
 // Start after the previous stop's celebration, even at a frontier such as 31.
 const from=visits[n-1]?n-1:visits[n-2]?n-2:n-3
 return {from,end:Math.min(limit,from+8),target:key,title:e.title}
}

function launch(main,route){
 const g=trial('A',route.from,main.city,1)
 if(g.n===60&&route.place===60)g.wonder={step:60,start:0}
 g.peak=main.peak
 g.homeSeed=main.homeSeed
 g.homeStyle={...main.homeStyle}
 g.homePick=main.homePick
 g.stampCity=main.stampCity
 if(main.daylight!=null)g.daylight=main.daylight
 g.songs=main.songs
 g.musicUnlocked=main.musicUnlocked
 g.memories={...main.memories}
 g.tour={...route,origin:main.photos.home?.city,back:main.n,finished:main.phase==='won',found:[],song:''}
 return g
}

function bank(main,g){
 const tour=g.tour
 if(!tour||g.phase==='lost'||g.n>Math.min(tour.end,main.peak))return false
 const {id,n}=g.trip||{}
 let changed=false
 if(n===g.n&&byKey[id]&&g.memories[id]&&!main.memories[id]){
  main.memories={...main.memories,[id]:g.memories[id]}
  tour.found.push(id)
  changed=true
 }
 if(g.reward?.music&&g.combo>=10&&(g.songs&~main.songs)){
  main.songs|=g.songs
  main.musicUnlocked=1
  tour.song=g.reward.song
  changed=true
 }
 return changed
}
function ended(g){
 if(g.phase==='lost')return true
 if(g.n<g.tour.end||active(g))return false
 if(g.n===60&&g.tour.place===60&&require('./wonder').age(g)>=0)return false
 return g.time-g.landed>=(g.phase==='won'?2.8:1.45)
}
module.exports={plan,firstStop,launch,bank,ended}
