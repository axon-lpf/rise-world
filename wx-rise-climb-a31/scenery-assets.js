const {byId}=require('./city')
const {shouldWarm}=require('./spaceway/model')
// The renderers retain these two maps. Drop old textures only after the
// camera has left their scene. A cold resume can start in any of the ranges.
module.exports=function sceneryAssets(wx,files){
 const side={},space={}
 let revision=0
 function loaded(){revision++}
 function read(path){
  const img=wx.createImage()
  img.onload=loaded
  img.src=path
  return img
 }
 // Warm on the original stage or on album access, including a cold space resume.
 const spaceImage=name=>space[name]||read('spaceway/assets/'+(files||require('./spaceway/render').assetFiles)[name])
 function landscape(name,active,shared=false){
  if(active)side[name]=side[name]||read('assets/'+name+'.jpg')
  else delete side[name]
  if(shared){
   if(active)space[name]=side[name]
   else delete space[name]
  }
 }
 function flight(name,active){
  if(active)space[name]=spaceImage(name)
  else delete space[name]
 }
 let previous=-1,cityOpen=false,origin=-1
 function warm(n,city,departure=0){
  if(previous===n&&cityOpen===city&&origin===departure)return
  previous=n;cityOpen=city;origin=departure
  landscape('street',city||n<=18)
  landscape('bay',!byId(departure).scene&&n>=5&&n<=53)
  landscape('earth',n>=68&&n<=101)
  landscape('galaxy',n===722||n>=736&&n<=758,true)
  landscape('dust',n>=135,true)
  landscape('mars',n>=156&&n<=241,true)
  landscape('jupiter',n>=232&&n<=329,true)
  landscape('titan',n>=360&&n<=464,true)
  landscape('enceladus',n>=445&&n<=477)
  landscape('uranus',n>=462&&n<=528)
  landscape('neptune',n>=545&&n<=641,true)
  const nearOrbit=shouldWarm(n)||n>=301&&n<=310
  flight('hero',nearOrbit)
  flight('heroTurning',nearOrbit&&n>=96)
  flight('earth',n>=97&&n<=115)
  flight('cruise',n>=100&&n<=116)
  flight('moon',n>=106&&n<=130)
  flight('ridge',n>=119&&n<=137)
  flight('lander',n>=126&&n<=176)
 }
 // The album may open far from Earth. Its view owns any extra references.
 const photo=()=>({earth:spaceImage('earth'),hero:spaceImage('heroTurning')})
 return {side,space,warm,photo,get revision(){return revision}}
}
