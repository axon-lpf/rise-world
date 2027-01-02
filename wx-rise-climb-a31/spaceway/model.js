const{spring}=require('../landing')
const clamp=(value,low=0,high=1)=>Math.max(low,Math.min(high,value))
const smooth=(value)=>{
	const t=clamp(value)
	return t*t*(3- 2*t)
}
const START_STAGE=100
const MOON_STAGE=120
const END_STAGE=200
const MAX_STAGE=END_STAGE- START_STAGE
const MOON_INDEX=MOON_STAGE- START_STAGE
const CHARGE_MS=940
const MIN_PRESS_MS=65
const MIN_TRAVEL=.52
const MAX_TRAVEL=2.72
const lanes=[-.44,.56,-.36,.24,-.56,.44,-.14,.55,-.5,.3,.5,-.48,.5,-.33,.31,.53,-.5,.42,-.2,-.53,.45,
	.10,-.38,-.43,.12,.53,.20,-.27,-.53,-.10,.36,.52,.05,-.41,-.22,.30,.52,.18,-.28,-.49,-.04,
	// Clear the lander, bank across the mare, straighten into the meteor shower.
	.39,.51,.06,-.41,-.50,-.12,.36,.53,.16,-.33,-.52,-.16,.32,.54,.13,-.38,-.49,-.08,.32,.06,
	// Follow two broad bends out of lunar orbit.
	-.38,-.55,-.24,.21,.53,.32,-.15,-.52,-.25,.26,.51,.10,-.39,-.54,-.12,.37,.53,.15,-.34,-.48,
	// Pass the two Martian moons and line up with the rightward side jump.
	-.05,.42,.49,.07,-.43,-.52,-.13,.33,.56,.20,-.33,-.51,-.01,.45,.52,.12,-.42,-.51,-.03,-.35]
const gaps=[1.75,1.68,1.60,1.63,1.43,1.68,1.34,1.61,1.75,1.52,1.78,1.39,1.92,1.61,1.59,1.89,1.74,1.71,1.83,1.68,
	1.68,1.60,1.55,1.52,1.29,1.48,1.67,1.53,1.71,1.26,1.43,1.73,1.48,1.28,1.31,1.13,1.37,1.21,1.17,1.25,
	1.31,1.44,1.55,1.37,1.58,1.67,1.46,1.28,1.51,1.65,1.42,1.26,1.45,1.63,1.76,1.57,1.39,1.57,1.68,1.68,
	1.68,1.61,1.47,1.66,1.84,1.59,1.32,1.54,1.75,1.91,1.72,1.48,1.30,1.51,1.70,1.88,1.71,1.53,1.78,1.89,
	1.69,1.45,1.28,1.56,1.81,1.95,1.71,1.46,1.34,1.61,1.84,1.59,1.41,1.68,1.85,1.61,1.46,1.67,1.86,1.98]
// The same 16 corner samples serve every island. Keep the original order
// and floating point operations for both projection and hit testing.
const corners=[[1,1],[-1,1],[-1,-1],[1,-1]].flatMap(([sx,sz],quarter)=>
 Array.from({length:4},(_,i)=>{
  const angle=(quarter+i/3)*Math.PI/2
  return {sx,sz,cos:Math.cos(angle),sin:Math.sin(angle)}
 }))
function roundedOutline(pad){
	const halfWidth=pad.width/ 2,depth=pad.halfDepth
	const rx=halfWidth*.20,rz=depth*.35
	return corners.map(({sx,sz,cos,sin})=>({
		x:pad.x+sx*(halfWidth-rx)+cos*rx,
		z:pad.z+sz*(depth-rz)+sin*rz
	}))
}

let z=0
const route=lanes.map((x,index)=>{
	// Taper the physical landing face over ten jumps into orbit.
	const approach=index>MOON_INDEX&&index<=MOON_INDEX+3
	const depth=index===0?.215:index<=10?(375-10*index)/1000:approach?.27:index%5===0?.275:.245
	const pad={
		index,x,z:z+=index?gaps[index- 1]:0,
		width:index%5===0||index===MOON_INDEX+ 1?.78:.68,
		halfDepth:index===35?.245:depth
	}
	return pad
})

