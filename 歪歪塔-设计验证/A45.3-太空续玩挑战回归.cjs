// No real player data, native bindings or network. Exercise game.js through its wx handlers.
const assert=require('node:assert/strict')
const path=require('node:path')
const root=path.resolve(process.argv[2]||path.join(__dirname,'../wx-rise-climb-a31'))
const get=k=>require(path.join(root,k))
const noop=()=>{},labels=[],handlers={},storage=new Map(),gradient=()=>({addColorStop:noop})
const ctx=new Proxy({
 createLinearGradient:gradient,createRadialGradient:gradient,
 measureText:t=>({width:14*String(t).length}),fillText:(t,x,y)=>labels.push([String(t),x,y])
},{get:(o,k)=>k in o?o[k]:noop})
const canvas=()=>({getContext:()=>ctx})
global.wx={
 getMenuButtonBoundingClientRect:()=>({left:289,bottom:83}),
 getWindowInfo:()=>({windowWidth:390,windowHeight:844,pixelRatio:1,safeArea:{top:47,bottom:810}}),
 createImage:()=>({}),createCanvas:canvas,createOffscreenCanvas:canvas,
 getStorageSync:k=>structuredClone(storage.get(k)),
 setStorageSync:(k,v)=>storage.set(k,structuredClone(v)),
 env:{USER_DATA_PATH:'test'},getFileSystemManager:()=>({readFileSync:f=>Uint8Array.from(require('node:fs').readFileSync(path.join(root,f))).buffer,writeFileSync:noop}),
 createInnerAudioContext:()=>new Proxy({},{get:(o,k)=>k in o?o[k]:noop}),vibrateShort:noop
}
for(const name of ['TouchStart','TouchEnd','TouchCancel','Show','Hide'])wx['on'+name]=fn=>{handlers[name]=fn}
let frame,clock=100000
global.requestAnimationFrame=fn=>{frame=fn;return 1}
global.cancelAnimationFrame=noop
Date.now=()=>clock
function draw(){
 for(let i=0;i<8;i++){clock+=33;labels.length=0;frame()}
}
function click(t){
 const a=labels.find(l=>l[0]===t)
 assert(a,'Missing '+t+' in '+labels.map(v=>v[0]).join(' / '))
 const event={changedTouches:[{identifier:1,clientX:a[1],clientY:a[2]}]}
 handlers.TouchStart(event);handlers.TouchEnd(event);draw()
}
const p=get('progress'),g=get('model').trial('A',0,1,1)
const flight=get('spaceway/segment'),orbit=get('spaceway/model')
while(g.n<799){
 const n=g.n
 const ms=flight.inFlightSegment(g)?orbit.landingWindow(flight.sceneFor(g)).center*orbit.CHARGE_MS:g.zone.center*get('route').duration
 flight.begin(g);flight.release(g,Math.round(ms),noop)
 for(let i=0;g.phase==='air'&&i<300;i++)flight.tick(g,1/30,noop)
 assert.equal(g.n,n+1);g.time+=.4
}
assert.equal(g.n,799)
assert(p.save(wx,g,true))
const before=storage.get(p.key)
get('game');draw()
for(const name of ['30 秒挑战','极速星航','每日挑战','返回首页']){
 click('星际挑战')
 for(const s of ['30 秒挑战','极速星航','每日挑战'])assert(labels.some(l=>l[0]===s),'Challenge hidden behind flight scene')
 click(name)
 if(name!=='返回首页')click('退出')
 assert(labels.some(l=>l[0]==='继续第 799 阶'))
 assert.deepEqual(storage.get(p.key),before)
}
console.log('Flight lobby at 799: all challenges visible, exit and back leave main save unchanged')
