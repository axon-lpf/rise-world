// A view of the route's permanent high-water mark. The replay clock and
// its sparks live only as long as the planet page is open.
const {places}=require('./planet')
const {span}=require('./home-world')
const stages=[
 [3,'新芽破土','发芽',-103,-9],
 [10,'青草铺开','长出青草',-70,-4],
 [30,'幼树抽枝','长成幼树',-103,-29],
 [60,'第一朵花开了','开出第一朵花',-28,-12],
 [100,'花丛迎风','长出花丛',114,-8],
 [200,'绿树成荫','长出树冠',-97,-67],
 [420,'星光挂上树梢','点亮树梢',-64,-44],
 [600,'花海盛放','开成花海',36,-5],
 [780,'溪水流向大海','唤醒溪水',-14,7],
 [900,'小屋落成','建起小屋',67,-45],
 [935,'石径通到门前','铺好石径',34,5],
 [999,'小芽回家了','点亮家灯',75,-24]
].map(([n,title,next,x,y])=>({n,title,next,x,y,lamp:places.indexOf(n)}))

function sequence(state,lampTime,rewind=false){
 const reached=stages.filter(e=>e.n<=state.peak)
 const start=rewind?0:state.arrival,count=state.groups[0].length
 let at=-1
 return reached.map(e=>{
  if(start<0||e.lamp<start)return {...e,time:-1}
  const earliest=rewind?.1:lampTime(e.lamp,count,start)+.17
  at=Math.max(earliest,at+(rewind?.57:.46))
  return {...e,time:at}
 })
}
function frame(events,elapsed,skip=false){
 const levels={},rays=[]
 let index=0
 for(const e of events){
  const age=skip||e.time<0?10:elapsed-e.time
  levels[e.n]=span(age,.51,1.29)
  if(age>=.51)index++
  if(age>0&&age<1.32)rays.push({event:e,age})
 }
 const title=index?stages[index-1].title:'沉睡的种子'
 const next=stages[index]
 return {levels,rays,title,caption:next?title+'   ·   第 '+next.n+' 阶'+next.next:title+'   ·   轻点小岛回看生长'}
}
module.exports={stages,sequence,frame}
