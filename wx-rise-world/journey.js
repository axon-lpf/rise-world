// Heights describe the illustrated view, independent of Rapier units.
const stops=[
 [0,0,'街角出发'],[1,1,'小狗抬头了'],[2,2,'看见车顶'],[3,3,'窗台上的猫'],
 [4,4,'晾衣绳'],[5,5,'二楼阳台'],[6,6,'绿叶之间'],[7,7,'有人在挥手'],
 [8,8,'树梢上的风'],[9,10,'屋檐边'],[10,12,'屋顶的鸽子'],[15,25,'街区全貌'],
 [20,50,'越过高架'],[30,150,'城市天际线'],[40,500,'云端地标'],[50,1500,'山川河流'],
 [60,5000,'穿越云层'],[70,12000,'云海航线'],[80,35000,'蓝色弧线'],
 [100,100000,'太空边缘'],[110,null,'回望地球'],[120,null,'月球附近'],
 [130,null,'星环之旅'],[140,null,'星云深处'],[150,null,'星河入口'],
 [200,null,'星海'],[300,null,'银河旋臂'],[500,null,'天外天'],
 [1000,null,'千层星域'],[2000,null,'时空之门'],[5000,null,'创世星海']
]
const stages=[
 [0,'人间烟火','从街道出发，先把下一块搭稳。'],
 [3,'一重天·初升','欢迎来到一重天，屋顶之上的风景刚刚开始。'],
 [10,'二重天·凌檐','欢迎来到二重天，城市正在脚下展开。'],
 [30,'三重天·凌空','欢迎来到三重天，整座城市连成了天际线。'],
 [60,'四重天·云海','欢迎来到四重天，云朵已经在你的脚下。'],
 [100,'五重天·天门','欢迎来到五重天，你已抵达人间与宇宙的交界。'],
 [150,'六重天·星河','欢迎来到六重天，星河入口已经打开。'],
 [200,'七重天·星海','欢迎来到七重天，欢迎来到星辰大海。'],
 [300,'八重天·银河','欢迎来到八重天，银河正在为你让路。'],
 [500,'九重天·天外天','欢迎来到九重天，九重天外还有更远的世界。'],
 [1000,'千层星域','你已进入千层星域，每一层都有新的星光。'],
 [2000,'时空之门','时空之门已经出现，继续向更远处搭去。'],
 [5000,'创世星海','欢迎来到创世星海，新的星系正在诞生。']
]
const cities=[['江湾'],['上海',31.23,121.47],['广州',23.13,113.26],['重庆',29.56,106.55],
 ['杭州',30.27,120.16],['青岛',36.07,120.38],['北京',39.91,116.40],['深圳',22.54,114.06]]
const mapStops=[
 [0,0,'街角出发'],[1,1,'第一排楼房出现'],[2,2,'道路在脚下展开'],[3,3,'看见街区边缘'],
 [4,4,'发现一条新街道'],[5,5,'楼群之间露出空地'],[6,6,'河岸开始出现'],[7,7,'道路和河流连成一片'],
 [8,8,'视野越过屋顶'],[9,10,'街区逐渐缩小'],[10,12,'第一处城市地标']
]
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
const mapStop=n=>{let i=0;while(i+1<mapStops.length&&mapStops[i+1][0]<=n)i++;return mapStops[i]}
function stageAt(n){
 let i=0
 while(i+1<stages.length&&stages[i+1][0]<=n)i++
 const [at,name,welcome]=stages[i]
 return {id:i,at,name,welcome}
}
module.exports={cities,nearby,height,horizon,stop,mapStop,station,nextStation,stageAt}
