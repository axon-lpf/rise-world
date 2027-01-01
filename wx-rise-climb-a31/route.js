// One route and one ballistic model for both trials. Coordinates are in
// world units, with positive y pointing up and each platform at its top.
const cap=(q,lo=0,hi=1)=>Math.max(lo,Math.min(hi,q))
const MAX_STAGE=999
const steps=[
 [92,0,122], [279,108,108], [119,108,103], [310,119,103], [156,109,96],
 [282,130,104], [69,112,99], [254,125,89], [130,114,91], [320,126,94],
 [100,119,108], [235,118,92], [78,136,89], [296,121,90], [152,135,86],
 [314,111,106], [75,124,91], [224,132,88], [99,116,90], [313,134,86],
 [120,125,110], [252,136,86], [64,116,84], [300,125,87], [145,138,84],
 [277,121,103], [60,139,87], [243,113,81], [108,135,83], [320,127,85], [100,134,114]
]
// Alternate sides with a broad landing at the end of each five-step stretch.
// The route stays deterministic so every device sees the same target pattern.
for(let i=31;i<=MAX_STAGE;i++){
 const side=69+(i*37+Math.floor(i/5)*17)%78
 const width=i===MAX_STAGE?126:i%5===0?102:74+(i*7)%18
 steps.push([i%2?390-side:side,108+(i*17)%32,width])
}
// Authored horizontal positions only. Keep the original rise of every jump.
const rhythm=[
 [316,145,278,118,298,158,280, 96,248, 78], // 201–210  settle into the side view
 [316,135,257, 80,302,156,278, 62,315,110], // 211–220  reach across the gap
 [249, 75,310,164,288, 60,286,163,312, 89], // 221–230  change tempo
 [268,128,258, 72,300,129,267,110,289,116], // 231–240  approach the belt
 [277,154,307, 64,300,164,288, 63,320,102], // 241–250  two pairs of long jumps
 [244, 72,311,160,286, 72,304,138,274,121]  // 251–260  return to cruising
]
// Ten destinations per row. The last row of each section has nine because
// the entry pads at 400 and 600 belong to the existing forward routes.
// The preceding side-view targets at both turns also keep their centres.
const passages={
 // 300 Jupiter · ease into the first short pair
 300:[254, 89,283,123,261,132,305, 72,280,106],
 310:[291,116,250,129,286, 67,304,133,260,103],
 // 320 Io · wide crossings, then back across the ice
 320:[282, 72,313,135,253,120,300, 70,264,109],
 330:[256,132,306, 68,288,117,255,127,300, 99],
 // 340 Europa · build to the twin-tailed comet
 340:[263,138,266, 84,319,112,281,132,254,101],
 350:[271,132,256,104,301, 73,285,129,276, 96],
 // 360 Two long strides, then coast towards Saturn
 360:[307, 70,286,137,256, 98,322, 87,253,119],
 370:[288, 69,312,108,273,139,262,116,303,106],
 380:[255,136,283, 89,295, 70,314,133,271,107],
 390:[291,123,251,125,291, 80,305,100,283],
 // 440 Titan · find the side view again
 440:[292,107,270,136,261,110,306, 70,276,109],
 450:[287,127,253,130,300, 71,277,137,297, 77],
 // 460 Ice jets · offset pairs of short and long hops
 460:[310,121,260,100,308, 72,261,136,290,109],
 470:[296, 76,279,136,263,103,316, 78,280,106],
 480:[266,141,264, 96,278,123,252, 94,323,100],
 490:[276, 83,310,114,283,126,255,122,283,103],
 // 500 Uranus · breathe under the aurora
 500:[274,134,258,118,283, 94,311, 84,261,116],
 510:[284, 82,292,122,260,124,316, 76,284,102],
 // 520 Miranda · stretch across the cliffs
 520:[293,120,257,134,285, 87,323,124,261, 99],
 530:[278, 76,318, 99,263,136,291, 82,316,102],
 // 540 The messenger · repeat with a shifted accent
 540:[276,137,262,109,308, 74,265,136,259,104],
 550:[294, 76,301,123,254,120,288, 77,301,104],
 560:[271,131,257,115,289, 87,305, 83,251,113],
 570:[297, 74,305,127,254,105,278, 75,317, 90],
 // 580 Neptune · settle before the next turn
 580:[254,124,292, 82,269,129,251,111,304, 88],
 590:[315,113,256,136,272, 93,283,116,315]
}
// Keys are departure stages, so the row at 300 describes pads 301–310.
function passageX(i){
 const start=Math.floor((i-1)/10)*10
 return passages[start]?.[i-start-1]??steps[i][0]
}
const earlyVistas=[205,215,220,230,240,250,260]
function rhythmPad(i){
 if(i>300&&i<400||i>440&&i<600){
  const x=passageX(i),oldWidth=steps[i][2]
  // Preserve the width of each original deck, including wide overlooks.
  const gap=Math.abs(x-passageX(i-1))
  const kind=i%10===0?'vista':'regular'
  const width=Math.max(oldWidth,kind==='vista'?116:gap>=218?92:82)
  return {kind,x,width,oldX:steps[i][0],oldWidth}
 }
 if(i>=600&&i<MAX_STAGE){
  const kind=i%10===0?'vista':'regular'
  return {kind,oldX:steps[i][0],oldWidth:steps[i][2],width:kind==='vista'?116:steps[i][2]}
 }
 if(i>=400&&i<=440){
  const kind=i%5===0?'vista':'regular'
  return {kind,oldX:steps[i][0],oldWidth:steps[i][2]}
 }
 if(i<201||i>260)return null
 const original=steps[i],index=i-201
 const kind=earlyVistas.includes(i)?'vista':'regular'
 const width=i===201||i===260?original[2]:kind==='vista'?122:Math.max(82,original[2])
 return {x:rhythm[Math.floor(index/10)][index%10],width,kind,oldX:original[0],oldWidth:original[2]}
}
let height=0
const route=steps.map(([x,rise,width],i)=>({x,y:height+=rise,width,rise,i,...rhythmPad(i)}))
// These two stretches used to let alternating misses cancel each other.
// Keep the A14 centres above for saved positions. Each row starts on the
// named pad, with a quiet approach to the overlook and the turn at 669.
function spaceStrides(first,positions){
 for(let j=0;j<positions.length;j++){
  const i=first+j,pad=route[i],x=positions[j]
  const gap=Math.abs(x-route[i-1].x)
  pad.previousX=pad.x
  pad.previousWidth=pad.width
  pad.x=x
  pad.width=Math.max(pad.width,gap>=218?92:82)
 }
}
spaceStrides(551,[
 294, 77,295,145,279,111,237, 66,314,114,
 262,138,287, 56,291,125,253, 94,327, 86,
 246,126,302, 70,279,148,278, 73,296,138,
 279,156,315, 88,234,101,292,111
])

