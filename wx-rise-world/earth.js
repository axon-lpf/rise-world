// EOxCloudless 2016 (CC BY 4.0), tiled in Web Mercator. Never persist the centre.
const {neighbourhood}=require('./blocks')
const url='https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/GoogleMapsCompatible/'
const radians=Math.PI/180,world=40075016.686
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(v,hi))
function project(lat,lon){
 if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>85||Math.abs(lon)>180)return null
 const a=lat*radians,b=lon
 return {x:(180+b)/360,y:(1-Math.asinh(Math.tan(a))/Math.PI)/2,cos:Math.cos(a)}
}
// Illustrative camera scale, independent of both tower physics and the optical horizon.
function span(level){
 const n=clamp(level,0,108)
 if(n<=10)return 240*Math.pow(1.5,n/10)
 if(n<=40)return 360*Math.pow(2,(n-10)/10)
 return 2880*Math.pow(640,(n-40)/60)
}
function widthLabel(m){return m<1000?Math.round(m)+' 米':(m>=100000?Math.round(m/1000):+(m/1000).toFixed(2))+' 公里'}
function grid(center,metres,aspect,coarser=0,maxZoom=14){
 const z=Math.max(0,Math.min(maxZoom,Math.floor(Math.log2(world*center.cos*2.32/metres)))-coarser)
 const count=Math.pow(2,z),unit=world*center.cos/count
 const x=center.x*count,y=center.y*count,w=metres/unit,h=w*aspect
 const tiles=[]
 for(let row=Math.floor(y-h/2);row<Math.ceil(y+h/2);row++){
  if(row<0||row>=count)return null
  for(let col=Math.floor(x-w/2);col<Math.ceil(x+w/2);col++){
   const key=z+'/'+row+'/'+((col+count)%count)
   tiles.push({key,x:col-x,y:row-y})
  }
 }
 tiles.sort((a,b)=>Math.hypot(a.x+.5,a.y+.5)-Math.hypot(b.x+.5,b.y+.5))
 return {tiles,unit,metres,z}
}
function aerial(createImage,report=()=>{},io=null){
 let street=null,keyToken='',isHD=false,mode='',actual='',streetMiss=false,hdError=false
 function hdKey(key){
  off()
  keyToken=key.trim()
  tell(keyToken?'已选星图云，请重新选择出发点。':'已选街区地图，请重新选择出发点。')
 }
 let center=null,generation=0,source='',last='',shown=null,queue=[],pending=0
 let lastPosition=null
 let cache=new Map(),coarser=0,failed=false,visible=false,accuracy=''
 function tell(msg){if(msg!==last){last=msg;report(msg)}}
 function clear(dropPosition=true){
  generation++
  if(street)street.release()
  street=null;mode='';actual='';streetMiss=false;hdError=false
  for(const item of cache.values())if(item.timer)clearTimeout(item.timer)
  center=null;source='';accuracy='';shown=null;queue=[];pending=0;coarser=0
  cache=new Map();failed=false;visible=false
  if(dropPosition)lastPosition=null
 }
 function off(){clear(true);tell('已切回插画，出发点已清除。')}
 function start(lat,lon,title='附近',error=0){
  clear(false)
  center=project(lat,lon)
  if(!center){lastPosition=null;tell('位置超出影像范围，已保留插画。');return false}
  lastPosition={lat,lon,title,error}
  source=title
  isHD=!!keyToken
  if(io&&!isHD)street=neighbourhood(io)
  accuracy=error>80?' · 定位误差约 '+widthLabel(error):''
  tell(source+' · 正在载入地图…')
  return true
 }
 function retry(){
  if(!lastPosition)return false
  const p=lastPosition
  return start(p.lat,p.lon,p.title,p.error)
 }
 function pump(){
  while(pending<3&&queue.length){
   const key=queue.shift()
   if(cache.has(key))continue
   const img=createImage(),stamp=generation,item={img,ready:false}
   cache.set(key,item);pending++
   let done=false
   function finish(ok){
    if(done||stamp!==generation)return
    done=true;clearTimeout(item.timer);pending--
    item.ready=ok;item.bad=!ok
    if(!ok)queue=[]
    pump()
   }
   item.timer=setTimeout(()=>finish(false),12000)
   img.onload=()=>finish(true)
   img.onerror=()=>finish(false)
   try{
    const [z,row,col]=key.split('/')
    img.src=isHD?'https://api.open.geovisearth.com/pj/base/v1/img/'+z+'/'+col+'/'+row+'?format=webp&tmsIds=w&token='+encodeURIComponent(keyToken):url+key+'.jpg'
   }catch(e){finish(false)}
  }
 }
 function update(metres,aspect){
  const g=grid(center,metres,aspect,coarser,isHD?18:14)
  if(!g){tell('这一高度超出影像范围，暂用插画。');return null}
  const list=g.tiles.map(t=>cache.get(t.key))
  if(list.some(i=>i&&i.bad)){
   queue=[]
   if(isHD){
    for(const item of cache.values())if(item.timer)clearTimeout(item.timer)
    generation++;pending=0;cache.clear();shown=null;hdError=true;isHD=false
    if(io)street=neighbourhood(io)
    tell('星图云未返回影像，切换到街区地图。')
    return null
   }
   if(coarser<1&&g.z>0){coarser++;return shown}
   failed=true;tell('卫星影像加载失败，已切回插画。可重新开启。')
   return null
  }
  if(list.every(i=>i&&i.ready)){
   shown=g
   const keep=new Set(g.tiles.map(t=>t.key))
   for(const [key,item] of cache)if(!keep.has(key)&&item.ready&&cache.size>32)cache.delete(key)

  }else{
   queue=g.tiles.filter((t,i)=>!list[i]).map(t=>t.key)
   pump()
   if(!shown&&!street)tell(source+' · 正在载入卫星图…')
  }
  return shown
 }
 function draw(c,W,H,n,look){
  visible=false
  if(!center)return false
  if(n>=108){tell('已进入星际旅程，返回低处可继续看卫星图。');return false}
  const metres=span(n)
  let frame=null
  if(street&&metres<=3350&&!streetMiss){
   frame=street.get(center,metres,W,H)
   if(street.failed)streetMiss=true
   else if(frame&&!frame.houses&&!frame.roads&&!frame.water){streetMiss=true;frame=null}
   else if(!frame){tell(source+' · 正在载入楼房和道路…');return false}
  }
  const g=!failed&&(!frame||metres>2050)?update(isHD?metres:Math.max(1800,metres),H/W):null
  if(failed&&!frame)tell('远景影像加载失败，已切回插画。可重新开启。')
  if(!g&&!frame)return false
  visible=true
  c.save()
  c.globalAlpha=clamp((108-n)/8,0,1)
  if(g){
   const size=W*g.unit/g.metres
   for(const tile of g.tiles){
    const x=W/2+tile.x*size,y=H/2+tile.y*size
    c.drawImage(cache.get(tile.key).img,x,y,size+.45,size+.45)
   }
  }
  const opacity=g?clamp((3350-metres)/1300,0,1):1
  if(frame){
   const ratio=Math.max(1,frame.extent/metres)
   c.globalAlpha=opacity
   c.drawImage(frame.surface,W*(1-ratio)/2,H*(1-ratio)/2,W*ratio,H*ratio)
   c.globalAlpha=1
   actual=widthLabel(frame.extent/ratio)
   mode=g?'mixed':'street'
  }else{
   actual=widthLabel(g.metres)
   mode=isHD?'hd':'sat'
  }
  const msg=hdError?'星图云不可用 · ':streetMiss?'街区数据不足 · ':''
  const kind=frame?(g?'街区与卫星':frame.houses?'街区立体示意':'街区平面图'):isHD?'星图云影像':'卫星图'
  tell(msg+source+' · '+kind+' · 宽约 '+actual+accuracy)
  if(look){
   for(const [r,color] of [[14,'#ffc65075'],[8,'#fffef2'],[5,'#ff732e']]){
    c.beginPath();c.arc(W/2,H/2,r,0,Math.PI*2);c.fillStyle=color;c.fill()
   }
  }else{
   const grad=c.createLinearGradient(0,0,0,H)
   const day=n<=57
   grad.addColorStop(0,day?'#e6faffee':'#081531ed')
   grad.addColorStop(.18,day?'#e6faffce':'#081531d9')
   grad.addColorStop(.32,'#f6f9ef00');grad.addColorStop(1,'#eff5ef00')
   c.fillStyle=grad;c.fillRect(0,0,W,H)
  }
  c.restore()
  return true
 }
 return {start,retry,off,draw,hdKey,get mode(){return mode},get active(){return !!center},get visible(){return visible},
  get failed(){return failed},get label(){return source},get status(){return last},
  get width(){return actual}}
}
module.exports={aerial,project,span,grid,widthLabel}
