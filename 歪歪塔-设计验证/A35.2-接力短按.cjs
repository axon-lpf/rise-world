const assert=require('node:assert/strict'),get=k=>require('../wx-rise-climb-a31/'+k)
const s=get('spaceway/segment'),r=get('spaceway/relay'),m=get('model'),o=get('spaceway/model')
let lines=[],count=0
const c=new Proxy({fillText(t){lines.push(t)}},{get:(t,k)=>t[k]||(()=>{})})
for(const n of [740,755])for(const ms of [0,16,33,50,64,64.9,...Array.from({length:936},(_,i)=>65+i)]){
 const g=m.trial('A',n,2,1)
 s.begin(g);g.relayAim=true;s.charge(g,ms,()=>{});lines=[];r.paint(c,g,{W:390,H:844,bottom:34})
 s.release(g,ms,()=>{})
 const expected=g.phase==='air'?['松手到 '+(n+g.spaceway.jump.step)+' 阶']:[]
 assert.deepEqual(lines.filter(t=>t.startsWith('松手到')),expected,n+' at '+ms+' ms '+lines)
 if(ms<o.MIN_PRESS_MS)assert.equal(g.taps,0)
 count++
}
console.log(count,'OK')