// Independent z origin. The first twenty gaps carry the short/long pairs
// from the side-view pilot into the belt, then bend around the inner rim.
const BELT_START=240,BELT_END=300
const beltLanes=[
 -.32,
	.12,.47,.13,-.36,-.54,-.13,.38,.52,.07,-.41,
 -.51,-.18,.28,.51,.22,-.25,-.55,-.20,.35,.50,
	.02,-.38,-.17,.42,.53,.18,-.43,-.50,-.04,.47,
	.14,-.49,-.13,.39,.11,-.42,-.52,.06,.51,.27,
 -.31,-.47,.01,.53,.24,-.32,-.54,-.22,.25,.50,
	.13,-.36,-.51,-.12,.32,.49,.22,-.13,-.49,-.33
]
const beltGaps=[
 1.61,1.36,1.54,2.03,1.96,1.43,1.29,1.99,2.08,1.83,
 1.41,1.72,2.03,1.58,1.33,1.89,2.01,1.54,1.34,1.58,
 1.74,1.72,1.32,1.97,1.48,1.41,1.84,1.51,2.06,1.77,
 1.32,1.88,1.33,1.98,1.42,1.90,1.53,2.01,1.60,1.40,
 1.95,1.45,1.67,2.08,1.86,1.87,1.43,1.37,1.79,1.74,
 1.42,1.68,1.92,1.54,1.35,1.48,1.72,1.62,1.51,1.47
]
// Sweep along the outer edge, straighten to cross the plane, then bank
// toward Titan. Give the crossing a broad, centred place to stop and listen.
const RING_START=400,RING_CROSS=420,RING_END=440
const ringLanes=[
 -.33,
 -.04,.29,.48,.40,.14,-.22,-.48,-.45,-.18,.20,
 .49,.32,-.09,-.48,-.37,.08,.44,.29,.10,0,
 -.15,-.42,-.47,-.11,.33,.51,.25,-.19,-.51,-.31,
 .11,.46,.37,.04,-.34,-.49,-.10,.24,.07,-.32
]
const ringGaps=[
 1.62,1.51,1.45,1.70,1.88,1.95,1.48,1.34,1.64,1.83,
 1.97,1.40,1.89,1.39,1.97,1.65,1.45,1.58,1.60,1.62,
 1.62,1.49,1.37,1.87,1.96,1.43,1.90,1.46,2.01,1.65,
 1.48,1.95,1.36,1.81,1.90,1.49,1.68,1.65,1.49,1.56
]
function makePath(xs,distances,viewpoint){
	let z=0
	return xs.map((x,index)=>{
		const rest=index%5===0,view=index===viewpoint
		const pad={index,x,z:z+=index?distances[index-1]:0,
			width:view?.95:rest?.82:.72,halfDepth:view?.30:rest?.275:index<=3?.27:.245}
		return pad
	})
}
const beltRoute=makePath(beltLanes,beltGaps)
const ringRoute=makePath(ringLanes,ringGaps,RING_CROSS-RING_START)
// Ten jumps to a phrase. Lateral bends and jump lengths are independent:
// the road can straighten at a vista without making each hold identical.
const tempos={
 coast:[1.62,1.56,1.44,1.55,1.81,1.83,1.61,1.45,1.54,1.62],
 swell:[1.52,1.35,1.49,1.82,1.98,1.89,1.57,1.39,1.62,1.79],
 rush:[1.91,1.48,1.84,1.37,1.72,1.43,1.87,2.02,1.51,1.62],
 drift:[1.53,1.81,1.68,1.46,1.38,1.60,1.82,1.70,1.55,1.56],
 crest:[1.83,1.43,1.95,1.37,1.91,1.63,1.52,1.59,1.62,1.61]
}
function crossing(names,waves,viewpoint){
 const gaps=names.flatMap(name=>tempos[name])
 const lanes=Array.from({length:gaps.length+1},(_,i)=>{
	if(i===0||i===gaps.length)return-.33
	const align=viewpoint==null?1:smooth(Math.abs(i-viewpoint)/4)
	const phase=(i/gaps.length)*waves*Math.PI*2
	return align*(.44*Math.sin(phase-.68)+.084*Math.sin(i*.37))
 })
 return makePath(lanes,gaps,viewpoint)
}
const OUTER_START=600,BOUNDARY=700,OUTER_END=780
const paths={
 [START_STAGE]:route,[BELT_START]:beltRoute,[RING_START]:ringRoute,
 [OUTER_START]:crossing(['coast','swell','rush','drift'],4,20),
 670:crossing(['drift','rush','swell','rush','crest','drift'],7,30),
 740:crossing(['coast','crest','swell','rush'],5,20),
 790:crossing(['drift','swell','coast','rush','swell','crest','drift'],7,60),
 900:crossing(['coast','swell','rush','drift'],5,20),
 950:crossing(['swell','crest','coast'],3,20)
}
const starts=Object.keys(paths).map(Number)
// Move a deck within a pair. The total distance and every other centre stay put.
const shifts={704:-.06,844:.10,922:-.04,934:.06,962:-.06,968:-.14,972:-.04}
for(const base of starts){
 for(const pad of paths[base]){
	const dz=shifts[base+pad.index]
	if(!dz)continue
	pad.z+=dz
 }
}
// Keep each vista and turn. Vary the spacing inside the approach.
const offset30={}
for(const base of starts){
 if(base<600)continue
 const path=paths[base]
 let sum=0,last=1.58,prev=1.58
 for(let i=1;i<path.length;i++){
  const p=path[i],n=base+i,old=p.z
  const beat=i%5,phrase=Math.floor(i/5)
  const pulse=Math.sin(n*2.43+phrase*.91),wave=Math.sin(n*.71+base)
  const motif=base===600?.19*wave:base===670?.21*Math.cos(i*1.63):base===740?.19*(beat%2?1:-1):base===790?.22*wave:base===900?.18*Math.sin(i*2.31):.13*wave
  const approach=i>path.length-4||beat===0
  const gap=clamp((base===950?1.51:1.59)+motif+.19*pulse+.085*Math.sin(n*3.17),1.22,2.04)
  let stride=clamp((approach?1.52+.12*wave:gap)+.125*Math.sin(i*.63+base),1.21,2.08)
  // Rest pairs are intentional. Separate the surrounding beats by at least 75 ms.
  if(i%8!==0&&Math.abs(stride-last)<.18){
   const dir=last<1.43?1:last>1.77?-1:Math.sin(n*1.74)>0?1:-1
   stride=last+dir*(.18+.12*Math.abs(pulse))
  }
  if(Math.abs(stride-last)<.12&&Math.abs(last-prev)<.12)stride=last+(last>1.58?-.24:.24)
  sum+=stride;prev=last;last=stride
  offset30[n]=sum-old
  p.z=sum
  p.width=Math.max(p.width,approach?.84:stride>1.78?.81:.72)
  p.halfDepth=Math.max(p.halfDepth,stride>1.78||approach?.29:.25)
 }
}
// Shift only the approach to 826. Existing rhythm markers carry old saves forward.
shifts[826]=.53
{
 const p=paths[790][826-790]
 p.z+=shifts[826]
}
const exits=starts.map(base=>base+paths[base].length-1)
const terrain=require('./terrain')
for(const base of starts)terrain.shape(base,paths[base],MIN_TRAVEL+400*(MAX_TRAVEL-MIN_TRAVEL)/CHARGE_MS,MIN_TRAVEL+550*(MAX_TRAVEL-MIN_TRAVEL)/CHARGE_MS)
const {shift:offset36,pilot}=require('./rhythm')(paths,terrain.height)
// Only final positions reach the renderer. Intermediate route edits do not
// need polygons and used to rebuild the same outline several times at boot.
for(const base of starts)for(const pad of paths[base])pad.outline=roundedOutline(pad)
const pathFor=game=>paths[game.base]||route
const baseFor=n=>starts.find(base=>n>=base&&n<base+paths[base].length)
const isExit=n=>exits.includes(n)
const nearTurn=n=>starts.some((base,i)=>n>=base-4&&n<=base+2||n>=exits[i]-(base===START_STAGE?3:4)&&n<=exits[i]+3)
const isFlight=n=>baseFor(n)!==undefined&&!isExit(n)
const isEntry=n=>starts.includes(n+1)
const shouldWarm=n=>starts.some(base=>n>=base-5&&n<base+paths[base].length)

