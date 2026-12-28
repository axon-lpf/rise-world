const m=require('../wx-rise-climb-a31/model'),s=require('../wx-rise-climb-a31/spaceway/segment'),o=require('../wx-rise-climb-a31/spaceway/model'),p=require('../wx-rise-climb-a31/progress'),r=require('../wx-rise-climb-a31/route')
const center=g=>s.inFlightSegment(g)?o.landingWindow(s.sceneFor(g)).center*940:g.zone.center*r.duration,fx=()=>{}
let g=m.trial('A',0,2,1),diff={}
function jump(g,t){s.begin(g);s.charge(g,t,fx);s.release(g,t,fx)}
function finish(g){while(g.phase==='air')s.tick(g,1/30,fx)}
for(let i=0;i<999;i++){
if(require('../wx-rise-climb-a31/magic').pads[i+1]===1){
 const magic=require('../wx-rise-climb-a31/magic'),a=require('assert/strict')
 const snapshot=p.encode(g)
 for(const phase of [undefined,-1,Infinity,'bad',7])a.equal(p.restore({...snapshot,padPhase:phase}).padPhase,undefined)
 for(let k=0;k<120;k++){
  const x=p.restore(snapshot);x.time=k/30
  const y=p.restore(p.encode(x))
  for(const dt of [0,.1,.7]){
   x.time+=dt;y.time+=dt
   a(Math.abs(magic.width(x)-magic.width(y))<1e-8)
   for(const delta of [0,55,65,75]){
    let u={delta},v={delta};magic.apply(x,u);magic.apply(y,v)
    a.equal(u.ok,v.ok);a.equal(u.prize,v.prize)
   }
  }
 }
}
let t=Math.round(center(g)),h=p.restore(p.encode(g))
if(!h)throw Error(i)
jump(g,t);let j=p.restore(p.encode(g))
for(let [k,a] of [['ready',h],['air',j]]){
if(!a){(diff[k+'null']??=[]).push(i);continue}
if(Math.abs(center(a)-t)>.51)(diff[k+'time']??=[]).push(i)
jump(a,t);finish(a)}
finish(g)
for(let [k,a] of [['ready',h],['air',j]])if(a)for(let f of ['stars','n','hearts','guideCharges','perfect','taps','rail','misses','flare','luck'])if(a[f]!==g[f])(diff[k+f]??=[]).push(i)
if(g.n!==i+1)throw Error(i)
}
require('node:assert/strict').deepEqual(diff,{});console.log('999 ready + 999 air OK',g.stars)

