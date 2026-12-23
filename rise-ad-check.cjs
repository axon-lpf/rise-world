const assert=require('node:assert/strict'),fs=require('node:fs')
const {rewarded}=require('./wx-rise-world/reward-ad')
const head=fs.readFileSync('rise-world-check.cjs','utf8').split('R.init().then(')[0]
const {R,setup}=Function('require','__dirname',head+';return {R,setup}')(require,process.cwd())
const tick=()=>new Promise(r=>setImmediate(r))
async function run(){
 assert.equal(rewarded({},''),null)
 let close,error,shows=0,loads=0
 const ad={onClose:f=>{close=f},onError:f=>{error=f},
  show:async()=>{shows++},load:async()=>{loads++}}
 const watch=rewarded({createRewardedVideoAd:()=>ad},'test')
 let p=watch();await tick();assert.equal(await watch(),false)
 close({isEnded:false});assert.equal(await p,false)
 p=watch();await tick();close({isEnded:true});assert.equal(await p,true)
 close({isEnded:true})
 p=watch();await tick();error();assert.equal(await p,false)
 assert.equal(shows,3);assert.equal(loads,0)
 await R.init()
 let complete,calls=0
 const q=setup(1,{farthest:10},{preview:10,watchAd:()=>{calls++;return new Promise(r=>{complete=r})}})
 q.frame(300);q.shoot(150);assert.equal(q.m.s.phase,'end')
 const points=q.m.pts,built=q.m.built
 q.tap(180,431);assert(q.m.adPending);q.tap(180,431);assert.equal(calls,1)
 complete(false);await tick();assert.equal(q.m.s.phase,'end');assert(!q.m.adPending)
 q.tap(180,431);complete(true);await tick()
 assert.equal(q.m.s.phase,'ready');assert(q.m.adUsed)
 assert.equal(q.m.pts,points);assert.equal(q.m.built,built);assert.equal(q.m.revives,0)
 q.frame(300);q.shoot(150);q.tap(180,431);assert.equal(calls,2)
 q.close()
 console.log('OK: rewarded ad completion, cancellation, duplicate protection and one revive per run')
}
run().catch(e=>{console.error(e);process.exitCode=1})
