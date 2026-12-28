const a=require('assert/strict'),get=p=>require('../wx-rise-climb-a31/'+p)
const m=get('model'),s=get('spaceway/segment'),p=get('progress'),o=get('spaceway/model'),r=get('route'),fx=()=>{}
const g=m.trial('A',0,2,1)
function center(h){return Math.round(s.inFlightSegment(h)?o.landingWindow(s.sceneFor(h)).center*940:h.zone.center*r.duration)}
function jump(h,ms){
 a(s.begin(h));s.charge(h,ms,fx);s.release(h,ms,fx)
 while(h.phase==='air')s.tick(h,1/30,fx)
}
const prior={538:745,539:672,825:379,826:534}
while(g.n<827){
 const n=g.n
 if(prior[n]){
  let h=p.restore(p.encode(g)),saved=g.stars
  for(const ms of [prior[n],center(g)-(n<600?270:170),center(g)+(n<600?290:170)]){
   jump(h,ms);a.equal(h.phase,'lost')
   h=p.restore(p.encode(h));m.retry(h,true,fx)
   h=p.restore(p.encode(h));a.equal(h.stars,saved)
   a(Math.abs(h.missPower-ms/(n<600?r.duration:940))<1e-6)
   a(get('recovery').reviewing(h))
  }
  jump(h,center(h));a.equal(h.n,n+1);a.equal(h.missPower,null);a.equal(h.retryAt,-1)
  console.log(n,'OK')
 }
 jump(g,center(g));a.equal(g.n,n+1)
}
