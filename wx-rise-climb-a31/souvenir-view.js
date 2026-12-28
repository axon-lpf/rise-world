const {items,source}=require('./souvenirs')
const {span}=require('./home-world')
const {plan}=require('./revisit')
const cream='#fff5d9',dim='#b5d6eb',ink='#142b4e'
const fullRoute=require('./preview-start')===0
module.exports=function viewer(c,{W,H,safe,bottom},decor){
 const {label,star,box,oval,line}=require('./art')(c)
 const art=require('./souvenir-art')(c)
 const w=Math.min(W-28,360),h=Math.min(518,H-safe-bottom-56)
 const mid=W/2,x=mid-w/2,top=safe+35+(H-safe-35-bottom-h)/2
 const foot=top+h-65,slots=foot-87,gap=6,cw=(w-40)/3
 const y=top+49,skyH=slots-y-108,cy=y+skyH/2
 const scale=Math.min(1.09,skyH/170)
 const narrow=W<360
 let selected=-1,epoch=null,records=[],eligible=false
 function show(g,collection,i){
  records=collection
  selected=i;epoch=null
  eligible=fullRoute&&i===1&&!records[1]&&!!plan(g,'moonBuggy')
 }
 function close(){selected=-1}
 function draw(t){
  if(epoch===null)epoch=t
  const i=selected,item=items[i],rec=records[i],color=item.color
  const accent=rec?color:dim
  c.fillStyle='#040b21cc';c.fillRect(0,0,W,H)
  box(x,top,w,h,24,'#6697be')
  const bg=c.createLinearGradient(0,top,0,top+h)
  bg.addColorStop(0,'#172e59');bg.addColorStop(.54,'#0c203e');bg.addColorStop(1,'#133456')
  box(x+1,top+1,w-2,h-2,23,bg)
  label('旅途纪念物',mid-16,top+27,17,cream)
  label(records.filter(Boolean).length+' / 3',mid+57,top+27,13,'#86ecda')
  const right=x+w-27
  oval(right,top+27,15,15,'#345079')
  for(const d of [-1,1])line(right-5,top+27+d*5,right+5,top+27-d*5,cream,1.8)
  const u=span(t-epoch,0,.46)
  c.save();c.translate(mid,cy);c.scale(scale,scale)
  c.save();c.globalAlpha*=.5
  decor.glow(0,0,Math.min(149,w*.42/scale),color+'9c');c.restore()
  for(let j=0;j<35;j++){
   const px=Math.sin(7.77*j)*w*.39,py=69*Math.cos(j*.54)
   star(px,py,1.35+.83*Math.sin(t*2.4+j),j%2?accent:cream)
  }
  c.save();c.rotate(-.19)
  oval(0,0,128,25,color+'15')
  c.scale(1,.22)
  for(const r of [107,122]){
   c.beginPath();c.arc(0,0,r,0,Math.PI*2)
   c.lineWidth=r===107?1.1:2;c.strokeStyle=color+'71';c.stroke()
  }
  c.restore()
  if(!rec)c.globalAlpha*=.29
  art.draw(i,rec,0,2.5*Math.sin(t*1.5)+11*(1-u),.88+.12*u,t,false)
  c.restore()
  if(!rec){
   box(mid-44,cy+skyH*.19,88,26,13,'#121f3bea')
   label('尚未带回',mid,cy+skyH*.19+13,13,cream)
  }
  const row=y+skyH+19
  label(item.name,mid,row,22,accent)
  label(source(i,rec),mid,row+29,narrow?12:13,rec?cream:dim)
  const tip=rec?item.note:eligible?'重游月面，最多 8 跳，主线进度保留。':'跟随旅途，把它带回自己的星球。'
  label(tip,mid,row+54,narrow?11:13,dim,false)
  for(const [j,e] of items.entries()){
   const left=x+14+j*(cw+gap),sx=left+cw/2,on=!!records[j]
   if(i===j)box(left,slots,cw,71,13,e.color)
   box(left+1.3,slots+1.3,cw-2.6,68.4,12,i===j?'#234c69':'#0b213e')
   if(on)art.draw(j,records[j],sx,slots+24,.234,t,true)
   else{
    c.beginPath();c.arc(sx,slots+22,6,Math.PI,Math.PI*2);c.lineWidth=2;c.strokeStyle=dim;c.stroke()
    box(sx-9,slots+21,18,13,3,'#80a5c2');oval(sx,slots+27,2,2,ink)
   }
   label(e.name,sx,slots+54,narrow?12:13,i===j?cream:on?'#dfebff':dim)
  }
  box(x+15,foot,w-30,47,24,eligible?'#8cf3df':cream)
  label(eligible?'去寻找月岩':'回到星球',mid,foot+23.5,16,ink)
 }
 function hit(px,py){
  if(px<x||px>x+w||py<top||py>top+h||py<top+51&&px>x+w-52)return {planet:'putBack'}
  if(py>=foot&&py<=foot+47&&px>=x+15&&px<=x+w-15){
   return eligible?{revisit:'moonBuggy',fromPlanet:true}:{planet:'putBack'}
  }
  if(py>=slots&&py<=slots+71){
   for(let i=0;i<3;i++){
    const left=x+14+i*(cw+gap)
    if(px>=left&&px<=left+cw)return {planet:'souvenir',index:i}
   }
  }
  return null
 }
 return {draw,show,close,hit,active:()=>selected>=0}
}
