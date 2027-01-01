// Local 16-bit mono WAVs. No runtime synthesis,
// timers or network requests. Cache each decoded clip once per game session.
module.exports=function createSound({context,read,player}){
 const buffers=new Map(),active=new Map(),players=new Map()
 let ctx,unavailable=false
 function release(src,stopNow=true){
  const gain=active.get(src)
  active.delete(src)
  src.onended=null
  if(stopNow)try{src.stop(0)}catch(e){}
  try{src.disconnect()}catch(e){}
  if(gain)try{gain.disconnect()}catch(e){}
 }
 function stop(){
  for(const src of active.keys())release(src)
  for(const p of players.values())try{p.stop()}catch(e){}
 }
 function fallback(){
  stop()
  buffers.clear()
  unavailable=true
  try{if(ctx&&ctx.close)ctx.close()}catch(e){}
  ctx=null
 }
 function unlock(){
  if(unavailable)return
  try{
   if(!ctx)ctx=context()
   if(!ctx||!ctx.createBuffer||!ctx.createBufferSource)return fallback()
   if(ctx.state==='suspended'||ctx.state==='interrupted'){
    const resume=ctx.resume()
    if(resume&&resume.catch)resume.catch(fallback)
   }
  }catch(e){fallback()}
 }
 function playFile(name,speed,volume){
  if(!player)return
  try{
   let p=players.get(name)
   if(!p){
    if(players.size>=5){
     const first=players.keys().next().value
     const old=players.get(first)
     players.delete(first)
     old.stop()
     if(old.destroy)old.destroy()
    }
    p=player(name)
   }else{
    players.delete(name)
    p.stop()
   }
   players.set(name,p)
   try{p.volume=volume}catch(e){}
   try{p.playbackRate=speed}catch(e){}
   const started=p.play()
   if(started&&started.catch)started.catch(e=>{
    if(e.name!=='AbortError')console.warn('音效播放失败',name)
   })
   return ()=>{if(players.get(name)===p)try{p.stop()}catch(e){}}
  }catch(e){console.warn('音效播放失败',name)}
 }
 function load(name){
  if(buffers.has(name))return buffers.get(name)
  const bytes=new DataView(read(name))
  const buf=ctx.createBuffer(1,(bytes.byteLength-44)/2,bytes.getUint32(24,true))
  const channel=buf.getChannelData(0)
  for(let i=0;i<channel.length;i++)channel[i]=bytes.getInt16(44+2*i,true)/32768
  buffers.set(name,buf)
  return buf
 }
 function play(name,speed=1,volume=1){
  if(!ctx)return playFile(name,speed,volume)
  try{
   // Some mini-game runtimes miss onended after interruption.
   if(active.size>=8)release(active.keys().next().value)
   const src=ctx.createBufferSource()
   src.buffer=load(name)
   if(src.playbackRate)src.playbackRate.value=speed
   const gain=volume<1&&ctx.createGain?ctx.createGain():null
   active.set(src,gain)
   src.onended=()=>release(src,false)
   if(gain){gain.gain.value=volume;gain.connect(ctx.destination)}
   src.connect(gain||ctx.destination)
   src.start(0)
   // Stop the compression bed alone. Let the previous landing ring out.
   return ()=>{
    if(!active.has(src))return
    if(gain&&gain.gain.linearRampToValueAtTime)try{
     const now=ctx.currentTime
     gain.gain.setValueAtTime(gain.gain.value,now)
     gain.gain.linearRampToValueAtTime(0,now+.012)
     src.stop(now+.014)
     return
    }catch(e){}
    release(src)
   }
  }catch(e){
   fallback()
   return playFile(name,speed,volume)
  }
 }
 return {unlock,play,stop,trim:()=>buffers.clear()}
}
