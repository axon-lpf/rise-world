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
// Authored runs in thousandths of screen height, independent of saved depth.
const runs={
 103:[8,16,28,44,62,66,47,30,10,0],
 151:[-62,-32,0,46,93,128,94,58,12,0],
 241:[-30,82,-39,61,-54,94,14,-60,53,0],
 267:[-55,-2,62,76,45,-32,-75,12,92,52],
 406:[-45,-18,11,47,82,114,128,119,96,61,24,-12,-37],
 421:[-42,-24,10,52,98,122,109,87,48,7,-35],
 606:[-100,-72,-17,51,94,108,70,11,-51,-92,-105,-79,-29,40,85,96,52,0],
 680:[115,85,55,18,-10,-46,-81,-116,-120,-96,-42,0],
 706:[106,84,61,33,-4,-41,-77,-103,-112,-82,-40,0],
 743:[-66,-35,0,40,74,104,110,93,58,26,0,-15,0],
 768:[-78,-38,9,59,115,115,115,68,20,0],
 808:[-51,16,92,130,130,48,-49,-92,-92,-14,72,124,124,44,0],
 909:[-60,-28,11,44,83,91,88,57,15,-17,-34,-16,0],
 954:[-34,-14,12,37,61,78,85,83,70,52,36,14,0,-13,-21,-15,0]
}
const offsets={},height={}
function shape(base,path,outline,short,long){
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
  if(n>=841&&n<=849)height[n]*=.52
  // Shift one island inside a pair, preserving segment endpoints and old save offsets.
  if(n===105||!value||i%2===0||n===755||n===767)continue
  const left=p.z-a.z,right=b.z-p.z
  const lo=Math.max(1.21-left,right-2.23),hi=Math.min(2.23-left,right-1.21)
  const sign=left>right?1:-1
  const delta=Math.min(hi,Math.max(lo,sign*(base>=900?.105:.19)))
  if(lo>hi||Math.abs(delta)<.035)continue
  offsets[n]=delta;p.z+=delta;p.outline=outline(p)
 }
 for(const key in runs){
  const start=Number(key)
  if(start>=base&&start<base+path.length)runs[key].forEach((v,i)=>{
   if(height[start+i]!=null)height[start+i]=v/1000
  })
 }
 // Keep vertical cues consistent with depth. Preserve level transfer pads.
 for(let pass=0;pass<8;pass++)for(let i=1;i<path.length;i++){
  const n=base+i,z=path[i].z-path[i-1].z
  const excess=(height[n]||0)-(height[n-1]||0)
  const correction=z<short?Math.max(0,excess-.065):z>long?Math.min(0,excess+.065):0
  if(!correction)continue
  const weight=height[n]==null?0:height[n-1]==null?1:.5
  if(weight)height[n]-=weight*correction
  if(weight<1)height[n-1]+=(1-weight)*correction
 }
}
function attach(cam,game){
 const n=game.base+game.n,at=i=>height[game.base+i]||0
 const j=game.phase==='air'||game.phase==='lost'?game.jump:null
 // Slide the near deck right to leave room for Saturn. The guide
 // and hit targets use this same projection. Centre before the first leap.
 if(n>=419&&n<423){
  const f=j?.ok?Math.min(1,j.age/j.duration):0
  const u=n===419?Math.max(0,(f-.74)/.26):Math.min(1,(423-n-f)/1.8)
  const space=u*u*(3-2*u)
  cam.frameX=.078*space
  cam.lateralScale*=1-.112*space
 }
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