// Follow physical travel, including short landings and overshoots. Clamping
// the last fraction keeps the sky at the same position when the view turns.
function flightLevel(z,base=START_STAGE){
	const path=paths[base]
	let lo=0,hi=path.length-1
	if(z<=path[0].z)return base
	if(z>=path[hi].z)return base+hi
	while(hi-lo>1){
		const mid=(lo+hi)>>1
		if(z<path[mid].z)hi=mid
		else lo=mid
	}
	return base+ lo+ (z-path[lo].z)/ (path[hi].z-path[lo].z)
}

function onPad(pad,x,z){
	const dx=Math.abs(x- pad.x),dz=Math.abs(z- pad.z)
	const width=pad.width/ 2,depth=pad.halfDepth
	const epsilon=1e-8
	if(dx>width+ epsilon||dz>depth+ epsilon)return false
	if(dx<=width*.8||dz<=depth*.65)return true
	const outline=pad.outline
	return outline.every((a,i)=>{
		const b=outline[(i+1)%outline.length]
		return(b.x-a.x)*(z-a.z)-(b.z-a.z)*(x-a.x)>=-epsilon
	})
}

function trial(base=START_STAGE){
	if(typeof base==='boolean')base=base?BELT_START:START_STAGE
	const start=paths[base][0]
	return{
		base,belt:base===BELT_START,n:0,x:start.x,z:start.z,time:0,phase:'ready',
		hold:null,jump:null,pressAt:-10,landed:-10,stars:0,combo:0,perfectHits:0,
		reward:null,loss:null
	}
}

