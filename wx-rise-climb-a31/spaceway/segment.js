const rail=require('../rail')
const relay=require('./relay')
const moon=require('../moon')
const orbit=require('./model')
const main=require('../model')
const{route:mainRoute,visits,scenes}=require('../route')

const inFlightSegment=game=>orbit.isFlight(game.n)
const turning=game=>orbit.isEntry(game.n)&&game.phase==='air'&&game.jump?.ok
const leaving=game=>orbit.isExit(game.n)&&game.phase==='air'
const atFlightExit=game=>orbit.isExit(game.n)&&game.phase==='ready'

function sceneFor(game){
	const base=orbit.baseFor(game.n),index=game.n-base
	if(game.spaceway?.n!==index||game.spaceway.base!==base){
		const scene=orbit.trial(base)
		const pad=orbit.pathFor(scene)[index]
		const resumed=game.spaceResume
		scene.n=index
		scene.landed=game.landed
		scene.x=pad.x
		scene.z=pad.z
		if(resumed?.n===game.n&&orbit.onPad(pad,resumed.x,resumed.z)){
			scene.x=resumed.x
			scene.z=resumed.z
		}
		game.spaceway=scene
	}
	game.spaceway.time=game.time
	return game.spaceway
}

function begin(game){
	if(!inFlightSegment(game))return main.begin(game)
	game.moonChoice=0;game.remote=false;game.relayAim=false;game.footTap=null;game.lightTap=null
 if(!main.begin(game))return false
 game.lockBuzz=false;game.railRetryAt=undefined
	game.guideActive=!!moon.kind(game)||orbit.orbitIntro(game)||game.n<30||game.guideCharges>0
	return orbit.begin(sceneFor(game))
}

function charge(game,ms,sfx){
	if(!inFlightSegment(game))return main.charge(game,ms,sfx)
	const scene=sceneFor(game)
	orbit.charge(scene,ms)
	game.hold=scene.hold
 if(game.hold===null||game.lockBuzz||game.lightTap?.moved)return
 const gate=game.relayAim?relay.maxAt:rail.lockAt(game,scene)
 if(gate!==null&&ms>=gate){
  game.lockBuzz=true
  sfx?.('star',1.17,.48,'light')
 }
}

function release(game,ms,sfx){
	if(!inFlightSegment(game)){
		const exiting=atFlightExit(game)
		const squeeze=exiting?orbit.compression(game):0
		main.release(game,ms,sfx)
		if(game.n===499&&game.phase==='air'&&game.jump.ok&&!game.tour&&!game.sprint&&!game.daily)
			game.jump.tilt=0
		if(exiting&&game.phase==='air'){
			game.jump.squeeze=squeeze
			require('./flights')(game.n)?.launch(game)
		}
  if(game.phase==='air'&&!exiting&&!turning(game))require('../aerial').launch(game,game.jump,cruise(game))
		return
	}
	if(game.phase!=='ready'||game.hold===null)return
	const scene=sceneFor(game)
 if(game.lightTap?.gap&&(game.lightTap.moved||orbit.fallsShort(scene,ms))){cancel(game);return}
 const gate=rail.lockAt(game,scene)
 if(gate!==null&&!(game.lightTap?.wave&&ms<=200)&&(ms<gate||game.lightTap?.moved)){
  cancel(game)
  if(ms<gate)game.railRetryAt=game.time
  return
 }
 const hop=rail.rebound(game,ms,scene)
 if(hop===false){cancel(game);return}
 const wave=game.lightTap?.wave&&ms<=200
 if(wave&&game.lightTap.label)game.remote=true
 if(!wave&&game.lightTap?.wave&&orbit.fallsShort(scene,rail.travel(game,scene,ms))){cancel(game);return}
 if(wave||game.beam&&game.remote){
  if(!game.remote||game.lightTap?.moved){cancel(game);return}
  ms=rail.aim(game,scene).center*orbit.CHARGE_MS
 }
 if(hop){
  game.remote=true
  ms=rail.aim(game,scene).center*orbit.CHARGE_MS
 }
 orbit.charge(scene,ms)
 game.hold=null
	if(!orbit.release(scene,ms,rail.travel(game,scene,ms))){
  game.lightTap=null
		game.guideActive=false
		return
	}
	if(game.relayAim&&relay.enabled(game))relay.launch(game,scene,orbit.pathFor(scene),ms)
 else rail.launch(game,scene)
 game.moonChoice=0
 if(wave)scene.jump.perfect=game.lightTap.perfect
 if(game.n===695&&game.lightTap&&!game.lightTap.moved&&!game.remote)scene.jump.light=true
 game.lightTap=null
 if(game.beam&&scene.jump.step===4)Object.assign(scene.jump,{bend:.42,pressCompression:.34})
 if(hop)Object.assign(scene.jump,{spring:true,perfect:hop.perfect,pressCompression:.36})
 if(!game.daily&&!game.tour&&!game.sprint&&scene.jump.ok){
  const j=scene.jump,n=game.n
  if(n>=120&&n<160&&!moon.kind(game)){j.float=true;j.duration+=j.perfect?.09:.055}
  if(n>=400&&n<440&&game.perfect>=2&&j.perfect){j.glide='ice';j.duration*=Math.max(.78,.91-.025*game.perfect)}
  if(n===orbit.RING_CROSS-1&&!j.step)require('./saturn').launch(j)
  if(n>=240&&n<300&&!j.step)j.duration*=j.perfect?.86:.96
  if(n>=600&&n<640&&!j.step){j.float=true;j.duration*=1.05}
  if(n>=950&&n<980&&!j.step)j.duration*=.9
  if(n>=700&&n<730){
   const pull=Math.max(0,1-Math.abs(n-722)/22)
   j.bend=.24*pull;j.duration*=1-.12*pull
   if(n===722&&j.step){j.glide='gravity';j.bend=.46;j.duration=1.19}
  }
  if(n>=740&&n<860&&j.step){j.glide='stars';if(!j.nodes)j.duration*=.91}
 }
 if(moon.kind(game))moon.launch(game,scene.jump,orbit.landingWindow(scene))
	if(game.n>=30&&game.guideActive&&!orbit.orbitIntro(game)&&!moon.kind(game))game.guideCharges=Math.max(0,game.guideCharges- 1)
	game.taps++
	game.reward=null
	game.phase='air'
	game.departed=game.time
 require('../aerial').launch(game,scene.jump,cruise(game))
	const power=scene.jump.power
	sfx('space-snap',scene.jump.moon?1.23:.93+ .17*power,scene.jump.step||scene.jump.moon?.8:.48+.12*power)
}

