// Only an explicit favourite is stored. Selection and poster pixels are local to the preview.
const {snapshot,places,encounters,feats,categories}=require('./planet')
const {visits}=require('./route')
const {tracks}=require('./score')
const gifts=require('./souvenirs')
const {byId}=require('./city')
const postcards=require('./postcards')
const labels=[...categories,'信物']
const scenes={
 rainbow:'彩虹的一头，刚好落在海湾里。',
 balloons:'升到屋顶上方，才发现还有一群气球。',
 fireworks:'天还没黑，海湾先开了一朵花。',
 airliner:'飞机钻进云里，尾迹留在了外面。',
 wildGeese:'我往上跳，候鸟排着队往家飞。',
 sunHalo:'云海上，太阳戴了一圈浅浅的光。',
 liftOff:'那一跳，有枚火箭和我一起升空。',
 station:'空间站转过身，展开两扇蓝色的翼。',
 formation:'一串小亮点，挨个走过地球上空。',
 moonBuggy:'月面静悄悄的，只有一排小车辙。',
 astronaut:'隔着一片月尘，和宇航员打个招呼。',
 probePass:'它带着一面小天线，独自飞向远方。',
 vortex:'一小股红沙，打着旋儿爬上天空。',
 marsBuggy:'火星车慢慢开过，身后又落满红沙。',
 twinComet:'一颗彗星，拖着两条冰蓝的尾巴。',
 nova:'远方亮了一下，整片星空都看得见。',
 visitor:'一艘小飞船，从星光里探出头来。',
 ringLight:'还没到家，星环已经替我留了灯。',
 gold:'脚下多了一道金光。',shower:'流星追了上来。',
 tail:'极光跟上了脚步。',resonance:'群星也跟着合唱。',
 aurora:'抬头看，满天极光。',crown:'星星为我戴上皇冠。'
}
const songs={
 city:'清早的街角，第一声琴音陪我出发。',
 cloud:'云层翻了一页，风送来一段旋律。',
 earth:'回头听，蓝色的家园还在轻轻唱。',
 moon:'在安静的月海，多听了一小节。',
 mars:'越过红色山谷，余音还在身后。',
 deep:'星与星之间，只有这支曲子陪我。',
 sun:'太阳小了一点，熟悉的旋律还在。',
 lamp:'远处的灯一闪一闪，像在打拍子。',
 home:'推开家门，这段旋律终于有了归处。',
 reward:'十次连跳，留下第一枚纪念音符。'
}
function identity(g){
 const city=g.photos.home?.city??g.stampCity??(g.peak<30&&g.cityChosen?g.city:null)
 const name=city==null?'':byId(city).name
 return {city,name:g.homeName||'我的星球',origin:!name?'故乡在远方':city===0?'从街角出发':'从'+name+'出发'}
}
function list(g){
 const state=snapshot(g),groups=labels.map(()=>[]),records=gifts.collection(g)
 function add(group,key,title,n,note,data={}){
  groups[group].push({group,key,title,n,note,...data})
 }
 for(const id of state.groups[0]){
  const n=places[id]
  add(0,'p'+n,visits[n],n,postcards[n])
 }
 for(const id of state.groups[1]){
  const song=tracks[id]
  add(1,'s'+song.file,song.title,null,songs[song.file],{id})
 }
 for(const group of [2,3])for(const id of state.groups[group]){
  const entry=(group===2?encounters:feats)[id]
  const n=g.memories[entry.id]?.n
  const note=(group===3?entry.condition+'，':'')+scenes[entry.id]
  add(group,'m'+entry.id,entry.title,n,note,{id:entry.id})
 }
 records.forEach((record,i)=>{
  const e=gifts.items[i]
  if(record)add(4,'g'+i,e.name,record.n,e.note,{id:i,record})
 })
 return {groups,state,records}
}
function prepare(g){
 const data=list(g)
 const {groups}=data
 const all=groups.flat()
 const pick=all.find(m=>m.key===g.homePick)||groups[0][groups[0].length-1]||all[0]||
  {key:'',group:-1,title:'启程',note:'从这里起跳，去点亮第一颗星。'}
 return {...data,pick}
}
function clean(g,key){
 return typeof key==='string'&&key&&list(g).groups.some(row=>row.some(e=>e.key===key))?key:''
}
module.exports={prepare,clean,identity,labels}
