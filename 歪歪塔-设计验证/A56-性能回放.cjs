// node A56-性能回放.cjs <build> <width> <device-level> <output.json> [baseline.json]
const path=require('node:path'),assert=require('node:assert/strict'),fs=require('node:fs')
const {createCanvas,Image}=require(require.resolve('@napi-rs/canvas',{paths:[__dirname,path.resolve(__dirname,'../../.rise-qa')]}))
const root=path.resolve(process.argv[2])
const get=p=>require(path.join(root,p))
const noop=()=>{}
const sync=require('node:worker_threads').workerData
const flag=sync&&new Int32Array(sync.buffer)
async function gameplay(){
 const handlers={},storage=new Map(),tasks=new Map(),promises=[]
 const W=+process.argv[3]||390,[H,safe,bottom]=({320:[568,20,0],360:[780,36,32],390:[844,47,34],430:[932,53,34]})[W],cv=createCanvas(W,H)
 const prog=get('progress')
 let seed=12345;Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 Date.prototype.getHours=()=>12
 const load=prog.load
 const late=+process.env.LATE,waiting=[]
 let g
 prog.load=(...args)=>{
  if(!late)return g=load(...args)
  g=get('model').trial('A',late,0,1)
  get('city').depart(g,true);g.hearts=1
  return g
 }
 let now=1000000,frames=0,cold=true,serial=0,allocations=0,maxSurface=0
 const src=Object.getOwnPropertyDescriptor(Image.prototype,'src')
 global.wx={
  createCanvas(){if(cold){cold=false;return cv}return createCanvas(2,2)},
  createImage(){
   const im=new Image()
   Object.defineProperty(im,'src',{get:()=>src.get.call(im),set:file=>{
    const loaded=im.onload;promises.push(new Promise((resolve,reject)=>{im.onload=()=>{loaded?.();resolve()};im.onerror=reject}))
    const decode=()=>src.set.call(im,fs.readFileSync(path.join(root,file)))
    if(late)waiting.push(decode)
    else decode()
   }})
   return im
  },
  createOffscreenCanvas({width,height}){
   if(process.env.DIRECT)throw Error('unavailable')
   allocations++;maxSurface=Math.max(maxSurface,width*height)
   return createCanvas(width,height)
  },
  getWindowInfo:()=>({windowWidth:W,windowHeight:H,pixelRatio:2,safeArea:{top:safe,bottom:H-bottom}}),
  getDeviceInfo:()=>({benchmarkLevel:+process.argv[4]}),
  getStorageSync(k){return structuredClone(storage.get(k))},
  setStorageSync(k,v){storage.set(k,structuredClone(v))},
  createInnerAudioContext:()=>({stop:noop,play:noop,pause:noop,destroy:noop,currentTime:0,volume:1})
 }
 for(const name of ['TouchStart','TouchEnd','TouchCancel','MemoryWarning','Show','Hide'])wx['on'+name]=fn=>{handlers[name]=fn}
 global.requestAnimationFrame=fn=>{tasks.set(++serial,fn);return serial}
 global.cancelAnimationFrame=id=>tasks.delete(id)
 Date.now=()=>now
 const rows=[],crypto=require('node:crypto'),sample=[]
 const pen=cv.getContext('2d')
 const fill=pen.fillText.bind(pen)
 let repaints=0,button
 pen.fillText=(s,x,y,...args)=>{
  if(/原地复活/.test(s)){button=touch(x,y);repaints++}
  return fill(s,x,y,...args)
 }
 let prev='',repeats=0,pixels=0
 function step(count=1){
  for(let i=0;i<count;i++){
   assert.equal(tasks.size,1)
   const [id,fn]=tasks.entries().next().value
   tasks.delete(id);now+=1000/30
   if(sync){
    const order=frames*2+((frames+sync.side+sync.reverse)%2)
    while(Atomics.load(flag,0)!==order){
     const last=Atomics.load(flag,0)
     assert(last<=order)
     if(last!==order)assert.notEqual(Atomics.wait(flag,0,last,30000),'timed-out')
    }
   }
   const n=g.n,phase=g.phase,from=performance.now()
   fn();pen.getImageData(0,0,1,1)
   const cost=performance.now()-from
   rows.push([n,phase,cost,g.n,g.stars,g.hearts,g.phase,g.taps,g.misses])
   if(process.env.ALL_FRAMES||n===6&&phase==='lost'||frames%11===0){
    const dat=pen.getImageData(0,0,cv.width,cv.height).data
    const hash=crypto.createHash('sha256').update(dat).digest('hex')
    if(n===6&&phase==='lost'){if(prev===hash)repeats++;prev=hash;pixels++}
    sample.push([frames,hash])
   }
   frames++
   if(sync){Atomics.add(flag,0,1);Atomics.notify(flag,0)}
  }
 }
 function touch(x,y){return {changedTouches:[{identifier:1,clientX:x,clientY:y}]}}
 const jump=touch(.42*W,H*.734)
 function hold(ms){handlers.TouchStart(jump);const start=now;while(now+33.334<start+ms)step();now=start+ms;handlers.TouchEnd(jump)}
 get('game')
 const scripts=Object.keys(require.cache).filter(k=>k.startsWith(root+path.sep)&&k.endsWith('.js'))
 const boot={modules:scripts.length,bytes:scripts.reduce((n,f)=>n+fs.statSync(f).size,0)}
 console.log('boot',boot)
 if(late){
  step(3);hold(118)
  for(let i=0;i<230&&g.phase==='air';i++)step()
  assert.equal(g.phase,'lost');assert.equal(repaints,1)
  const frozen=g.time
  step(8);assert.equal(repaints,1)
  assert(waiting.length)
  waiting.forEach(f=>f());await Promise.all(promises);step(4)
  assert.equal(repaints,2);assert.equal(g.time,frozen)
  handlers.MemoryWarning();step(3);assert.equal(repaints,3)
  handlers.Hide();handlers.Show();step(3);assert.equal(repaints,4)
  assert(button);handlers.TouchStart(button);handlers.TouchEnd(button);step(2)
  assert.equal(g.phase,'ready');assert.equal(g.n,late)
  console.log('delayed assets, memory, hide/show, revive OK',late,waiting.length)
  return
 }
 await Promise.all(promises)
 if(process.env.IDLE){
  step(22);step(180)
  fs.writeFileSync(process.argv[5],JSON.stringify({boot,rows,sample}))
  return
 }
 step(22)
 for(let n=0;n<6;n++){
  const ms=Math.round(g.zone.center*get('route').duration)
  hold(ms)
  for(let j=0;j<120&&g.phase==='air';j++)step()
  assert.equal(g.n,n+1);await Promise.all(promises)
  step(20)
 }
 hold(118);for(let j=0;j<120&&g.phase==='air';j++)step()
 assert.equal(g.phase,'lost');step(40)
 function stats(filter){
  const a=rows.filter(filter).map(x=>x[2]).sort((a,b)=>a-b)
  return [a.length,...[a.reduce((x,y)=>x+y,0)/a.length,a[Math.floor(a.length*.5)],a[Math.ceil(a.length*.95)-1]].map(x=>+x.toFixed(2))]
 }
 const result={repaints,size:[cv.width,cv.height],frames,repeats,pixels,all:stats(()=>true),live:stats(([n,p])=>n>0&&n<=5&&p!=='lost'),air:stats(([n,p])=>n>0&&p==='air'),loss:stats(([n,p])=>p==='lost'),settle:stats(([n,p],i)=>n>0&&p==='ready'&&rows.slice(Math.max(0,i-14),i).some(r=>r[1]==='air'))}
 assert.equal(pixels,40);assert.equal(repeats,39);assert(button)
 const snapshot={boot,result,rows:rows.slice(),sample:sample.slice(),allocations,maxSurface}
 if(process.argv[6]){
  const base=JSON.parse(fs.readFileSync(process.argv[6]))
  assert.equal(repaints,1)
  const logic=r=>[...r.slice(0,2),...r.slice(3)]
  assert.deepEqual(rows.map(logic),base.rows.map(logic))
  assert.equal(sample.length,base.sample.length)
  for(let i=0;i<sample.length;i++)assert.deepEqual(sample[i],base.sample[i],'frame '+sample[i][0])
 }
 console.log(JSON.stringify(result),'pixels',sample.length)
 handlers.MemoryWarning();step();assert(repaints>result.repaints)
 handlers.Hide();assert(!tasks.size);handlers.Show();step(3);assert.equal(g.phase,'lost')
 handlers.TouchStart(button);handlers.TouchEnd(button);step(9);assert.equal(g.phase,'ready')
 hold(Math.round(g.zone.center*get('route').duration))
 for(let j=0;j<120&&g.phase==='air';j++)step()
 assert.equal(g.n,7);handlers.Hide();assert.equal(load(wx,0).n,7)
 snapshot.after=rows.slice(result.frames)
 snapshot.extra=sample.slice(snapshot.sample.length)
 fs.writeFileSync(process.argv[5],JSON.stringify(snapshot))
 console.log('memory, hide, show, revive and landing at 7 OK')
}
gameplay().catch(e=>{console.error(e.stack?.slice(-840));process.exitCode=1})
