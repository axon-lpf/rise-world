const assert=require('node:assert/strict'),fs=require('node:fs')
const head=fs.readFileSync('rise-world-check.cjs','utf8').split('R.init().then(')[0]
const {R,setup}=Function('require','__dirname',head+';return {R,setup}')(require,process.cwd())
const d=require('./wx-rise-world/discoveries')
async function run(){
 await R.init()
 assert.equal(d.count(219),0);assert.equal(d.count(220),1)
 assert.equal(d.count(279),3);assert.equal(d.count(280),4)
 assert.equal(d.next(239).at,240);assert.equal(d.next(299).at,300);assert.equal(d.next(300),null)
 for(const node of d.nodes){
  const mem={farthest:node.at-5},q=setup(73,mem)
  while(q.m.level<node.at){q.frame(300);q.shoot();assert.equal(q.m.s.phase,'ready')}
  assert.equal(q.m.discoveryStep,node.at)
  assert.equal(mem.farthest,node.at)
  const state=[q.m.pts,q.m.built,q.m.revives,q.m.level]
  q.tap(156,36);assert.equal(q.m.panel,'route')
  q.tap(180,379);assert.equal(q.m.panel,'starMap')
  q.tap(82,415);assert.equal(q.m.mapSelection,0)
  q.tap(180,505);assert.equal(q.m.panel,'route')
  q.tap(180,513);assert.equal(q.m.panel,'')
  assert.deepEqual([q.m.pts,q.m.built,q.m.revives,q.m.level],state)
  q.close()
  const replay=setup(73,{farthest:node.at},{preview:node.at-5})
  while(replay.m.level<node.at){replay.frame(300);replay.shoot()}
  assert.equal(replay.m.discoveryAt,null);replay.close()
  const preview=setup(73,{farthest:node.at},{preview:node.at})
  assert.equal(preview.m.discoveryStep,node.at);preview.close()
 }
 console.log('OK: discoveries, historical unlocks, map navigation and isolated preview')
}
run().catch(e=>{console.error(e);process.exitCode=1})
