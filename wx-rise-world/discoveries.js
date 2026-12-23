// Journey discoveries use the historical high-water mark. Replays never award points.
const chapters=[
 {name:'火星到木星',start:200,end:300,destination:'木星',nodes:[
 {at:220,name:'火星卫星',hint:'一颗小卫星掠过火星亮边',sound:'star'},
 {at:240,name:'远方碎屑',hint:'一束岩石碎屑从远处飘过',sound:'shower'},
 {at:260,name:'小行星带',hint:'岩石群在塔后缓缓分开',sound:'shower'},
 {at:280,name:'木星云带',hint:'远处露出木星的一道云带',sound:'orbit'}
 ]},
 {name:'木星到土星',start:300,end:400,destination:'土星光环',nodes:[
  {at:320,name:'木卫一火山',hint:'火山喷流在木卫一上空散开',sound:'shower'},
  {at:340,name:'木卫二冰原',hint:'蓝白冰壳上交织着褐色裂纹',sound:'orbit'},
  {at:360,name:'彗星过境',hint:'两道彗尾掠过木星的云带',sound:'star'},
  {at:380,name:'初见土星环',hint:'远处的光环渐渐从暗处浮现',sound:'orbit'}
 ]}
]
const nodes=chapters[0].nodes.concat(chapters[1].nodes)
const pageFor=height=>height>=chapters[1].start?1:0
const progress=(height,page)=>chapters[page].nodes.filter(n=>height>=n.at).length
const count=height=>nodes.filter(n=>height>=n.at).length
const at=height=>nodes.find(n=>n.at===height)
const crossing=height=>height>=320&&height<400?at(Math.floor(height/20)*20):null
function next(height){
 const chapter=chapters[pageFor(height)]
 if(height<chapter.start||height>=chapter.end)return null
 return chapter.nodes.find(n=>n.at>height)||{at:chapter.end,name:chapter.destination}
}
module.exports={nodes,count,at,next,chapters,pageFor,progress,crossing}
