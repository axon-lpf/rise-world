const {tracks,region,savedMask}=require('./score')
const clamp=x=>Math.max(0,Math.min(1,x))
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)}
const approach=(now,target,amount)=>now+Math.sign(target-now)*Math.min(amount,Math.abs(target-now))

// One native music player. The outgoing piece fades down before replacing it.
// A jump or a rest only changes its gain, never its source or play position.
module.exports=function listening(wx,options){
 let current=null,gesture=false,hidden=false,interrupted=false
 let rest=0,selection=-1,playingAlbum=false,albumPaused=false,failed=-1
 let routePosition=0,routeSong=-1,lastPanel='',sampleClock=0,bookmark=null
 const ui={title:'',file:'',mix:0,seconds:0,available:[],selected:-1,playing:false,failed:false}
 const readTime=()=>{
  try{return Number(current?.player.currentTime)||0}catch(e){return 0}
 }
 function volume(level){
  if(!current)return
  level=clamp(level)
  if(current.gain===level)return
  current.gain=level
  try{current.player.volume=level}catch(e){}
 }
 function dispose(){
  if(!current)return
  const {player}=current
  current=null
  try{player.stop()}catch(e){}
  try{player.destroy?.()}catch(e){}
 }
 function pause(){
  if(!current||current.paused)return
  volume(0)
  current.paused=true
  try{current.player.pause()}catch(e){dispose()}
 }
 function resume(){
  if(!current||!current.paused)return
  const slot=current
  slot.paused=false
  try{
   const result=slot.player.play()
   if(result?.catch)result.catch(()=>failure(slot))
  }catch(e){failure(slot)}
 }
 function failure(slot){
  if(current!==slot||slot?.paused)return
  failed=slot.index
  dispose()
 }
 function open(index,position){
  dispose()
  try{
   const p=wx.createInnerAudioContext()
   const slot=current={player:p,index,gain:-1,paused:false}
   ui.seconds=position
   sampleClock=.25
   p.onError?.(()=>failure(slot))
   p.loop=true
   volume(0)
   if(position>0)p.startTime=position
   p.src='music/'+tracks[index].file+'.mp3'
   if(current!==slot)return
   slot.paused=true
   resume()
  }catch(e){failed=index;dispose()}
 }
 function choose(g){
  const mask=savedMask(g)
  ui.available=tracks.map((_,i)=>i).filter(i=>mask&(1<<i))
  selection=ui.available.includes(region(g.n))?region(g.n):ui.available[0]??-1
  playingAlbum=albumPaused=false
 }
 function action(key){
  const songs=ui.available
  if(!songs.length||options.musicMuted)return
  failed=-1
  if(typeof key==='number'){
   if(!songs.includes(key))return
   albumPaused=selection===key&&playingAlbum&&!albumPaused&&!ui.failed
   selection=key
   playingAlbum=true
  }else if(key==='music'){
   albumPaused=playingAlbum&&!albumPaused&&!ui.failed
   playingAlbum=true
  }else{
   const step=key==='prevTrack'?-1:1
   selection=songs[(songs.indexOf(selection)+step+songs.length)%songs.length]
   playingAlbum=true
   albumPaused=false
  }
 }
 function tick(g,panel,dt,planet=false,guest=-1){
  const area=region(g.n)
  if(panel!==lastPanel){
   if(panel==='look')choose(g)
   else{playingAlbum=albumPaused=false;selection=-1}
   lastPanel=panel
   rest=0
  }
  // Keep the main melody's place during a short trip, including retries
  // and departures from the album. A same-track return can just keep playing.
  if(g.tour&&!bookmark){
   bookmark={index:routeSong,position:current?.index===routeSong?readTime():routePosition}
  }
  if(area!==routeSong){
   routePosition=!g.tour&&bookmark?.index===area?bookmark.position:0
   routeSong=area
   rest=0
   failed=-1
  }
  if(!g.tour)bookmark=null
  const browsing=panel==='look'
  const visiting=panel==='friends'
  const album=visiting||browsing&&playingAlbum
  const index=visiting?guest:album?selection:area
  const inactive=index<0||hidden||interrupted||!gesture||options.musicMuted||panel==='city'
  const still=!panel&&g.hold===null&&(g.phase==='ready'||g.phase==='won')
  rest=still&&!inactive?rest+dt:0
  // Normal landing gaps stay quiet. The melody comes forward as the last
  // landing cue dies away. Keep the short charge response independent.
  const mix=smooth((rest-1.35)/1.8)
  ui.selected=selection
  ui.playing=album&&!albumPaused&&!inactive
  ui.failed=failed===index
  ui.title=tracks[index]?.title||''
  ui.file=tracks[index]?.file
  ui.mix=0
  if(inactive||ui.failed){pause();return}
  if(albumPaused){
   if(current&&!current.paused){
    volume(approach(current.gain,0,dt*8))
    if(!current.gain)pause()
   }
   return
  }
  if(current&&current.index!==index){
   // During rapid track changes the latest choice wins. No delayed start.
   if(!current.paused&&current.gain>0){
    volume(approach(current.gain,0,dt*(browsing?2.4:1.12)))
    if(current.gain>0)return
   }
   if(current.index===area)routePosition=readTime()
   dispose()
  }
  if(!current)open(index,index===area?routePosition:0)
  else resume()
  if(!current)return
  // Hold the reveal through the rest transition instead of dipping twice.
  const reveal=g.reward?.music?1-smooth((g.time-g.landed-2.7)/1.3):0
  const active=g.hold!==null||g.phase==='air'
  const base=active ? .19 : .29+.14*reveal
  const hush=g.n>=716&&g.n<=726&&!g.tour&&!g.sprint&&!g.daily?require('./spaceway/eye').strength(g.n):0
  const target=album ? .92 : browsing ? (planet ? .76 : .23) : g.phase==='lost' ? .09 : base*(1-mix)*(1-.48*hush)+.92*mix
  const rise=album ? 1.6 : (active||rest<1.35) ? .5 : .68
  const rate=current.gain>target ? (active?5:1.65) : rise
  volume(approach(current.gain,target,dt*rate))
  ui.mix=g.phase==='ready'?mix:0
  // Only cross the native bridge for the meter while it is actually visible.
  if(ui.mix||album){
   ui.seconds+=dt
   sampleClock+=dt
   if(sampleClock>=.25){
    ui.seconds=readTime()
    sampleClock=0
   }
  }else{
   sampleClock=.25
  }
 }
 function touch(){gesture=true;rest=0;failed=-1}
 function hide(){hidden=true;pause()}
 function show(){hidden=false}
 wx.onAudioInterruptionBegin?.(()=>{interrupted=true;pause()})
 wx.onAudioInterruptionEnd?.(()=>{interrupted=false})
 return {ui,tick,touch,action,hide,show}
}
