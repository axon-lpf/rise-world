const R=require('./rapier')
const play=require('./play')
let sharing=true
const earth=require('./earth').aerial(()=>wx.createImage(),()=>{
 // Prevent WeChat's default share thumbnail from including the map.
 const allow=!earth.active
 if(allow===sharing)return
 sharing=allow
 if(!allow&&wx.hideShareMenu)wx.hideShareMenu({menus:['shareAppMessage']})
 if(allow&&wx.showShareMenu)wx.showShareMenu({menus:['shareAppMessage']})
},{
 surface(width,height){
  const s=wx.createOffscreenCanvas?wx.createOffscreenCanvas({type:'2d',width,height}):wx.createCanvas()
  s.width=width;s.height=height;return s
 },
 get(url,binary){
  return new Promise((resolve,reject)=>wx.request({url,timeout:12000,
   responseType:binary?'arraybuffer':'text',dataType:binary?'arraybuffer':'json',
   success:r=>r.statusCode===200?resolve(r.data):reject(),fail:reject}))
 }
})
const canvas=wx.createCanvas()
const info=wx.getWindowInfo?wx.getWindowInfo():wx.getSystemInfoSync()
const W=info.windowWidth,H=info.windowHeight,dpr=Math.min(2,info.pixelRatio||1)
canvas.width=Math.floor(W*dpr);canvas.height=Math.floor(H*dpr)
const ctx=canvas.getContext('2d')
ctx.scale(dpr,dpr)
const safe=info.safeArea?info.safeArea.top:info.statusBarHeight||24
const bottom=info.safeArea?Math.max(0,H-info.safeArea.bottom):0
const key='rise-world-v1'
let audio,hidden=false,game
const platform={
 load(){try{return wx.getStorageSync(key)}catch(e){}},
 save(v){try{wx.setStorageSync(key,v);return true}catch(e){return false}},
 openSetting(done){
  try{
   if(!wx.openSetting){if(done)done(false);return}
   wx.openSetting({success:r=>{
    const settings=r&&r.authSetting||{}
    const allowed=settings['scope.userFuzzyLocation']===true
    if(done)done(allowed)
   },fail:e=>{console.warn('打开位置设置失败',e&&e.errMsg||e);if(done)done(false)}})
  }catch(e){console.warn('打开位置设置异常',e&&e.errMsg||e);if(done)done(false)}
 },
 locate(done){
  const run=()=>{
   if(!wx.getFuzzyLocation)return done(null,{errMsg:'getFuzzyLocation:fail not supported'})
   const timer=setTimeout(()=>done(null,{errMsg:'getFuzzyLocation:fail timeout'}),12000)
   wx.getFuzzyLocation({type:'wgs84',success:r=>{clearTimeout(timer);done(r)},
    fail:e=>{clearTimeout(timer);console.warn('附近街区定位失败',e&&e.errMsg||e);done(null,e||{errMsg:'getFuzzyLocation:fail'})}})
  }
  const requestLocationScope=()=>{
   // Ask for the fuzzy-location scope explicitly so first-time users see the
   // native permission sheet and previously denied permission is detectable.
   if(!wx.getSetting||!wx.authorize)return run()
   try{
    wx.getSetting({success:s=>{
     const status=s&&s.authSetting&&s.authSetting['scope.userFuzzyLocation']
     if(status===false){done(null,{errMsg:'authorize:fail auth deny',scope:'scope.userFuzzyLocation'});return}
     if(status===true){run();return}
     wx.authorize({scope:'scope.userFuzzyLocation',success:run,
      fail:e=>{console.warn('位置权限未完成',e&&e.errMsg||e);done(null,e||{errMsg:'authorize:fail auth deny'})}})
    },fail:run})
   }catch(e){console.warn('位置权限接口异常',e&&e.message||e);run()}
  }
  // Privacy APIs are optional on older基础库. When available, let WeChat
  // complete its privacy authorization before requesting the fuzzy location.
  if(wx.requirePrivacyAuthorize){
   try{wx.requirePrivacyAuthorize({success:requestLocationScope,fail:e=>{console.warn('隐私授权未完成',e&&e.errMsg||e);done(null,e||{errMsg:'privacy permission is not authorized'})}})}
   catch(e){console.warn('隐私授权接口异常',e&&e.message||e);requestLocationScope()}
  }else requestLocationScope()
 },
 unlock(){try{if(!audio&&wx.createWebAudioContext)audio=wx.createWebAudioContext();if(audio&&audio.state==='suspended')audio.resume()}catch(e){}},
 note(hz,v,span,delay,ratio){
  if(!audio)return
  try{
   const t=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain()
   o.frequency.setValueAtTime(hz,t)
   o.frequency.exponentialRampToValueAtTime(hz*ratio,t+span)
   g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+span)
   o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+span+.01)
  }catch(e){console.warn('音效不可用',e.message);audio=null}
 },
 buzz(type){if(wx.vibrateShort)wx.vibrateShort({type,fail:()=>{}})}
}
function message(str){
 ctx.fillStyle='#c1ecfc';ctx.fillRect(0,0,W,H)
 ctx.font='bold 18px sans-serif';ctx.fillStyle='#193659';ctx.textAlign='center'
 ctx.fillText(str,W/2,H/2)
}
function run(){
 if(hidden)return
 try{game.frame(Date.now())}catch(e){message('画面加载失败，请重新打开');console.error(e);return}
 animation=requestAnimationFrame(run)
}
wx.onHide(()=>{hidden=true;if(game)game.pause()})
wx.onShow(()=>{if(hidden){hidden=false;if(game){if(animation!=null)cancelAnimationFrame(animation);run()}}})
let animation
message('正在搭建云塔…')
R.init().then(()=>{
 game=play(R,{ctx,W,H,safe,bottom,earth},platform)
 console.info('歪歪塔 · 从这里到星海 · 手动触控')
 wx.onTouchStart(e=>{
  const t=e.touches[0]
  if(t)game.down(t.clientX,t.clientY,t.identifier,Date.now())
 })
 wx.onTouchEnd(e=>{for(const t of e.changedTouches)game.up(t.identifier,Date.now())})
 wx.onTouchCancel(()=>game.pause())
 if(wx.showShareMenu)wx.showShareMenu({menus:['shareAppMessage']})
 if(wx.onShareAppMessage)wx.onShareAppMessage(()=>({title:'我搭到了第 '+game.state.farthest+' 块，来一起看看云层上面有什么？'}))
 run()
}).catch(e=>{message('搭塔失败，请检查微信基础库');console.error(e)})
