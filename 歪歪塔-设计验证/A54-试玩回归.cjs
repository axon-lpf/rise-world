// node A54-试玩回归.cjs <project> [entry|city|bad|resume|mars|tour|rift|label|badge] [width] [cityId]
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
 prog.load=(...args)=>g=(['badge','mars','tour','rift','label'].includes(mode)?main.trial('A',163,0,1):load(...args))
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
   tasks.delete(id);now+=33;labels=[];bounds=[];fn();frames++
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
 if(mode==='bad'){
  assert(g.readIssue);assert(!has(/换城市/));pause();assert.deepEqual(storage.get(prog.key),{broken:1})
 }else if(mode==='resume'){
  assert(has(/继续第 7 阶/));const original=structuredClone(storage)
  click(/换城重玩/);press(W/4,safe+Math.min(190,Math.max(102,Math.round((H-safe-bottom)*.235)))+18)
  assert(has(/重新出发/));click(/取消，返回首页/);assert.deepEqual(original,storage);click(/继续第 7 阶/);assert.equal(g.city,6);walk();assert.equal(load(wx).n,8)
 }else if(mode==='entry'||mode==='city'){
  assert(has(/换城市/)&&has(/按住画面/)&&!g.cityChosen);dump('first')
  assert(!storage.has(prog.key));start();step(4);assert(!has(/换城市/));pause();step();assert.equal(g.hold,null);assert(!storage.has(prog.key))
  if(mode==='city'){
   click(/换城市/);await Promise.all(promises);step(2);assert.equal(g.hold,null)
   const top=safe+Math.min(190,Math.max(102,Math.round((H-safe-bottom)*.235))),pitch=Math.min(78,Math.floor((H-bottom-top-163)/4))
   const i=city.cityChoices.indexOf(idx);assert(i>=0)
   press(i===8?W/2:W*(i%2?.75:.25),top+Math.floor(i/2)*pitch+18)
   assert.equal(g.city,idx);assert.equal(g.cityChosen,1)
  }
  for(let k=0;k<3;k++){walk();step(7);assert.equal(g.n,k+1);assert.equal(g.city,idx);assert.equal(g.cityChosen,1);assert(!has(/换城市/));assert.equal(load(wx).n,k+1)}
  pause();step();assert.equal(g.n,3);assert.equal(load(wx).city,idx)
 }else if(mode==='mars'){
  await go(163)
  for(let n=163;n<=240;n++){
   if(n>163)walk()
   await Promise.all(promises)
   if([174,180,188,195,199,200,201,214,229,239,240].includes(n)){step(6);snapshot('mars'+n)}
   assert.equal(g.n,n)
  }
 }else if(mode==='tour'){
  for(const n of [90,99,101,114,120,147,175,185,199,200,202,215,240,281,300,305,320,340,360,380,400,420,440,460,480,500,540,580,600,620,627,634,638,650,660,700,720,722,746,750,780,810,850,900,920,935,950,975]){
   await go(n);step(10);dump('b'+n)
  }
 }else if(mode==='label'){
  const places={90:'地球',101:'月球',120:'月面',185:'火星',200:'火星',300:'木星',320:'木卫一',340:'木卫二',360:'双尾彗星',400:'土星',440:'土卫六',460:'土卫二',480:'天王星',540:'天卫五',580:'海王星',620:'金星',627:'水星',634:'太阳',650:'冥王星与卡戎',746:'银河系',780:'系外行星',810:'系外行星',900:'我的星球',920:'小卫星',935:'我的星球',950:'我的星球'}
  for(const [n,name] of Object.entries(places)){
   await go(+n);step(6)
   const a=bounds.find(x=>x[0]===name)
   assert(a,n+' '+labels.join(','))
   const hw=name.length*(W<355?7:8)
   assert(a[1]-hw>=8&&a[1]+hw<W-8&&a[2]>safe+104&&a[2]<H*.83,JSON.stringify(a))
   if(n==='200'){
    assert.equal(has(/^MARS$/),W>=355)
    start();step(5);assert(g.hold!=null)
    const b=bounds.find(x=>x[0]===name)
    assert(b&&b[3]<a[3]*.4,JSON.stringify([a,b]));handlers.TouchCancel(jump);step(2)
   }
   dump('label'+n)
  }
 }else if(mode==='rift'){
  const portal=touch(W*.245,H*.345),button=touch(W*.5,H-bottom-35)
  await go(715)
  for(let n=715;n<=727;n++){
   if(n>715)walk();await Promise.all(promises);step(8);dump('eye'+n)
   if(n===722)assert(has(/按住这里/))
   if(n>=719&&n<=723)assert(has(/^黑洞(?: ·|$)/))
   if(n===721)assert(has(/下一阶可穿越/))
   if(n===722)assert(has(/^黑洞 · 按住穿越/))
   assert(!g.rift);assert.equal(g.n,n)
  }
  for(const test of ['cancel','hide',524,525,675,676]){
   await go(722);step(5)
   const e=[524,675,'hide'].includes(test)?portal:button
   if(typeof test==='string'){
    handlers.TouchStart(e);step(9);assert(g.rift?.charging)
    if(test==='cancel')handlers.TouchCancel(e);else pause()
    step(2);assert(!g.rift);assert.equal(g.n,722);assert(has(/按住这里/))
    continue
   }
   const to=test===525||test===675?755:740
   const count=g.taps
   hold(e,test);assert.equal(g.rift?.to,to);step(12)
   if(test===525||test===676)press(W/2,H-bottom-42)
   for(let k=0;k<155&&g.rift;k++)step()
   assert(!g.rift);assert.equal(g.n,to);assert.equal(g.taps,count+1)
   assert.equal(g.flights.filter(n=>n===722).length,1);step(6);dump('out'+test)
   console.log(test,to,g.phase)
  }
 }else if(mode==='badge'){
  await go(198)
  for(let n=199;n<=201;n++){
   walk()
   for(let k=0;k<20;k++){
    step()
    const name=bounds.find(b=>b[0]==='火星')
    assert(name)
    for(const badge of bounds.filter(b=>/连跳|赤境/.test(b[0])))assert(name[2]-badge[2]>=32,JSON.stringify([badge,name]))
    if(k===4)dump('badge'+n)
   }
  }
 }else throw Error(mode)
 console.log(tag,mode,W,idx,'OK',g.n,frames)
}
gameplay().catch(e=>{console.error(e.stack?.slice(-700));process.exitCode=1})
