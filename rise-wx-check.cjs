// Exercise the packaged game entry with simulated WeChat APIs and real physics.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const root=path.join(__dirname,'wx-rise-world'),noop=()=>{}
const events={},sounds=[],labels=[],pulses=[],store={farthest:200}
let now=0,tick,stops=0,permissions=0,started
const ready=new Promise(resolve=>{started=resolve})
const fail=setTimeout(()=>{throw Error('game did not start')},10000)
const ctx=new Proxy({
 createLinearGradient:()=>({addColorStop:noop}),
 fillText(label){labels.push(label)}
},{get:(o,k)=>o[k]||noop})
global.WXWebAssembly={instantiate:(p,i)=>WebAssembly.instantiate(fs.readFileSync(path.join(root,p)),i)}
global.requestAnimationFrame=fn=>{tick=fn;started();return 1}
global.cancelAnimationFrame=noop
Date.now=()=>now
global.wx={
 vibrateShort:({type})=>pulses.push(type),
 createCanvas:()=>({getContext:()=>ctx}),
 getWindowInfo:()=>({windowWidth:375,windowHeight:812,pixelRatio:2,safeArea:{top:44,bottom:778}}),
 getMenuButtonBoundingClientRect:()=>({left:277,top:50,height:32,width:88}),
 getStorageSync:()=>({...store}),setStorageSync:(key,record)=>Object.assign(store,record),
 getFileSystemManager:()=>({readFileSync(name){
  const b=fs.readFileSync(path.join(root,name))
  assert.equal(b.toString('ascii',0,4),'RIFF')
  return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)
 }}),
 createWebAudioContext:()=>({
  createBuffer(ch,n,hz){
   const channel=new Float32Array(n)
   return {getChannelData:()=>channel}
  },
  createBufferSource:()=>({playbackRate:{},connect:noop,disconnect:noop,
   start(){sounds.push(this.buffer.getChannelData(0).length)},stop(){stops++}})
 }),
 requirePrivacyAuthorize({success}){permissions++;success()},
 authorize(){assert.fail('must respect prior denial')},
 getSetting({success}){success({authSetting:{'scope.userFuzzyLocation':false}})},
 openSetting({success}){success({authSetting:{'scope.userFuzzyLocation':false}})}
}
for(const name of ['TouchStart','TouchEnd','TouchCancel','Hide','Show'])wx['on'+name]=fn=>{events[name]=fn}
require('./wx-rise-world/game')
function step(ms=16){
 const end=now+ms
 while(now<end){now=Math.min(end,now+16);labels.length=0;tick()}
}
function down(x,y){events.TouchStart({touches:[{clientX:x,clientY:y,identifier:2}]})}
function up(){events.TouchEnd({changedTouches:[{identifier:2}]})}
function tap(x,y){down(x,y);up();step()}
function visible(text){assert(labels.some(s=>s.includes(text)),text+' missing in '+labels.join(' '))}
ready.then(async()=>{
 clearTimeout(fail)
 visible('太阳系 · 火星');visible('看风景')
 tap(155,66);visible('震动 · 开');visible('单局最高分')
 tap(126,562);visible('震动 · 关');assert.equal(store.haptics,false)
 tap(248,562);visible('按住蓄力')
 down(188,725);step(150);up();step(3100)
 assert.deepEqual(pulses,[])
 tap(188,482);visible('太阳系 · 火星')
 tap(155,66);tap(126,562);visible('震动 · 开')
 assert.equal(store.haptics,true);assert.deepEqual(pulses,['light'])
 tap(248,562)
 tap(217,66);visible('返回塔顶')
 tap(188,725);visible('按住蓄力')
 tap(86,66);visible('开启附近街区')
 tap(258,534);visible('同意并加载附近影像')
 assert.equal(permissions,0)
 tap(188,508);visible('打开位置权限设置')
 assert.equal(permissions,1)
 tap(117,534);visible('还没有开启位置信息')
 tap(188,577);visible('看风景')
 down(188,725);step(560);visible('松手弹出')
 assert(sounds.length>1)
 events.Hide();assert(stops>0);events.Show();up();step(100)
 visible('按住蓄力')
 tap(28,66);assert(store.muted)
 const before=sounds.length
 down(188,725);step(200);events.TouchCancel();up();step()
 assert.equal(sounds.length,before)
 tap(28,66);assert(!store.muted)
 down(188,725);step(150);up()
 assert.deepEqual(pulses,['light','light'])
 step(3300)
 visible('力气小了');visible('从地面重来');visible('从 200 块开新局')
 assert.deepEqual(pulses,['light','light','light'])
 const short=fs.statSync(path.join(root,'sounds/short.wav'))
 assert.equal(sounds.at(-1),(short.size-44)/2)
 tap(120,533);visible('人间起点')
 tap(155,66);visible('从 200 块出发')
 tap(188,460);visible('按住蓄力');visible('太阳系 · 火星')
 assert.equal(store.farthest,200)
 // Cold launch from an existing save. Play, view the new discovery,
 // and return to the exact tower without touching a real WeChat profile.
 Object.assign(store,{farthest:340})
 const restarted=new Promise(resolve=>{started=resolve})
 delete require.cache[require.resolve('./wx-rise-world/game')]
 require('./wx-rise-world/game')
 await restarted
 step(320);visible('木星风暴');visible('彗星过境')
 down(188,725);step(665);up();step(2400)
 visible('341')
 assert.equal(store.farthest,341)
 const count=pulses.length
 tap(155,66);visible('已发现 6/8')
 tap(188,428);visible('木星到土星');visible('木卫二冰原')
 tap(188,539);step(620);visible('返回星图');visible('木卫二冰原')
 tap(188,725);tap(188,580);tap(248,562)
 visible('341');visible('按住蓄力')
 assert.equal(pulses.length,count);assert.equal(store.farthest,341)
 console.log('OK: wx entry with simulated touch, permission denial, look, pause, mute, packaged sounds and checkpoint')
}).catch(e=>{console.error(e);process.exitCode=1})
