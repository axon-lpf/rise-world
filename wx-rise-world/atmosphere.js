// V2.0d: a local-only atmosphere model. A real weather provider can replace
// weatherFor() later without changing the renderer or gameplay rules.
const periods=[
 {id:'dawn',name:'清晨',from:5,to:8,color:'#ffca91'},
 {id:'day',name:'白天',from:8,to:17,color:'#8edcf0'},
 {id:'dusk',name:'黄昏',from:17,to:19,color:'#f49b83'},
 {id:'night',name:'夜晚',from:19,to:24,color:'#263c87'},
 {id:'night',name:'夜晚',from:0,to:5,color:'#263c87'}
]
const weather=[
 {id:'clear',name:'晴',icon:'☀',rain:0,snow:0,cloud:0},
 {id:'cloudy',name:'多云',icon:'☁',rain:0,snow:0,cloud:.42},
 {id:'overcast',name:'阴',icon:'☁',rain:0,snow:0,cloud:.72},
 {id:'rain',name:'雨',icon:'雨',rain:1,snow:0,cloud:.86},
 {id:'snow',name:'雪',icon:'雪',rain:0,snow:1,cloud:.75}
]
function periodAt(hour){
 const h=((Number(hour)||0)%24+24)%24
 return periods.find(p=>h>=p.from&&h<p.to)||periods[0]
}
function weatherFor(city,day){
 // Stable offline fallback: same city/day gives the same weather, which keeps
 // screenshots and replays reproducible until a city weather service is wired.
 const seed=Math.abs((Number(city)||0)*17+(Number(day)||0)*7)%weather.length
 return weather[seed]
}
function sample(city,now,forced){
 const date=new Date(now==null?Date.now():now)
 // All selectable real cities use China Standard Time.
 const local=city?new Date(date.getTime()+8*3600000):date
 const period=periodAt(city?local.getUTCHours():local.getHours())
 const day=Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000
 const override=forced&&weather.find(w=>w.id===forced||w.name===forced)
 const value=override||(city?null:weatherFor(city,day))
 return {period,weather:value||{id:'unknown',cloud:0,rain:0,snow:0},
  label:period.name+(value?' · '+value.name:''),source:override?'手动':city?'无天气数据':'插画'}
}
module.exports={periods,weather,periodAt,weatherFor,sample}
