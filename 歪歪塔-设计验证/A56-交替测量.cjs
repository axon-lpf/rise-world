// node A56-交替测量.cjs <baseline> <new> <device-level> <prefix> [reverse]
// Separate wx, clock, image handles and JS module caches. Only one worker draws
// at a time. Switch who draws first on every frame, outside the timed section.
const {Worker}=require('node:worker_threads')
const path=require('node:path'),assert=require('node:assert/strict'),fs=require('node:fs')
const [old,next,level,prefix,rev]=process.argv.slice(2)
const buffer=new SharedArrayBuffer(4),reverse=Number(!!rev)
async function test(){
 const files=[prefix+'-before.json',prefix+'-after.json']
 const pair=[old,next].map((dir,side)=>new Worker(path.join(__dirname,'A56-性能回放.cjs'),{
  argv:[dir,'390',level,files[side]],workerData:{buffer,side,reverse}
 }))
 await Promise.all(pair.map(w=>new Promise((resolve,reject)=>{
  w.on('error',reject)
  w.on('exit',code=>code?reject(Error('worker failed '+code)):resolve())
 })))
 const [a,b]=files.map(f=>JSON.parse(fs.readFileSync(f)))
 if(process.env.IDLE){
  assert.equal(a.rows.length,202)
  assert.deepEqual(a.sample,b.sample)
  for(const v of [a,b]){
   const ms=v.rows.slice(22).map(r=>r[2]).sort((x,y)=>x-y)
   console.log('idle 180 mean, P95',ms.reduce((s,x)=>s+x,0)/ms.length,ms[170])
  }
  return
 }
 assert.deepEqual(a.result.size,b.result.size)
 assert.equal(a.result.repaints,41);assert.equal(b.result.repaints,1)
 const logic=d=>d.rows.concat(d.after).map(r=>[...r.slice(0,2),...r.slice(3)])
 assert.deepEqual(logic(a),logic(b))
 const pixels=d=>d.sample.concat(d.extra)
 const want=pixels(a),got=pixels(b)
 assert.equal(want.length,got.length)
 for(let i=0;i<want.length;i++)assert.deepEqual(want[i],got[i],'RGBA mismatch at '+want[i][0])
 console.log('identical',logic(b).length,'frame states,',want.length,'RGBA frames')
}
test().catch(e=>{console.error(e);process.exitCode=1})
