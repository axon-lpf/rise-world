// IDs belong to saves and postcards. Presentation order and scenery can change independently.
const live=[
 {id:1,name:'上海',sub:'外滩塔影',scene:1,spot:{window:307,base:175,roof:272,tiles:254,anchor:.15},sun:.38,ink:'#8ed9f8'},
 {id:2,name:'杭州',sub:'西湖柳岸',scene:2,spot:{window:207,base:243,roof:190,tiles:330,anchor:.16},sun:.34,ink:'#a1e4c5'},
 {id:3,name:'重庆',sub:'山城索道',scene:3,spot:{window:909,base:190,roof:926,tiles:293,anchor:.83},sun:.66,ink:'#ffb579'},
 {id:7,name:'武汉',sub:'长江大桥',scene:7,ink:'#ffce80'},
 {id:6,name:'成都',sub:'竹林熊猫',scene:6,ink:'#aff296'},
 {id:4,name:'兰州',sub:'黄河水车',scene:4,ink:'#ffdda2'},
 {id:5,name:'西安',sub:'长安城门',scene:5,ink:'#ffa589'},
 {id:8,name:'贵阳',sub:'青山飞瀑',scene:8,ink:'#94edda'},
 {id:0,name:'当前街角',sub:'从熟悉的街道起飞',scene:0,spot:{window:98,base:221,roof:148,tiles:359,anchor:.115},sun:.72,ink:'#8cced2'}
]
// Only identities are reserved. No artwork, map, or storage rights until a city ships.
const reserved=[[9,'北京']]
const original=[0,1,2,3]
const legacy=id=>original.includes(id)
const dailyCity=week=>original[week%original.length]
const index=new Map()
for(const city of live){
 if(index.has(city.id)||!Number.isSafeInteger(city.id)||city.id<0)throw Error('city id')
 if(city.id>=4){
  // The kitten and pigeons lift from the edge facing the open water.
  city.spot={anchor:[4,7].includes(city.id)?.83:.17,window:0,base:212,roof:0,tiles:188}
 }
 Object.freeze(city.spot)
 index.set(city.id,Object.freeze(city))
}
const cities=Object.freeze(live)
const cityChoices=Object.freeze(live.map(city=>city.id))
const active=id=>index.has(id)
// Display fallback is never a save validator.
const byId=id=>index.get(id)||index.get(0)
// Keep only a local light preset. No clock values or position data in the save.
function daylight(hour=new Date().getHours()){
 return hour>=5&&hour<10?0:hour>=10&&hour<17?1:hour>=17&&hour<20?2:3
}
const timed=(g,slot=g.daylight)=>g.city===1&&g.cityChosen===1&&Number.isInteger(slot)&&slot>=0&&slot<=3
function depart(g,fresh=false){
 if(fresh)g.ascent=g.city>=1&&g.city<=3&&g.cityChosen&&!g.daily&&!g.sprint&&!g.crossing&&!g.tour?2:0
 if(g.city!==1||!g.cityChosen||g.daily||g.sprint){delete g.daylight;return}
 if(fresh||!timed(g))g.daylight=daylight()
}
module.exports={daylight,timed,depart,cities,byId,cityChoices,reserved,active,legacy,dailyCity}
