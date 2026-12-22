// Decoder for the subset of Mapbox Vector Tile used by OpenFreeMap.
// Only local geometry and a few style attributes are retained in memory.
function read(bytes){
 let at=0
 const uint=()=>{
  let x=0,p=1
  for(let i=0;i<10&&at<bytes.length;i++){
   const b=bytes[at++];x+=p*(b&127)
   if(b<128)return x
   p*=128
  }
  throw Error('Invalid integer')
 }
 const next=n=>{
  const offset=at
  if(n>bytes.length-at)throw Error('Invalid length')
  at+=n;return bytes.subarray(offset,at)
 }
 function fields(handle){
  while(at<bytes.length){
   const tag=uint(),wire=tag%8
   let val
   if(!wire)val=uint()
   else if(wire===2)val=next(uint())
   else if(wire===1||wire===5){
    const view=new DataView(bytes.buffer,bytes.byteOffset+at,wire===1?8:4)
    val=wire===1?view.getFloat64(0,true):view.getFloat32(0,true);next(view.byteLength)
   }else throw Error('Invalid field')
   handle(Math.floor(tag/8),val)
  }
 }
 return {uint,fields,more:()=>at<bytes.length}
}
function string(buf){
 if(typeof TextDecoder==='function')return new TextDecoder().decode(buf)
 let s=''
 for(const b of buf)s+=String.fromCharCode(b)
 try{return decodeURIComponent(escape(s))}catch(e){return s}
}
function decode(buffer){
 const features=[]
 read(new Uint8Array(buffer)).fields((id,data)=>{
  if(id!==3)return
  let name='',size=4096
  const keys=[],vals=[],items=[]
  read(data).fields((tag,v)=>{
   if(tag===1)name=string(v)
   if(tag===2)items.push(v)
   if(tag===3)keys.push(v)
   if(tag===4)vals.push(v)
   if(tag===5)size=v
  })
  if(!['building','landcover','landuse','water','waterway','park','transportation','transportation_name'].includes(name)||!size)return
  const names=keys.map(string),values=new Map()
  for(const bytes of items){
   let geo,tags,kind
   read(bytes).fields((tag,v)=>{if(tag===2)tags=v;if(tag===3)kind=v;if(tag===4)geo=v})
   if(!geo||kind<2||!kind)continue
   const props={}
   if(tags){
    const t=read(tags)
    while(t.more()){
     const k=names[t.uint()],i=t.uint()
     if(!['class','render_height','name','name:zh','brunnel'].includes(k)||!vals[i])continue
     if(!values.has(i))read(vals[i]).fields((key,v)=>values.set(i,key===1?string(v):key===6?(v%2?-(v+1)/2:v/2):v))
     props[k]=values.get(i)
    }
   }
   let x=0,y=0,loX=Infinity,loY=Infinity,hiX=-Infinity,hiY=-Infinity,ring
   const lines=[],r=read(geo),delta=()=>{const u=r.uint();return (u>>>1)^-(u&1)}
   while(r.more()){
    const cmd=r.uint(),op=cmd&7,num=cmd>>>3
    if(op===7)continue
    if(op!==1&&op!==2)throw Error('Invalid geometry')
    for(let k=0;k<num;k++){
     x+=delta();y+=delta()
     if(op===1){ring=[];lines.push(ring)}
     ring.push(x/size,y/size)
     loX=Math.min(loX,x);loY=Math.min(loY,y);hiX=Math.max(hiX,x);hiY=Math.max(hiY,y)
    }
   }
   if(!lines.length)continue
   features.push({name,props,lines,kind,x0:loX/size,y0:loY/size,x1:hiX/size,y1:hiY/size})
  }
 })
 return features
}

