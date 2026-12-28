const assert=require('node:assert/strict'),get=p=>require('../wx-rise-climb-a31/'+p)
const m=get('model'),r=get('route'),magic=get('magic'),noop=()=>{}
function jump(n,time,delta=0){
 const g=m.trial('A',n,2,1)
 g.luck=1;g.time=time
 const ms=Math.round(g.zone.center*r.duration)+delta
 m.begin(g);m.charge(g,ms,noop);m.release(g,ms,noop)
 const j=g.jump
 while(g.phase==='air')m.tick(g,1/30,noop)
 assert.equal(g.n,n+1)
 assert.equal(g.stars,g.reward.gain)
 return {j,g}
}
for(const t of [1028.1333333331372,1028.2333333331371,...Array.from({length:1000},(_,i)=>i*.003),...[-1e-6,0,1e-6].map(d=>Math.acos(1-10/23)/2.7+d)]){
 const {j,g}=jump(981,t)
 const expected=j.span<=r.route[982].width+10?2:0
 assert.equal(g.reward.prize,expected)
 assert.equal(g.stars,3+expected)
 assert.equal(j.span,magic.width({n:981,time:t}))
}
for(let n=39;n<=41;n++)for(const delta of [0,95]){
 const {j,g}=jump(n,0,delta)
 assert.equal(g.reward.golden,j.perfect)
 assert.equal(g.reward.prize,j.perfect?2:0)
 assert.equal(g.stars,j.perfect?5:1)
}
console.log('1005 width samples and 6 golden jumps OK')
