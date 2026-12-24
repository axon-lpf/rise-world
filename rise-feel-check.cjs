const assert=require('node:assert/strict'),fs=require('node:fs')
const head=fs.readFileSync('rise-world-check.cjs','utf8').split('R.init().then(')[0]
const {R,setup,charge}=Function('require','__dirname',head+';return {R,setup,charge}')(require,process.cwd())
async function run(){
 await R.init()
 for(const ms of [90,144,145,500,800,1000,1380,3100]){
  const events=[]
  const q=setup(4,{}, {sfx(n){events.push(n);if(n==='tension')return ()=>events.push('off')}})
  q.frame(300)
  q.game.down(180,650,1,300)
  q.game.down(180,650,2,301)
  q.game.up(2,302)
  assert(q.m.hold)
  assert.deepEqual(events,['press','tension'])
  q.frame(ms)
  const ticks=events.filter(n=>n==='charge').length
  if(ms>=1380)assert.equal(ticks,9)
  if(ms>=500)assert(ticks>=3)
  q.game.up(1,300+ms)
  q.game.up(1,301+ms)
  assert.equal(events.filter(n=>n==='off').length,1)
  assert.equal(q.m.hold,false)
  if(ms<145){
   assert.equal(q.m.s.phase,'ready')
   assert(!events.includes('snap'))
   assert.deepEqual(q.buzzes,[])
  }else{
   assert.deepEqual(events.slice(-2),['off','snap'])
   assert.equal(q.m.s.shot.q,charge(ms))
   assert.deepEqual(q.buzzes,['light'])
   q.frame(64)
   assert.equal(q.m.s.phase,'air')
   assert.equal(events.at(-1),'launch')
  }
  q.close()
 }
 let stops=0
 const paused=setup(4,{}, {sfx(n){if(n==='tension')return ()=>stops++}})
 paused.game.down(180,650,1,0);paused.frame(800)
 paused.game.pause();paused.game.pause();paused.game.up(1,920)
 assert.equal(stops,1)
 assert.equal(paused.m.s.phase,'ready')
 assert.deepEqual(paused.buzzes,[])
 paused.frame(300);paused.shoot(678)
 assert.equal(paused.m.level,1)
 assert.equal(stops,2)
 paused.close()
 // The twentieth landing and a discovery can coincide. Only one medium
 // pulse is allowed. A later flat, upside-down brick must stay playable.
 const long=setup(16,{farthest:200})
 for(let j=1;j<=28;j++){
  long.frame(300)
  const count=long.buzzes.length
  long.shoot()
  if(j===20){
   assert.equal(long.m.level,220)
   assert.equal(long.m.revives,2)
   assert.deepEqual(long.buzzes.slice(count),['light','medium'])
  }
 }
 assert(Math.abs(long.m.s.pieces.at(-1).b.rotation().z)>.99)
 long.frame(300)
 assert.equal(long.m.s.phase,'ready')
 assert.equal(long.m.level,228)
 assert(!long.buzzes.includes('heavy'))
 const notes=long.sounds.filter(s=>s[1]==='perfect').map(s=>s[3])
 assert(notes.includes(1)&&notes.some(v=>v<1&&v>=.84))
 assert(notes.every(v=>v===.24||v>=.84))
 long.close()
 for(const n of [220,240,260,280,300,320,340,360,380,400,420,440,460,480,500,520,540,560,580,600]){
  const q=setup(73,{farthest:n-10})
  for(let j=0;j<10;j++){
   q.frame(300)
   const count=q.buzzes.length
   q.shoot()
   assert.deepEqual(q.buzzes.slice(count),['light',q.m.gift||q.m.stageFxUntil>q.m.time?'medium':'light'])
  }
  assert.equal(q.m.level,n)
  assert.equal(q.m.routeAt!==null,n===300||n===400||n===500||n===600)
  q.close()
 }
 for(const at of [300,400,500,600]){
  const repeat=setup(73,{farthest:at},{preview:at-5})
  for(let j=0;j<5;j++){repeat.frame(300);repeat.shoot()}
  assert.equal(repeat.m.level,at)
  assert.equal(repeat.m.routeAt,null)
  repeat.close()
 }
 console.log('OK: charge, short taps, full holds, instant release, interruption, single landing haptics and first completion')
}
run().catch(e=>{console.error(e);process.exitCode=1})
