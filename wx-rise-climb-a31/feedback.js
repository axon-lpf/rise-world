// Same local WAV player and Web Audio fallback as wx-rise-world.
const createSound=require('./audio')
const focusMs={arrival:1560,welcome:1080,flock:1900,flight:1900,gift:1040,revive:1140,chain:690}
const storageKey='rise-a31-climb-a-settings'

module.exports=function feedback(wx){
 const waves=require("./waves").files(wx)
 const audio=createSound({
  context:()=>wx.createWebAudioContext(),
  read:waves.read,
  player(name){
   const url=waves.path(name)
   const p=wx.createInnerAudioContext()
   p.src=url
   return p
  }
 })
 let stored
 try{stored=wx.getStorageSync(storageKey)}catch(e){}
 const options={
  muted:!!(stored&&stored.muted),haptics:!stored||stored.haptics!==false,
  musicMuted:!!(stored?.musicMuted??stored?.muted),
  canVibrate:typeof wx.vibrateShort==='function'
 }
 let stopTension,focusUntil=0,spaceHeld=false,spaceTensionStarted=false
 function buzz(type){
  if(type&&options.haptics&&options.canVibrate)try{wx.vibrateShort({type,fail:()=>{}})}catch(e){}
 }
 function unlock(){if(!options.muted)audio.unlock()}
 function play(name,speed=1,level=.8,vibration){
  buzz(vibration)
  if(name==='perfect'&&speed>1.3)level*=.78
  if(options.muted)return
  const now=Date.now()
  if(now<focusUntil){
   if(name==='press'||name==='charge'||name==='tension')level*=.7
   if(name==='snap')level*=.38
   if(name==='space-press'||name==='space-snap')level*=.83
  }
  if(focusMs[name]){
   focusUntil=now+focusMs[name]
   // Make room for the running theme under longer, pitched celebrations.
   if(options.listening&&!options.musicMuted&&!options.listening.failed&&name!=='revive'){
    level*=name==='flight'||name==='arrival' ? .47 : .72
   }
  }
  return audio.play(name,speed,level)
 }
 function relax(){
  if(stopTension)stopTension()
  stopTension=null
  spaceHeld=false
  spaceTensionStarted=false
 }
 function press(inSpace=false,deck=false){
  relax()
  if(inSpace){
   spaceHeld=true
   play('space-press',1,.45)
   return
  }
  play('press',.94,deck?.42:.56)
  stopTension=play('tension',1,deck?.31:.44)
 }
 function holdSpace(ms){
  if(!spaceHeld||spaceTensionStarted||ms<110)return
  spaceTensionStarted=true
  stopTension=play('tension',1.08,.24)
 }
 function stop(){
  relax()
  focusUntil=0
  audio.stop()
 }
 function toggle(key){
  if(key==='sound'){
   options.muted=!options.muted
   if(options.muted)stop()
   else{unlock();play('press')}
  }else if(key==='musicSwitch'){
   options.musicMuted=!options.musicMuted
  }else if(key==='haptics'&&options.canVibrate){
   options.haptics=!options.haptics
   buzz('light')
  }else return
  try{wx.setStorageSync(storageKey,{muted:options.muted,musicMuted:options.musicMuted,haptics:options.haptics})}catch(e){}
 }
 return {options,unlock,play,press,holdSpace,relax,stop,toggle,trim:audio.trim}
}
