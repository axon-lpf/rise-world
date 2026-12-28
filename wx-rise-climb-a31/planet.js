// A view of the collection, never a second set of unlock flags.
const {visits}=require('./route')
const {tracks,savedMask}=require('./score')
const {entries}=require('./memories')
const places=Object.keys(visits).map(Number)
const feats=entries.filter(e=>!e.weight)
const encounters=entries.filter(e=>e.weight)
const effects=['黄金尾迹','流星雨','极光星尾','双星共鸣','漫天极光','百跳星冠']
const categories=['足迹','乐章','奇遇','成就']
const totals=[places.length,tracks.length,encounters.length,feats.length]
const cleanName=value=>typeof value==='string'?value.replace(/[^\u3400-\u9fffA-Za-z0-9 ·]/g,'').replace(/ +/g,' ').trim().slice(0,8).trim():''
function snapshot(g){
 const mask=savedMask(g),m=g.memories||{}
 const ids=(items,earned)=>items.map((_,i)=>i).filter(i=>earned(items[i],i))
 const groups=[
  ids(places,n=>g.peak>=n),
  ids(tracks,(_,i)=>mask&(1<<i)),
  ids(encounters,e=>m[e.id]),
  ids(feats,e=>m[e.id])
 ]
 return {groups,total:groups.reduce((n,x)=>n+x.length,0),seed:g.homeSeed||0,peak:g.peak}
}
function detail(g,state,group,index){
 const id=state.groups[group][index]
 if(id==null)return [
  ['第一盏灯','到第 3 阶，点亮星球上的第一盏灯'],
  ['第一枚音符','连续跳跃 10 阶，让旋律环绕星球'],
  ['第一颗星','遇见旅途中的奇遇，星空就会亮起来'],
  ['第一道流光','连续完美落地 3 次，留下金色流光']
 ][group]
 if(group===0){
  const n=places[id],next=places[state.groups[0].length]
  if(!id&&next===10)return [visits[n]+'  ·  第 3 阶','第一盏灯亮了，下一盏在第 10 阶']
  return [visits[n]+'  ·  第 '+n+' 阶',next?'第 '+(id+1)+' 盏灯亮了，下一盏在第 '+next+' 阶':'21 盏灯，连成回家的路']
 }
 if(group===1)return ['《'+tracks[id].title+'》',tracks[id].start==null?'首次 10 连跳，点亮纪念音符':'第 '+tracks[id].start+' 阶起，旋律化作环绕星球的音符']
 const e=(group===2?encounters:feats)[id],record=g.memories[e.id]
 if(group===2)return [e.title,record.n?'在第 '+record.n+' 阶初遇，成为天上的一颗星':'这次相遇点亮了一颗星']
 return [effects[id],e.condition+(record.n?'  ·  第 '+record.n+' 阶获得':'  ·  已点亮')]
}
module.exports={snapshot,cleanName,categories,totals,detail,places,feats,encounters}
