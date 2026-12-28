const {visits,scenes,MAX_STAGE}=require('./route')
// Use the current route position for distances. Growth only happens on a new high.
const stops={...visits,...scenes,100:'飞出地球',120:'登月',200:'抵达火星',
 300:'抵达木星',400:'抵达土星',500:'抵达天王星',600:'抵达海王星',
 900:'看见自己的星球',999:'小芽回家'}
const route=Object.keys(stops).map(Number).sort((a,b)=>a-b)
function next(g){
 if(g.phase==='lost'||g.phase==='won'||g.n>=MAX_STAGE)return null
 const target=route.find(n=>n>g.n)
 if(!target)return null
 const left=target-g.n
 let title=stops[target]
 if(target>g.peak){
  if(target===3)title='星球发芽'
  if(target===10)title='星球长出青草'
 }
 const prefix=left===1?'下一跳':left<=10?'再跳 '+left+' 阶':'下一站'
 return {target,left,title,text:prefix+' · '+title}
}
module.exports=next
