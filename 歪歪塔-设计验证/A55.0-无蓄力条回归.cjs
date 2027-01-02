// node A55.0-无蓄力条回归.cjs <build> [width]
const path=require('node:path'),assert=require('node:assert/strict'),fs=require('node:fs')
const {createCanvas,Image}=require(require.resolve('@napi-rs/canvas',{paths:[__dirname,path.resolve(__dirname,'../../.rise-qa')]}))
const root=path.resolve(process.argv[2])
const get=p=>require(path.join(root,p))
const noop=()=>{},main=get('model'),city=get('city')
async function gameplay(){
 const handlers={},storage=new Map(),tasks=new Map(),promises=[]
 const W=+process.argv[3]||390,[H,safe,bottom]=({320:[568,20,0],360:[780,36,32],390:[844,47,34],430:[932,53,34]})[W],cv=createCanvas(W,H)
 const prog=get('progress')
 let seed=12345;Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 Date.prototype.getHours=()=>12
 const load=prog.load
 let g
 prog.load=(...args)=>g=load(...args)
 let now=1000000,frames=0,cold=true,serial=0
 const src=Object.getOwnPropertyDescriptor(Image.prototype,'src')
 global.wx={
  createCanvas(){if(cold){cold=false;return cv}return createCanvas(2,2)},
  createImage(){
   const im=new Image()
   Object.defineProperty(im,'src',{get:()=>src.get.call(im),set:file=>{
    promises.push(new Promise((resolve,reject)=>{im.onload=resolve;im.onerror=reject}))
    src.set.call(im,fs.readFileSync(path.join(root,file)))
   }})
   return im
  },
  createOffscreenCanvas({width,height}){return createCanvas(width,height)},
  getWindowInfo:()=>({windowWidth:W,windowHeight:H,pixelRatio:1,safeArea:{top:safe,bottom:H-bottom}}),
  getDeviceInfo:()=>({benchmarkLevel:8}),
  getStorageSync(k){return structuredClone(storage.get(k))},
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
   const before=labels,boxes=bounds
   tasks.delete(id);now+=33;labels=[];bounds=[];fn();frames++
   // The unchanged loss panel can remain on screen without repainting its labels.
   if(!labels.length&&g.phase==='lost'){labels=before;bounds=boxes}
   cv.getContext('2d').getImageData(0,0,1,1)
  }
 }
 function touch(x,y){return {changedTouches:[{identifier:1,clientX:x,clientY:y}]}}
 const jump=touch(.42*W,H*.734)
 const segment=get('spaceway/segment'),om=get('spaceway/model')

 const tag=get('edition').version,out=path.resolve(__dirname,'../../.rise-qa/a55-check',tag,W+'');fs.mkdirSync(out,{recursive:true})
 const pen=cv.getContext('2d'),txt=pen.fillText.bind(pen)
 let labels=[],bounds=[]
 pen.fillText=(v,...rest)=>{assert(!/白点|色区|刻度|红点是|金区|青区|现在放开|金色落稳/.test(String(v)),v);labels.push(String(v));const z=pen.getTransform(),[x,y]=rest;bounds.push([String(v),x*z.a+y*z.c+z.e,x*z.b+y*z.d+z.f,pen.globalAlpha]);return txt(v,...rest)}
 function dump(name){fs.writeFileSync(path.join(out,name+'.png'),cv.toBuffer('image/png'))}
 async function go(n,id=0){Object.assign(g,main.trial('A',n,id,1),{luck:3,homeSeed:2});city.depart(g,true);step();await Promise.all(promises);step(4)}
 function mid(){return Math.round(segment.inFlightSegment(g)?om.landingWindow(segment.sceneFor(g)).center*om.CHARGE_MS:g.zone.center*get('route').duration)}
 function hold(evt,ms){handlers.TouchStart(evt);while(ms>33){step();ms-=33}now+=ms;handlers.TouchEnd(evt)}

 const has=re=>labels.some(t=>re.test(t))
 const press=(x,y)=>{const tap=touch(x,y);handlers.TouchStart(tap);handlers.TouchEnd(tap);step(2)}
 const click=re=>{const p=bounds.find(a=>re.test(a[0]));assert(p,JSON.stringify(labels));press(p[1],p[2])}
 // Reject old release tracks even when they have no text.
 const fill=pen.fill.bind(pen)
 pen.fill=(...args)=>{
  assert(!['#486787','#87e6db','#485a76','#8868bc','#7364b9','#06142ce0','#153e5875'].includes(String(pen.fillStyle).toLowerCase()),pen.fillStyle)
  return fill(...args)
 }
 get('game');await Promise.all(promises);step(4);await Promise.all(promises);step(3)
 assert(has(/按住画面蓄力/));dump('start')
 hold(jump,16);step(2);assert(has(/多按一会儿/))
 function land(n){
  for(let k=0;k<180&&g.phase==='air';k++)step()
  step(4);assert.equal(g.n,n);assert.equal(g.phase,'ready')
 }
 function charge(evt,ms,name){
  handlers.TouchStart(evt);const begin=now
  while(now+33<=begin+ms)step()
  assert(g.rift||g.hold!=null);assert(!has(/按住画面|多按一会儿|早点松手/))
  dump(name);now=begin+ms;handlers.TouchEnd(evt)
 }
 charge(jump,mid(),'first');land(1)
 for(const stage of [4,31,100,110,122,150,210,645,921]){
  await go(stage);charge(jump,mid(),'hold'+stage);land(stage+1)
 }
 await go(42);charge(jump,Math.round(get('route').breeze(g).center*1160),'breeze');land(45)
 const rail=get('rail')
 for(const [stage,choice] of [[423],[825],[920,2],[920,3]]){
  await go(stage);g.rail=3;step(4)
  const scene=segment.sceneFor(g)
  const {near}=rail.points(g,scene,W,H)
  const d=choice||rail.step(stage,g)
  const evt=stage===920?touch(W/2+(d===2?-61:61),H-Math.max(bottom,10)-32):touch(near.x,near.y)
  charge(evt,Math.round(rail.aim(g,scene,d).center*om.CHARGE_MS),'rail'+stage+'-'+d)
  assert.equal(scene.jump.step,d);land(stage+d)
 }
 await go(722);step(5)
 for(const ms of [320,600]){
  const e=touch(W/2,H-bottom-35);handlers.TouchStart(e)
  step(Math.round(ms/33));assert(g.rift?.charging);assert.equal(g.rift.deep,ms===600)
  dump('rift'+ms);handlers.TouchCancel(e);step();assert(!g.rift)
 }
 for(const [ms,d] of [[300,5],[450,8],[570,12]]){
  await go(740);charge(touch(W/2,H-bottom-38),ms,'relay'+d);land(740+d)
 }
 for(const [n,ms] of [[31,120],[110,930]]){
  await go(n);g.hearts=1;hold(jump,ms)
  for(let j=0;j<150&&g.phase==='air';j++)step()
  assert.equal(g.phase,'lost');step(2);dump('miss'+n)
  assert(has(ms<200?/多按一会儿/:/早点放开/),labels)
  click(/原地复活/);step(7);assert.equal(g.phase,'ready');dump('revive'+n)
  charge(jump,mid(),'retry'+n);land(n+1)
 }
 const modes=[
  ['sprint',get('sprint').start(wx,0)],['boost',get('sprint').start(wx,0,true)],
  ['daily',get('daily').start(wx,new Date(2027,0,4))],
  ['dailySpace',get('daily').start(wx,new Date(2027,0,6))],
  ['tour',get('revisit').launch(main.trial('A',200),{from:120,end:128,place:120})]
 ]
 for(const [name,run] of modes){
  Object.assign(g,{daily:null,tour:null,sprint:null},run)
  step(6);await Promise.all(promises);step(4)
  handlers.TouchStart(jump);step(10)
  assert(g.hold>0,name);dump(name);handlers.TouchCancel(jump);step()
  assert.equal(g.hold,null)
 }
 console.log(tag,W,frames,'OK')
}
gameplay().catch(e=>{console.error(e.stack?.slice(-740));process.exitCode=1})
