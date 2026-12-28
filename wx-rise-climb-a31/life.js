// A garden visit runs only on the foreground animation clock, outside the save.
const {span}=require('./home-world')
const period=64
const hours=[0,16,32,46]
const names=['清晨','午后','黄昏','星夜']
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
function start(){
 return {t:0,hour:0,phase:0,night:0,x:-74,dir:1,goal:73,mode:'walk',until:0,
  pace:0,distance:0,sit:0,look:0,hello:0,flight:null,shift:null,turns:0,mark:null}
}
function shift(s,i){
 // A second tap must never accelerate through an entire day.
 let delta=(hours[i]-s.hour+period)%period
 if(delta>period/2)delta-=period
 s.shift={from:s.hour,to:s.hour+delta,at:s.t,length:1.55+Math.abs(delta)*.059}
}
function move(s,x){
 s.goal=x==null?(s.x>0?-91:91):clamp(x,-104,103)
 s.mode='walk';s.until=0
}
function action(s,kind,x,y){
 const now=s.t
 if(kind==='time'){
  if(s.shift)return
  shift(s,(s.phase+1)%4)
  s.flight=null
  if(s.mode==='stars')move(s)
 }else if(kind==='walk'){
  move(s,x)
  if(x!=null)s.mark={x:s.goal,at:now}
 }else if(kind==='rest'){
  s.mode='rest';s.until=now+9
 }else if(kind==='stars'){
  if(s.hour<41||s.hour>49||s.shift)shift(s,3)
  s.mode='stars';s.until=now+11
  s.flight={at:now+(s.shift?s.shift.length+.28:.4),x:s.x>0?.32:.68,y:.37,meteor:true}
 }else if(kind==='hello'){
  s.hello=now
  if(s.mode==='rest')move(s)
 }else if(kind==='sky'){
  s.flight={at:now,x,y,meteor:s.night>.44}
 }
}
function tick(s,dt){
 s.t+=dt
 const t=s.t,p=s.shift
 if(p){
  const u=span(t,p.at,p.at+p.length)
  s.hour=(p.from+(p.to-p.from)*u+period)%period
  if(u===1)s.shift=null
 }else s.hour=(s.hour+dt)%period
 const h=s.hour
 s.phase=h<8||h>=60?0:h<25?1:h<38?2:3
 s.night=span(h,31,43)*(1-span(h,54,64))
 const waving=t-s.hello<1.43
 if(s.mode!=='walk'&&t>=s.until&&!waving)move(s)
 const walking=s.mode==='walk'&&!waving
 const d=s.goal-s.x
 const speed=walking?Math.min(1,Math.abs(d)/11):0
 s.pace+=(speed-s.pace)*Math.min(1,dt*11)
 s.sit+=((!waving&&s.mode!=='walk'?1:0)-s.sit)*Math.min(1,dt*7)
 s.look+=((!waving&&s.mode==='stars'?1:0)-s.look)*Math.min(1,dt*5)
 if(walking){
  if(Math.abs(d)<.67){
   s.turns++
   s.mode=s.night>.48&&h<56?'stars':'rest'
   s.until=t+(s.mode==='stars'?6.8:3.9)
   if(s.mode==='stars')s.flight={at:t+.75,x:s.x>0?.25:.63,y:.37,meteor:true}
  }else{
   s.dir=Math.sign(d)
   const step=Math.min(Math.abs(d),dt*speed*(s.night>.5?24:32))
   s.x+=s.dir*step;s.distance+=step
  }
 }else if(s.mode!=='walk'&&Math.abs(s.x)>18&&s.sit<.28)s.dir=s.x>0?-1:1
 if(s.flight&&t-s.flight.at>3.3)s.flight=null
 if(s.mark&&t-s.mark.at>1.2)s.mark=null
}
function pose(s){
 const age=s.t-s.hello
 const wave=(1-span(age,1,1.43))*span(age,0,.16)
 const stride=s.distance*Math.PI/11
 const sleep=s.sit>.92&&s.look<.1&&s.mode==='rest'
 return {wave,sleep,step:Math.sin(stride)*s.pace,lift:Math.cos(stride)*s.pace,
  up:2.8*s.pace*Math.abs(Math.sin(stride))+9*Math.sin(Math.PI*span(age,0,.57)),
  sit:s.sit,look:s.look}
}
module.exports={start,action,tick,pose,names}
