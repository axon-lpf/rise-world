const discoveries=require('./discoveries')
// Heights describe the illustrated view, independent of Rapier units.
const stops=[
 [0,0,'街角出发'],[1,1,'小狗抬头了'],[2,2,'看见车顶'],[3,3,'窗台上的猫'],
 [4,4,'晾衣绳'],[5,5,'二楼阳台'],[6,6,'绿叶之间'],[7,7,'有人在挥手'],
 [8,8,'树梢上的风'],[9,10,'屋檐边'],[10,12,'屋顶的鸽子'],[15,25,'街区全貌'],
 [20,50,'越过高架'],[30,150,'城市天际线'],[40,500,'云端地标'],[50,1500,'山川河流'],
 [60,5000,'穿越云层'],[70,12000,'云海航线'],[80,35000,'蓝色弧线'],
 [100,100000,'太空边缘'],[110,null,'回望地球'],[120,null,'月球附近'],
 [130,null,'月球轨道'],[150,null,'水星掠影'],[180,null,'金星云幕'],
 [200,null,'火星赤境'],[260,null,'小行星带'],[300,null,'木星风暴'],
 [400,null,'土星光环'],[500,null,'天王星'],[600,null,'海王星'],
 [680,null,'太阳渐远'],[750,null,'日球层边界'],[850,null,'星际空间'],[950,null,'系外行星'],
 [1000,null,'千层星域'],[2000,null,'时空之门'],[5000,null,'创世星海']
]
const stages=[
 [0,'人间起点','从街道出发，先把下一块搭稳。'],
 [3,'窗台初遇','小猫坐着气球来迎接你了','welcome'],
 [10,'屋顶鸽群','屋顶的白鸽与你一起起飞','flock'],
 [30,'城市天际线','直升机来为你领航','flight'],
 [60,'云海之上','云层散开，阳光洒下来了','clouds'],
 [100,'大气边缘','安静一瞬，看地球的弧线','orbit'],
 [120,'月球轨道','月面的陨石坑从眼前掠过','orbit'],
 [150,'水星掠影','看见水星布满陨石坑的表面','orbit'],
 [180,'金星云幕','金色云层包围着金星','clouds'],
 [200,'火星赤境','火星的红色地表映入眼帘','comet'],
 [260,'小行星带','穿过大小不一的岩石群','shower'],
 [300,'木星风暴','木星的云带在风暴中流动','flight'],
 [400,'土星光环','细密的冰环环绕土星','orbit'],
 [500,'天王星','青蓝色的天王星就在眼前','spiral'],
 [600,'海王星','深蓝色海王星送你继续远行','gate'],
 [680,'太阳渐远','太阳在身后慢慢缩成亮点','orbit'],
 [750,'日球层边界','穿过太阳风形成的边界','clouds'],
 [850,'星际空间','前方出现一颗陌生的行星','comet'],
 [950,'系外行星','陌生星球的环影浮现','orbit'],
 [1000,'千层星域','一颗属于你的星球诞生了','birth'],
 [2000,'时空之门','穿过星门，继续远行','warp'],
 [5000,'创世星海','五千块，点亮一片新星海','genesis']
]
const cities=[['江湾'],['上海',31.23,121.47],['广州',23.13,113.26],['重庆',29.56,106.55],
 ['杭州',30.27,120.16],['青岛',36.07,120.38],['北京',39.91,116.40],['深圳',22.54,114.06]]
// These are game encounters, including when a real map is underneath.
const encounters=[
 {at:3,name:'气球小猫'},{at:5,name:'小风车'},{at:10,name:'屋顶鸽群'},
 {at:15,name:'纸飞机'},{at:20,name:'彩色风筝'},{at:25,name:'热气球'},{at:30,name:'直升机'}
]
function encounterAt(n){
 if(n<3||n>=30)return null
 return encounters.find(e=>e.at===station(n))
}
const mapLabels=[
 '地图起点','从这里出发','视野在变宽','街区初览','拉远一点','街区观景台',
 '视野继续展开','再升高一点','俯瞰出发地','街区渐远','街区远眺'
]
const mapStops=mapLabels.map((name,i)=>[i,stops[i][1],name])
function nearby(lat,lon){
 let best=0,min=36
 for(let i=1;i<cities.length;i++){
  const [,a,b]=cities[i],dist=111.2*Math.hypot(lat-a,(lon-b)*Math.cos(a*Math.PI/180))
  if(dist<min){min=dist;best=i}
 }
 return best
}
function stop(n){
 let i=0
 while(i+1<stops.length&&stops[i+1][0]<=n)i++
 return stops[i]
}
function metres(n){
 if(n>100)return null
 const p=stop(n),next=stops[stops.indexOf(p)+1]
 return n===p[0]?p[1]:p[1]+(next[1]-p[1])*(n-p[0])/(next[0]-p[0])
}
function horizon(n){
 const h=metres(n)
 return h===null?null:Math.round(Math.sqrt(h*(2*6371000+h))/100)/10
}
function height(n){
 const h=metres(n)
 if(h===null)return '星际旅程'
 return h<1000?Math.round(h)+' 米':+(h/1000).toFixed(1)+' 公里'
}
const station=n=>n<3?0:n<5?3:Math.floor(n/5)*5
const nextStation=n=>n<3?3:n<5?5:station(n)+5
// Choose from the saved height so a retry still leads to the same goal.
// First-time discoveries do not play again on a lower replay.
function destination(n,farthest){
 const near=encounters.find(e=>e.at>n)
 if(near)return near
 const discovery=discoveries.next(n)
 if(discovery&&discovery.at>farthest)return discovery
 const base=station(n)
 const next=stages.find(([at])=>at>base)
 if(next&&next[0]-base<=20)return {at:next[0],name:next[1]}
 const at=nextStation(n)
 return {at,name:at+' 块观景台'}
}
const mapStop=n=>{let i=0;while(i+1<mapStops.length&&mapStops[i+1][0]<=n)i++;return mapStops[i]}
function stageAt(n){
 let i=0
 while(i+1<stages.length&&stages[i+1][0]<=n)i++
 const [at,name,welcome,cue]=stages[i]
 return {id:i,at,name,welcome,cue}
}
// Keep the scenic landmark separate from the short checkpoint used on a miss.
// A previously lit star does not replay, but stage arrivals always do.
function scenicLeg(n,farthest,replayUntil=0){
 const here=stageAt(n),next=stages[here.id+1]
 if(!next)return null
 let from=here.at
 for(const node of discoveries.nodes){
  if(node.at<=here.at||node.at>=next[0])continue
  if(node.at<=n){
   // Crossing a previously unlocked node from below must not send the
   // progress marker back to zero when the destination hasn't changed.
   if(node.at>replayUntil)from=node.at
  }
  else if(node.at>farthest)return {from,at:node.at,name:node.name}
 }
 return {from,at:next[0],name:next[1]}
}
function planetName(seed){
 return ['薄荷','流萤','琥珀','暮羽','珊瑚','浅蓝'][seed%6]+'星 · '+String(seed).padStart(4,'0')
}
module.exports={cities,nearby,height,horizon,stop,mapStop,station,nextStation,stageAt,planetName,encounterAt,destination,scenicLeg}
