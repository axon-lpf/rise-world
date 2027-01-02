const {tracks,region,savedMask,excerpt}=require('./score')
const clamp=x=>Math.max(0,Math.min(1,x))
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)}
const approach=(now,target,amount)=>now+Math.sign(target-now)*Math.min(amount,Math.abs(target-now))
const passageSeconds=12,captionSeconds=4.5

// Pad excerpts never loop. Full playback requires an explicit selection.
module.exports=function listening(wx,options){
 let current=null,gesture=false,hidden=false,interrupted=false
 let rest=0,selection=-1,playingAlbum=false,albumPaused=false,failed=-1
 let lastPanel='',sampleClock=0,cue=null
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
  cue=null
  failed=slot.index
  dispose()
 }
 // Count playing time only. Loading the track or buffering it must not
 // consume the passage. Older players without onPlay start on play().
 function timePassage(p,slot,part){
  let resumeAt=part.position
  function playing(){
   if(current===slot&&cue===part&&part.since===null)part.since=Date.now()
  }
  if(p.onPlay)p.onPlay(playing)
  else playing()
  p.onTimeUpdate?.(()=>{
   if(current===slot&&part.since===null&&readTime()>resumeAt)playing()
  })
  if(p.onPlay||p.onTimeUpdate)p.onWaiting?.(()=>{
   if(current!==slot||cue!==part||part.since===null)return
   part.played+=Math.max(0,Date.now()-part.since)
   resumeAt=readTime()
   part.since=null
  })
  p.onEnded?.(()=>{if(current===slot&&cue===part)finishCue()})
 }
 function open(index,position,loop){
  dispose()
  try{
   const p=wx.createInnerAudioContext()
   const slot=current={player:p,index,gain:-1,paused:false}
   ui.seconds=position
   sampleClock=.25
   p.onError?.(()=>failure(slot))
   if(cue)timePassage(p,slot,cue)
   p.loop=loop
   volume(0)
   if(position>0)p.startTime=position
   p.src='music/'+tracks[index].file+'.mp3'
   if(current!==slot)return
   slot.paused=true
   resume()
  }catch(e){cue=null;failed=index;dispose()}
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
 function cancelCue(){
  if(!cue)return
  cue=null
  dispose()
  ui.mix=0
 }
 function finishCue(){
  const next=cue.next
  cancelCue()
  if(next){cue=next;rest=0}
 }
 // An actual landing fires once. Loading a save, standing still, or
 // closing the album must never manufacture a new landing.
 function land(g){
  const position=excerpt(g)
  if(position==null||hidden||interrupted||!gesture||options.musicMuted)return
  failed=-1
  const next={game:g,index:region(g.n),position,played:0,since:null}
  if(cue?.game===g){
   cue.next=next
   return
  }
  cancelCue()
  cue=next
  rest=0
 }
 function tick(g,panel,dt,planet=false,guest=-1){
  if(panel!==lastPanel){
   if(panel==='look')choose(g)
   else playingAlbum=albumPaused=false
   lastPanel=panel
   rest=0
  }
  const blocked=hidden||interrupted||!gesture||options.musicMuted
  if(cue&&(blocked||panel||g!==cue.game))cancelCue()
  let elapsed=cue?(cue.played+(cue.since===null?0:Math.max(0,Date.now()-cue.since)))/1000:0
  if(elapsed>=passageSeconds){finishCue();elapsed=0}
  const album=panel==='friends'||panel==='look'&&playingAlbum
  const index=panel==='friends'?guest:album?selection:cue?.index??-1
  ui.selected=selection
  ui.failed=index>=0&&failed===index
  ui.playing=album&&index>=0&&!albumPaused&&!blocked&&!ui.failed
  ui.title=tracks[index]?.title||''
  ui.file=tracks[index]?.file
  ui.mix=0
  if(index<0){dispose();return}
  if(blocked||ui.failed||albumPaused){pause();return}
  if(current&&current.index!==index)dispose()
  if(!current)open(index,cue?.position||0,album)
  else resume()
  if(!current)return
  const active=g.hold!==null||g.phase==='air'
  rest=active||album?0:rest+dt
  const intro=smooth(elapsed/.36)
  const fade=album?1:intro*smooth((passageSeconds-elapsed)/.68)
  const target=album?.92:g.phase==='lost'?.25:active?.38:.68
  volume(Math.min(target*fade,approach(current.gain,target,dt*2.6)))
  ui.mix=!album&&g.phase==='ready'?smooth((rest-1.35)/.9)*intro*smooth((captionSeconds-elapsed)/.68):0
  if(ui.mix||album){
   ui.seconds+=dt
   sampleClock+=dt
   if(sampleClock>=.25){
    ui.seconds=readTime()
    sampleClock=0
   }
  }else sampleClock=.25
 }
 function touch(){gesture=true;rest=0;failed=-1}
 function suspend(){cancelCue();pause()}
 function hide(){hidden=true;suspend()}
 function show(){hidden=false}
 wx.onAudioInterruptionBegin?.(()=>{interrupted=true;suspend()})
 wx.onAudioInterruptionEnd?.(()=>{interrupted=false})
 return {ui,tick,touch,land,action,hide,show}
}
