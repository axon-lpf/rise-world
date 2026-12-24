// A first sighting is evidence of a live sky event, never a height reward.
const entries=[
 {id:'shower',name:'流星雨',hint:'一簇流星，先后划过夜空',sound:'shower'},
 {id:'comet',name:'双尾彗星',hint:'一蓝一金，两道长尾在星空中展开',sound:'star'},
 {id:'eclipse',name:'日食',hint:'光芒隐去，只留下一圈金色日冕',sound:'orbit'},
 {id:'fireball',name:'火流星',hint:'一道金光突然绽开，碎片拖着余晖远去',sound:'comet',from:500}
]
const inRange=n=>n>=300&&n<600
const eligible=(entry,n)=>inRange(n)&&n>=(entry.from||300)
function station(n,farthest){
 if(farthest<300)return 0
 return inRange(n)?n:Math.min(500,Math.floor(farthest/100)*100)
}
function read(data){
 const seen={}
 for(const entry of entries){
  const {id}=entry
  const n=data&&data[id]
  if(Number.isInteger(n)&&eligible(entry,n))seen[id]=n
 }
 return seen
}
function count(seen){return entries.filter(e=>seen&&seen[e.id]).length}
module.exports={entries,inRange,eligible,station,read,count}
