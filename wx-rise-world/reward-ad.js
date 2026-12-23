// One native listener set per singleton. Only a pending, explicitly requested
// video with isEnded === true can award a revive.
function rewarded(wx,unitId){
 if(!unitId||typeof wx.createRewardedVideoAd!=='function')return null
 let ad=null,active=null
 function finish(ok){
  if(!active)return
  const {resolve,timer}=active
  clearTimeout(timer);active=null;resolve(ok)
 }
 return function watch(){
  if(active)return Promise.resolve(false)
  return new Promise(resolve=>{
   const attempt={resolve,timer:null}
   active=attempt
   attempt.timer=setTimeout(()=>{if(active===attempt)finish(false)},15000)
   try{
    if(!ad){
     ad=wx.createRewardedVideoAd({adUnitId:unitId})
     ad.onClose(res=>{if(active)finish(active.presented===true&&res?.isEnded===true)})
     ad.onError(()=>finish(false))
    }
    Promise.resolve().then(()=>active===attempt?ad.show():undefined).catch(async()=>{
     if(active!==attempt)return
     await ad.load()
     if(active===attempt)await ad.show()
    }).then(()=>{
     if(active===attempt){attempt.presented=true;clearTimeout(attempt.timer);attempt.timer=null}
    },()=>{
     if(active===attempt)finish(false)
    })
   }catch(e){finish(false)}
  })
 }
}
module.exports={rewarded}
