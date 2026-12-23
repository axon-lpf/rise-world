// Load first so leaving the results screen can cancel a pending video.
function rewarded(wx,unitId){
 if(!unitId||typeof wx.createRewardedVideoAd!=='function')return null
 let ad=null,active=null
 function finish(attempt,ok){
  if(active!==attempt)return
  clearTimeout(attempt.timer);active=null
  try{if(ad.offClose)ad.offClose(attempt.close)}catch(e){}
  try{if(ad.offError)ad.offError(attempt.error)}catch(e){}
  attempt.resolve(ok)
 }
 function watch(){
  if(active)return Promise.resolve(false)
  return new Promise(resolve=>{
   const attempt={resolve,timer:null,presented:false}
   active=attempt
   attempt.close=res=>finish(attempt,attempt.presented&&res?.isEnded===true)
   attempt.error=()=>finish(attempt,false)
   attempt.timer=setTimeout(attempt.error,15000)
   try{
    if(!ad)ad=wx.createRewardedVideoAd({adUnitId:unitId})
    ad.onClose(attempt.close)
    ad.onError(attempt.error)
    Promise.resolve(ad.load()).then(async()=>{
     if(active!==attempt)return
     await ad.show()
     if(active!==attempt)return
     attempt.presented=true
     clearTimeout(attempt.timer)
     attempt.timer=setTimeout(attempt.error,180000)
    }).catch(attempt.error)
   }catch(e){attempt.error()}
  })
 }
 watch.cancel=()=>{if(active)finish(active,false)}
 return watch
}
module.exports={rewarded}
