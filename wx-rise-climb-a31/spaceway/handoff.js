const{trial,pathFor,START_STAGE,RING_START,pose,clamp,smooth}=require('./model')
const{makeRenderer,project}=require('./render')
const{earthPlacement}=require('../sky')

const mix=(a,b,t)=>a+ (b- a)*t
const blendPoint=(a,b,t)=>({x:mix(a.x,b.x,t),y:mix(a.y,b.y,t)})

module.exports=function makeHandoff(ctx,screen,side,orbit,images,createLayer){
	const{W,H,dpr}=screen
	const layer=createLayer(Math.round(W*dpr),Math.round(H*dpr))
	const layerCtx=layer.getContext('2d')
	const terrain=makeRenderer(layerCtx,screen,images)
	const drawOldSky=side.makeTurnSky(layerCtx)
	const next=trial()
	const entries={[START_STAGE]:next}
	const stripCount=Math.ceil(W/ 35)

	function paint(alpha,draw){
		if(alpha<.001)return
		ctx.save()
		ctx.globalAlpha=alpha
		draw()
		ctx.restore()
	}

	function drawAlignedSky(sourceHorizon,horizon){
		const xRatio=W/ layer.width
		for(let index=0;index<stripCount;index++){
			const start=Math.round(layer.width*index/ stripCount)
			const end=Math.round(layer.width*(index+ 1)/ stripCount)
			const width=end- start
			const left=start*xRatio
			const right=end*xRatio
			const sourceLeft=clamp(sourceHorizon(left),1,H- 1)
			const sourceRight=clamp(sourceHorizon(right),1,H- 1)
			const rimLeft=clamp(horizon(left),1,H- 1)
			const rimRight=clamp(horizon(right),1,H- 1)
			const sourceMid=(sourceLeft+ sourceRight)/ 2
			const rimMid=(rimLeft+ rimRight)/ 2
			for(const above of[true,false]){
				const scaleY=above?rimMid/ sourceMid:(H- rimMid)/ (H- sourceMid)
				const shear=((rimRight- rimLeft)- (sourceRight- sourceLeft)*scaleY)/ (right- left)
				const offset=rimLeft- sourceLeft*scaleY- shear*left
				const overlap=.7/ dpr
				const edge=above?0:H
				ctx.save()
				ctx.beginPath()
				ctx.moveTo(left,edge)
				ctx.lineTo(right,edge)
				ctx.lineTo(right,rimRight+ (above?overlap:-overlap))
				ctx.lineTo(left,rimLeft+ (above?overlap:-overlap))
				ctx.closePath()
				ctx.clip()
				ctx.transform(1,shear,0,scaleY,0,offset)
				ctx.drawImage(layer,start,0,width,layer.height,left,-2,right- left,H+ 4)
				ctx.restore()
			}
		}
	}

	function drawSky(game,camera,t,turn){
		const earth=earthPlacement(side.skyLevel(game),W,H)
		const rim=earth.r+ 4*W/ 390
		const oldHorizon=x=>earth.y- Math.sqrt(Math.max(0,rim*rim- (x- earth.x)**2))
		const newHorizon=terrain.departureHorizon(next,camera)
		const horizon=x=>mix(oldHorizon(x),newHorizon(x),turn)
		// Align the two painted rims before blending. Both skies follow one arc.
		const reveal=smooth((t- .09)/ .75)
		ctx.setTransform(dpr,0,0,dpr,0,0)
		ctx.fillStyle='#061426'
		ctx.fillRect(0,0,W,H)
		if(reveal<1){
			drawOldSky(game,1- smooth((t- .08)/ .45))
			drawAlignedSky(oldHorizon,horizon)
		}
		if(reveal>0){
			terrain.drawTurnSky(next,camera)
			paint(reveal,()=>drawAlignedSky(newHorizon,horizon))
		}
	}

	function drawMist(actor,t,foreground){
		const strength=smooth((t- .14)/ .16)*(1- smooth((t- .48)/ .28))
		const sweep=smooth((t- .14)/ .64)
		paint(strength*(foreground?.19:.34),()=>{
			// A thin atmospheric veil drifts down past the character during the turn.
			const baseY=actor.y+ H*(-.115+ sweep*.18)
			const wisps=[
				[-.14,-.031,.36,.047,-.07],[.16,-.016,.35,.022,.12],
				[.39,.003,.28,.039,.07],[.66,-.009,.40,.021,-.15],
				[.87,.024,.24,.026,.13],[1.12,.03,.36,.044,-.09]
			]
			for(const[i,[x,y,width,height,angle]]of wisps.entries()){
				ctx.save()
				ctx.translate(W*(x-.13*sweep),baseY+ H*y)
				ctx.rotate(angle)
				ctx.scale(W*width,H*height)
				const haze=ctx.createRadialGradient(0,0,0,0,0,1)
				haze.addColorStop(0,i===0?'#ffeacda9':'#d8f3ffab')
				haze.addColorStop(.45,'#cbeeff63')
				haze.addColorStop(1,'#b4e6ff00')
				ctx.fillStyle=haze
				ctx.fillRect(-1,-1,2,2)
				ctx.restore()
			}
		})
	}

	function drawHandoff(game,time){
		const t=clamp(game.jump.age/ game.jump.t)
		if(t<=.04){
			side.draw(game,'',time)
			return
		}
		const turn=smooth((t- .04)/ .96)
		const base=game.n+1
		if(!entries[base])entries[base]=trial(base)
		const scene=entries[base],deep=base!==START_STAGE
		const entryPad=pathFor(scene)[0]
		scene.time=game.time
		const rise=Math.sin(t*Math.PI)
		const camera={
			x:entryPad.x,
			z:-1.15*(1- turn),
			lift:.5*rise,
			lean:-.25*rise,
			thrust:.37*rise*turn
		}
		if(base>=RING_START){
			// Both cameras sample the same celestial scene during the turn.
			camera.level=mix(side.skyLevel(game),base,turn)
			orbit.drawTurnSky(scene,camera,game)
		}else if(scene.belt){
			ctx.setTransform(dpr,0,0,dpr,0,0)
			drawOldSky(game,1)
			ctx.drawImage(layer,0,0,W,H)
			terrain.drawTurnSky(scene,camera)
			paint(smooth((t-.05)/.8),()=>ctx.drawImage(layer,0,0,W,H))
		}else drawSky(game,camera,t,turn)
		const sideScene=side.drawTurnRoute(game,time)
		orbit.drawTurnFuture(scene,camera,t)
		const back=orbit.heroStand(camera)
		const actor=blendPoint(sideScene.actor,back,turn)
		actor.w=mix(W*.245,back.w,turn)
		if(!deep)drawMist(actor,t,false)
		const landing=project(entryPad.x,entryPad.z,camera,W,H)
		const pad=blendPoint(sideScene.target,landing,turn)
		if(deep)pad.stage=base
		pad.w=mix(sideScene.target.w,W*.67*entryPad.width*landing.size,turn)
		const padTurn=smooth((t- .18)/ .67)
		if(deep){
			if(t<.25)side.drawTurnPad(time,pad,sideScene.scale)
			else{
				pad.depth=.23+.77*smooth((t-.25)/.58)
				pad.arrival=smooth((t-.57)/.19)
				orbit.drawTurnPad(scene,camera,pad)
			}
		}else{
			paint(1- padTurn,()=>side.drawTurnPad(time,pad,sideScene.scale))
			paint(padTurn,()=>orbit.drawTurnPad(scene,camera,pad))
		}

		// Every costume angle uses the same foot position during the camera move.
		const profileIn=smooth((t- .20)/ .13)
		const rearIn=smooth((t- .53)/ .19)
		paint(1- profileIn,()=>side.drawTurnHero(game,time,sideScene,actor,1- profileIn*.26))
		paint(profileIn*(1- rearIn),()=>orbit.drawHero(scene,camera,actor,true))
		paint(rearIn,()=>orbit.drawHero(scene,camera,actor))
		if(!deep)drawMist(actor,t,true)
		if(deep){
			const y=mix(screen.safe+58,Math.max(40,screen.safe+14)+15,smooth((t-.32)/.4))
			if(t<.52)side.drawHUD(game,y)
			else orbit.drawHUD(scene,game,y)
		}else{
			paint(1- smooth((t- .47)/ .23),()=>side.drawHUD(game))
			paint(smooth((t- .56)/ .28),()=>orbit.drawHUD(scene,game))
		}
	}

	function drawExit(game,time,scene){
		const t=clamp(game.jump.age/game.jump.t)
		const pass=game.jump.pass,course=require('./flights')(game.n)
		const rear=course?.approach(game)
		const age=pass?t*pass.total:game.jump.age
		const turn=pass||rear?smooth(age/.22):smooth(t/.78)
		const camera=pose(scene)
		const standing=orbit.heroStand(camera)
		const view=side.drawTurnDeparture(rear&&!pass?{...game,phase:'ready'}:game,time)
		if(scene.belt&&turn<1){
			terrain.drawTurnSky(scene,camera)
			paint(1-turn,()=>ctx.drawImage(layer,0,0,W,H))
		}
		const press=game.jump.squeeze*(1-smooth(t/.19))
		const drop=press*W*.095
		const path=pathFor(scene)
		const last=path[path.length-1]
		// Both misses and hits leave the same full-sized island.
		if(rear){
			paint(1-smooth(age/.26),()=>{
				ctx.translate(0,drop)
				orbit.drawPad(last,camera,scene,null,game)
			})
			paint(1-smooth(age/.19),()=>side.drawOrbitStar(time,view.target,view.scale))
			course.draw(ctx,screen,game,time,side,orbit,scene,camera,standing,view)
			side.drawHUD(game)
			return
		}
		const start=project(last.x,last.z,camera,W,H)
		const pad=blendPoint(start,view.here,turn)
		pad.stage=game.n
		pad.y+=drop
		pad.w=mix(W*.67*last.width*start.size,view.here.w,turn)
		pad.depth=1-.78*smooth((t-.09)/.55)
		if(pass){
			paint(1-smooth(age/.26),()=>orbit.drawExitPad(scene,camera,pad))
			paint(.58*smooth((age-pass.end)/.53),()=>side.drawTurnPad(time,pad,view.scale,true))
			paint(1-smooth(age/.19)+smooth((age-pass.end+.12)/.32),()=>side.drawTurnPad(time,view.target,view.scale))
			course.draw(ctx,screen,game,time,side,orbit,scene,camera,standing,view)
			side.drawHUD(game)
			return
		}
		if(t<.64)orbit.drawExitPad(scene,camera,pad)
		else paint(1-.42*smooth((t-.64)/.36),()=>side.drawTurnPad(time,pad,view.scale,true))
		side.drawTurnPad(time,view.target,view.scale)

		// Keep one silhouette and a single anchor under the shoes as the
		// sprout turns right. The side trajectory takes over before descent.
		const foot=blendPoint(standing,view.actor,turn)
		foot.y+=drop- H*.096*Math.sin(Math.PI*t)*(1-turn)
		foot.w=mix(standing.w,view.scale*85,turn)
		if(t<.21)orbit.drawHero(scene,camera,foot,false,press)
		else if(t<.50){
			ctx.save()
			ctx.translate(foot.x*2,0)
			ctx.scale(-1,1)
			orbit.drawHero(scene,camera,foot,true,0)
			ctx.restore()
		}else side.drawTurnHero(game,time,view,foot,1)
		// Move the count once instead of crossfading two labels at different heights.
		const stageY=mix(Math.max(40,screen.safe+14)+15,screen.safe+58,smooth((t-.39)/.42))
		if(t<.6)orbit.drawHUD(scene,game,stageY)
		else side.drawHUD(game,stageY)
	}

	return{drawHandoff,drawExit}
}
