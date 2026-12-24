const assert=require('node:assert/strict'),fs=require('node:fs')
const head=fs.readFileSync('rise-world-check.cjs','utf8').split('R.init().then(')[0]
const {R,setup}=Function('require','__dirname',head+';return {R,setup}')(require,process.cwd())
const d=require('./wx-rise-world/discoveries')
async function run(){
 await R.init()
 assert.equal(d.count(219),0);assert.equal(d.count(220),1)
 assert.equal(d.count(279),3);assert.equal(d.count(280),4)
 assert.equal(d.next(239).at,240);assert.equal(d.next(299).at,300)
 assert.equal(d.next(300).at,320);assert.equal(d.next(399).at,400)
 assert.equal(d.next(400).at,420);assert.equal(d.next(499).at,500);assert.equal(d.next(500).at,520)
 assert.equal(d.next(599).at,600);assert.equal(d.next(600),null)
 assert.equal(d.count(580),16);assert.equal(d.crossing(600),null)
 assert.equal(d.crossing(419),null);assert.equal(d.crossing(500),null)
 assert.equal(d.count(479),11);assert.equal(d.count(480),12)
 for(const n of [420,440,460,480,520,540,560,580]){
  assert.equal(d.crossing(n+19).at,n)
  assert.equal(d.next(n-1).at,n)
 }
 assert.equal(d.count(300),4);assert.equal(d.count(400),8)
 assert.equal(d.progress(345,0),4);assert.equal(d.progress(345,1),2)
 for(const node of d.nodes){
  const mem={farthest:node.at-5},q=setup(73,mem)
  while(q.m.level<node.at){q.frame(300);q.shoot();assert.equal(q.m.s.phase,'ready')}
  assert.equal(q.m.discoveryStep,node.at)
  assert.equal(mem.farthest,node.at)
  const state=[q.m.pts,q.m.built,q.m.revives,q.m.level]
  q.tap(156,36);assert.equal(q.m.panel,'route')
  q.tap(180,379);assert.equal(q.m.panel,'starMap')
  const page=d.pageFor(node.at)
  assert.equal(q.m.mapPage,page)
  const index=d.progress(node.at,page)-1
  assert.equal(q.m.mapSelection,index)
  q.tap(286,415);assert.equal(q.m.mapSelection,index,'locked stars cannot be selected')
  const priorSounds=q.sounds.length,pulses=q.buzzes.length
  q.tap(180,490);assert.equal(q.m.panel,'skyReplay')
  assert.equal(q.sounds.at(-1)[1],node.sound)
  q.frame(4050)
  const first=q.m.lookAt
  q.tap(180,604);assert(q.m.lookAt>first)
  q.tap(180,659);assert.equal(q.m.panel,'starMap')
  assert.equal(q.m.mapSelection,index)
  assert.equal(q.sounds.length,priorSounds+2)
  assert.equal(q.buzzes.length,pulses)
  q.tap(82,415);assert.equal(q.m.mapSelection,0)
  const other=(page+1)%d.chapters.length
  q.tap(70+73*other,234);assert.equal(q.m.mapPage,other)
  if(!page){
   assert.equal(q.m.mapSelection,undefined)
   q.tap(82,415);assert.equal(q.m.mapSelection,undefined)
   assert.equal(q.m.panel,'starMap')
  }
  q.tap(70+73*page,234);assert.equal(q.m.mapPage,page)
  q.tap(180,531);assert.equal(q.m.panel,'route')
  q.tap(180,513);assert.equal(q.m.panel,'')
  assert.deepEqual([q.m.pts,q.m.built,q.m.revives,q.m.level],state)
  q.close()
  const replay=setup(73,{farthest:node.at},{preview:node.at-5})
  while(replay.m.level<node.at){replay.frame(300);replay.shoot()}
  assert.equal(replay.m.discoveryAt,null);replay.close()
  const preview=setup(73,{farthest:node.at},{preview:node.at})
  assert.equal(preview.m.discoveryStep,node.at);preview.close()
 }
 // Older saves store only farthest. Existing journeys should be available,
 // while a new ground game must not receive extra points, hearts or cues.
 const old={farthest:415,best:7,runHigh:82,muted:true}
 const prev={...old},v=setup(73,old)
 assert.equal(v.m.level,415)
 v.tap(156,36);v.tap(180,379)
 assert.equal(v.m.mapPage,2);assert.equal(v.m.mapSelection,undefined)
 v.tap(143,234);assert.equal(v.m.mapPage,1);assert.equal(v.m.mapSelection,3)
 v.tap(70,234);assert.equal(v.m.mapPage,0);assert.equal(v.m.mapSelection,3)
 v.tap(180,490);v.frame(600);v.tap(180,659);v.tap(180,531);v.tap(180,465)
 assert.equal(v.m.level,0);assert.equal(v.m.pts,0);assert.equal(v.m.revives,0)
 assert.deepEqual(old,prev);assert.deepEqual(v.sounds,[])
 v.close()
 const preview=setup(61,{}, {preview:340})
 preview.tap(156,36);preview.tap(180,379)
 assert.equal(preview.m.mapPage,1);assert.equal(preview.m.mapSelection,1)
 preview.close()
 for(const farthest of [505,605]){
  const veteran=setup(73,{farthest})
  veteran.tap(156,36);veteran.tap(180,379)
  assert.equal(veteran.m.mapPage,3);assert.equal(veteran.m.mapSelection,farthest===505?undefined:3)
  assert.equal(veteran.m.pts,0);assert.equal(veteran.m.revives,0);assert.equal(veteran.sounds.length,0)
  veteran.close()
 }
 console.log('OK: four routes, 16 discoveries, locked nodes, replay, legacy saves and isolated preview')
}
run().catch(e=>{console.error(e);process.exitCode=1})