// Break up stretches playable with one hold. priorX anchors A15.4 saves.
const accents={
 46:163,54:65,81:319,
 313:322,337:321,341:320,344:81,358:150,384:158,
 458:146,474:67,491:228,506:160,531:254,538:70,539:244,
 652:68,785:262,883:262,943:320,948:68
}
for(const [i,x] of Object.entries(accents)){
 route[i].priorX=route[i].x
 route[i].x=x
}
// Mark long departures and short arrivals in the active camera.
const orbit=require('./spaceway/model')
// Side passages alternate the effort, with a brief rest every sixth pad.
let lastHold=0
for(let i=641;i<=MAX_STAGE;i++){
 if(orbit.isFlight(i-1))continue
 const p=route[i],a=route[i-1]
 let score=Infinity
 for(let k=0;k<10;k++){
  const fork=[645,653,661,668,731,739,786,867,877,892,941,945,949,990].includes(i)
  const x=i%2?(fork?245+k*2:245+k*8):(fork?145-k*2:145-k*8)
  const gap=Math.abs(x-a.x)
  const target=175+44*Math.sin(i*.91)+19*Math.sin(i*2.58)
  const diff=Math.abs(gap-lastHold)
  const cost=Math.abs(gap-target)+(diff<24&&i%6?70:0)+(gap<126||gap>242?120:0)
  if(cost<score){score=cost;p.x=x}
 }
 lastHold=Math.abs(p.x-a.x)
 p.width=Math.max(p.width,i>=991?138:i>=980?114:lastHold>=210?98:84)
}
// Move only ordinary islands after generation. Keep widths, turn anchors and
// fork decks fixed. Each new centre shapes both the approach and the return.
const phrasing={
 // Two light steps before the aurora and the star gate's first broad crossing.
 519:234,521:326,863:224,871:326,
 // A quick step under the aurora, another before Neptune, then two long strides.
 512:159,534:140,589:238,735:318,
 // Let the cliff panorama clear before crossing the ice. Ease off at Pluto.
 544:65,549:318,656:160,
 // Two light hops, a wide crossing, then a close landing past the star gate.
 872:125,886:58,893:265,
 // Echo the hold that won the chosen deck, near or far.
 662:114,878:130,
 // Open up after the rainbow, push off the short pair, then leave the gate.
 869:318,874:59,894:73,
 // Ease the two returns after first sight of the rings. Keep the finale intact.
 942:130,946:143
}
for(const [i,x] of Object.entries(phrasing)){
 const pad=route[i]
 pad.tune=x-pad.x
 pad.x=x
}
for(let i=201;i<MAX_STAGE;i++){
 const pad=route[i]
 if(!pad.kind||pad.kind==='vista')continue
 if(orbit.isFlight(i)){
  const base=orbit.baseFor(i),path=orbit.pathFor({base}),k=i-base
  pad.kind=path[k+1].z-path[k].z>=1.86-1e-8?'comet':
   k&&path[k].z-path[k-1].z<=1.42+1e-8?'starlight':'regular'
 }else{
  pad.kind=Math.abs(route[i+1].x-pad.x)>=218?'comet':
   Math.abs(pad.x-route[i-1].x)<=135?'starlight':'regular'
 }
}
const visits={3:'气球小猫',10:'屋顶鸽群',30:'城市天际线',60:'日出云海',100:'地球弧线',120:'月面边缘',160:'月海流光',200:'火星赤境',240:'小行星带',300:'木星抵达',360:'双尾彗星',420:'穿越冰环',500:'抵达天王星',540:'天卫五断崖',600:'海王星抵达',660:'太阳渐远',780:'系外行星',850:'陌生环影',900:'个人星球',935:'星环初遇',999:'个人星球全景'}
const previews={620:'回望金星',627:'回望水星',638:'太阳系全景',650:'冥王星与卡戎',980:'家里的灯亮了'}
const scenes={...previews,120:'月面边缘',160:'月海流光',200:'火星赤境',240:'小行星带',280:'木星云带',300:'木星抵达',320:'木卫一熔岩',340:'木卫二冰壳',360:'双尾彗星',380:'土星远景',400:'土星抵达',420:'穿越冰环',440:'土卫六云雾',460:'土卫二冰泉',480:'天王星远眺',500:'天王星抵达',520:'极光之弧',540:'天卫五断崖',560:'深空信使',580:'海王星远景',600:'海王星抵达',660:'太阳渐远',700:'边界弧光',722:'黑洞之眼',750:'璀璨银河',760:'行星剪影',780:'系外行星',810:'陌生环影',850:'环影揭晓',900:'个人星球',920:'小卫星',935:'星环初遇',950:'个人星球极光',999:'个人星球全景'}
const stops=[0,3,5,10,15,20,25,30]
for(let n=35;n<=MAX_STAGE;n+=5)stops.push(n)
stops.push(MAX_STAGE)
const lastStop=n=>stops.filter(i=>i<=n).pop()
const nextStop=n=>stops.find(i=>i>n)
const duration=1160,minPress=80,gravity=2720
const power=ms=>cap(ms/duration)
const projectY=(worldY,view,compression)=>(view-worldY)*compression
// New departures only. Rejoin at the same X, Y and width on step nine.
function approach(xs,rises,widths){
 const steps={}
 let y=route[3].y
 xs.forEach((x,j)=>{
  const n=4+j,rise=rises[j]
  y+=rise
  steps[n]={...route[n],x,y,rise,width:widths[j]}
 })
 return steps
}
const approaches={
 1:approach([166,325,87,292,146,320],[100,128,132,108,122,126],[96,114,106,96,97,94]),
 2:approach([164,296,105,250,132,320],[98,101,140,126,125,126],[98,111,101,89,96,94]),
 3:approach([103,235,106,311,180,320],[86,139,140,91,134,126],[108,108,99,95,102,94]),
}
// Keep the first ascent immutable for trips already in progress.
function along(city,xs){
 const a={...approaches[city]}
 xs.forEach((x,j)=>{a[j+4]={...a[j+4],x}})
 return a
}
const riverwalk={
 1:along(1,[166,325,87,258,130]),
 2:along(2,[153,291,121,249,118]),
 3:approaches[3]
}
// The last stretch off the causeway gains one unit of landing room per side.
riverwalk[2][9]={...riverwalk[2][9],width:96}
const roads=require('./city-routes')(route)
function padAt(g,n){
 if(g?.crossing)return g.crossing.pads[n]||route[n]
 if(n>=4&&n<100&&g?.city>=4&&!g.daily&&!g.sprint&&!g.tour)return roads.pads[g.city]?.[n]||route[n]
 if(n>=4&&n<=9&&g?.ascent&&!g.daily&&!g.sprint&&!g.tour){
  const pads=g.ascent===2?riverwalk:approaches
  return pads[g.city]?.[n]||route[n]
 }
 return route[n]
}
function shot(n,x,q,game,rise){
 const start=padAt(game,n),goal=padAt(game,n+1),dir=Math.sign(goal.x-start.x)
 const vy=Math.sqrt(2*gravity*(142+112*q)),vx=dir*(102+421*q)
 const t=(vy+Math.sqrt(vy*vy-2*gravity*(rise??goal.rise)))/gravity
 const end=x+vx*t,delta=end-goal.x,margin=goal.width*.5+5
 // Lift shallow arcs only. Timed collectibles retain their exact contact path.
 const shallow=cap((goal.rise+84-142-112*q)/26)
 // On Mars, open the longer strides without moving the landing window.
 const reach=n>=200&&n<239?cap((Math.abs(goal.x-x)-162)/60):0
 const arch=game&&!game.sprint&&n!==42&&(shallow||reach)&&!require('./meteor').active(game)?23*shallow+39*reach:0
 return {arch,x,y:start.y,vx,vy,t,end,delta,ok:Math.abs(delta)<=margin,perfect:Math.abs(delta)<=goal.width*.18}
}
function breeze(g){
 if(g.n!==42||g.daily||g.sprint||g.tour)return null
 const lo=g.zone.hi
 return {lo,hi:lo+.14,center:lo+.07}
}
function point(s,t){
 const lift=s.wind?88*Math.sin(Math.PI*cap(t/s.t))**2:s.arch?4*s.arch*cap(t/s.t)*(1-cap(t/s.t)):0
 return {x:s.x+s.vx*t,y:s.y+s.vy*t-gravity*t*t/2+lift}
}
function windowFor(n,x,goal=route[n+1]){
 const distance=Math.abs(goal.x-x),radius=goal.width*.5+5
 function aim(range){
  let a=0,b=1
  for(let i=0;i<16;i++){
   const mid=(a+b)/2
   if(Math.abs(shot(n,x,mid,null,goal.rise).end-x)<range)a=mid
   else b=mid
  }
  return (a+b)/2
 }
 return {lo:aim(distance-radius),hi:aim(distance+radius),center:aim(distance)}
}
module.exports={roads,padAt,breeze,previews,MAX_STAGE,route,visits,scenes,stops,lastStop,nextStop,shot,point,windowFor,power,cap,duration,minPress,projectY}
