// Height in fractions of screen height. Zero runs give the eye a rest.
// The entry, exit and long scripted transfers stay level.
const phrases={
 100:[0,0,0,75,146,96,32,-44,-91,-42,0,0,0,104,40,-64,4,70],
 240:[0,125,22,-91,73,-28,118,52,0,0,0,-64,44,134,39],
 400:[0,0,44,108,151,124,47,-30,-85,-54,0,0,0],
 600:[0,68,141,88,12,-82,-112,-45,44,105,41,0,0,0],
 670:[0,0,74,126,46,-32,-124,-78,4,55,0,0,-52,-97,-24,108],
 740:[0,0,98,28,-74,25,122,60,0,0,-50,0],
 790:[0,112,27,-48,-103,-40,39,146,73,0,0,0,68,124,23,-79],
 900:[0,0,0,54,109,87,4,-76,-49,0,47,0],
 950:[0,0,49,87,40,0,-42,-36,0,0]
}
// Local clearances for the next deck and the long jump selector.
const ease={128:62, 129:24, 130:-38, 161:107, 162:19, 251:-38, 252:16, 253:29, 254:8, 255:-55, 264:26, 265:80, 266:23, 280:75, 281:13, 282:-55, 287:-38, 288:26, 289:80, 290:23, 296:-17, 297:71, 436:65, 437:91, 603:53, 604:7, 626:41, 627:51, 628:-40, 629:-27, 673:76, 674:28, 697:-14, 698:65, 701:26, 702:-44, 714:44, 715:76, 796:23, 797:88, 798:44, 802:25, 803:44, 804:8, 828:41, 829:74, 830:14, 833:67, 834:16}
const offsets={},height={}
function shape(base,path,outline){
 const row=phrases[base]
 for(let i=0;i<path.length;i++){
  const n=base+i,p=path[i],a=path[i-1],b=path[i+1]
  if(i<3||i>=path.length-3||n>=117&&n<=125||n>=718&&n<=725||n>=823&&n<=827)continue
  const k=i+Math.floor(i/row.length)*3
  let value=row[k%row.length]
  if(n>=160&&n<=170)value=[0,178,32,15,-113,25,147,95,-45,-106,0][n-160]
  if(n>=740&&n<=767)value*=.66
  if(n>=970)value*=.5
  height[n]=(ease[n]??value)/1000
  // Shift one island inside a pair, preserving segment endpoints and old save offsets.
  if(n===105||!value||i%2===0||n===755||n===767)continue
  const left=p.z-a.z,right=b.z-p.z
  const lo=Math.max(1.21-left,right-2.23),hi=Math.min(2.23-left,right-1.21)
  const sign=left>right?1:-1
  const delta=Math.min(hi,Math.max(lo,sign*(base>=900?.105:.19)))
  if(lo>hi||Math.abs(delta)<.035)continue
  offsets[n]=delta;p.z+=delta;p.outline=outline(p)
 }
}
function attach(cam,game){
 const n=game.base+game.n,at=i=>height[game.base+i]||0
 const j=game.phase==='air'||game.phase==='lost'?game.jump:null
 const a=height[n]||0,b=j?at(game.n+(j.step||1)):a
 const level=age=>{
  if(!j)return a
  let f=Math.max(0,Math.min(1,age/j.duration)),start=a,end=b
  if(j.nodes){
   const u=f*(j.nodes.length-1),i=Math.min(j.nodes.length-2,Math.floor(u))
   f=u-i;start=i?at(j.nodes[i].index):a;end=at(j.nodes[i+1].index)
  }else if(j.glide==='ice'&&!j.step&&j.ok)f=Math.min(1,f/.91)
  return start+(end-start)*f*f*(3-2*f)
 }
 const view=level(j?.age)*.78
 cam.view=view;cam.deck=k=>at(k)-view
 cam.arc=age=>level(age)-view
 cam.floor=cam.arc(j?.age)
 cam.delta=b-a
 cam.extra=age=>{
  if(!j||j.nodes)return 0
  const t=Math.min(1,Math.max(0,age/j.duration))
  return Math.sin(Math.PI*t)*(Math.max(-.04,cam.delta*.31)+(j.targetZ-j.z>2&&!j.step?.032:0))
 }
 return cam
}
module.exports={attach,shape,offsets,height}
