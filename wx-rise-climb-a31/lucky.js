const mood=require('./skymood')
const starts=[12,24,39,55,66,83,210,227,301,325,341,372,392,446,465,485,526,547,575,642,651,666,733,783,788,868,884,941,946,991]
const windows={}
starts.forEach((n,i)=>{for(let j=0;j<3;j++)windows[n+j]={i,j}})
function kind(g,n=g.n){
 const w=windows[n]
 if(!w||g.tour)return -1
 if(g.sprint||g.daily)return [1,0,4,3][w.i%4]
 return g.luck?(w.i+g.luck-1)%6:-1
}
function valid(d){
 const seed=d.luck??0,v=d.luckyPoints??0
 if(!Number.isInteger(seed)||seed<0||seed>6||!Number.isInteger(v)||v<0||v%2)return false
 let max=0
 for(const n of starts)if(kind(d,n)%3===2)max+=2*Math.max(0,Math.min(n+3,d.n)-Math.max(n,d.from))
 return v<=max
}
function rain(g){
 if(kind(g)!==5)return
 const type=windows[g.n].j
 return {type,bit:0,shower:true,name:'流星雨',bonus:2,color:['#ffbd27','#55e8ff','#ff83b9'][type]}
}
// City landings share the score row. This stays visible during the next
// charge, including after a resume with no previous reward to display.
function cityGold(g){
 return g.n<30&&!g.crossing&&!g.tour&&!g.daily&&!g.sprint&&kind(g)===2
}
module.exports={kind,valid,rain,make,cityGold}
const goldTag=g=>g.n>=30&&g.n<990&&kind(g)===2&&!require('./magic').pads[g.n+1]
function make(c,W,H,safe=0){
 const shapes=require('./art')(c),{box,oval,line,star,label,poly}=shapes
 const whale=require('./wonder').make(c,W,H).whale
 const colors=['#ff6398','#ffa544','#ffe961','#5befbb','#66dfff','#9674ff']
 const titles=['星鲸同行','彩虹之桥','下跳完美 +2','迷路的飞船',null,'流星雨 · 接住 +2']
 const pi=Math.PI,sin=Math.sin,S=Math.min(W/390,H/775)
 function pad(g,x,y,w,target=false,fragment=false){
  const k=kind(g)
  if(k!==1&&k!==2)return
  const grad=c.createLinearGradient(x-w/2,0,x+w/2,0)
  colors.forEach((v,i)=>grad.addColorStop(i/5,k===1?v:['#ffa825','#fff79e'][i%2]))
  if(fragment)poly([x-w/2,y,x-w*.35,y-3,x+w*.35,y-3,x+w/2,y,x+w*.32,y+6,x-5,y+9,x-w*.32,y+6],grad)
  else box(x-w/2,y,w,10,5,grad)
  line(x-w/2+4,y+2,x+w/2-4,y+2,'#ffffff99')
  star(x+w*(.4*sin(g.time*3)),y+4,7,'white')
  if(target&&goldTag(g)&&g.phase==='ready'&&g.hold===null){
   if(fragment)y+=16
   const u=Math.max(55,Math.min(335,x))
   box(u-47,y+32,94,25,12,'#422751f5')
   star(u-33,y+44,7,'#ffdf83')
   label('完美多 2 分',u+9,y+44,13,'#fff3b3')
  }
 }
 function sky(g,defer=false){
  const k=kind(g)
  if(k<0)return
  const j=windows[g.n].j,t=g.time,f=g.phase==='air'?Math.min(1,g.jump.age/g.jump.t):0
  const x=f?require('./route').point(g.jump,g.jump.age).x:g.x
  c.save()
  // Keep one clear lane for all three landings, even while the notice fades.
  const city=g.n<50&&k!==5,tilt=g.n>=24
  const band=safe+(H<620?118:121)+29
  const size=city?Math.min(S,Math.max(.36,(H*.415-band)/126)):S
  // On short screens drift with the take-off side, clear of the goal star.
  const follow=city&&k<4?Math.min(1,Math.max(0,(745-H)/150)):0
  c.translate(W/2+follow*(x-195)*.28,city?Math.max(H*.29,band+size*62):H*.29);c.scale(size,size)
  c.globalAlpha*=mood.focus(g)*Math.min(1,j?1:(t-g.landed)*4,j===2?(1-f)*3:1)
  if(g.n>=990)c.globalAlpha*=.12
  if(k===0){
   c.save();c.translate(38*sin(t*.87),city?5*sin(t*3):12*sin(t*3)-18*sin(pi*f));c.scale(.71,.71)
   whale(t,.5+.28*sin(t));c.restore()
  }else if(k===1&&g.n>=100){
   for(let i=0;i<54;i++){
    const x=i*7-186,y=18*sin(i*.13+t)+11*sin(i*.24-t)-14
    line(x,y,x+6,y-26-18*sin(i*.19+t),'#6affdf55',6)
    line(x,y+6,x+6,y-16,'#a096ff66',5)
    if(i%6===0)star(x,y,4,'#ecffff')
   }
  }else if(k===1&&city){
   // An arc lying on the clouds. The far edge recedes into haze.
   const a=tilt?.23:.55
   c.save();c.rotate(tilt?-.12:-.05)
   const haze=c.createLinearGradient(-138,0,138,0)
   colors.forEach((v,i)=>{
    c.save();c.translate(0,tilt?10:31);c.scale(1,a)
    c.beginPath();c.arc(0,0,144-i*(tilt?10:7),pi*.97,pi*2.03)
    c.strokeStyle=v;c.lineWidth=tilt?12:8;c.stroke();c.restore()
   })
   haze.addColorStop(0,'#ffffff10');haze.addColorStop(.5,'#effffd66');haze.addColorStop(1,'#ffffff10')
   for(const sign of [-1,1])for(let i=0;i<6;i++){
    const x=sign*(96+9*i),y=(tilt?10:33)+5*sin(i*7+t)
    oval(x,y,20+i,5+3*sin(i),haze)
    oval(x,y-4,14-i,3,'#ffffff82')
   }
   c.restore()
  }else if(k===1){
   c.globalAlpha*=.82
   colors.forEach((v,i)=>{
    c.beginPath();c.arc(0,96,142-i*7,pi*1.09,pi*1.91)
    c.strokeStyle=v;c.lineWidth=8;c.stroke()
   })
   for(const x of [-126,126])for(let i=-1;i<=1;i++)oval(x+i*24,60+8*i*i,26,20,'#fffefe')
  }else if(k===2){
   c.save();c.translate(0,7*sin(t*3));c.rotate(t*.6)
   for(let i=0;i<12;i++){c.rotate(pi/6);poly([-6,33,0,64+6*sin(t*4),6,33],'#fff6a6bb')}
   oval(0,0,36,36,'#e68520');oval(0,-3,35,35,'#fff5aa');oval(0,-3,30,30,'#ffbe31')
   star(0,-3,26,'#fffce2');c.restore()
  }else if(k===3){
   c.save();c.translate(city?(69-39*follow)*sin(t*1.33):(x-195)*.67+27*sin(2*t),10*sin(t*3)-(city?6:19)*sin(pi*f));c.rotate(.13*sin(t*2))
   poly([-18,6,-39,74,39,74,18,6],'#95fff66b')
   oval(0,-9,31,30,'#435292');oval(0,-9,28,27,'#96fcff')
   oval(-12,-25,8,4,'white');oval(0,-7,17,17,'#5967a4')
   for(const a of [-6,6])oval(a,-10,2.4,4,'white')
   oval(0,7,51,15,'#343680');oval(0,2,50,12,'#ffe296')
   for(let i=-2;i<=2;i++)oval(18*i,7-1.3*i*i,5,4,colors[(i+2+Math.floor(5*t))%6])
   c.restore()
  }else if(k===4&&g.n>=50){
   const ice=mood.party(g.n)==='冰晶漫舞'
   for(let i=0;i<42;i++){
    const u=(i*.618+t*(.08+.015*(i%3)))%1
    const x=440*u-220,y=41*sin(5*u+t*.65)+31*sin(i*71)-16
    const r=1.4+2*(1+sin(i*17+t*3))
    if(ice&&i%4===0)mood.crystal(c,shapes,x,y,7+r*1.5,t+i)
    else{
     const col=g.n<100||i%3===0?'#ffdc87':i%3===1?'#88faff':'#d5bfff'
     oval(x,y,r*2.6,r*2.6,col+'22')
     star(x,y,r*1.5,col);oval(x,y,r*.44,r*.44,'#ffffff')
    }
   }
  }else if(k===4){
   for(let i=0;i<(tilt?6:8);i++){
    c.save()
    const a=(i*.175+.16*(j+f)+t*.041)%1,y=88-a*127
    const x=(i%2?1:-1)*W*(.29+.055*(i%3))/size+6*sin(t*2+i)
    c.translate(x,y)
    const r=(tilt?.54:.77)+.06*sin(i*7)
    c.scale(r,r)
    c.globalAlpha*=Math.min(1,(y+39)/28,(88-y)/59)
    line(0,0,6*sin(t*3+i),tilt?30:43,'#ffffffb0',1.5)
    poly([0,15,-4,23,4,23],colors[i%6])
    oval(0,0,15,tilt?16:19,colors[i%6]);oval(-5,-7,3,5,'#ffffffba')
    c.restore()
   }
  }else{
   for(let i=0;i<11;i++){
    const a=(i*.39+t*.48)%1,b=i*42-151-a*150,y=a*260-127
    line(b,y,b+35,y-56,'#fffaca88',2);star(b,y,5,'#fffdea')
   }
  }
  if(k<4)for(let i=0;i<13;i+=city?2:1)star(-169+28*i,53*sin(i*7+t),(city?3:5)+3*sin(i+t*5),i%2?'white':'#fff59e')
  // The train crosses the usual notice strip. Keep this purely scenic
  // encounter inside the arch and clear it as soon as the player aims.
  const river=k===1&&g.city>=3&&g.n<15&&!g.daily&&!g.sprint
  if(river&&g.phase==='ready'&&g.hold==null){
   const age=t-g.landed
   c.save()
   c.translate(0,9);c.scale(1/size,1/size)
   if(!j&&age<.88&&size>=.48){
    c.globalAlpha*=Math.min(1,(.88-age)/.18)
    label(titles[k],0,1,14,'#f5fcff')
    label(titles[k],0,0,14,'#234064')
   }else{
    c.globalAlpha*=Math.min(1,Math.max(0,(!j&&size>=.48?age-.88:age)*6))
    for(let i=0;i<3;i++){
     const X=16*(i-1),Y=i===1?-2:0
     star(X,Y,i===j?9:6,'#214370c0')
     star(X,Y,i===j?7:4,i<=j?'#ffde65':'#f2fcff')
    }
   }
   c.restore()
  }
  c.restore()
  if(!defer)badge(g)
 }
 function badge(g){
  const k=kind(g)
  if(k<0)return
  const j=windows[g.n].j
  if(g.n>=990||k===5||g.daily||g.sprint||g.hold!=null)return
  // Keep the bridge, train and falls clear. Rainbow
  // progress stays in the sky. Points and meteor cues have their own UI.
  if(g.city>=3&&g.n<15)return
  if(goldTag(g)||cityGold(g))return
  if(k===2&&(g.phase!=='ready'||g.reward&&g.time-g.landed<.72))return
  const y=H*(require('./spaceway/flights')(g.n)?.rear(g)?.865:.81)
  box(W/2-94,y-15,188,30,15,'#172958da')
  label(k===4?mood.party(g.n):k===1&&g.n>=100?'极光之桥':titles[k],W/2-22,y,14,'#fff7cf')
  for(let i=0;i<3;i++)star(W/2+46+i*15,y,i===j?7:5,i<=j?'#ffde65':'#ffffff60')
 }
 return {sky,pad,goldTag,badge}
}
