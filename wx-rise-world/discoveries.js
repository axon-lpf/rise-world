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
 ]},
 {name:'土星到天王星',start:400,end:500,destination:'天王星',nodes:[
  {at:420,name:'穿越冰环',hint:'冰块沿着土星环，从眼前掠过',sound:'shower'},
  {at:440,name:'土卫六云雾',hint:'阳光穿过土卫六的橙色雾层',sound:'clouds'},
  {at:460,name:'土卫二冰泉',hint:'冰粒从南极的裂隙喷向太空',sound:'star'},
  {at:480,name:'遥望天王星',hint:'土星环的远端，青色行星渐渐亮起',sound:'orbit'}
 ]},
 {name:'天王星到海王星',start:500,end:600,destination:'海王星',nodes:[
  {at:520,name:'极光之弧',hint:'青紫色的极光沿着天王星的暗面起伏',sound:'spiral'},
  {at:540,name:'天卫五断崖',hint:'一道道明亮的断崖横穿灰白色冰原',sound:'star'},
  {at:560,name:'深空信使',hint:'探测器转过天线，向远方送出一束信号',sound:'comet'},
  {at:580,name:'遥望海王星',hint:'天王星渐渐远去，深蓝的海王星浮现',sound:'orbit'}
 ]}
]
const nodes=chapters.reduce((all,ch)=>all.concat(ch.nodes),[])
function pageFor(height){
 let page=0
 while(page+1<chapters.length&&height>=chapters[page+1].start)page++
 return page
}
const progress=(height,page)=>chapters[page].nodes.filter(n=>height>=n.at).length
const count=height=>nodes.filter(n=>height>=n.at).length
const at=height=>nodes.find(n=>n.at===height)
// The first chapter has one-shot events. From Jupiter onwards each
// discovery has a scenery view through the remainder of its leg.
function crossing(height){
 if(height<320||height>=chapters[chapters.length-1].end)return null
 const ch=chapters[pageFor(height)]
 for(let i=ch.nodes.length-1;i>=0;i--)if(height>=ch.nodes[i].at)return ch.nodes[i]
 return null
}
function next(height){
 const chapter=chapters[pageFor(height)]
 if(height<chapter.start||height>=chapter.end)return null
 return chapter.nodes.find(n=>n.at>height)||{at:chapter.end,name:chapter.destination}
}
module.exports={nodes,count,at,next,chapters,pageFor,progress,crossing}
