const {byKey}=require('./journey')
const milk='#fff8df',aqua='#90f4e2',gold='#ffdc8b'
module.exports=function revisitView(c,{W,H,safe,bottom,dpr},paint,scenery){
 const {label,box,line,oval,star}=require('./art')(c)
 const {gradient,scene,dust,lock}=paint
 const mid=W/2,w=Math.min(W-36,360),x=mid-w/2
 const h=Math.min(H-safe-bottom-60,515),top=safe+(H-safe-bottom-h)/2
 const compact=h<480
 const picture={x:x+9,y:top+83,w:w-18,h:h-263}
 const by=top+h-65,split=x+w*.4
 function draw(g,t){
  const tour=g.tour,miss=g.phase==='lost'
  const stamp=tour.found[0]||g.trip?.id
  const cy=picture.y+picture.h*.35
  c.save();c.setTransform(dpr,0,0,dpr,0,0)
  c.fillStyle=gradient(0,0,W,H,'#080f30','#203968','#0c193a')
  c.fillRect(0,0,W,H);dust(W,H,t,110)
  box(x,top,w,h,24,gradient(x,top,w,h,'#1e4465','#13284a'))
  for(const side of [-1,1])star(mid+side*64,top+28,5,gold)
  label('自 由 重 游',mid,top+28,14,aqua)
  label(miss?g.loss:'重游完成',mid,top+58,compact?21:24,milk)
  if(stamp)scene(stamp,picture,t)
  else{
   box(picture.x,picture.y,picture.w,picture.h,16,gradient(0,picture.y,0,picture.h,'#132658','#1d6283'))
   c.save();c.translate(picture.x,picture.y);dust(picture.w,picture.h,t,46);c.restore()
   const r=Math.min(51,picture.h*.27)
   oval(mid,cy,r+2,r+2,gold)
   if(tour.place)scenery.stamp(tour.place,mid,cy,r,g.homeSeed)
   else{oval(mid,cy,r,r,'#0f2f51');lock(mid,cy,1.7,milk)}
  }
  const py=picture.y+picture.h
  const span=g.success?'第 '+g.from+' 阶  →  第 '+g.n+' 阶':'第 '+g.from+' 阶出发'
  label(span,mid,py-32,14,milk)
  const count=tour.end-tour.from
  for(let i=0;i<=count;i++){
   const xx=mid+(i-count/2)*Math.min(20,(w-80)/count)
   if(i)line(xx-Math.min(20,(w-80)/count),py-12,xx,py-12,i<=g.success?aqua:'#59819b',1)
   if(i===g.success)star(xx,py-12,6,gold)
   else oval(xx,py-12,2.3,2.3,i<g.success?aqua:'#7798ad')
  }
  const items=tour.found.map(id=>id==='moonBuggy'?'月球车与月岩':byKey[id].title)
  if(tour.song)items.push('《'+tour.song+'》')
  const result=items.length?'新收藏  ·  '+items.join('、'):miss?
   (g.success?'走过 '+g.success+' 阶，随时可以再试':'再试一次，从原处出发'):
   (stamp?byKey[stamp].title:tour.title)+'  ·  '+g.success+' 跳'
  label(result,mid,py+33,Math.min(16,(w-26)/result.length),items.length?gold:milk)
  label('主线停在第 '+tour.back+' 阶，成绩保留',mid,py+63,13,'#bfd7ed',false)
  box(x+12,by,split-x-16,48,24,'#285275')
  box(split+4,by,x+w-split-16,48,24,milk)
  label('再游一次',(x+split)/2+4,by+24,15,milk)
  label(tour.fromPlanet?'返回星球':tour.finished?'返回成绩':'回到第 '+tour.back+' 阶',(split+x+w)/2-4,by+24,16,'#133552')
  c.restore()
 }
 function hit(px,py){
  if(py<by||py>by+48||px<x+12||px>x+w-12||Math.abs(px-split)<4)return null
  return px<split?'again':'back'
 }
 return {draw,hit}
}
