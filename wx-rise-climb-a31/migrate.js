// Read legacy slots only. Preserve every old run for the original client.
const stage=require('./stages')
const {route,lastStop}=require('./route')

module.exports=function migrate(d,restore){
 if(!d||!['n','peak','from','success','perfectHits','stars','city','cityChosen','spent','bonusHearts'].every(k=>Number.isSafeInteger(d[k])&&d[k]>=0)||
  d.n>d.peak||d.peak>1200||d.from>d.n||d.success>d.n-d.from||d.perfectHits>d.success||!require('./city').legacy(d.city)||d.combo>d.best||d.best>d.success||d.perfect>d.perfectHits||d.taps<d.success||
  d.stars!==d.success+2*d.perfectHits+(d.railBonus||0)+(d.extra||0)+(d.prizes||0))return null
 if(!Array.isArray(d.flights||[])||d.success+(d.railBonus||0)/4!==d.n-d.from)return null
 const n=stage(d.n),peak=stage(d.peak),same=d.n<600
 const v={...d,legacyWin:d.n===1200?d.stars:0,n,peak,bestRoute:0,legacyBest:d.bestRoute,legacyPeak:d.peak,continued:d.n>0,
  unseenLamp:stage(d.unseenLamp||0),memories:{},photos:{},starBest:Math.max(d.starBest||0,d.stars)}
 for(const [k,m] of Object.entries(d.memories||{}))if(m)v.memories[k]=m===true?true:{...m,n:stage(m.n)}
 for(const [k,p] of Object.entries(d.photos||{}))if(p)v.photos[k]={...p,original:p.n,legacy:true,n:stage(p.n)}
 if(!same){
  // Freeze earned bonuses. Only new flights use the compressed route geometry.
  const carry={n:d.n,from:d.from,success:d.success,hits:d.perfectHits,extra:d.extra||0,rail:d.railBonus||0,prizes:d.prizes||0,stars:d.stars}
  Object.assign(v,{carry,from:lastStop(Math.min(998,stage(d.from))),prizes:0,railBonus:0,rail:0,flights:[],
   relays:{},riftExit:undefined,meteors:0,alt:false,luckyPoints:0,luck:0,space:null,trip:null,retryAt:d.retryAt===d.n?n:-1,
   x:route[n].x-(route[n].tune||0),rhythm:3,missPower:null,ripple:0,sparks:0})
 }
 return restore(v)
}