function landingWindow(game){
	const target=pathFor(game)[game.n+ 1]
	if(!target)return null
	const scale=MAX_TRAVEL- MIN_TRAVEL
	const center=target.z- game.z
	return{
		lo:(center- target.halfDepth- MIN_TRAVEL)/ scale,
		hi:(center+ target.halfDepth- MIN_TRAVEL)/ scale,
		center:(center- MIN_TRAVEL)/ scale
	}
}

function begin(game){
	if(game.phase!=='ready'||game.hold!==null)return false
	game.hold=0
	game.pressAt=game.time
	return true
}

function charge(game,ms){
	if(game.hold!==null)game.hold=clamp(ms/ CHARGE_MS)
}

function compression(game){
	if(game.hold!==null){
		return.12*smooth((game.time- game.pressAt)/ .075)+ .23*game.hold**.72
	}
	if(game.phase==='air'&&game.jump.age<.16){
		const ease=smooth(game.jump.age/ .16)
		return game.jump.pressCompression*(1- ease)- Math.sin(Math.PI*ease)*.105
	}
	if(game.phase==='ready'||game.phase==='won'){
		return (game.base===START_STAGE&&game.n>MOON_INDEX&&game.n<60?.115:.22)*spring(game.time-game.landed,game.reward?.perfect)
	}
	return 0
}

function laneX(jump,z){
	// Charge controls distance; heading follows the current target.
	const t=smooth((z- jump.z)/ (jump.targetZ- jump.z)*1.23)
	return jump.x+ (jump.targetX- jump.x)*t
}

function landingAim(game,power){
 const target=pathFor(game)[game.n+1]
 const distance=MIN_TRAVEL+(MAX_TRAVEL-MIN_TRAVEL)*power
 const endZ=game.z+distance
 return {target,endZ,perfect:Math.abs(endZ-target.z)<=.09}
}
function fallsShort(game,ms){
 const {target,endZ}=landingAim(game,clamp(ms/CHARGE_MS))
 return endZ<target.z&&!onPad(target,laneX({x:game.x,z:game.z,targetX:target.x,targetZ:target.z},endZ),endZ)
}
function release(game,ms,travelMs=ms){
	if(game.hold===null||game.phase!=='ready')return false
	const pressed=compression(game)
	game.hold=null
	if(ms<MIN_PRESS_MS)return false
 const power=clamp(travelMs/ CHARGE_MS)
	const {target,endZ,perfect}=landingAim(game,power)
	const jump={
		age:0,duration:.72+ .24*power,power,
		x:game.x,z:game.z,endZ,targetX:target.x,targetZ:target.z,
		pressCompression:pressed
	}
	jump.touchdown={x:laneX(jump,endZ),z:endZ}
	jump.ok=onPad(target,jump.touchdown.x,jump.touchdown.z)
	jump.perfect=jump.ok&&perfect
	game.jump=jump
	game.reward=null
	game.phase='air'
	return true
}

