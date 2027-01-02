// node 歪歪塔-设计验证/A56.5-触发音乐回归.cjs <game directory>
const assert=require('node:assert/strict'),path=require('node:path')
const {execFileSync}=require('node:child_process')
const root=path.resolve(process.argv[2]||path.join(__dirname,'../wx-rise-climb-a31'))
const create=require(path.join(root,'listening')),score=require(path.join(root,'score'))
const realNow=Date.now
let now=1e6
function setup(legacy=false){
 const players=[],hooks={},options={musicMuted:false}
 const wx={
  onAudioInterruptionBegin:f=>hooks.begin=f,onAudioInterruptionEnd:f=>hooks.end=f,
  createInnerAudioContext(){
   const p={
    currentTime:0,volume:1,dead:false,paused:false,
    play(){assert(!this.dead);this.paused=false},
    stop(){this.stoppedAt=now},pause(){this.paused=true},destroy(){this.dead=true}
   }
   for(const key of legacy?['Error']:['Play','Waiting','TimeUpdate','Ended','Error'])p['on'+key]=fn=>p[key]=fn
   players.push(p)
   return p
  }
 }
 const game={phase:'ready',n:10,hold:null,songs:511,musicUnlocked:1}
 const m=create(wx,options)
 const tick=(ms=0,panel='')=>{
  do{
   const dt=Math.min(20,ms)
   now+=dt;ms-=dt
   m.tick(game,panel,dt/1000)
   assert(players.filter(p=>!p.dead).length<=1)
  }while(ms>0)
 }
 function land(n=10){
  game.n=n;game.rift=n===755?{deep:true}:null
  m.touch();m.land(game);tick()
  return players.at(-1)
 }
 return {m,game,options,players,hooks,tick,land}
}
function run(){
 const stages=[10,52,100,120,180,240,300,420,500,600,740,755,780,900,999]
 let minRemaining=Infinity
 for(const n of stages){
  const {m,players,game,tick,land}=setup()
  const p=land(n),pos=score.excerpt(game)
  assert.equal(players.length,1)
  assert.equal(p.src,'music/'+score.tracks[score.region(n)].file+'.mp3')
  assert.equal(p.startTime||0,pos);assert.equal(p.loop,false)
  const filename=path.join(root,p.src)
  const length=Number(execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',filename],{encoding:'utf8',windowsHide:true}))
  minRemaining=Math.min(minRemaining,length-pos)
  const pcm=execFileSync('ffmpeg',['-nostdin','-v','error','-ss',String(pos),'-i',filename,'-t','12','-ar','8000','-ac','1','-f','s16le','pipe:1'],{windowsHide:true})
  assert.equal(pcm.length,12*8000*2,n+' source length')
  for(let s=0;s<12;s++)assert(pcm.subarray(s*16000,s*16000+16000).some(v=>v!==0),n+' silent second '+s)
  tick(2800);assert(!p.dead);assert.equal(p.volume,0)
  p.Play();const origin=now
  tick(2600);assert(p.volume>.6);assert(m.ui.mix>.9)
  tick(2000);assert.equal(m.ui.mix,0);assert(p.volume>.6)
  game.hold=.2;tick(600);assert.equal(p.volume,.38)
  game.phase='air';game.hold=null;tick(800)
  game.phase='lost';tick(1200);assert.equal(p.volume,.25)
  game.phase='ready';tick(3300)
  assert(!p.dead&&p.volume>.6,n+' at 10.5s')
  tick(1200);assert(p.volume>0&&p.volume<.6)
  tick(300);assert(p.dead);assert.equal(p.stoppedAt-origin,12000)
  tick(2000);assert.equal(players.length,1)
 }
 console.log('15 passages, 12 seconds each, shortest available tail',minRemaining.toFixed(3))
 {
  const {land,tick}=setup()
  const p=land(500);p.Play();tick(3000);p.currentTime=31
  p.Waiting();tick(1800);p.TimeUpdate();tick(3000)
  p.currentTime=31.1;p.TimeUpdate();tick(8000)
  assert(!p.dead&&p.volume>.6);tick(1000);assert(p.dead)
 }
 {
  const {land,tick,players}=setup()
  const p=land(100);p.Play();tick(4000);land(120);tick(7980)
  assert.equal(players.length,1);tick(20);assert(p.dead)
  const next=players[1];assert.equal(next.src,'music/moon.mp3')
  p.Error();p.Ended();p.Play();p.Waiting();next.Play();tick(10900)
  assert(!next.dead&&next.volume>.6);tick(1100);assert(next.dead)
 }
 for(const action of ['hide','mute','menu','interrupt','error']){
  const {land,tick,m,hooks,options,players}=setup()
  const p=land();p.Play();tick(700)
  if(action==='hide'){m.hide();m.show()}
  if(action==='mute'){options.musicMuted=true;tick();options.musicMuted=false}
  if(action==='menu')tick(20,'menu')
  if(action==='interrupt'){hooks.begin();hooks.end()}
  if(action==='error')p.Error()
  tick(1000);assert(p.dead);assert.equal(players.length,1)
 }
 {
  const {m,tick,land,players}=setup(true)
  assert.equal(land(11),undefined)
  const p=land();tick(11000);assert(p.volume>.6);tick(1000);assert(p.dead)
  tick(20,'look');m.action('music');tick(15000,'look')
  const album=players.at(-1);assert(!album.dead&&album.loop)
  m.action('music');tick(20,'look');assert(album.paused)
  m.action('nextTrack');tick(20,'look');assert(album.dead);assert(players.at(-1).loop)
 }
 console.log('buffer, consecutive cues, loss/revival, interruptions, stale callbacks, fallback and album OK')
}
try{Date.now=()=>now;run()}finally{Date.now=realNow}
