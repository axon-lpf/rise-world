const magic=require('./magic')
const {pitch}=require('./landing')
const {padAt,MAX_STAGE,route,visits,stops,lastStop,shot,point,windowFor,power,cap,minPress}=require('./route')
const heartGoals=[5,20,40,60,80]
const nextHeart=g=>!g.tour&&heartGoals.find(goal=>goal>g.success&&goal<=MAX_STAGE-g.from)
const {collection,settle}=require('./rewards')
const journey=require('./journey')
const photos=require('./photos')
const {style}=require('./home-style')

function trial(mode,base=0,city=0,cityChosen=0,ascent=0){
 const journeyStart={ascent,city}
 const start=padAt(journeyStart,base)
 return {
  sling:false,beam:false,lightTap:null,
  mode,continued:false,carry:null,legacyWin:0,starBest:0,bestRoute:0,rift:null,relays:{},riftExit:0,riftSeen:false,flights:[],railBonus:0,rail:0,remote:false,sparks:0,ripple:0,threadBest:0,scarf:0,ribbon:null,luck:0,luckyPoints:0,meteors:0,alt:false,prizes:0,rainAt:null,flare:0,extra:0,wonder:null,retryAt:-1,missPower:null,peak:base,n:base,phase:'ready',time:0,x:start.x,from:base,city,ascent,cityChosen,hold:null,jump:null,zone:windowFor(base,start.x,padAt(journeyStart,base+1)),
  pressAt:-10,briefTapAt:-10,tickAt:-10,notch:0,revivedAt:-10,encounter:null,
  landed:-10,departed:-10,stars:0,combo:0,perfect:0,best:0,record:0,hearts:0,success:0,
  taps:0,misses:0,spent:0,perfectHits:0,elapsed:0,started:false,
  guideCharges:0,guideActive:false,musicUnlocked:0,songs:0,memories:{},bonusHearts:0,
  skyEvent:null,trip:null,auroraTail:false,century:false,homeSeed:0,homeName:'',homeStyle:style(),homePick:'',photos:{},
  reward:null,unseenLamp:0,stampCity:null,loss:null,landingX:start.x,spaceway:null,spaceResume:null
 }
}
function begin(g){
 if(g.phase!=='ready'||g.hold!==null||g.crossing&&g.n>=g.crossing.end||g.tour&&g.n>=g.tour.end)return false
 g.started=true
 g.hold=0
 g.guideActive=g.n<30||g.guideCharges>0||!!magic.pads[g.n+1]
 g.pressAt=g.time
 g.briefTapAt=-10
 g.tickAt=-10
 g.notch=0
 return true
}
function charge(g,ms,sfx){
 if(g.hold===null||g.phase!=='ready')return
 g.hold=power(ms)
 // Match the original spring's detents. Skip missed ticks on slow frames.
 const notch=Math.floor(9*Math.pow(g.hold,1.1))
 if(notch>g.notch){
  g.notch=notch
  g.tickAt=g.time
   sfx('charge',.82+.54*g.hold,g.n>=990?.12:route[g.n].kind?.19+.16*g.hold:.28+.2*g.hold)
 }
}
function release(g,ms,sfx){
 if(g.hold===null||g.phase!=='ready')return
 g.hold=null
 if(ms<minPress){g.guideActive=false;g.briefTapAt=g.time;return}
 if(g.n>=30&&g.guideActive&&!magic.pads[g.n+1])g.guideCharges=Math.max(0,g.guideCharges-1)
 g.taps++
 g.reward=null
 const q=power(ms)
 g.jump={...shot(g.n,g.x,q,g),power:q,age:0}
 magic.apply(g,g.jump)
 const band=require('./route').breeze(g)
 if(band&&q>band.lo&&q<=band.hi){
  const end=route[45],t=1.04,vy=(end.y-route[42].y)/t+1360*t
  Object.assign(g.jump,{leap:3,t,vy,vx:(end.x-g.x)/t,end:end.x,delta:0,ok:true,perfect:Math.abs(q-band.center)<.04})
 }
 // A rising current bends only the middle of a successful arc.
 if(!g.daily&&!g.sprint&&!g.tour&&g.jump.ok&&g.jump.perfect&&[35,42,50,58].includes(g.n))g.jump.wind=true
 require('./meteor').launch(g,g.jump)
 g.phase='air'
 g.departed=g.time
 sfx('snap',.82+.36*q,(g.n>=990?.26:route[g.n].kind?.47:.61)+.12*Math.sqrt(q))
}
function land(g,sfx){
 const j=g.jump
 if(j.leap&&g.n===42){g.flights.push(42);g.n=44}
 const target=padAt(g,++g.n)
 const oldPeak=g.peak
 const newLamp=g.n>g.peak&&!!visits[g.n]
 if(newLamp&&g.n===30&&!g.tour)g.stampCity=g.city
 if(newLamp&&!g.unseenLamp)g.unseenLamp=g.n
 g.landed=g.time
 g.landingX=j.end
 const leftAlt=g.alt
 g.alt=!!j.alt
 const center=g.alt?magic.far(g.n):target.x,r=g.alt?magic.radius(g.n):target.width/2-11
 g.x=cap(j.end,center-r,center+r)
 g.phase=g.n===MAX_STAGE?'won':'ready'
 g.peak=Math.max(g.peak,g.n)
 if(g.n<MAX_STAGE)g.zone=windowFor(g.n,g.x,padAt(g,g.n+1))
 g.success++
 if(g.n===MAX_STAGE&&!g.from&&!g.continued&&!g.daily&&!g.sprint&&!g.tour){
  g.bestRoute=Math.min(g.taps,g.bestRoute||g.taps)
 }
 g.combo++
 g.best=Math.max(g.best,g.combo)
 if(g.carry)g.legacyPeak=Math.max(g.legacyPeak||0,g.best,g.perfect)
 if(!g.tour)g.record=Math.max(g.record,g.best)
 g.perfect=j.perfect?g.perfect+1:0
 if(j.perfect)g.perfectHits++
 const charged=g.flare>0,bonus=charged&&j.perfect?2:0
 if(charged)g.flare--
 const finale=charged&&!g.flare
 if(finale)g.rainAt=g.time
 if(g.perfect&&g.perfect%10===0&&g.n<MAX_STAGE)g.flare=5
 const ripple=require('./ripple').land(g,charged)
 g.extra+=bonus
 const meteor=j.meteor
 if(meteor)g.meteors|=meteor.bit
 // The hidden lucky tag must not replace the posted far-island prize.
 // Keep separately earned meteor points in their own save ledger.
 const golden=!j.alt&&j.perfect&&require('./lucky').kind(g,g.n-1)===2
 const prize=j.alt?j.prize+(meteor?.bonus||0):golden?2:meteor?meteor.bonus:j.prize||0
 if(golden||meteor?.shower)g.luckyPoints+=golden?2:meteor.bonus
 g.prizes+=prize
 const distance=j.leap?4*(j.leap-1):0
 g.railBonus=(g.railBonus||0)+distance
 const gain=(j.perfect?3:1)+bonus+prize+distance
 g.stars+=gain
 if(!g.tour&&!g.sprint&&!g.daily)g.starBest=Math.max(g.starBest||0,g.stars)
 const heart=!g.sprint&&!g.tour&&heartGoals.includes(g.success)
 if(heart)g.hearts++
 require('./scarf').award(g,oldPeak)
 const rewards=settle(g)
 const {chain}=rewards
 const stage=({3:chain?'arrival':'welcome',10:'flock',30:'flight',60:'arrival',100:'flight',120:'arrival',160:'star',200:'flight',240:'arrival',300:'flight',360:'star',420:'arrival',500:'flight',540:'star',600:'flight',660:'arrival',780:'star',850:'arrival',900:'flight',935:'star',999:'flight'})[g.n]
 if(g.n===60||g.n===90)g.wonder={step:g.n,start:g.time}
 if(visits[g.n])g.encounter={step:g.n,start:g.time}
 // One landing, one primary cue and one vibration, even at a milestone.
 const lamp=g.n>=991&&g.n<999&&!g.daily&&!g.sprint&&!g.tour
 const cue=lamp?'star':meteor?'star':stage||(heart?'gift':chain?'chain':j.perfect?'perfect':stops.includes(g.n)?'star':'land')
 g.reward={...rewards,ripple,golden,meteor,heart,perfect:j.perfect,stage,newLamp,gain,charged,finale,prize,leftAlt}
 if(j.leap&&g.n===45)g.reward.windRide=true
 if(g.retryAt>=0&&g.retryAt<g.n){
  if(g.retryAt===g.n-1||g.reward.windRide&&g.retryAt===42)g.reward.passedMiss=true
  g.missPower=null;g.retryAt=-1
 }
 if(!g.crossing&&!g.tour&&photos.capture(g))g.reward.photo=true
 if(!g.crossing)journey.landed(g)
 const level=cue==='perfect'?(target.kind?.79+.12*Math.min(1,g.perfect/5):.9-.02*Math.min(8,Math.max(0,g.perfect-8))):cue==='land'?.76:.88
 const weight=g.n>300&&g.n<400&&(cue==='land'||cue==='perfect')?.81:1
 sfx(cue,weight*(lamp?.88+.065*(g.n-991):meteor?1.1+.08*meteor.type:cue==='perfect'?(ripple?1.42:pitch(g.perfect)):1),level*(cue==='perfect'&&g.perfect%5?.78:1),stage||heart||j.leap||j.perfect&&g.perfect%10===0?'medium':'light')
}
function tick(g,dt,sfx,flightRate=1){
 if(g.phase==='lost'||g.phase==='won'){
  if(g.phase==='won')g.time+=dt
  return
 }
 g.time+=dt
 if(g.started)g.elapsed+=dt
 if(g.phase!=='air')return
 const j=g.jump
 j.age+=dt*(flightRate>1&&!j.ok?1:flightRate)
 if(j.age<j.t)return
 if(j.ok){land(g,sfx);return}
 const p=point(j,j.age)
 if(!j.missed){
  j.missed=true
  const over=j.vx*j.delta>0
  g.loss=over?'跳远了':'差一点就到了'
  sfx(over?'over':'short',1,.8,'medium')
 }
 if(p.y<j.y-105||p.x< -60||p.x>450)miss(g)
}
function miss(g){
 g.sparks=g.ripple=g.flare=0
 g.phase='lost';g.rail=0;g.remote=false;g.sling=false;g.beam=false;g.lightTap=null
 g.skyEvent=null
 if(g.trip)g.trip.ended=true
 g.misses++
 if(g.misses%2===0)g.guideCharges=Math.min(3,g.guideCharges+1)
}
function retry(g,heart,sfx){
 if(g.phase!=='lost'||(heart&&!g.hearts&&!g.crossing))return
 const retryAt=g.n
 if(!heart){
  const trip=journey.save(g)
  const keep={...collection(g),luck:g.luck,retryAt,misses:g.misses,guideCharges:g.guideCharges}
  Object.assign(g,trial(g.mode,lastStop(g.n),g.city,g.cityChosen,g.ascent),keep)
  journey.restore(g,{trip})
  sfx('press',1,.65)
  return
 }
 g.retryAt=retryAt
 g.missPower=(require('./spaceway/model').isFlight(g.n)?g.spaceway:g)?.jump?.power??g.missPower
 if(!g.crossing){g.spent++;g.hearts--}
 g.started=false
 g.perfect=g.combo=0
 g.phase='ready'
 g.x=g.landingX=g.alt?magic.far(g.n):padAt(g,g.n).x
 g.zone=windowFor(g.n,g.x,padAt(g,g.n+1))
 g.jump=g.hold=g.loss=g.reward=g.encounter=null
 g.spaceway=g.spaceResume=null
 g.landed=g.time-1
 g.revivedAt=g.time
 sfx('revive',1,.92,'light')
}
const earned=n=>heartGoals.filter(goal=>goal<=n).length
module.exports={earned,trial,begin,charge,release,tick,land,miss,retry,nextHeart}
