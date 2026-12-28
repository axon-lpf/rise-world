// The editor keeps its own copy. Only a confirmed choice belongs to the trip.
const groups=[
 ['roof','屋顶','原色','青瓦','蘑菇'],
 ['plant','植物','新绿','樱花','金枫'],
 ['light','灯光','星光','花灯','风铃'],
 ['sky','天空','星夜','晚霞','极光']
]
function style(src){
 const result={}
 for(const [key] of groups)result[key]=src?.[key]===1||src?.[key]===2?src[key]:0
 return result
}
module.exports={style,groups}