// North-up city drawing. The footprint is geographic, the relief is stylised.
function render(surface,tiles,W,H,scale,extent){
 const c=surface.getContext('2d'),labels=[],buildings=[]
 c.save();c.scale(surface.width/W,surface.height/H)
 c.fillStyle='#dce3d8';c.fillRect(0,0,W,H)
 let roads=0,houses=0,water=0
 const ppm=W/extent
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
 for(const t of tiles){
  const left=W/2+t.x*scale,top=H/2+t.y*scale
  const list=t.items.filter(g=>left+scale*g.x1>=0&&top+scale*g.y1>=0&&left+scale*g.x0<W&&top+scale*g.y0<H)
  c.save();c.beginPath();c.rect(left-.35,top-.35,scale+.7,scale+.7);c.clip()
  const linePath=(v,dy=0,dx=0)=>{
   c.moveTo(left+v[0]*scale+dx,top+v[1]*scale+dy)
   for(let j=2;j<v.length;j+=2)c.lineTo(left+v[j]*scale+dx,top+v[j+1]*scale+dy)
  }
  const path=(g,dy,dx)=>{
   c.beginPath()
   for(const v of g.lines){linePath(v,dy,dx);if(g.kind===3)c.closePath()}
  }
  for(const layer of ['landuse','landcover','park','water','waterway']){
   for(const g of list){
    if(g.name!==layer)continue
    const nature=/wood|grass|forest|park|garden|cemetery|meadow/.test(g.props.class)
    const wet=layer==='water'||layer==='waterway'
    const color=wet?'#79c7d5':nature||layer==='park'?'#94c9a2':layer==='landcover'?'#b7d8ac':'#e3e2d7'
    if(wet)water++
    path(g);c.fillStyle=color;c.strokeStyle=color
    if(g.kind===3)c.fill()
    else{c.lineWidth=clamp(6*ppm,1,16);c.stroke()}
   }
  }
  c.lineCap='round';c.lineJoin='round'
  const lines=list.filter(g=>g.name==='transportation'&&!/transit|ferry|rail/.test(g.props.class))
  for(let pass=0;pass<3;pass++){
   for(const g of lines){
    const k=g.props.class
    const arterial=/^(motorway|trunk|primary|secondary|tertiary)$/.test(k)
    const foot=/path|track|steps/.test(k)
    if(foot&&ppm<.3)continue
    const tunnel=g.props.brunnel==='tunnel'
    const w=clamp((arterial?14:foot?2.4:k==='minor'?7:4.5)*ppm,foot ? .6:1,24)
    if(pass===2&&(!arterial||w<4||tunnel))continue
    path(g)
    if(!pass)roads++
    c.globalAlpha=tunnel ? .35:1
    c.strokeStyle=!pass?'#a6b3ad':pass===2?'#fff8d5':arterial?'#f6c574':foot?'#fff5df':'#fffef8'
    c.lineWidth=!pass?w+1.5:pass===2?1:w
    if(g.kind===3){c.fillStyle=c.strokeStyle;c.fill()}else c.stroke()
    c.globalAlpha=1
   }
  }
  for(const g of list){
   if(g.name==='building'){
    const h=clamp(Number(g.props.render_height)||7,3,150)
    const rise=clamp(Math.pow(h,.69)*ppm*1.8,1,42)
    path(g,rise*.48,rise*.55);c.fillStyle='#405a6538';c.fill()
    buildings.push({g,rise,path,left,top})
   }
   if(g.name==='transportation_name'&&g.props.brunnel!=='tunnel'){
    const text=g.props['name:zh']||g.props.name
    if(!text||text.length>20)continue
    for(const v of g.lines){
     for(let j=2;j<v.length;j+=2){
      const x=left+(v[j-2]+v[j])*scale/2,y=top+(v[j-1]+v[j+1])*scale/2
      const dx=(v[j]-v[j-2])*scale,dy=(v[j+1]-v[j-1])*scale
      if(x<42||x>W-42||y<H*.21||y>H*.82||Math.hypot(dx,dy)<35)continue
      labels.push({x,y,angle:Math.atan(dy/(dx||.001)),text,len:Math.hypot(dx,dy)})
     }
    }
   }
  }
  c.restore()
 }
 // Paint roofs over street edges. Treat integrated parts with the same height together.
 buildings.sort((a,b)=>a.rise-b.rise)
 for(const {g,rise,path,left,top} of buildings){
  c.save();c.beginPath();c.rect(left-.4,top-.4,scale+.8,scale+.8);c.clip()
  houses++
  path(g);c.fillStyle='#78929b';c.fill()
  for(let j=0;j<g.lines.length;j++){
   const v=g.lines[j]
   if(v.length<6)continue
   for(let k=0;k<v.length;k+=2){
    const l=(k+2)%v.length
    const x=left+v[k]*scale,y=top+v[k+1]*scale,X=left+v[l]*scale,Y=top+v[l+1]*scale
    if((x<0&&X<0)||(x>W&&X>W)||(y<0&&Y<0)||(y>H+48&&Y>H+48))continue
    c.fillStyle=(X-x)*(Y-y)>0?'#78919b':'#adbebd'
    c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineTo(X,Y-rise);c.lineTo(x,y-rise);c.closePath();c.fill()
   }
  }
  path(g,-rise);c.fillStyle=rise>28?'#d4e7ed':'#f9f4e8';c.fill()
  c.strokeStyle='#899da4';c.lineWidth=.7;c.stroke()
  c.restore()
 }
 const used=[]
 c.font='bold 11px sans-serif';c.textAlign='center';c.textBaseline='middle'
 for(const v of labels.sort((a,b)=>b.len-a.len)){
  if(used.length>=6)break
  if(used.some(a=>a.text===v.text||Math.hypot(v.x-a.x,v.y-a.y)<104))continue
  used.push(v);c.save();c.translate(v.x,v.y);c.rotate(v.angle)
  c.lineWidth=3;c.strokeStyle='#fffef3';c.strokeText(v.text,0,0)
  c.fillStyle='#37515c';c.fillText(v.text,0,0);c.restore()
 }
 c.restore()
 return {surface,extent,roads,houses,water}
}
function neighbourhood(io){
 const cache=new Map()
 let template,loading=false,failed=false,frame=null,disposed=false,busy=0
 function release(){disposed=true;cache.clear();frame=null}
 async function init(){
  loading=true
  try{
   const data=await io.get('https://tiles.openfreemap.org/planet',false)
   template=data.tiles[0]
   if(!/^https:\/\/tiles\.openfreemap\.org\/planet\/[\w/-]*\{z\}\/\{x\}\/\{y\}\.pbf$/.test(template))throw Error('Invalid map metadata')
  }catch(e){failed=true}
 }
 async function tile(key,x,y){
  busy++;cache.set(key,null)
  try{
   const src=template.replace('{z}','14').replace('{x}',x).replace('{y}',y)
   const bytes=await io.get(src,true)
   if(!disposed)cache.set(key,decode(bytes))
  }catch(e){failed=true}finally{busy--}
 }
 function get(center,width,W,H){
  if(disposed||failed)return null
  if(!template){if(!loading)init();return null}
  if(frame&&frame.extent>=width&&frame.extent<=width*1.26)return frame
  const count=16384,unit=40075016.686*center.cos/count
  const x=center.x*count,y=center.y*count,extent=width*1.14
  const dx=extent/(2*unit),dy=dx*H/W
  if(dx>1.6||y<dy||y+dy>=count){failed=true;return null}
  const tiles=[]
  for(let i=Math.floor(x-dx);i<=Math.floor(x+dx);i++){
   for(let j=Math.floor(y-dy);j<=Math.floor(y+dy);j++){
    const col=(i+count)%count,key=col+'/'+j
    if(!cache.has(key)&&busy<3)tile(key,col,j)
    tiles.push({items:cache.get(key),x:i-x,y:j-y})
   }
  }
  if(tiles.some(t=>!t.items))return frame
  try{
   const surface=frame?frame.surface:io.surface(Math.round(W*2.5),Math.round(H*2.5))
   frame=render(surface,tiles,W,H,W*unit/extent,extent)
   return frame
  }catch(e){failed=true;return null}
 }
 return {get,release,get failed(){return failed}}
}
module.exports={decode,neighbourhood}
