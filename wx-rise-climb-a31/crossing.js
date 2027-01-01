// A blind pair and six private city runs share the same main-game controls.
// The starter order alternates without touching the main game's random sequence.
const {roads:{bridge,towns,practice}}=require('./route')
const {trial}=require('./model')
let next
function cityRun(id){
 const town=towns.find(v=>v.id===id)
 const g=trial('A',0,id,1)
 g.crossing={town,pads:practice[id],end:30,perfect:0,miss:0}
 return g
}
function start(previous,other=false,city){
 if(city||previous?.crossing?.town)return cityRun(city||previous.crossing.town.id)
 const prior=previous?.crossing
 if(!prior){
  if(next==null)next=Date.now()%2
  next=1-next
 }
 const first=prior?prior.first:next
 const lane=prior?prior.lane^Number(other):first
 const g=trial('A',8,7,1)
 g.crossing={end:17,first,lane,pads:lane?bridge:{},results:prior?.results||[],perfect:0,miss:0}
 return g
}
function landed(g){
 const r=g.crossing
 if(g.phase==='lost'){r.miss++;return}
 if(r.town){if(g.reward.perfect)r.perfect++;return}
 if(g.n>10&&g.n<=16&&g.reward.perfect)r.perfect++
 if(g.n===17)r.results[r.lane]={perfect:r.perfect,miss:r.miss}
}
function view(c,{W,H,safe,bottom},paint){
 const {label,box}=require('./art')(c)
 const m=W/2,b=(H+safe-bottom)/2,ink='#0b2e4b',white='#fff9ea',gold='#ffda74',mint='#99f8e0'
 const scenes={...require('./city-vistas')(c,W,H),7:require('./wuhan')(c,W,H),6:require('./bamboo-grove')(c,W,H,bottom),3:require('./mountain-city')(c,W,H)}
 const place=g=>scenes[g.crossing.town?.id||7]
 const pane=Math.min(368,W-20),left=m-pane/2,span=Math.min(110,(H-safe-bottom-205)/3)
 function menu(t,x,y){
  const draw=x==null
  const top=b-(span*3+195)/2
  if(draw){
   scenes[7].scene({time:t,n:11},11)
   box(0,0,W,H,0,'#06182c77')
   box(left,top,pane,span*3+195,25,'#092745f7')
   label('30 阶练习',m,top+30,22,white)
   label('每座城 30 阶 · 不写入主线存档',m,top+56,13,mint)
  }
  for(let i=0;i<towns.length;i++){
   const r=towns[i],cy=top+74+(Math.floor(i/2)+.5)*span
   const cx=m+(i%2?1:-1)*(pane-18)/4,w=(pane-34)/2
   if(draw){
    box(cx-w/2,cy-span*.5+4,w,span-8,15,'#193e5b')
    paint.pad(cx,cy-25,86,'normal',t+i*.4,false,r.id)
    label(r.name,cx,cy+13,17,r.ink)
    label(r.title,cx,cy+32,12,white,false)
   }else if(Math.abs(y-cy)<=span*.5-4&&Math.abs(x-cx)<=w*.5)return 'try'+r.id
  }
  const row=top+span*3+107
  if(draw){
   box(left+13,row-24,pane-26,48,14,'#173754')
   label('双线试跳',m-70,row,16,'#c5dffc')
   label('武汉 · 六跳盲比  ›',m+52,row,14,white)
   label('返回挑战',m,row+52,15,white)
  }else if(Math.abs(x-m)<pane/2-12){
   if(Math.abs(y-row)<=24)return 'crossing'
   if(Math.abs(y-row-52)<=22)return 'hub'
  }
  return null
 }
 function summary(g,paint){
  const r=g.crossing,top=safe+51,y=top+84
  if(paint){
   box(m-144,top,288,116,21,'#092849ed')
   label(r.town.name+'  ·  已抵达第 30 阶',m,top+21,17,r.town.ink)
   label(r.perfect+' 次完美   ·   '+r.miss+' 次失误',m,top+44,14,white)
   for(const d of [-1,1]){
    const x=m+70*d
    box(x-64,y-22,128,44,16,d<0?gold:'#275776')
    label(d<0?'换条路线':'再跳一次',x,y,16,d<0?ink:white)
   }
  }
  return [{id:'leaveCross',x:m-70,y},{id:'repeat',x:m+70,y}]
 }
 const finish=g=>g.n===g.crossing.end&&g.time-g.landed>.78
 function panel(g,painting=false){
  const lost=g.phase==='lost',r=g.crossing
  if(!lost&&r.town)return summary(g,painting)
  const both=r.results?.[0]&&r.results[1]
  const actions=[]
  const button=(id,title,y,fill)=>{
   actions.push({id,y})
   if(!painting)return
   box(m-121,y-22,242,44,18,fill||'#224d70')
   label(title,m,y+1,16,fill?ink:white)
  }
  if(painting){
   box(0,0,W,H,0,'#071d3b8f')
   box(m-145,b-159,290,318,26,'#092849f7')
   const title=lost?'第 '+(g.n+1)+' 阶 · '+g.loss:both?'两条路线都走过了':'第一条，抵达第 17 阶'
   label(title,m,b-117,21,white)
   if(lost){
    label(g.loss==='跳远了'?'这次早点松手':'这次多按一会儿',m,b-72,18,gold)
    label('从第 '+g.n+' 阶再试，不扣主线的心',m,b-44,13,mint)
   }else if(both){
    for(let i=0;i<2;i++){
     const id=r.first^i,v=r.results[id]
     label((i?'第二条':'第一条')+' · '+(id?'武汉过江':'原路线')+'   '+v.perfect+'/6 完美 · '+v.miss+' 失误',m,b-77+i*30,13,i?mint:gold)
    }
   }else{
    label('完美 '+r.perfect+'/6  ·  全段失误 '+r.miss+' 次',m,b-75,17,gold)
    label('记住刚才的节奏，再试另一条路',m,b-43,14,mint)
   }
  }
  if(lost)button('stand','从第 '+g.n+' 阶再试',b+6,gold)
  else button('other',both?'再试'+((r.lane^1)?'武汉过江':'原路线'):'试试另一条路',b+6,gold)
  button('repeat',lost?'从第 '+g.from+' 阶重来':'重跳这一条',b+60)
  button('leaveCross','返回试跳',b+114)
  return actions
 }
 function hud(g){
  const r=g.crossing
  if(g.phase==='lost'||finish(g)){
   panel(g,true);return
  }
  const y=safe+27
  box(10,y-19,80,38,19,'#103858ed')
  label('‹ 退出',50,y,16,white)
  box(m-53,y-19,106,38,19,'#103858ed')
  label('第 '+g.n+' 阶',m,y,19,white)
  const sy=safe+78
  if(!r.town){
   box(m-108,sy-16,216,32,16,'#0c365de8')
   label(r.lane===r.first?'第一条':'第二条',m-66,sy,14,white)
   for(let i=0;i<6;i++){
    const x=m-30+i*21
    box(x,sy-3,16,6,3,g.n>10+i?gold:g.n===10+i?mint:'#54758e')
   }
  }
  if(g.hold!=null||g.phase!=='ready'||g.retryAt===g.n)return
  const age=g.time-g.landed
  const tip=r.town?(g.n===16?'任选一块踏板':null):g.n===8?'按住蓄力，松手跳上星星踏板':g.n===9?'再跳一步，开始六跳':g.n===16?'最后一步，任选一块踏板':null
  const y2=H-Math.max(10,bottom)-30
  if(tip){
   box(m-125,y2-19,250,38,19,'#0b3156e6')
   label(tip,m,y2,14,white)
  }else if((r.town||g.n>=11&&g.n<=16)&&age<.89&&g.reward){
   const text=g.reward.perfect?'完美':'落稳'
   c.save();c.globalAlpha*=Math.min(1,(.89-age)/.24)
   const feedbackY=r.town?y+42:sy+39
   box(m-43,feedbackY-13,86,26,13,'#17456ada')
   label(text,m,feedbackY,14,g.reward.perfect?gold:mint);c.restore()
  }
 }
 function hit(g,x,y){
  if(g.phase==='lost'||finish(g)){
   return panel(g).find(a=>Math.abs(a.y-y)<=22&&Math.abs((a.x??m)-x)<=(a.x==null?121:64))?.id??null
  }
  if(x>=6&&x<=94&&Math.abs(y-safe-27)<=23)return 'leaveCross'
  return g.n<g.crossing.end&&g.phase==='ready'&&g.hold===null&&y>safe+100?'jump':null
 }
 return {scenes,place,menu,hud,hit}
}
module.exports={start,landed,view}
