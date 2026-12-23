// Journey discoveries use the historical high-water mark. Replays never award points.
const nodes=[
 {at:220,name:'火星卫星',hint:'一颗小卫星掠过火星亮边',sound:'star'},
 {at:240,name:'远方碎屑',hint:'一束岩石碎屑从远处飘过',sound:'shower'},
 {at:260,name:'小行星带',hint:'岩石群在塔后缓缓分开',sound:'shower'},
 {at:280,name:'木星云带',hint:'远处露出木星的一道云带',sound:'orbit'}
]
const count=height=>nodes.filter(n=>height>=n.at).length
const at=height=>nodes.find(n=>n.at===height)
function next(height){
 if(height<200||height>=300)return null
 return nodes.find(n=>n.at>height)||{at:300,name:'木星'}
}
module.exports={nodes,count,at,next}