// Cruise on the middle of a stretch. Leave approaches and camera turns alone.
function cruise(g){
 if(g.phase!=='air'||g.daily||g.tour||g.sprint||g.combo<3||g.n<205||g.n>=970)return 1
 const n=g.n
 if(orbit.isEntry(n)||orbit.isExit(n)||n>=400&&n<440||n>=700&&n<=730||g.spaceway?.jump?.step&&inFlightSegment(g))return 1
 for(let k=n;k<=n+3;k++)if(visits[k]||scenes[k])return 1
 if(n>=300&&n<400)return 1.32
 if(n>=500&&n<580)return 1.08+.16*(.5+.5*Math.sin(n*.94))
 return 1.13+.19*Math.min(1,(g.combo-2)/4)*(.5+.5*Math.sin(n*.49))
}
function tick(game,dt,sfx){
	if(game.phase==='air'&&game.jump?.tilt!=null){
		main.tick(game,dt,sfx,require('./uranus').rate(game,dt,sfx))
		return
	}
	if(game.phase==='air'&&game.jump?.pass){
		main.tick(game,dt,sfx,require('./flyby').rate(game.jump,dt,sfx))
		return
	}
	if(!inFlightSegment(game)||game.phase!=='air'){
		main.tick(game,dt,sfx,turning(game)?.68:cruise(game))
		return
	}
	const scene=sceneFor(game)
	const {glide,bend,nodes,light}=scene.jump
 const leap=scene.jump?.step
 const moonJump=scene.jump?.moon
 const {thread,age}=scene.jump
 if(thread)require('./saturn').tick(scene.jump,dt,sfx)
 const speed=cruise(game)
 if(speed>1&&scene.jump.ok)scene.jump.age+=dt*(speed-1)
 if(scene.jump.nodes){
  const j=scene.jump,b=Math.floor((j.age+dt)/.72)
  if(b>Math.floor(j.age/.72)&&b<j.nodes.length-1)sfx('star',.92+b*.13,.49)
 }
 orbit.tick(scene,dt)
	game.time+=dt
 // The cinematic runs on the visual clock. Keep the original landing
 // tick for timed pads and the player's recorded route time.
 if(thread&&age>=thread.duration)require('../magic').pausePads(game,dt)
 else game.elapsed+=dt
	if(scene.phase==='air')return
	if(scene.phase==='lost'){
		game.loss=scene.loss
		main.miss(game)
		sfx(scene.jump.endZ<scene.jump.targetZ?'short':'over',1,.8,'medium')
		return
	}
 if(nodes||leap&&rail.changed(game.n,leap))game.relays[game.n]=leap
 if(leap){game.flights.push(game.n);game.n+=leap-1}
 game.jump={leap,end:mainRoute[game.n+ 1].x,perfect:scene.reward.perfect}
	main.land(game,(cue,speed,level,vibration)=>{
		if(cue==='land'||cue==='star'||cue==='perfect'){
			const tone=glide==='stars'?1.08:bend?.90:1
   const gain=scene.base>=950?.8:glide==='stars'?.86:1
   sfx('land',Math.min(1.55,(cue==='perfect'?1.06*speed:.95)*tone),(leap||moonJump||game.perfect%5===0?.84:.59)*gain,vibration)
		}else sfx(cue,speed,level,vibration)
	})
	rail.finish(game,leap,!!nodes,light)
 scene.bounce=!!rail.spring(game)
 if(moonJump)game.reward.moon=moonJump
}

function cancel(game){
 game.footTap=null
 game.lightTap=null
	if(game.hold===null)return
	game.hold=null
	game.moonChoice=0;game.remote=false;game.relayAim=false
	game.guideActive=false
	if(game.spaceway)game.spaceway.hold=null
}

module.exports={inFlightSegment,turning,leaving,atFlightExit,sceneFor,begin,charge,release,tick,cancel}
