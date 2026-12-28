const cities=[
 {id:0,name:'当前街角',sub:'从熟悉的街道起飞'},
 {id:1,name:'上海',sub:'外滩、塔影与渡轮'},
 {id:2,name:'杭州',sub:'西湖、柳岸与摇橹船'},
 {id:3,name:'重庆',sub:'山城、索道与跨江列车'}
]
const byId=id=>cities.find(city=>city.id===id)||cities[0]
module.exports={cities,byId}
