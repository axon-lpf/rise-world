// Drive the real sky timer, touch targets and save adapter. No injected unlocks.
const assert=require('node:assert/strict'),fs=require('node:fs')
const head=fs.readFileSync(__dirname+'/rise-world-check.cjs','utf8').split('R.init().then(')[0]
const {R,setup,mock}=Function('require','__dirname',head+';return {R,setup,mock}')(require,__dirname)
const render=require('./wx-rise-world/render')
const {entries,read,station}=require('./wx-rise-world/sightings')
function album(q){
 q.tap(156,36);q.tap(265,379)
 assert.equal(q.m.panel,'skyAlbum')
}
function back(q){
 q.tap(112,525);assert.equal(q.m.panel,'route')
 q.tap(180,513);assert.equal(q.m.panel,'')
}
function runState(m){
 return [m.level,m.pts,m.built,m.revives,m.streak,m.s.score,m.s.shot.d,m.skySeed,m.farthest]
}
async function run(){
 await R.init()
 assert.deepEqual(read({shower:299,comet:600,fireball:499,eclipse:320.5,x:350}),{})
 assert.deepEqual(read({shower:'320',comet:300,eclipse:499}),{comet:300,eclipse:499})
 assert.deepEqual(read({fireball:500}),{fireball:500})
 assert.deepEqual(read({fireball:599}),{fireball:599})
 assert.deepEqual(read({fireball:600}),{})
 assert.equal(station(0,499),400)
 assert.equal(station(0,500),500)
 assert.equal(station(599,599),599)
 assert.equal(station(600,600),500)
 for(const n of [0,295,600,5000]){
  const mem={farthest:n},q=setup(73,mem,{now:()=>0})
  q.frame(9800);album(q)
  assert.deepEqual(q.m.sightings,{})
  q.tap(180,282);assert.equal(q.m.panel,'skyAlbum')
  if(n<300){q.tap(253,525);assert.equal(q.m.panel,'skyAlbum')}
  q.close()
 }
 // A scripted flyby and a map replay cannot unlock the random comet.
 const scripted=setup(73,{farthest:355},{now:()=>4})
 for(let j=0;j<5;j++){scripted.frame(300);scripted.shoot()}
 assert.equal(scripted.m.discoveryStep,360)
 assert.deepEqual(scripted.m.sightings,{})
 scripted.frame(2700);scripted.tap(156,36);scripted.tap(180,379);scripted.tap(180,490)
 assert.equal(scripted.m.panel,'skyReplay')
 scripted.frame(15000)
 assert.deepEqual(scripted.m.sightings,{})
 scripted.close()
 const messages=[],ctx=mock()
 ctx.fillText=t=>messages.push(t)
 const hint=setup(73,{farthest:415},{now:()=>2,screen:{W:360,H:720,ctx,safe:12,bottom:8}})
 hint.frame(8800)
 assert(messages.some(t=>t.includes('已收录 · 日食')))
 messages.length=0
 hint.game.down(180,659,1,8800);hint.frame(180)
 assert(hint.m.hold&&!messages.some(t=>t.includes('已收录')))
 hint.close()
 // Interrupt a scheduled pass before its visible portion. No catch-up
 // award is permitted on the route screen, during failure or after replay.
 const paused=setup(73,{farthest:320},{now:()=>0})
 paused.frame(4300);paused.tap(156,36);paused.frame(10000)
 assert.deepEqual(paused.m.sightings,{})
 paused.tap(180,513);paused.shoot(150);paused.frame(11000)
 assert.equal(paused.m.s.phase,'end')
 assert.deepEqual(paused.m.sightings,{})
 paused.close()
 const store={farthest:320},initial={}
 let writes=0
 for(const [i,seed] of [0,3,2,29].entries()){
  const e=entries[i],n=[320,370,440,520][i]
  store.farthest=n
  const q=setup(73,store,{now:()=>seed,save(v){writes++;Object.assign(store,v)}})
  if(i===1)q.tap(217,36)
  const state=runState(q.m)
  q.frame(9500)
  initial[e.id]=n
  assert.deepEqual(store.sightings,initial)
  assert.equal(writes,i+1);assert.equal(q.m.newSky,e.id)
  if(i===1)q.tap(180,659)
  album(q);assert.equal(q.m.newSky,null)
  for(const [W,H] of [[320,568],[360,720],[375,812],[430,932]]){
   const ctx=mock(),ui=render({ctx,W,H,safe:20,bottom:8}),cy=(H+12)/2
   const labels=[]
   ctx.fillText=t=>labels.push(t)
   ui.draw(q.m)
   assert.equal(labels.some(t=>t.includes('星海收藏家')),i===3)
   assert.equal(labels.includes('第 500 块开启'),i<3)
   for(let j=0;j<entries.length;j++){
    const expected=j<=i?'showSky-'+entries[j].id:''
    for(const x of [W/2-100,W/2,W/2+100])assert.equal(ui.hit(x,cy-89+j*62),expected)
   }
   assert.equal(ui.hit(W/2+64,cy+163),'skyWatch')
   assert.equal(ui.hit(W/2-64,cy+163),'backRoute')
  }
  q.tap(180,459)
  if(i<3)assert.equal(q.m.panel,'skyAlbum')
  q.tap(180,273+i*62);assert.equal(q.m.panel,'skyShow')
  const start=q.m.lookAt
  q.frame(8700);q.tap(180,604)
  assert(q.m.lookAt>start);assert.equal(q.m.skyShow,e.id)
  assert.equal(q.sounds.at(-1)[1],e.sound)
  q.tap(180,659);assert.equal(q.m.panel,'skyAlbum')
  q.tap(105,184);assert.equal(q.m.panel,'starMap')
  q.tap(253,184);assert.equal(q.m.panel,'skyAlbum')
  back(q)
  assert.deepEqual(runState(q.m),state)
  assert.equal(writes,i+1);assert.deepEqual(q.buzzes,[])
  q.close()
 }
 const repeat=setup(73,store,{now:()=>0,save(){assert.fail('duplicate write')}})
 repeat.frame(10200)
 assert.deepEqual(repeat.m.sightings,initial);assert.equal(repeat.m.newSky,null)
 repeat.close()
 const veteran=setup(73,{farthest:750},{now:()=>2})
 veteran.frame(300);veteran.shoot()
 const state=runState(veteran.m)
 album(veteran);veteran.tap(246,525)
 assert.equal(veteran.m.panel,'skyWatch');assert.equal(veteran.m.watchHeight,500)
 veteran.frame(10400);assert.deepEqual(veteran.m.sightings,{eclipse:500})
 veteran.tap(180,659);back(veteran);assert.deepEqual(runState(veteran.m),state)
 veteran.frame(300);veteran.shoot();assert.equal(veteran.m.level,752)
 veteran.close()
 const bad=setup(73,{farthest:315},{now:()=>0,save:()=>false})
 bad.frame(9300);assert.equal(bad.m.unsaved,true)
 assert.equal(bad.m.sightings.shower,315);bad.close()
 const trial=setup(73,store,{now:()=>3,preview:415,save(v){assert(!('sightings' in v))}})
 assert.deepEqual(trial.m.sightings,{})
 trial.frame(9400);assert.deepEqual(trial.m.sightings,{comet:415})
 trial.tap(28,36);assert.deepEqual(store.sightings,initial)
 trial.close()
 console.log('OK: live events, first heights, interruptions, replay, observatory, preview isolation, 4 screen sizes')
}
run().catch(e=>{console.error(e);process.exitCode=1})
