// node A54.4-菜单回归.cjs <build> [menu|air|cityPause|orbit|hub|freshHome] [width] [stage]
const path=require('node:path'),assert=require('node:assert/strict'),fs=require('node:fs')
const {createCanvas,loadImage,Image}=require(require.resolve('@napi-rs/canvas',{paths:[__dirname,path.resolve(__dirname,'../../.rise-qa')]}))
const [root,base]=process.argv.slice(2).map(x=>path.resolve(x))
const get=p=>require(path.join(root,p))
const noop=()=>{},main=get('model'),city=get('city')
const screen=createCanvas(390,844),key='rise-a31-moment-'
async function gameplay(){
 const handlers={},storage=new Map(),reads=[],tasks=new Map(),promises=[]
 const mode=process.argv[3]||'entry',W=+process.argv[4]||390,[H,safe,bottom]=({320:[568,20,0],360:[780,36,32],390:[844,47,34],430:[932,53,34]})[W],cv=createCanvas(W,H)
 const idx=+process.argv[5]||0
 const prog=get('progress')
 let seed=12345;Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 Date.prototype.getHours=()=>12
 const load=prog.load
 let g
 prog.load=(...args)=>g=(['orbit','air'].includes(mode)?main.trial('A',163,0,1):load(...args))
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
  getWindowInfo:()=>({windowWidth:W,windowHeight:H,pixelRatio:1,safeArea:{top:safe,bottom:H-bottom}}),
  vibrateShort:noop,
  getMenuButtonBoundingClientRect:()=>({left:W-94,bottom:safe+37}),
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
   tasks.delete(id);now+=33;const old=[labels,bounds];labels=[];bounds=[];fn();frames++
   if(!bounds.length)[labels,bounds]=old
   cv.getContext('2d').getImageData(0,0,1,1)
  }
 }
 function touch(x,y){return {changedTouches:[{identifier:1,clientX:x,clientY:y}]}}
 const jump=touch(.42*W,H*.734)
 const event=touch(90,417)
 const segment=get('spaceway/segment'),om=get('spaceway/model')
 const start=()=>handlers.TouchStart(jump)
 const stop=()=>handlers.TouchEnd(jump)
 const pause=()=>{
  handlers.Hide();assert.equal(tasks.size,0)
  now+=60000;handlers.Show();handlers.Show();assert.equal(tasks.size,1)
 }

 const tag=get('edition').version,out=path.resolve(__dirname,'../../.rise-qa/a54-eval',tag,W+'');fs.mkdirSync(out,{recursive:true})
 const pen=cv.getContext('2d'),txt=pen.fillText.bind(pen)
 let labels=[],bounds=[]
 pen.fillText=(v,...rest)=>{labels.push(String(v));const z=pen.getTransform(),[x,y]=rest;bounds.push([String(v),x*z.a+y*z.c+z.e,x*z.b+y*z.d+z.f,pen.globalAlpha]);return txt(v,...rest)}
 function dump(name){fs.writeFileSync(path.join(out,name+'.png'),cv.toBuffer('image/png'))}
 async function go(n,id=0){Object.assign(g,main.trial('A',n,id,1),{luck:3,homeSeed:2});city.depart(g,true);step();await Promise.all(promises);step(4)}
 function mid(){return Math.round(segment.inFlightSegment(g)?om.landingWindow(segment.sceneFor(g)).center*om.CHARGE_MS:g.zone.center*get('route').duration)}
 function snapshot(name){labels=[];step();dump(String(name));console.log(name,g.n,g.phase,g.hold,g.rail,labels.filter(t=>!/^(回望|[\d+ ]+|第.+阶)$/.test(t)).join(' ').slice(0,80))}
 function hold(evt,ms){handlers.TouchStart(evt);while(ms>33){step();ms-=33}now+=ms;handlers.TouchEnd(evt)}
 function walk(){const from=g.n;hold(jump,mid());for(let k=0;k<160&&g.phase==='air';k++)step();assert.equal(g.n,from+1);step(3)}

 const has=re=>labels.some(t=>re.test(t))
 const press=(x,y)=>{const tap=touch(x,y);handlers.TouchStart(tap);handlers.TouchEnd(tap);step(2)}
 const click=re=>{const p=bounds.find(a=>re.test(a[0]));assert(p,JSON.stringify(labels));press(p[1],p[2])}
 if(mode==='bad')storage.set(prog.key,{broken:1})
 if(mode==='resume'){
  const saved=main.trial('A',0,6,1)
  city.depart(saved,true);saved.luck=3
  for(let k=0;k<7;k++){
   segment.begin(saved);segment.release(saved,Math.round(saved.zone.center*get('route').duration),noop)
   for(let i=0;i<200&&saved.phase==='air';i++)segment.tick(saved,.033,noop)
   saved.time+=.42
  }
  assert.equal(saved.n,7);assert(prog.save(wx,saved,true))
 }
 get('game');await Promise.all(promises);step(4);await Promise.all(promises);step(3)
 const opened=()=>{assert(has(/^暂停一下$/),labels.join(' '));assert(has(/^继续跳跃$/));assert(has(/^更换城市$/))}
 const show=()=>{assert(has(/^菜单$/),labels.join(' '));press(38,safe+26);opened()}
 const list=()=>labels.filter(t=>t.length>1).slice(-10).join(' ')
 function close(){click(/^继续跳跃$/);assert(!has(/^暂停一下$/));assert.equal(g.hold,null)}
 const landing=()=>{for(let k=0;k<180&&g.phase==='air';k++)step();step(4)}
 if(mode==='menu'){
  dump('start');show();dump('menu')
  const first=g.time
  step(80);assert.equal(g.time,first);press(5,25);opened()
  click(/^声音与振动$/);dump('sound');assert(has(/^音效$/));assert(has(/^音乐$/));assert(has(/^振动$/))
  for(const r of [/^音效$/,/^音乐$/,/^振动$/])click(r)
  const settings=[...storage.values()].find(o=>o?.muted)
  assert(settings?.musicMuted&&settings.haptics===false);dump('quiet')
  for(const r of [/^音效$/,/^音乐$/,/^振动$/])click(r)
  click(/^返回菜单$/);opened()
  click(/^更换城市$/);dump('freshSwap');click(/^取消，返回菜单$/);opened()
  click(/^小芽装扮$/);dump('closet');click(/^返回$/);opened()
  click(/^我的星球$/);dump('planet');click(/^返回$/);opened()
  click(/^星际收藏$/);dump('shelf');click(/^返回菜单$/);opened()
  click(/^星际挑战$/);dump('challenge');click(/^返回菜单$/);opened()
  assert.equal(g.time,first);assert(!storage.has(prog.key))
  pause();step();opened();assert.equal(g.time,first);close()
  assert(has(/^换城市$/));walk();assert.equal(g.n,1)
  show();click(/^返回首页$/);assert(has(/继续第 1 阶/));click(/继续第 1 阶/);assert.equal(g.n,1);walk()
 }else if(mode==='cityPause'){
  for(let i=0;i<4;i++)walk()
  const before=structuredClone(storage.get(prog.key)),points=g.stars
  const top=safe+Math.min(190,Math.max(102,Math.round((H-safe-bottom)*.235)))
  const swap=()=>{click(/^更换城市$/);press(W/4,top+18);assert(has(/重新出发/),list())}
  show();swap();dump('swap');click(/^取消，返回菜单$/);opened()
  assert.deepEqual(before,storage.get(prog.key));assert.equal(g.stars,points)
  close();walk();assert.equal(g.n,5);show();swap()
  const peak=g.peak;click(/从上海重新出发/)
  assert.equal(g.city,1);assert.equal(g.n,0);assert.equal(g.peak,peak);assert.equal(load(wx).city,1)
  walk();assert.equal(load(wx).n,1)
 }else if(mode==='hub'){
  walk();show()
  for(const name of ['30 秒挑战','极速星航','每日挑战']){
   click(/^星际挑战$/);click(new RegExp('^'+name+'$'));step(4)
   click(/^退出$/);opened();assert.equal(g.n,1)
  }
  close();walk()
 }else if(mode==='air'||mode==='orbit'){
  const ns=idx?[idx]:mode==='air'?[2,99,120,200,300,419,650,720,920]:[120,199,200,320,500,650,721,722,740,920]
  for(const n of ns){
   await go(n);step(5)
   if(mode==='air'){hold(jump,mid());step(6);assert.equal(g.phase,'air')}
   const state=()=>[g.time,g.n,g.phase,g.jump?.age,g.spaceway?.time,g.spaceway?.jump?.age,g.stars]
   const before=state()
   show();step(8);dump(mode+n);pause();step(3);opened();assert.deepEqual(before,state())
   close()
   if(mode==='air')landing();else walk()
   assert.equal(g.n,n+1,'failed at '+n)
  }
 }else if(mode==='freshHome'){
  show();click(/^返回首页$/);assert(has(/星际挑战/));assert(!storage.has(prog.key))
  press(W*.25,safe+Math.min(190,Math.max(102,Math.round((H-safe-bottom)*.235)))+18)
  assert.equal(g.city,1);walk()
 }else throw Error(mode)
 console.log(tag,mode,W,idx,'OK',g.n,frames)
}
gameplay().catch(e=>{console.error(e.stack?.slice(-700));process.exitCode=1})