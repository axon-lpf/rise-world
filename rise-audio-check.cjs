const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {packaged,render,rate,sampleRate}=require('./rise-sounds.cjs')
const createSound=require('./wx-rise-world/audio')
const clips=packaged(),masters=render(),heard=[],nodes=[],native=[]
const {stageAt}=require('./wx-rise-world/journey')
const cues=new Set([3,10,30,60,100,150,180,200,260,300,400,500,600,1000,2000,5000].map(n=>stageAt(n).cue))
assert(cues.size>=10)
for(const cue of [...cues,'gift','revive','wind','drift','collapseTall','tension','snap'])assert(clips[cue],cue)
assert(clips.collapseTall.length>clips.collapse.length)
let reads=0
function read(name){
 const bytes=fs.readFileSync(path.join(__dirname,'wx-rise-world/sounds',name+'.wav'))
 assert.deepEqual(bytes,clips[name])
 reads++
 return bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)
}
const gains=[]
const ctx={
 state:'suspended',resume(){this.state='running'},
 createGain(){
  const g={gain:{value:1},connect(){},disconnect(){this.disconnected=true}}
  gains.push(g)
  return g
 },
 createBuffer(n,len,hz){
  assert.equal(n,1)
  const samples=new Float32Array(len)
  return {getChannelData:()=>samples,sampleRate:hz}
 },
 createBufferSource(){
  return {playbackRate:{},connect(){},disconnect(){this.disconnected=true},
   start(){nodes.push(this);heard.push(this.buffer.getChannelData(0))},
   stop(){this.stopped=true}}
 }
}
const audio=createSound({context:()=>ctx,read})
audio.unlock()
assert.equal(ctx.state,'running')
for(const name of Object.keys(clips)){
 audio.play(name)
 const data=heard.at(-1)
 const hz=nodes.at(-1).buffer.sampleRate
 assert.equal(hz,sampleRate(name))
 if(hz!==rate){
  const source=masters[name]
  const length=(source.length-44)/2
  assert(Math.abs(length/rate-data.length/hz)<=1/hz,name+' duration')
  let power=0,original=0
  for(let i=0;i<length;i++)original+=(source.readInt16LE(44+2*i)/32768)**2
  for(const v of data)power+=v*v
  assert(Math.abs(10*Math.log10(power*length/(original*data.length)))<.05,name+' level')
 }
 assert.equal(data.length,(clips[name].length-44)/2)
 assert.equal(data.at(-1),0)
 const peak=data.reduce((a,b)=>Math.max(a,Math.abs(b)),0)
 assert(peak>.1&&peak<.8,name+' peak '+peak)
 nodes.at(-1).onended()
}
audio.play('arrival',1.15)
assert.equal(reads,Object.keys(clips).length)
assert.equal(nodes.at(-1).playbackRate.value,1.15)
audio.stop()
assert(nodes.at(-1).stopped&&nodes.at(-1).disconnected)
assert(!nodes[0].stopped)
// Simulate a runtime that does not deliver ended events.
for(let i=0;i<120;i++)audio.play('charge')
assert(nodes.at(-9).stopped&&!nodes.at(-8).stopped)
audio.stop()
assert(nodes.slice(-8).every(n=>n.stopped&&n.disconnected))
audio.play('launch',1,.38)
assert.equal(gains.at(-1).gain.value,.38)
nodes.at(-1).onended()
assert(gains.at(-1).disconnected)
audio.play('charge',1,.38)
audio.stop()
assert(gains.at(-1).disconnected)
audio.play('arrival')
const ring=nodes.at(-1)
const stopBed=audio.play('tension',1,.68)
stopBed()
assert(nodes.at(-1).stopped&&!ring.stopped)
audio.stop()
ctx.currentTime=5
const fade=audio.play('tension',1,.68)
const ramps=[]
Object.assign(gains.at(-1).gain,{setValueAtTime:(...args)=>ramps.push(args),linearRampToValueAtTime:(...args)=>ramps.push(args)})
fade()
assert.deepEqual(ramps,[[.68,5],[0,5.012]])
nodes.at(-1).onended()
fade()
assert.equal(ramps.length,2)
// Check that a collapse still has audible energy after removing the bass.
const crash=heard[Object.keys(clips).indexOf('collapse')]
let low=0,energy=0
for(const x of crash){
 low+=.095*(x-low);energy+=(x-low)**2
}
assert(Math.sqrt(energy/crash.length)>.06)
const orbit=heard[Object.keys(clips).indexOf('orbit')]
assert(orbit.subarray(0,Math.floor(sampleRate('orbit')*.35)).every(x=>x===0))
assert(orbit.subarray(Math.ceil(sampleRate('orbit')*.4)).some(x=>Math.abs(x)>.1))
function player(name){
 const p={name,play(){this.played=true},stop(){this.stopped=true},destroy(){this.destroyed=true}}
 native.push(p)
 return p
}
for(const context of [()=>null,()=>ctx]){
 const sound=createSound({context,read(){throw Error('buffer unavailable')},player})
 sound.unlock()
 sound.play('arrival')
 const end=sound.play('tension')
 end()
 assert(native.at(-1).stopped&&!native.at(-2).stopped)
 sound.play('press',1,.38)
 assert.equal(native.at(-1).volume,.38)
 sound.play('press')
 assert.equal(native.at(-1).volume,1)
 for(const n of ['press','charge','charge','launch','hit','arrival','collapse'])sound.play(n)
 sound.stop()
 assert.equal(native.filter(p=>!p.destroyed).length,5)
 assert(native.every(p=>p.played&&p.stopped))
 native.length=0
}
console.log('OK:',Object.keys(clips).length,'packaged WAVs, playback, cache, stop, midrange and fallback')
