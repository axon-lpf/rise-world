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
 assert.equal(shows,3);assert.equal(loads,3)
 let loaded
 ad.load=()=>new Promise(r=>{loaded=r})
 p=watch();watch.cancel();loaded();await tick()
 assert.equal(await p,false);assert.equal(shows,3)
 const stale=close
 ad.load=async()=>{}
 p=watch();await tick();stale({isEnded:true});close({isEnded:false});assert.equal(await p,false)
 ad.load=async()=>{throw Error('offline')}
 assert.equal(await watch(),false)
 await R.init()
 let complete,calls=0
 const watchAd=()=>{calls++;return new Promise(r=>{complete=r})}
 const q=setup(1,{farthest:10},{preview:10,watchAd})
 q.frame(300);q.shoot(150);q.tap(180,431)
 assert.equal(calls,0);assert.equal(q.m.s.phase,'ready')
 q.frame(300);q.shoot()
 q.frame(300);q.shoot(150);assert.equal(q.m.s.phase,'end')
 const points=q.m.pts,built=q.m.built
 assert(points>0&&built>0)
 q.tap(180,431);assert(q.m.adPending);const old=complete
 q.tap(180,431);assert(!q.m.adPending);assert.equal(calls,1)
 q.tap(180,431);old(true);await tick();assert(q.m.adPending)
 complete(false);await tick();assert.equal(q.m.s.phase,'end');assert(!q.m.adPending)
 q.frame();q.tap(180,431);assert(q.m.adPending);complete(true);await tick()
 assert.equal(q.m.s.phase,'ready');assert(q.m.adUsed)
 assert.equal(q.m.pts,points);assert.equal(q.m.built,built);assert.equal(q.m.revives,0)
 q.frame(300);q.shoot(150);q.tap(180,431);assert.equal(calls,3)
 q.frame(300);q.shoot();q.frame(300);q.shoot(150)
 q.tap(180,431);assert(q.m.adPending);q.tap(114,475)
 complete(true);await tick()
 assert.equal(q.m.s.phase,'ready');assert(!q.m.adUsed);assert.equal(q.m.pts,0)
 q.close()
 console.log('OK: rewarded ad completion, cancellation, duplicate protection and one revive per run')
}
run().catch(e=>{console.error(e);process.exitCode=1})
