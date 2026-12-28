// Each object has a single source. Looking, replaying and changing cities
// never write a second copy or add another item to the 55-item collection.
const {byId}=require('./city')
const items=[
 {name:'故乡邮票',x:134,y:-38,color:'#ffcf7a',
  note:'把出发那天的风景，寄给未来的自己。',hint:'抵达第 30 阶，收下出发城市的邮票。'},
 {name:'月岩',x:15,y:-20,color:'#d3c7ff',
  note:'车轮拨开月尘，露出一块藏着月光的石头。',hint:'第 124 阶起，在月面遇见月球车。'},
 {name:'冰环碎片',x:-122,y:-68,color:'#8ffff6',
  note:'冰晶挂在树梢，风吹过时还映着土星。',hint:'穿过第 420 阶的土星环，带回一片冰晶。'}
]
function collection(g){
 const moon=g.memories?.moonBuggy
 return [
  g.peak>=30?{n:30,city:g.stampCity}:null,
  moon&&g.peak>=124?{n:moon.n,city:moon.city}:null,
  g.peak>=420?{n:420}:null
 ]
}
function source(i,record){
 if(!record)return items[i].hint
 const stage=record.n?'第 '+record.n+' 阶  ·  ':''
 const city=record.city==null?'':byId(record.city).name
 if(i===0)return stage+(city?city+'出发':'城市天际线')
 if(i===1)return stage+(city?city+'出发  ·  ':'')+'遇见月球车'
 return stage+'穿越土星环'
}
module.exports={items,collection,source}