// Widen the view gradually through the first bends. The same scale follows
// the camera in flight and at rest, even on the near edge of a deep pad.
function lateralScale(base,z){
	if(base!==START_STAGE||z<=0||z>=route[20].z)return.67
	const enter=smooth(z/route[3].z)
	const leave=smooth((z-route[12].z)/(route[20].z-route[12].z))
	return.67-.065*enter*(1-leave)
}
function pose(game,age=game.jump?.age){
	if(!game.jump||(game.phase!=='air'&&game.phase!=='lost')){
		return{x:game.x,z:game.z,lateralScale:lateralScale(game.base,game.z),lift:0,thrust:0,lean:0}
	}
	const jump=game.jump
	const t=clamp(age/ jump.duration)
 if(jump.nodes)return require('./relay').pose(jump,t)
	// For an ice glide the last few frames travel along the actual pad.
 const ice=jump.glide==='ice'&&!jump.step&&jump.ok
 const flight=ice?Math.min(1,t/.91):t
 const skate=ice?clamp((t-.91)/.09):0
 const progress=jump.glide?.65*t+.35*smooth(t):smooth(t)
	const fall=clamp((age- jump.duration)/ .29)
	// A miss drops below the same point the shoes reached at touchdown.
	let z=t===1?jump.touchdown.z:jump.z+ (jump.endZ- jump.z)*progress
 if(ice&&t<1){
  const edge=jump.endZ-.13
  z=t<.91?jump.z+(edge-jump.z)*(.72*flight+.28*smooth(flight)):
   edge+(jump.endZ-edge)*(1-(1-skate)**2)
 }
	const x=t===1?jump.touchdown.x:laneX(jump,z)-((jump.bend||0)*Math.sin(t*Math.PI)**2)
 // Keep traversal and touchdown unchanged. Cut the jets before the apex.
 const arch=jump.bend&&!jump.step?.94:jump.float?(jump.perfect?1.24:1.08):
  jump.glide==='ice'? .696:jump.step===4?1.68:jump.spring?(jump.step===2?1.44:1.58):jump.step?1.38:
  jump.moon ? .71+.17*jump.power+(jump.moon===2?1.65:.89) :
  1.13+.17*(jump.power-.5)
 const lunar=jump.float&&game.base===START_STAGE
 const pulse=clamp(flight/(lunar?.29:.43))
 const rise=flight>=1?0:Math.sin(flight*Math.PI)
 const lift=lunar?rise+.48*rise*(1-rise):rise
 return{
  skate,jet:4*pulse*(1-pulse),
  x,z,lateralScale:lateralScale(game.base,z),lift:lift*arch- fall**2*1.23,
		thrust:Math.sin(t*Math.PI)**.6,lean:(jump.targetX- jump.x)*Math.sin(t*Math.PI)
	}
}

function tick(game,dt){
	game.time+=dt
	if(game.phase!=='air')return
	const jump=game.jump
	jump.age+=dt
	// Fixed-rate steps can sum to a few ulps below the four-second shot.
	if(jump.thread&&Math.abs(jump.age-jump.duration)<1e-9)jump.age=jump.duration
	if(jump.age<jump.duration)return
	if(!jump.ok){
		if(jump.age<jump.duration+ .29)return
		game.phase='lost'
		game.loss=jump.endZ<jump.targetZ?'跃迁距离不足':'越过了踏板'
		return
	}

	const landing=jump.touchdown
	game.n+=jump.step||1
	game.x=landing.x
	game.z=landing.z
	game.landed=game.time
	game.combo++
	game.stars+=jump.perfect?3:1
	if(jump.perfect)game.perfectHits++
	game.reward={perfect:jump.perfect,milestone:game.n%5===0}
 if(jump.move)game.reward.move=jump.move
	game.phase=game.n===pathFor(game).length-1?'won':'ready'
	game.skid=jump.glide==='ice'&&!jump.step?Math.sign(jump.targetX-jump.x):0
 game.jump=null
}

function orbitIntro(g){
 return g.n>=100&&g.n<103&&!g.daily&&!g.sprint&&!g.tour
}
module.exports={offset30,offset36,pilot,landingAim,fallsShort,orbitIntro,shifts,START_STAGE,MOON_STAGE,END_STAGE,MOON_INDEX,MAX_STAGE,CHARGE_MS,MIN_PRESS_MS,route,trial,begin,charge,release,tick,
	BELT_START,BELT_END,beltRoute,RING_START,RING_CROSS,RING_END,ringRoute,pathFor,baseFor,isExit,isFlight,isEntry,shouldWarm,
	OUTER_START,BOUNDARY,OUTER_END,nearTurn,
	landingWindow,pose,clamp,smooth,onPad,compression,flightLevel,roundedOutline}
