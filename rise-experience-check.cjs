const assert=require('node:assert/strict'),fs=require('node:fs')
const head=fs.readFileSync('rise-world-check.cjs','utf8').split('R.init().then(')[0]
const {R,setup,screen,stageAt}=Function('require','__dirname',head+';return {R,setup,screen,stageAt}')(require,process.cwd())
const solar=require('./wx-rise-world/solar')
async function run(){
 await R.init()
 for(const n of [120,150,180,200,260,300,400,500,600,680,750,850,950,1000]){
  const q=setup(73,{farthest:n-5})
  while(q.m.level<n){q.frame(300);q.shoot();assert.equal(q.m.s.phase,'ready')}
  assert(q.m.stageFxUntil>q.m.time,n+' welcome')
  assert.equal(q.m.stageName,stageAt(n).name)
  assert.equal(q.sounds.at(-1)[1],stageAt(n).cue)
  if(n>=120&&n<=600)assert(solar.title(n))
  const before=[q.m.level,q.m.pts,q.m.built,q.m.revives,q.m.planet,q.m.s.score]
  q.tap(217,36);assert.equal(q.m.panel,'look')
  q.tap(180,627);assert.equal(q.m.panel,'originLook')
  q.tap(180,659);assert.equal(q.m.panel,'look')
  q.tap(180,659);assert.equal(q.m.panel,'')
  assert.deepEqual([q.m.level,q.m.pts,q.m.built,q.m.revives,q.m.planet,q.m.s.score],before)
  q.close()
 }
 console.log('OK: 13 arrival stages, sound cues, origin look and preserved run state')
}
run().catch(e=>{console.error(e);process.exitCode=1})
