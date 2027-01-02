// node A53-资源与触控回归.cjs <candidate> <baseline>. No WeChat account or user storage.
const path=require('node:path'),assert=require('node:assert/strict'),fs=require('node:fs')
const {createCanvas,loadImage,Image}=require(require.resolve('@napi-rs/canvas',{paths:[__dirname,path.resolve(__dirname,'../../.rise-qa')]}))
const [root,base]=process.argv.slice(2).map(x=>path.resolve(x))
const get=p=>require(path.join(root,p))
const noop=()=>{},main=get('model'),city=get('city')
const screen=createCanvas(390,844),key='rise-a31-moment-'
function album(){
 let reads=0,writes=0,bad=false
 const captures=[],records=new Map()
 const api={
  getStorageSync(k){reads++;if(bad)throw Error('unreadable');return structuredClone(records.get(k))},
  setStorageSync(k,v){writes++;records.set(k,structuredClone(v))},
  createImage(){const image=new Image();captures.push(image);return image},
  createOffscreenCanvas:({width,height})=>createCanvas(width,height)
 }
 const shot=screen.toDataURL('image/jpeg')
 for(let i=0;i<9;i++)records.set(key+i,{n:i+1,city:8,p:5,t:20,at:i+1,src:shot})
 require(path.join(base,'highlight'))(api,screen)
 assert.equal(reads,9);reads=0
 const old=get('highlight')(api,screen)
 assert.equal(reads,0)
 const g=main.trial('A',0,8,1)
 old.tick(g,'city');old.tick(g,'');assert.equal(reads,0)
 assert(old.any());old.open();assert(old.waiting())
 const one=captures[0]
 old.close();one.onload();assert(!old.waiting())
 old.open();assert(old.waiting());one.onload();assert(old.waiting())
 captures.at(-1).onload();assert(!old.waiting())
 old.open(1);assert(old.waiting());captures.at(-1).onerror();assert(!old.waiting())
 old.close()
 g.n=100;old.tick(g,'');assert(!old.flush());assert.equal(writes,0)
 const fault=get('highlight')(api,screen)
 bad=true;const before=reads
 for(let j=0;j<100;j++)fault.tick(g,'')
 assert.equal(reads-before,1);assert.equal(writes,0)
 bad=false;fault.open();assert(fault.waiting());fault.close()
 records.clear();const empty=get('highlight')(api,screen)
 empty.tick(g,'');assert.equal(writes,1);assert.equal(records.get(key+3).n,100)
 assert(empty.flush());assert.equal(writes,2);assert(records.get(key+3).src.startsWith('data:image/jpeg'))
 empty.close()
 const reload=get('highlight')(api,screen)
 reload.open();assert(reload.waiting());reload.close()
 console.log('album startup reads 9 -> 0, late callbacks, storage fault and JPEG reopen OK')
}
function sound(){
 let reads=0,ends=0
 const context=()=>({createBuffer:()=>({getChannelData:()=>new Float32Array(1)}),
  createBufferSource:()=>({connect:noop,start:noop,stop(){ends++},disconnect:noop})})
 const player=get('audio')({context,read(){reads++;return new ArrayBuffer(46)}})
 player.unlock();player.play('jump');player.play('jump');assert.equal(reads,1)
 player.trim();assert.equal(ends,0);player.play('jump');assert.equal(reads,2)
 player.stop();assert.equal(ends,3)
 console.log('audio cache reuse, trim and stop OK')
}
async function menu(){
 const street=await loadImage(path.join(root,'assets/street.jpg'))
 let hits=0,worst=0
 for(const [W,H,safe,bottom,dpr] of [[320,568,20,0,1],[360,780,36,32,1.5],[390,844,47,34,2],[430,932,53,34,Math.sqrt(720000/(430*932))]]){
  const info={W,H,safe,bottom,dpr},cv=createCanvas(Math.floor(W*dpr),Math.floor(H*dpr)),ctx=cv.getContext('2d')
  const r=get('render')(cv,ctx,{street},info),g=main.trial('A',0,0,0)
  const top=safe+Math.min(190,Math.max(102,Math.round((H-safe-bottom)*.235))),pitch=Math.min(78,Math.floor((H-bottom-top-163)/4))
  let created=0
  const factory=({width,height})=>{created++;return createCanvas(width,height)}
  global.wx={getStorageSync:noop,createOffscreenCanvas:factory}
  const read=()=>ctx.getImageData(0,0,cv.width,cv.height).data
  const draw=pick=>r.draw(g,'city',4.6,{selectedCity:pick,changing:!!g.cityChosen})
  for(const [i,id] of city.cityChoices.entries()){
   const pick=i===0?null:id
   if(i>0)g.cityChosen=1
   const x=i===8?W/2:W*(i%2?.75:.25),y=top+Math.floor(i/2)*pitch+(i===8?21:(pitch-7)/2)
   const options={selectedCity:pick,changing:!!g.cityChosen}
   draw(pick)
   const before=read()
   draw(pick)
   const cached=read()
   assert.equal(r.hit(x,y,g,'city',options),'city'+id);hits++
   let delta=0
   for(let h=0;h<cached.length;h++)delta+=Math.abs(before[h]-cached[h])
   worst=Math.max(worst,delta/cached.length)
   assert(delta/cached.length<1,JSON.stringify({W,i,mae:delta/cached.length}))
  }
  const count=created
  for(let j=0;j<8;j++)draw(0)
  assert.equal(created,count)
  r.releaseTiles();get('vista').release(ctx);draw(0);draw(0)
  assert(created>count)
  r.releaseTiles();get('vista').release(ctx)
  wx.createOffscreenCanvas=()=>{throw Error('unsupported')}
  draw(null);draw(null);assert.equal(read()[3],255)
 }
 console.log('menu hit targets',hits,'max mean channel difference',worst)
}
async function gameplay(){
 const handlers={},storage=new Map(),reads=[],tasks=new Map(),promises=[]
 const cv=createCanvas(390,844),W=390,H=844
 const load=get('progress').load,g=main.trial('A')
 g.luck=3
 get('progress').load=()=>g
 let now=1000000,frames=0,cold=true,serial=0,allocated=0,off=true,fallback=0
 const src=Object.getOwnPropertyDescriptor(Image.prototype,'src')
 global.wx={
  createCanvas(){if(cold){cold=false;return cv}fallback++;return createCanvas(2,2)},
  createImage(){
   const im=new Image()
   Object.defineProperty(im,'src',{get:()=>src.get.call(im),set:file=>{
    promises.push(new Promise((resolve,reject)=>{im.onload=resolve;im.onerror=reject}))
    src.set.call(im,fs.readFileSync(path.join(root,file)))
   }})
   return im
  },
  createOffscreenCanvas({width,height}){if(!off)throw Error('no surface');allocated++;return createCanvas(width,height)},
  getWindowInfo:()=>({windowWidth:W,windowHeight:H,pixelRatio:3,safeArea:{top:47,bottom:H-34}}),
  getDeviceInfo:()=>({benchmarkLevel:8}),
  getStorageSync(k){reads.push(k);return structuredClone(storage.get(k))},
  setStorageSync(k,v){storage.set(k,structuredClone(v))},
  createInnerAudioContext:()=>({stop:noop,play:noop,pause:noop,destroy:noop,currentTime:0,volume:1})
 }
 for(const name of ['TouchStart','TouchEnd','TouchCancel','MemoryWarning','Show','Hide'])wx['on'+name]=fn=>{handlers[name]=fn}
 global.requestAnimationFrame=fn=>{tasks.set(++serial,fn);return serial}
 global.cancelAnimationFrame=id=>tasks.delete(id)
 Date.now=()=>now
 function step(count=1){
  for(let j=0;j<count;j++){
   assert.equal(tasks.size,1)
   const [id,fn]=tasks.entries().next().value
   tasks.delete(id);now+=33;fn();frames++
   cv.getContext('2d').getImageData(0,0,1,1)
  }
 }
 function touch(x,y){return {changedTouches:[{identifier:1,clientX:x,clientY:y}]}}
 const jump=touch(190,590)
 const event=touch(90,417)
 const segment=get('spaceway/segment'),om=get('spaceway/model')
 const start=()=>handlers.TouchStart(jump)
 const stop=()=>handlers.TouchEnd(jump)
 const pause=()=>{
  handlers.Hide();assert.equal(tasks.size,0)
  now+=60000;handlers.Show();handlers.Show();assert.equal(tasks.size,1)
 }
 get('game');await Promise.all(promises);step(4)
 if(!g.cityChosen&&Number(get('edition').version.match(/^A(\d+)/)?.[1])>=54){
  const pickCity=touch(W/2,74)
  handlers.TouchStart(pickCity);handlers.TouchEnd(pickCity);step(4)
 }
 assert(!reads.some(k=>k.startsWith(key)))
 assert(cv.width*cv.height<=720000&&cv.width>W)
 const prev=allocated;assert(prev>=2)
 step(3);assert.equal(allocated,prev)
 handlers.MemoryWarning({level:10});step(3);assert(allocated>=prev+2)
 pause();step(3)
 handlers.TouchStart(event);handlers.TouchEnd(event);step(4)
 assert.equal(g.city,6);assert(g.cityChosen)
 start();step(3);assert.notEqual(g.hold,null);pause();assert.equal(g.hold,null)
 assert.equal(g.n,0);step(2)
 async function play(n,interrupt=false){
  if(n!==g.n){
   Object.assign(g,main.trial('A',n,6,1));city.depart(g,true)
   g.luck=1;step(1);await Promise.all(promises);step(2)
  }
  const ms=Math.round(segment.inFlightSegment(g)?om.landingWindow(segment.sceneFor(g)).center*om.CHARGE_MS:g.zone.center*get('route').duration)
  start();assert.notEqual(g.hold,null,n+' hold')
  const t=now
  while(now+33<t+ms)step()
  now=t+ms;stop();assert.equal(g.phase,'air',n+' release')
  step(2)
  if(interrupt){
   handlers.MemoryWarning({level:5})
   pause();assert.equal(g.phase,'air')
  }
  for(let i=0;i<250&&g.phase==='air';i++)step()
  assert.equal(g.n,n+1,n+' contact');assert.equal(g.misses,0);step(3)
 }
 await play(0,true)
 pause();assert.equal(load(wx,0).n,1)
 for(let n=1;n<12;n++){step(10);await play(n);assert.equal(load(wx,0).n,n+1)}
 step(12)
 const pen=cv.getContext('2d'),text=pen.fillText.bind(pen)
 let button
 pen.fillText=(s,x,y,...a)=>{if(/原地复活/.test(s))button=touch(x,y);text(s,x,y,...a)}
 start();step(33);now+=21;stop()
 for(let i=0;g.phase==='air'&&i<150;i++)step()
 assert.equal(g.phase,'lost');assert.equal(g.n,12);step(18)
 assert(button);handlers.TouchStart(button);handlers.TouchEnd(button);step(14)
 assert.equal(g.phase,'ready');assert.equal(g.n,12)
 const errors=g.misses
 assert.equal(errors,1)
 start();now+=Math.round(g.zone.center*get('route').duration);stop()
 for(let i=0;g.phase==='air'&&i<150;i++)step()
 assert.equal(g.n,13);pause();assert.equal(load(wx,0).n,13)
 console.log('Chengdu miss at 12, revive and resume at 13 OK')
 await play(99,true)
 for(const stage of [120,305,419,505,720,752,993])await play(stage)
 const before=fallback;off=false;await play(99,true);assert(fallback>before)
 handlers.Hide();assert.equal(tasks.size,0)
 console.log('launch, taps, memory, save, resume, crossings and offscreen fallback OK', {frames,allocated,fallback,pixels:cv.width*cv.height})
}
async function check(){album();sound();await menu();await gameplay()}
check().catch(e=>{console.error(e);process.exitCode=1})
