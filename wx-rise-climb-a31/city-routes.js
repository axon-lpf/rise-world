// Share the first thirty steps with practice. Keep all fork, wind and
// breathing pads fixed. High above the clouds the rhythms converge.
module.exports=route=>{
const bridge=[303,175,306,58,238,75].reduce((pads,x,i)=>{
 pads[i+11]=Object.freeze({...route[i+11],x,width:route[i+11].width+(i===3?6:0)})
 return pads
},{})
Object.freeze(bridge)
// The six short runs and main departures use the same authored city pads.
const towns=[
 {id:7,name:'武汉',title:'跨过长江',ink:'#ffd187',path:[4,175,290,83,246,130,320,100],finish:[18,106,232,68,300,133,268,103,328,152,292,83,230,100]},
 {id:3,name:'重庆',title:'山城高低跳',ink:'#ffac81',
  path:[4,73,196,69,315,112,232,68,188,70,307,176,319,75],
  heights:[0,0,0,0,76,142,142,75,75,142,142,142,142,76,142,142,142,132,116,142,88,142,142,89,142,142,142,96,142,142,134],
  finish:[18,99,255,66,195,71,307,189,320,181,312,170,293,100]},
 {id:6,name:'成都',title:'熊猫竹林',ink:'#b2ef86',
  path:[4,182,302,72,193,68,296,161,279,54,189,64,299,75],
  finish:[18,105,312,190,314,82,209,84,314,191,310,95,218,100]},
 {id:4,name:'兰州',title:'黄河飞渡',ink:'#ffd389',
  path:[4,182,302,181,301,64,205,87,222,101,325,100,214,75],
  finish:[18,105,226,105,241,111,324,181,302,172,300,83,213,100]},
 {id:5,name:'西安',title:'登临长安',ink:'#ffa281',
  path:[4,148,324,112,310,93,292,66,184,61,208,67,300,75],
  finish:[18,117,254,106,281,76,316,181,309,143,324,121,319,100]},
 {id:8,name:'贵阳',title:'青山飞瀑',ink:'#88efd2',
  path:[4,136,310,88,247,109,291,107,238,79,303,154,306,75],
  heights:[0,0,0,0,142,78,142,142,142,142,74,142,76,142,142,74,142,132,116,142,142,142,88,142,142,89,142,142,96,142,134],
  finish:[18,99,221,72,211,80,224,115,295,166,289,84,286,100]},
]
function cityPads(town){
 const pads=town.id===7?{...bridge}:{}
 for(const [base,...xs] of [town.path,town.finish]){
  let y=route[base-1].y
  for(let j=0;j<xs.length;j++){
   const n=base+j,p=route[n],rise=town.heights?.[n]||p.rise
   y+=rise
   pads[n]=Object.freeze({...p,x:xs[j],y,rise})
  }
 }
 return Object.freeze(pads)
}

const practice=Object.fromEntries(towns.map(t=>[t.id,cityPads(t)]))
const pads={}
// Hand-placed runs in the lower clouds, through sunrise and into thin air.
// A water wheel pulse, a rising gate, bamboo pairs, a crossing, stepped falls.
const rhythms={
 4:[[268,124,271,127,302,92,286],[289,150,289,149,306,94,308,108,252],[262,123,258,112,302,99,267,117,272,95],[223,87,227,90,276,106,264,118]],
 5:[[270,120,287,114,314,97,298],[275,141,290,125,313,87,275,107,295],[253,119,265,114,288,99,299,82,274,97],[234,97,245,88,258,104,280,84]],
 6:[[285,150,287,79,285,155,296],[282,151,282,83,288,151,289,82,279],[256,117,248,69,282,141,274,72,265,116],[240,110,249,73,285,149,280,80]],
 7:[[313,98,244,112,324,105,277],[308,156,284,73,296,149,283,67,295],[278,132,254,65,304,117,255,94,301,108],[280,125,244,73,301,104,262,106]],
 8:[[253,115,306,134,277,80,282],[274,89,310,125,271,117,301,101,251],[247,106,303,97,245,111,276,73,266,117],[243,102,287,96,260,88,284,118]]
}
for(const [id,groups] of Object.entries(rhythms)){
 const path={...practice[id]}
 function place(n,x){
  path[n]=Object.freeze({...route[n],x})
 }
 place(31,[275,291,253,312,247][id-4])
 // 33/34, 42–46, 49, 64, 79/81 and 97 remain on the shared course.
 groups.forEach((xs,i)=>xs.forEach((x,j)=>place([35,51,65,83][i]+j,x)))
 pads[id]=Object.freeze(path)
}
return {bridge,towns,practice,pads}
}