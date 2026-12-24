// Render once at build time. One mono PCM clip per gesture, including chords
// and echoes, so a slow frame never changes the rhythm of a reward.
const fs=require('node:fs'),path=require('node:path')
const rate=22050,pi2=2*Math.PI
// Only long, band-limited cues. Preserve the original transients and
// high-frequency ambience of the other clips, including the spring recordings.
const compact=new Set(['arrival','birth','genesis','gift','orbit','revive','shower','spiral','welcome'])
const sampleRate=name=>compact.has(name)?16000:rate
function header(bytes,hz){
 const b=Buffer.alloc(44+bytes)
 b.write('RIFF');b.writeUInt32LE(b.length-8,4);b.write('WAVEfmt ',8)
 b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22)
 b.writeUInt32LE(hz,24);b.writeUInt32LE(2*hz,28);b.writeUInt16LE(2,32)
 b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(b.length-44,40)
 return b
}
function wav(samples){
 const b=header(samples.length*2,rate)
 samples.forEach((v,i)=>b.writeInt16LE(Math.round(v*32767),44+2*i))
 return b
}
// Run only when regenerating assets. Use an anti-aliasing resampler on
// the full-rate master, never re-encode the packaged copy.
function encode(name,master){
 const hz=sampleRate(name)
 if(hz===rate)return master
 const pcm=require('node:child_process').execFileSync('ffmpeg',
  ['-v','error','-i','pipe:0','-ar',String(hz),'-f','s16le','pipe:1'],{input:master,windowsHide:true})
 const b=header(pcm.length,hz)
 pcm.copy(b,44)
 b.writeInt16LE(0,b.length-2)
 return b
}
function render(){
 const clips={}
 let a,seed=231
 function clip(name,length,level,compose){
  a=new Float32Array(Math.ceil(rate*length))
  compose()
  let peak=0
  for(let i=0;i<a.length;i++){
   a[i]=Math.tanh(a[i]*1.5)*Math.min(1,(a.length-i-1)/250)
   peak=Math.max(peak,Math.abs(a[i]))
  }
  clips[name]=wav(a.map(v=>v*level/peak))
 }
 function layer(at,span,vol,fn,attack=.003,decay=4){
  const start=Math.round(at*rate),len=Math.ceil(span*rate)
  for(let i=0;i<len&&i+start<a.length;i++){
   const t=i/rate,u=i/len
   a[i+start]+=vol*Math.min(1,t/attack,(len-i)/80)*Math.exp(-decay*u)*fn(t,u)
  }
 }
 function tone(at,hz,span,vol,end=hz,attack=.003,decay=4){
  layer(at,span,vol,(t,u)=>Math.sin(pi2*t*(hz+(end-hz)*u*.5)),attack,decay)
 }
 function rustle(at,span,vol,cut,attack=.001){
  let low=0,high=0
  layer(at,span,vol,()=>{
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   low+=cut*(seed/2147483648-1-low)
   high+=cut*.2*(low-high)
   return low-high
  },attack)
 }
 function chime(at,hz,span,v){
  tone(at,hz,span,v,hz,.006,3.6)
  tone(at,hz*2.003,span*.64,v*.29)
  tone(at,hz*3.98,span*.23,v*.13)
  tone(at+.092,hz*1.002,span*.68,v*.115)
 }
 function knock(at,hz,v){
  rustle(at,.051,v*.8,.87)
  tone(at,hz,.145,v,hz*.77,.0015,5)
  tone(at,hz*2.7,.082,v*.51,hz*2.54,.001)
  tone(at,hz*4.3,.049,v*.22)
 }
 function pluck(at,f,v,span=.46){
  tone(at,f,span,v,f,.003,4.1)
  tone(at,f*.5,span*.87,v*.49,f*.5,.004)
  tone(at,f*2.009,span*.35,v*.24)
  tone(at,f*3.96,span*.24,v*.082)
  rustle(at,.033,v*.28,.78)
 }
 function pad(at,notes,span,v){
  for(const f of notes){
   layer(at,span,v,(t,u)=>Math.sin(Math.PI*u)**1.35*
    (.65*Math.sin(pi2*f*t)+.35*Math.sin(pi2*f*1.004*t)),.05,1.1)
  }
 }
 clip('press',.09,.16,()=>knock(0,265,.44))
 clip('charge',.071,.115,()=>{pluck(0,440,.3,.07);tone(0,300,.055,.14,401)})
 clip('launch',.32,.32,()=>{
  tone(0,181,.09,.52,112)
  tone(.012,258,.18,.26,697,.007,3.8)
  rustle(.005,.29,1.42,.46,.042)
 })
 clip('wind',.48,.31,()=>{
  knock(0,203,.36);rustle(.005,.47,1.9,.28,.061)
  tone(.023,392,.34,.19,781,.041)
 })
 clip('drift',.57,.28,()=>{
  tone(0,161,.23,.48,75)
  for(const f of [294,440,588])tone(.02,f,.49,.18,f*1.34,.046)
  rustle(.01,.48,.85,.25,.08)
 })
 clip('hit',.19,.48,()=>{
  knock(0,325,.63);knock(.026,483,.22)
  tone(.005,183,.18,.63,118);tone(.003,696,.085,.2,680)
 })
 clip('land',.26,.28,()=>pluck(0,392,.5,.26))
 clip('perfect',.56,.39,()=>{
  pluck(0,523.25,.5,.55);tone(.003,1568,.19,.08)
  tone(.089,1046.5,.45,.086)
 })
 clip('star',.49,.46,()=>[784,1175,1568].forEach((f,i)=>chime(i*.059,f,.36,.36)))
 clip('rescue',.51,.42,()=>[392,494,659].forEach((f,i)=>chime(i*.084,f,.32,.4)))
 clip('record',.72,.48,()=>[523,784,988,1319].forEach((f,i)=>chime(i*.091,f,.44,.43)))
 clip('chain',.77,.51,()=>{
  knock(0,445,.28)
  ;[659,784,988,1319].forEach((f,i)=>chime([0,.078,.16,.295][i],f,.46,.39))
  chime(.295,659,.41,.24)
 })
 clip('welcome',1.52,.62,()=>{
  rustle(0,.52,.5,.26,.14)
  tone(0,218,.29,.37,102)
  // A rising pickup, a held major sixth chord, then a distant bell.
  ;[392,523.25,659.25,784].forEach((f,i)=>chime([0,.098,.19,.335][i],f,.51,.36))
  for(const f of [261.63,392,440,659.25])tone(.455,f,.91,.17,f,.085,2.9)
  chime(.48,1046.5,.95,.41)
  chime(.72,1568,.68,.13)
 })
 // Chain and stage earned on the same brick. Finish the chain pickup before
 // the sustained chord instead of playing two independent melodies at once.
 const arrival=clips.welcome
 clip('arrival',1.85,.58,()=>{
  ;[659,784,988,1319].forEach((f,i)=>chime(.09+i*.053,f,.19,.29))
  const offset=Math.round(.33*rate)
  for(let i=0;i<(arrival.length-44)/2;i++)a[offset+i]+=arrival.readInt16LE(44+2*i)/32768
 })
 clip('gift',1.22,.54,()=>{
  ;[392,523,659,784,1046].forEach((f,i)=>pluck([.08,.15,.23,.37,.51][i],f,.44))
  pad(.22,[262,330,392],.95,.24);chime(.52,1318,.68,.2)
 })
 clip('revive',1.24,.53,()=>{
  tone(0,160,.35,.24,392,.06)
  ;[262,392,523,784,659,1046].forEach((f,i)=>chime([.03,.09,.162,.255,.426,.54][i],f,.68,.38))
  pad(.1,[196,262,330,392],1,.22)
 })
 // Each welcome has its own rhythm and a short environmental layer.
 clip('flock',1.97,.51,()=>{
  for(let i=0;i<5;i++)rustle(.03+i*.127,.19,.87,.31,.039)
  for(const t of [.18,.31,.88])tone(t,1430,.125,.092,2030,.027,2.7)
  ;[523,659,784,1046,880].forEach((f,i)=>pluck(.19+i*.15,f,.42,.71))
  pad(.37,[262,330,440],1.53,.24)
 })
 clip('flight',1.94,.53,()=>{
  for(let i=0;i<22;i++){
   const v=.48*Math.sin(i*Math.PI/22)
   rustle(.078*i,.116,v,.29,.015);tone(.078*i,153-i,.085,v*.24,85,.007)
  }
  ;[392,523,659,784,659,1046].forEach((f,i)=>pluck(.1+[0,.18,.27,.53,.81,.98][i],f,.41,.68))
  pad(.49,[196,294,392],1.42,.28)
 })
 clip('clouds',2.25,.54,()=>{
  rustle(0,1.95,1.62,.2,.42);pad(0,[196,294,392,494],1.31,.25)
  ;[392,494,587,784,988,1175].forEach((f,i)=>chime(.25+i*.116,f,.89,.31))
  pad(.65,[262,392,523,659],1.58,.28)
 })
 clip('orbit',2.45,.54,()=>{
  // Leave a real gap before the horizon lights up.
  tone(.36,213,.64,.27,83,.038)
  pad(.39,[131,196,262,330],1.98,.34)
  ;[523,784,1046].forEach((f,i)=>chime(.46+i*.22,f,1.52,.28))
 })
 clip('comet',1.95,.51,()=>{
  tone(.04,330,.51,.24,986,.15);rustle(.02,.9,.67,.24,.18)
  pad(.3,[220,330,494],1.62,.26)
  ;[660,988,1320].forEach((f,i)=>chime(.39+i*.122,f,1.21,.29))
 })
 clip('shower',2.25,.53,()=>{
  pad(.03,[165,247,330,494],2.16,.32)
  ;[1319,988,784,659,1175,988,659,523,784,988,1319].forEach((f,i)=>
   chime(.094+i*.133,f,.72,i%4===0?.33:.18))
 })
 clip('spiral',2.12,.51,()=>{
  pad(.06,[147,220,294,370],2,.28)
  for(let i=0;i<13;i++)pluck(.11+i*.105,[370,440,554,659,880,1108,880,659][i%8],.28,.62)
 })
 for(const [name,shift] of [['gate',1],['warp',1.335]]){
  clip(name,2.3,.53,()=>{
   rustle(.04,1,.98,.25,.21)
   for(const f of [98,196,294,392])tone(.04,f*shift,.81,.11,f*shift*1.5,.24,1.7)
   pad(.33,[147,220,294,370].map(f=>f*shift),1.88,.31)
   ;[294,440,659,880].forEach((f,i)=>chime(.48+i*.145,f*shift,1.22,.31))
  })
 }
 for(const [name,notes] of [['birth',[392,523,659,784,1046,988,784]],['genesis',[262,392,523,659,784,1046,1319,1568]]]){
  clip(name,2.6,.54,()=>{
   pad(.05,[131,196,262,330],1.65,.32)
   pad(.86,[175,262,349,440,523],1.68,.23)
   notes.forEach((f,i)=>{chime(.115+i*.16,f,1.24,.26);pluck(.125+i*.16,f*.5,.23)})
  })
 }
 clip('short',.4,.38,()=>{tone(0,486,.35,.45,218,.006,2.6);knock(.22,270,.22)})
 clip('over',.55,.38,()=>{tone(0,864,.45,.33,237,.017,2.3);rustle(0,.48,.46,.32,.07)})
 clip('slip',.57,.42,()=>{
  rustle(0,.35,.63,.58,.026)
  tone(.02,540,.31,.24,243)
  knock(.22,344,.42);knock(.32,261,.28)
 })
 clip('collapse',1.37,.71,()=>{
  // Distinct midrange cracks and tumbling pieces survive small speakers.
  rustle(0,.16,.54,.62);rustle(.03,.84,1.8,.17,.04)
  tone(0,203,.46,.66,64,.002,3.7)
  tone(.012,399,.21,.35,184)
  for(const [t,hz,v] of [[0,509,.7],[.066,753,.4],[.136,354,.72],[.201,602,.41],
   [.249,942,.27],[.345,282,.73],[.394,455,.46],[.45,707,.28],[.543,329,.45],
   [.615,620,.27],[.664,492,.16],[.78,415,.15],[.852,667,.1]]){
   rustle(t,.09,v*1.4,.74)
   rustle(t+.006,.21,v*1.5,.22)
   for(const f of [hz*.71,hz*1.22,hz*2.32,hz*3.1])tone(t,f,.105,v*.34,f*.97,.001)
  }
  tone(.338,148,.72,.57,66,.006,4.7);rustle(.33,.78,1.2,.27)
  tone(.345,294,.46,.27,166)
  for(const [at,f] of [[.77,374],[.92,576],[1.08,480],[1.19,427]]){
   knock(at,f,1.3-at);rustle(at,.15,1.32-at,.51)
  }
 })
 return master(clips)
}
// Post-process the original recordings once for both clients. Keep the
// original PCM untouched until every edit that uses it has been mixed.
function master(source){
 const clips={...source}
 function edit(id,seconds,peak,regions){
  const out=new Float32Array(Math.round(seconds*rate))
  for(const [name,at,from,span,speed,gain,cutoff,fadeIn=.004,fadeOut=.04] of regions){
   const b=source[name],start=Math.round(at*rate)
   const length=Math.min(out.length-start,Math.round(span*rate))
   const blend=1-Math.exp(-2*Math.PI*cutoff/rate)
   let low=0,smooth=0
   for(let j=0;j<length;j++){
    const x=from*rate+j*speed,k=Math.floor(x),f=x-k
    if(48+2*k>b.length)break
    const v=(b.readInt16LE(44+2*k)*(1-f)+b.readInt16LE(46+2*k)*f)/32768
    low+=blend*(v-low);smooth+=blend*(low-smooth)
    const env=Math.min(1,j/(rate*fadeIn),(length-j-1)/(rate*fadeOut))
    out[start+j]+=smooth*gain*env
   }
  }
  const limit=out.reduce((p,v)=>Math.max(p,Math.abs(v)),0)
  clips[id]=wav(out.map(v=>v*peak/limit))
 }
 // Leave space for the release and landing. Tame the repeated hiss.
 for(const [id,peak,cut,speed] of [
  ['press',.122,2150,.94],['charge',.104,1850,1],['launch',.21,1350,.94],
  ['wind',.22,1450,1],['drift',.21,1850,1],['hit',.36,2150,.94],
  ['land',.26,2500,1],['perfect',.34,2500,1],['star',.39,3200,1],
  ['chain',.44,3150,1],['gift',.49,3800,1],['slip',.34,2000,.96],
  ['short',.31,2300,1],['over',.30,2400,1],['arrival',.53,3250,1],
  ['shower',.48,3200,1],['spiral',.46,1550,.90]
 ]){
  const span=(source[id].length-44)/(2*rate*speed)
  edit(id,span,peak,[[id,0,0,span,speed,1,cut,.004,Math.min(.04,span*.2)]])
 }
 // Use the body of the existing impact twice. Follow with the soft
 // release of the original revive sound, omitting its busy pickup.
 edit('revive',1.29,.52,[
  ['hit',0,0,.28,.62,1,580,.009,.08],
  ['hit',.168,0,.25,.71,.75,650,.008,.08],
  ['revive',.29,.39,1,.83,.72,1800,.15,.17]
 ])
 // Replace the high bouncing tail with a muffled, more distant second fall.
 const fall=[['collapse',0,0,.83,.90,1,3400,.002,.22],
  ['collapse',.21,.325,.63,.65,.47,1250,.015,.22],
  ['collapse',.54,.105,.57,.8,.22,1700,.025,.26]]
 edit('collapse',1.11,.66,fall)
 edit('collapseTall',1.59,.69,[...fall,
  ['collapse',.41,0,1.17,.61,.60,1050,.045,.42],
  ['collapse',.89,.33,.6,.70,.21,1750,.013,.23]])
 return clips
}
function build(){
 const dir=path.join(__dirname,'wx-rise-world','sounds'),clips=render()
 fs.mkdirSync(dir,{recursive:true})
 for(const name of Object.keys(clips))clips[name]=encode(name,clips[name])
 for(const [name,data] of Object.entries(clips)){
  const file=path.join(dir,name+'.wav')
  if(!fs.existsSync(file)||!fs.readFileSync(file).equals(data))fs.writeFileSync(file,data)
 }
 return clips
}
// Package the checked-in masters, including the edited spring recordings.
// Building a preview must never rewrite the audio being tested on phones.
function packaged(){
 const dir=path.join(__dirname,'wx-rise-world','sounds')
 return Object.fromEntries(fs.readdirSync(dir).filter(f=>f.endsWith('.wav')).map(f=>{
  const b=fs.readFileSync(path.join(dir,f))
  if(b.toString('ascii',0,4)!=='RIFF'||b.toString('ascii',36,40)!=='data'||
    b.readUInt16LE(20)!==1||b.readUInt16LE(22)!==1||b.readUInt16LE(34)!==16||
    b.readUInt32LE(24)!==sampleRate(f.slice(0,-4))||b.readUInt32LE(28)!==2*b.readUInt32LE(24)||
    b.readUInt32LE(40)!==b.length-44)throw Error('Unsupported WAV: '+f)
  return [f.slice(0,-4),b]
 }))
}
module.exports={build,render,rate,sampleRate,wav,packaged}
if(require.main===module)build()
