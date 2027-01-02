const{START_STAGE,MAX_STAGE,MOON_INDEX,route,pose,smooth,clamp,onPad,compression,flightLevel}=require('./model')
const{padColors}=require('../sprites')
const art=require('./art')
const{pathFor,RING_START,OUTER_START}=require('./model')
const mainRoute=require('../route').route
const drawIsland=require('./island')

const assetFiles={
	earth:'earth-departure.jpg',
	cruise:'lunar-cruise.jpg',
	moon:'moon-approach.jpg',
	ridge:'moon-ridge.jpg',
	lander:'moon-landing-site.jpg',
	hero:'sprout-back.png',
	heroTurning:'sprout-three-quarter.png'
}

function project(worldX,worldZ,camera,width,height,elevation=camera.floor||0){
	const depth=worldZ- camera.z
	const gentleDepth=depth*(1- .34*Math.exp(-((depth/ .63)**2)))
	const size=1.6/ (1.6+ Math.max(-.68,gentleDepth))
	return{
		x:width*(.5+ (worldX- camera.x*.72)*(camera.lateralScale??.67)*size+(camera.frameX||0)*Math.min(1,size)),
		y:height*(.239+ .511*size-elevation*Math.min(1,size)),
		size
	}
}

function projectedPad(node,camera,W,H,drop=0){
	return node.outline.map(point=>{
		const{x,y}=project(point.x,point.z,camera,W,H,camera.deck?.(node.index))
		return{x,y:y+drop}
	})
}

function foregroundPad(game,camera){
	if(!game.jump||game.jump.ok||camera.lift>=0)return null
	const target=pathFor(game)[game.n+ 1]
	// A platform in front of a falling character must occlude it.
	return target&&camera.z>target.z?target:null
}

function makeRenderer(ctx,screen,images){
	const{W,H,dpr,safe,bottom}=screen
	const mid=W/ 2
	const{box,oval,line,label,star:starSpark}=art(ctx)
 const decks=require('../decks')(ctx)
 const maps=require('./star-maps')(ctx,screen)
 const aerial=require('../aerial'),turn=aerial.lunar(ctx)
 const moon=require('../moon'),lunar=moon.view(ctx,W,H)
	const voyage=require('./voyage')(ctx,W,H,images)
	const beltSky=require('./belt-sky')(ctx,W,H,images)
	const rings=require('./ring-sky')(ctx,W,H,images,bottom)
	const outer=require('./outer-sky')(ctx,W,H,images)
	const home=require('./home-sky')(ctx,screen,outer)
	const light=require('../starlight')(ctx,screen)
	const touchDown=require('../landing').make(ctx,W,H)
	const travel=require('../travel-art')(ctx)
	const restart={x:mid- 102,y:H*.57,w:204,h:47}
	const compact=W<365
	const hud=Math.max(40,safe+ 14)
	const topBar=require('../flight-hud')(ctx,screen,light)
	const streaks=Array.from({length:21},(_,i)=>({
		angle:i*2.399,seed:(i*.3819)%1,speed:.29+ (i%4)*.11
	}))
	const stars=Array.from({length:38},(_,i)=>({
		x:(i*.3819)%1,y:((13+ i*.618)%1)*.76,r:.6+ (i%4)*.26
	}))

	function gradient(y0,y1,colors){
		const fill=ctx.createLinearGradient(0,y0,0,y1)
		colors.forEach((color,i)=>fill.addColorStop(i/ (colors.length- 1),color))
		return fill
	}

	function landscapeRect(image,zoom,pan,anchorX=.5,anchorY=.31){
		const scale=Math.max(W/ image.width,H/ image.height)*zoom
		const w=image.width*scale
		const h=image.height*scale
		return{x:(W- w)*(anchorX+ pan*.14),y:(H- h)*anchorY,w,h}
	}

	function landscape(image,alpha,zoom,pan,anchorX,anchorY){
		if(!image?.width||!image.height||alpha<=0)return
		const{x,y,w,h}=landscapeRect(image,zoom,pan,anchorX,anchorY)
		ctx.globalAlpha=alpha
		ctx.drawImage(image,x,y,w,h)
		ctx.globalAlpha=1
	}

	const backgroundDrift=(game,camera)=>Math.sin(game.time*.22)*.08- camera.x*.49

	function departureHorizon(game,camera){
		const image=images.earth?.width?images.earth:{width:843,height:1672}
		const rect=landscapeRect(image,1.18,backgroundDrift(game,camera))
		return x=>{
			// Position of the bright atmospheric rim in earth-departure.jpg.
			const u=clamp((x- rect.x)/ rect.w)
			return rect.y+ rect.h*(.470+ .012*u+ .114*u*u)
		}
	}

	function drawBackground(game,camera,shared){
		if(game.base>=OUTER_START){
			const exit=game.n===pathFor(game).length-1
			const level=camera.level??(exit?game.base+game.n:flightLevel(camera.z,game.base))
			if(level>=780)return home(level,game.time,camera,shared)
			return outer(level,game.time,camera,1,shared&&!(level>617&&level<651)&&require('../journey').active(shared))
		}
		if(game.base===RING_START){
			const level=camera.level??flightLevel(camera.z,RING_START)
			return rings(level,game.time,camera,1,game)
		}
		if(game.belt)return beltSky(camera,game.time)
		const z=camera.z
		const intoSpace=smooth((z- route[3].z)/ (route[9].z- route[3].z))
		const approach=clamp((z- route[12].z)/ (route[15].z- route[12].z))
		const moonClose=smooth((approach- .27)/ .73)
		const orbitFade=1- smooth(approach/ .61)
		const drift=backgroundDrift(game,camera)
		ctx.fillStyle=gradient(0,H,['#03081e','#132953','#19345e'])
		ctx.fillRect(0,0,W,H)
		if(approach===0)landscape(images.earth,1,1.18-.16*intoSpace,drift)
		landscape(images.cruise,intoSpace*orbitFade,1.045+.16*smooth(z/route[15].z),drift,.34,.04)
		const onMoon=smooth((z- route[MOON_INDEX].z)/ 11)
		const ridges=smooth((z- route[25].z)/ (route[28].z- route[25].z))
		const base=smooth((z- route[32].z)/ (route[35].z- route[32].z))
		const level=flightLevel(z)
		const departure=smooth((level- 140)/ 15)
		const zoom=1.03+ .105*smooth((z- route[34].z)/ 12)+ .59*departure
		if(level>140){
			const rect=level<174&&images.lander?.width&&images.lander.height
				?landscapeRect(images.lander,zoom,drift,.62-.205*departure):null
			voyage(level,game.time,rect)
		}else{
			if(ridges<1)landscape(images.moon,moonClose,1.03+ .10*smooth((z- route[15].z)/ 10)+ .05*onMoon,drift,.29)
			if(base<1)landscape(images.ridge,ridges,1.06+ .09*smooth((z- route[26].z)/ 12),drift,.34)
			landscape(images.lander,base,zoom,drift,.62)
		}
		if(onMoon>0&&departure<1){
			const shade=ctx.createLinearGradient(0,H*.31,0,H*.86)
			shade.addColorStop(0,'#0b193100')
			shade.addColorStop(.55,'#0b193123')
			shade.addColorStop(1,'#0b193100')
			ctx.globalAlpha=onMoon*(1-departure)
			ctx.fillStyle=shade
			ctx.fillRect(0,H*.31,W,H*.55)
			ctx.globalAlpha=1
		}
		if(departure<1){
			ctx.globalAlpha=1-departure
			ctx.fillStyle=gradient(0,H*.27,['#050e2f77','#050e2f00'])
			ctx.fillRect(0,0,W,H*.27)
			for(const[i,star]of stars.entries()){
				const opacity=(.4+ Math.sin(game.time*2.15+ i*2.4)*.4)*(1- moonClose*.9)
				ctx.globalAlpha=opacity*(1-departure)
				oval(W*star.x,H*star.y,star.r,star.r,'#cde8ff')
			}
			ctx.globalAlpha=1
		}
  const {mark,shown}=require('../celestial')
  if(level<112)mark(ctx,W*.54,H*.18,1,'月球','MOON',shown(level,100,111),18)
  else if(level<128)mark(ctx,W*.21,H*.235,1,'月面','MOON',shown(level,113,128),-14)
		const strength=Math.min(1,(camera.view&&game.jump?.targetZ-game.jump?.z>2?1.36:1)*camera.thrust*(1- .62*moonClose+ .32*departure))
		if(strength<.02)return
		const centerX=mid- camera.x*W*.08
		const centerY=H*.24
		ctx.globalAlpha=strength
		for(const streak of streaks){
			const radius=(streak.seed+ z*streak.speed)%1
			const dx=Math.cos(streak.angle)*W*.9
			const dy=Math.sin(streak.angle)*H*.67
			const tail=.033+ radius*.12*strength
			line(centerX+ dx*radius,centerY+ dy*radius,
				centerX+ dx*(radius+ tail),centerY+ dy*(radius+ tail),
				radius>.5?'#c8e8ff92':'#8aadff61',.7+ radius)
		}
		ctx.globalAlpha=1
	}

	function padPath(corners,offset=0){
		ctx.beginPath()
		ctx.moveTo(corners[0].x,corners[0].y+offset)
		for(const p of corners.slice(1))ctx.lineTo(p.x,p.y+offset)
		ctx.closePath()
	}

	function glow(x,y,width,height,color){
		ctx.save()
		ctx.translate(x,y)
		ctx.scale(width,height)
		const light=ctx.createRadialGradient(0,0,0,0,0,1)
		light.addColorStop(0,color)
		light.addColorStop(1,'#1bced800')
		ctx.fillStyle=light
		ctx.fillRect(-1,-1,2,2)
		ctx.restore()
	}

	function drawStar(x,y,r,time){
		y+=Math.sin(time*3)*r*.12
		glow(x,y,r*2.1,r*2.1,'#ffb84488')
		ctx.beginPath()
		for(let i=0;i<10;i++){
			const angle=i*Math.PI/ 5- Math.PI*.5
			const edge=r*(i%2?.49:1)
			const px=x+ Math.cos(angle)*edge
			const py=y+ Math.sin(angle)*edge
			if(i===0)ctx.moveTo(px,py)
			else ctx.lineTo(px,py)
		}
		ctx.closePath()
		ctx.fillStyle=gradient(y- r,y+ r,['#fffab5','#ffca51','#ee9321'])
		ctx.fill()
		if(r>6){ctx.strokeStyle="#48274edb";ctx.lineWidth=Math.max(2.6,r*.32);ctx.stroke()}
		ctx.strokeStyle='#fff3b3'
		ctx.lineWidth=Math.max(1,r*.10)
		ctx.stroke()
	}

 // The same inlaid star contracts under the boots when a perfect step banks a leap.
 function reboundMark(x,y,w,age,visibility=1){
  const beam=require('../rail').boost(age),k=visibility*(.52+.48*Math.min(1,(1.8-age)/.32))
  ctx.save()
  ctx.globalAlpha*=k
  const pulse=1+.09*Math.sin(11*age)
  glow(x,y,w*.39,w*.095,beam?'#ffb421dd':'#43eaffaf')
  for(const side of [-1,1]){
   const f=(age*1.85)%1
   for(let j=0;j<3;j++){
    const dx=side*w*(.37-.105*(j+f))
    const u=y-Math.abs(dx)*.19
    ctx.globalAlpha=k*Math.sin(Math.PI*(j+f)/3)
    line(x+dx,u,x+dx+side*w*.067,u-w*.024,beam?'#fff7aa':'#bdfcff',1.7)
    starSpark(x+dx,u,w*(.018+j*.004),'#fffdf4')
   }
  }
  ctx.globalAlpha=k
  starSpark(x,y,w*.072*pulse,beam?'#ff9e2a':'#55dcff')
  starSpark(x,y,w*.051*pulse,'#fffef0')
  ctx.restore()
 }
 function springMark(x,y,w,h,t,lit){
  const phase=(t*1.27)%1
  const f=lit?1-smooth(t/.4):1-phase
  ctx.save()
  ctx.translate(x,y)
  ctx.scale(w,h)
  ctx.lineJoin='round'
  for(const side of [-1,1]){
   ctx.beginPath()
   ctx.moveTo(.48*side,.19);ctx.lineTo(.29*side,-.07)
   ctx.lineTo(.25*side,.05);ctx.lineTo(0,-.26)
   ctx.strokeStyle=lit?'#ffb233':'#9c4318';ctx.lineWidth=.042;ctx.stroke()
   ctx.strokeStyle='#fffad2';ctx.lineWidth=.019;ctx.stroke()
   const a=.43*f
   ctx.fillStyle='#fffefa'
   ctx.beginPath();ctx.ellipse(side*a,.85*a-.21,.034,.116,0,0,Math.PI*2);ctx.fill()
  }
  ctx.restore()
  glow(x,y,w*(lit?.5:.22),h*.74,'#ffe383de')
  starSpark(x,y,w*(lit?.067:.115),'#ff9f17')
  starSpark(x,y,w*(lit?.055:.087),'#ffffea')
 }
	function drawPad(node,camera,game,position,shared){
		const depth=node.z- camera.z
		if(!position&&(depth<-.56||depth>7.3))return
		const center=project(node.x,node.z,camera,W,H,camera.deck?.(node.index))
		const{x,y}=position||center
		const arriving=position?.arrival
		const leap=game.phase==='air'&&game.jump?.step&&require('../rail').byDepth(game.base+game.n)&&game.jump.step
		const gold=node.index===game.n+(leap||1)||arriving!=null&&arriving<.5
		const active=node.index===game.n
		const drop=active&&!position?pressDrop(game):0
		let corners=projectedPad(node,camera,W,H,drop)
  if(active&&!position&&game.base===670&&game.n>=50&&game.n<=53){
   // Tilt around the player's foot only. No change to projection or landing tests.
   const slope=(.055+.021*Math.sin(game.time*2.8))*smooth((game.n-49)/3)*(game.phase==='air'?1-smooth(game.jump.age/.22):1)
   corners=corners.map(p=>({x:p.x,y:p.y+(p.x-x)*slope}))
  }
		if(position){
			const resize=position.w/(W*(camera.lateralScale??.67)*node.width*center.size)
			corners=corners.map(p=>({x:x+(p.x-center.x)*resize,y:y+(p.y-center.y)*resize*(position.depth??1)}))
		}
		let top=Infinity,front=-Infinity,left=Infinity,right=-Infinity
		for(let i=0;i<corners.length;i++){
			const p=corners[i]
			top=Math.min(top,p.y);front=Math.max(front,p.y)
			left=Math.min(left,p.x);right=Math.max(right,p.x)
		}
		const w=right-left
		const body=Math.max(3,w*.087)
		const stage=game.base+node.index
  const island=!position
  const age=game.time-game.landed
  const landing=island&&active&&game.phase==='ready'&&game.reward&&age>=0&&age<.59
  const press=game.pressAt>=game.landed?1-smooth((game.time-game.pressAt)/.095):1
  const hit=landing&&game.reward.perfect?press*(1-smooth((age-.15)/.26)):0
		const opacity=ctx.globalAlpha
		ctx.globalAlpha*=position?1:depth>0
			?(1- depth*.044)*(1- smooth((depth- 5.1)/ 2.2))
			:clamp((depth+ .56)/ .31)
		if(!position&&!gold&&!active&&node.index>game.n+1)ctx.globalAlpha*=.86
  if(stage===830&&shared?.sling||stage===700&&shared?.beam)ctx.globalAlpha=opacity*.94
  if(leap&&node.index>game.n&&node.index<game.n+leap)
   ctx.globalAlpha*=1-.94*smooth(game.jump.age/.25)
		if(ctx.globalAlpha===0){ctx.globalAlpha=opacity;return}
		const inner=island&&!active?null:corners.map(p=>({x:x+(p.x-x)*.91,y:y+drop+(p.y-y-drop)*.81}))
  if(island){
   drawIsland(ctx,corners,x,w,stage,game.time,gold,hit,age,false,true,decks.palette(stage),padColors.target,decks.region(stage),node.index>game.n+1)
   ctx.save();ctx.clip()
   decks.face(stage,x,top,front,w,game.time,gold,true)
   if(shared&&(stage===826&&(active?shared.sling:require('../rail').canBank(shared)&&(shared.hold===null||!shared.remote))||
     stage===696&&(active?shared.beam:require('../rail').canLight(shared)&&(shared.hold===null||shared.lightTap))))
    springMark(x,(top+front)*.5,w,front-top,Math.max(0,age),active)
   if(landing&&!game.reward.perfect&&age<.26){
    ctx.save()
    ctx.globalAlpha*=.46*press*(1-smooth(age/.26))
    ctx.fillStyle='#edffff'
    ctx.fillRect(left,top,w,front-top+3)
    ctx.restore()
   }
  }else{
  const[base,wall,face,rim]=arriving!=null&&arriving>0&&arriving<1
			?padColors.target.map((from,i)=>drawIsland.fade(from,padColors.normal[i],arriving))
			:(!gold&&decks.palette(stage))||padColors[gold?'target':'normal']
  decks.hull(stage,x,front+body*.42,w,game.time,active?game.time-game.landed:-1)
  if(active||gold)glow(x,front+body,w*.52,w*.082,hit>.25?'#ffb625a0':gold?'#ffc75e55':'#51d6c95e')
		if(game.base===START_STAGE&&gold&&game.n===MOON_INDEX&&game.time-game.landed<1.1){
			const signal=1-smooth((game.time-game.landed)/1.1)
			ctx.save()
			ctx.globalAlpha*=signal
			glow(x,y,w*.9,w*.34,'#ffea978c')
			ctx.restore()
		}
		ctx.strokeStyle='#213f57'
		ctx.lineWidth=Math.max(1.2,Math.min(3.8,w*.018))
		ctx.lineJoin='round'
		padPath(corners,body)
		ctx.fillStyle=gradient(top,front+body,[wall,base])
		ctx.fill()
		ctx.stroke()
		padPath(corners)
		ctx.fillStyle=gradient(top,front,[face,rim])
		ctx.fill()
		ctx.stroke()
		padPath(corners)
		ctx.save()
		ctx.clip()
		
		padPath(inner)
		ctx.fillStyle=gradient(top,front,[face,rim,wall])
		ctx.fill()
		ctx.strokeStyle='#fff9df5c'
		ctx.lineWidth=Math.max(.75,w*.009)
		ctx.stroke()
		ctx.beginPath()
		ctx.moveTo(inner[3].x,inner[3].y+body*.20)
		ctx.lineTo(inner[4].x,inner[4].y+body*.20)
		ctx.strokeStyle='#fff9df9e'
		ctx.lineWidth=Math.max(.8,w*.013)
		ctx.stroke()
		decks.face(stage,x,top,front,w,game.time,gold)
  }
  if(!position&&camera.lift>=-.001&&onPad(node,camera.x,camera.z)){
			const foot=project(camera.x,camera.z,camera,W,H,camera.deck?.(node.index))
			const shadow=Math.max(.45,1-camera.lift*.38)
			oval(foot.x,foot.y+drop,w*.109*shadow,w*.033*shadow,'#06213983')
			if(active&&shared?.phase==='air'&&game.jump)touchDown.launch(game,foot.x,foot.y+drop)
			if(active)light.landing(shared,foot.x,inner[4].x,inner[3].x,inner[3].y+body*.20)
			if(active&&game.phase==='ready'&&game.time-game.landed<.27){
				const impact=clamp((game.time-game.landed)/.27)
				ctx.save()
				ctx.translate(foot.x,foot.y+drop)
				ctx.scale(1,.34)
				ctx.beginPath()
				ctx.arc(0,0,w*(.055+.16*impact),0,Math.PI*2)
				ctx.strokeStyle=gold?'#fff5cf':'#eafff9'
				ctx.globalAlpha*=(1-impact)*.77
				ctx.lineWidth=2.4
				ctx.stroke()
				ctx.restore()
			}
		}
		ctx.restore()
  if(island&&shared&&leap&&gold&&game.jump.perfect&&
    (stage===813&&leap===3||stage===847&&leap===2)){
   const f=smooth((game.jump.age/game.jump.duration-.55)/.30)
   if(f>0)reboundMark(x,front-(front-top)*.325+w*.09*(1-f),w*(.82+.18*f),0,f)
  }
  if(active&&island&&shared&&require('../rail').spring(shared)){
   const k=shared.footTap
   if(shared.hold===null?age<=1.8:k&&k.age<=1.8&&!k.moved&&shared.hold*940<=200)
    reboundMark(x,front-(front-top)*.325,w*(k?.age!=null?1.17:1),k?.age??age)
  }
  if(stage===826&&shared&&require('../rail').canBank(shared)&&age>.08&&shared.hold===null&&shared.phase==='ready'){
   for(const side of [-1,1]){
    const f=(game.time*1.34)%1,u=x+side*w*(.26+.07*f),v=front+w*(.22-.23*f)
    glow(u,v,w*.16,w*.2,'#ffbd2fcc')
    line(u-side*w*.029,v+w*.09,u,v,'#ffda67',1.6)
    starSpark(u,v,w*.05,'#fffadd')
   }
  }
		const jewel=front+ body*.53
		const r=Math.max(1,Math.min(w*.031,body*.48))
  if(landing&&hit&&shared?.perfect>=3&&!shared.flare&&!shared.reward?.charged&&age<.4){
   const beat=shared.perfect%5===0,k=age/.4
   ctx.save()
   ctx.globalAlpha*=press*Math.sin(Math.PI*k)**.6
   for(const side of [-1,1])for(let i=0;i<(beat?4:2);i++){
    const f=1-(1-k)**2
    const dx=(.32+.055*i+f*.20)*w
    const dy=(.09*(i%2)+.04*i)*f-.06-.12*k*k
    const r=(beat?9:7)*W/390*(1-.1*i)
    const px=x+side*dx,py=front-w*dy
    glow(px,py,r*2,r*2,'#ff9c25bc')
    line(px-side*r*1.8,py+r*.45,px,py,'#fff1a8b3',1.6)
    starSpark(x+side*dx,front-w*dy,r,'#ffbb29')
    starSpark(x+side*dx,front-w*dy,r*.53,'#fffdea')
   }
   ctx.restore()
  }
  if(!island){
		ctx.save()
		ctx.translate(x,jewel)
		ctx.rotate(Math.PI/ 4)
		box(-r,-r,r*2,r*2,r*.27,'#213f57')
		box(-r*.73,-r*.73,r*1.46,r*1.46,r*.20,gold?'#ffcf42':'#fff5ae')
		ctx.restore()
		for(const direction of[-1,1])oval(x+direction*w*.29,jewel,Math.max(1,w*.014),Math.max(1,w*.009),'#f1fbf8d9')
		}
  if(game.base!==START_STAGE&&(active||gold)){
			const kind=mainRoute[game.base+node.index].kind
			const accent=gold?'#fffad7':'#abfff9'
			for(const sign of[-1,1]){
				const u=x+w*.19*sign
				if(kind==='starlight')starSpark(u,jewel,r*1.35,accent)
				if(kind==='comet')for(let i=0;i<2;i++)line(u+sign*i*r*1.5-r*.46,jewel+r*.6,u+sign*i*r*1.5+r*.46,jewel-r*.6,accent,Math.max(1,r*.48))
				if(kind==='vista')line(u,jewel,u+sign*w*.067,jewel,accent,Math.max(1,r*.53))
			}
		}
		if(gold){
   if(game.phase==='air'&&game.jump?.ok)ctx.globalAlpha*=1-smooth((game.jump.age/game.jump.duration-.24)/.32)
			if(arriving!=null)ctx.globalAlpha*=1-smooth(arriving*2)
			const k=shared&&moon.kind(shared,game.base+node.index)
   if(k)lunar.crest(x,top-w*.22,w*.14,k,game.time)
   else drawStar(x,top-w*.19,w*.122,game.time)
   if(stage===826&&shared?.rail===3&&!shared.remote){
    for(const side of [-1,1])for(let i=0;i<3;i++){
     const dx=w*(.18+.058*i),dy=top-w*(.15+.032*i+.018*Math.sin(game.time*5))
     line(x+side*dx,dy,x+side*(dx+.034*w),dy-.036*w,'#a1fff2',2.5)
    }
   }
		}
		if(shared&&!gold&&node.index>game.n+1&&node.index<=game.n+3){
   const k=moon.kind(shared,game.base+node.index)
   if(k)lunar.crest(x,top-w*.27,Math.max(5,w*.125),k,game.time)
  }
  ctx.globalAlpha=opacity
 }

	function pressDrop(game){
		const age=game.time-game.landed
   const lift=game.phase==='ready'&&game.hold===null&&game.bounce&&age<.58?
    .035*Math.sin(2*Math.PI*age/.58)*(1-smooth((age-.29)/.29)):0
   return (Math.max(0,compression(game))*.095+lift)*W
	}
	function heroStand(camera,game){
		const spot=project(camera.x,camera.z,camera,W,H)
		const drop=game&&game.phase!=='lost'?pressDrop(game):0
		return{x:spot.x,y:spot.y+ drop- H*(camera.lift*.115+(camera.extra?.(game?.jump?.age)||0)),w:W*(.377- .049*camera.thrust)}
	}

 // The rear sprite has a continuous suit above the hips and two separate
 // boots below. Articulate only the lower section, pivoting at the belt.
 function stride(hero,w,h,reach,bend,lead){
  const a=hero.width,b=hero.height,hip=.818,seam=.545
  const left=-.51*w,top=-.955*h
  const lift=h*(reach*.038-bend*.041)
  ctx.drawImage(hero,0,0,a,b*hip,left,top-lift,w,h*hip)
  for(const side of [-1,1]){
   const x=side<0?0:seam,span=side<0?seam:1-seam
   const knee=(side*lead*reach*.038-bend*.034)*h
   ctx.save()
   ctx.translate(left,top+h*hip-lift-.5)
   ctx.transform(1,0,side*(.10*reach+.24*bend),1,0,0)
   ctx.drawImage(hero,a*x,b*hip,a*span,b*(1-hip),w*x,0,w*span,h*(1-hip)+lift+knee+.5)
   ctx.restore()
  }
 }
 // Reuse the equipped suit. Its 512 x 384 artwork has a scarf across the
 // left shoulder and a jet pack over the hips. Keep both on the torso.
 function limbs(suit,w,h,open,split,edge,stag,pike){
  ctx.save()
  ctx.translate(-.51*w,-.955*h)
  ctx.scale(w/512,h/384)
  for(const d of [-1,1]){
   const x=d<0?193:342,y=236
   ctx.save()
   ctx.translate(x,y)
   const armAngle=stag?1.31+.86*d*stag:pike?.6:edge?.93+.54*d*edge:1.61
   ctx.rotate(-d*open*armAngle)
   ctx.scale(1+.47*open,1+.42*open)
   ctx.translate(-x,-y)
   ctx.beginPath()
   if(d<0){
    ctx.moveTo(200,224);ctx.lineTo(184,274);ctx.lineTo(184,290)
    ctx.lineTo(130,290);ctx.lineTo(130,241);ctx.lineTo(178,236)
   }else{
    ctx.moveTo(329,220);ctx.lineTo(347,271);ctx.lineTo(350,291)
    ctx.lineTo(406,291);ctx.lineTo(406,215);ctx.lineTo(359,215)
   }
   const arm=d<0?127:326
   ctx.closePath();ctx.clip();ctx.drawImage(suit,arm,215,82,76,arm,215,82,76);ctx.restore()
   const hip=266+46*d
   ctx.save()
   const kick=stag?(d===stag?.18:1):pike?.57:1
   ctx.translate(hip,306-8*pike)
   ctx.rotate(-d*(split*1.16*kick+(edge&&edge!==d?.86:.15)*open))
   ctx.scale(1+.19*pike,1+.81*split*kick-.52*pike)
   const start=d<0?166:278
   ctx.drawImage(suit,start,300,89,84,start-hip,-6,89,84)
   ctx.restore()
  }
  ctx.beginPath()
  ctx.moveTo(0,0);ctx.lineTo(512,0);ctx.lineTo(512,211);ctx.lineTo(354,211)
  ctx.lineTo(331,221);ctx.lineTo(346,269);ctx.lineTo(359,313)
  ctx.lineTo(173,313);ctx.lineTo(189,268);ctx.lineTo(201,227)
  ctx.lineTo(143,237);ctx.lineTo(0,266);ctx.closePath();ctx.clip()
  ctx.drawImage(suit,0,0,512,384)
  ctx.restore()
 }
	function drawHero(game,camera,position=heroStand(camera,game),profile=false,squeeze=compression(game),spin=0){
		const{x,y,w:width}=position
		const hero=profile&&images.heroTurning?.width?images.heroTurning:images.hero
		const height=width*(hero?.height/ hero?.width||.75)
		const opacity=ctx.globalAlpha
		ctx.save()
		ctx.translate(x,y)
		const age=game.time-game.landed
  const move=game.phase==='air'&&game.jump?.move
  const t=move?game.jump.age/game.jump.duration:0
  const spread=move&&move!=='turn'?aerial.spread(t):0
  const stag=move==='stag'?(Math.sign(game.jump.targetX-game.jump.x)||1):0
  const pike=move==='pike'?spread:0
  const stick=!profile&&game.phase==='ready'&&game.hold===null&&game.reward&&!game.skid&&!game.bounce&&age<.4?
   aerial.finish(age,game.reward.perfect,aerial.rotates(game.reward.move)||game.reward.milestone):0
  const foot=stick&&!game.reward.perfect?(game.z<pathFor(game)[game.n].z?-1:1):0
  const balance=foot*stick*(.16-.23*smooth((age-.09)/.15))
  const glance=game.phase==='ready'&&game.hold===null&&game.base===670&&game.n>=48&&game.n<=52?-.12*(.65+.35*Math.sin(game.time*3)):0
  const peek=game.phase==='ready'&&game.hold===null&&age<1.5&&(game.base+game.n===100||game.base+game.n===120)?.18*Math.sin(age*4.19):0
  const skid=game.skid&&game.phase==='ready'&&game.hold===null?1-smooth(age/.19):0
  const edge=camera.skate?smooth(camera.skate):skid
  const incline=camera.delta?camera.delta*camera.thrust*.64:0
  const bank=game.phase==='air'&&game.jump?.bend?-.35*game.jump.bend*Math.sin(Math.PI*game.jump.age/game.jump.duration):0
  if(game.base+game.n>=930&&game.phase==='ready'&&game.hold===null){
   const bob=Math.sin(game.time*4.2)
   ctx.translate(0,-width*.034*Math.max(0,bob))
   ctx.rotate(-.084*bob)
  }
  ctx.rotate(edge*(skid?game.skid:Math.sign(camera.lean))*.24+incline+bank+peek+glance+balance+camera.lean*.085-(game.base===670?require('./eye').strength(game.base+game.n)*.12:0))
		const pull=game.base===670&&!profile&&game.phase==='ready'&&game.n>=48&&game.n<56?require('./eye').strength(game.base+game.n)*(.78+.16*Math.cos(2.8*game.time)):0
  if(pull)ctx.rotate(-.058*pull)
  if(stag||pike)ctx.rotate(stag*spread*.29-pike*.16)
  if(move==='wheel'&&spread){
   const axis=-height*.46
   ctx.translate(0,axis)
   ctx.rotate((Math.sign(game.jump.targetX-game.jump.x)||1)*Math.PI*2*aerial.action(t))
   ctx.translate(0,-axis)
  }
  const compress=1-squeeze-.075*edge-.055*stick-.10*pike
		ctx.scale(1+ (1- compress)*.5,compress)
		const visibility=(camera.jet??camera.thrust)*(game.jump?.step||game.jump?.moon||profile?1:.6)
		const mix=smooth(Math.min(spin,1-spin)*14)
  if(visibility>.03&&mix<1&&spread<1){
			for(const offset of[-.052,.137]){
				const portX=width*offset
				const portY=-height*.30
				const length=height*(.27+ visibility*.43)
				const exhaust=ctx.createLinearGradient(0,portY,0,portY+ length)
				exhaust.addColorStop(0,'#ecffff')
				exhaust.addColorStop(.37,'#3bd9fddd')
				exhaust.addColorStop(1,'#57a4ff00')
				ctx.fillStyle=exhaust
				ctx.globalAlpha=opacity*visibility*(1-mix)*(1-spread)
				ctx.beginPath()
				ctx.moveTo(portX- width*.035,portY)
				ctx.lineTo(portX+ width*.036,portY)
				ctx.lineTo(portX- width*camera.lean*.14,portY+ length)
				ctx.closePath()
				ctx.fill()
			}
		}
		ctx.globalAlpha=opacity
  // Keep the suit solid and facing back during the texture handoff.
  if(mix){
   ctx.globalAlpha=opacity*Math.min(1,mix*2)
   turn(clamp((spin-.065)/.87),Math.sign(game.jump.targetX-game.jump.x)||1,width)
   ctx.globalAlpha=opacity*Math.min(1,(1-mix)*2)
  }
  if(mix===1){ctx.restore();return}
  if(hero?.width&&hero.height){
   const suit=require('../scarf').suit(ctx,hero),j=game.jump
   if(spread||stick){
    limbs(suit,width,height,spread||stick,spread,foot,stag,pike)
   }else if(camera.thread?.light){
    const other=images.heroTurning
    const side=other?.width?require('../scarf').suit(ctx,other):null
    camera.thread.light(ctx,suit,side,width,height)
   }else if(!profile&&!spin&&game.phase==='air'&&j?.ok&&!j.nodes&&!j.moon){
    const t=clamp(j.age/j.duration),f=Math.sin(Math.PI*t)
    const length=j.step?1:clamp((j.targetZ-j.z-1.27)/.78)
    const boots=camera.thread?.boots
    const bend=boots?boots.bend:(1-length)*f*f+.56*smooth((t-.72)/.2)*(1-smooth((t-.92)/.08))
    if(j.step===4){
     const tuck=smooth(t/.11)*(1-smooth((t-.14)/.22))
     stride(suit,width,height,1.35*f*(1-tuck),tuck+bend,1)
    }else stride(suit,width,height,boots?boots.reach:length*f,bend,Math.sign(j.targetX-j.x)||1)
   }else if(pull&&ctx.transform){
    // Left of this seam the rear costume contains only the free scarf tail.
    const split=Math.floor(suit.width*.30),w=width*split/suit.width
    ctx.translate(-.51*width+w,-.955*height)
    ctx.drawImage(suit,split,0,suit.width-split,suit.height,0,0,width-w,height)
    ctx.transform(1,.98*pull+.12*Math.sin(game.time*7),0,1,0,0)
    ctx.drawImage(suit,0,0,split,suit.height,-w,0,w+.5,height)
   }else ctx.drawImage(suit,-width*(profile?.49:.51),-height*.955,width,height)
		}else{
			oval(0,-height*.44,width*.24,height*.39,'#ffcc51')
		}
		ctx.restore()
	}

	function drawMissContact(game,camera){
		const jump=game.jump
		if(!jump||jump.ok||game.phase!=='air'||jump.age<jump.duration)return
		const age=clamp((jump.age-jump.duration)/.29)
		const{x,y}=project(jump.touchdown.x,jump.touchdown.z,camera,W,H,camera.deck?.(game.n+1))
		const r=(6+age*7)*W/390
		ctx.save()
		ctx.translate(x,y)
		ctx.scale(1,.38)
		ctx.globalAlpha=(1-age)*.9
		ctx.beginPath()
		ctx.arc(0,0,r,0,Math.PI*2)
		ctx.strokeStyle='#ffc6a1'
		ctx.lineWidth=2.4
		ctx.stroke()
		ctx.restore()
	}

	function drawMoonDust(game,camera,shared){
		if(game.base!==START_STAGE||game.n<MOON_INDEX||game.n>60||game.landed<0||game.hold!=null||game.phase==='air')return
  const soft=game.n!==MOON_INDEX&&!shared?.reward?.moon
		const elapsed=game.time- game.landed
		if(elapsed<0||elapsed>.66)return
		const life=elapsed/ .66
		const{x,y,size}=project(game.x,game.z,camera,W,H)
		const fade=smooth(life/.12)*(1-smooth((life-.28)/.72))
		ctx.save()
		for(let i=0;i<(soft?12:18);i++){
			const sign=i%2===0?-1:1
			const spread=W*size*(.04+(.11+(i%6)*.028)*life)
			const rise=H*Math.sin(Math.PI*life)*(.010+(i%5)*.004)
			const r=W*size*(.004+(i%4)*.002)*(1+.74*life)
			ctx.globalAlpha=fade*(soft?.88:1)*(.27+(i%3)*.11)
			oval(x+sign*spread,y+H*.009-rise,r,r*.57,i%4===0?'#fff0c9':'#c4bbaf')
		}
		ctx.restore()
	}

	function drawGuide(game,camera,shared,exitTarget){
		const active=shared?.guideActive??game.guideActive
		const held=shared?.hold??game.hold
		const phase=shared?.phase??game.phase
		if(!active||held===null||phase!=='ready')return
		const target=pathFor(game)[game.n+1]
		if(!target&&!exitTarget)return
		const start=project(game.x,game.z,camera,W,H)
		const end=exitTarget||project(target.x,target.z,camera,W,H,camera.deck?.(target.index))
		for(let i=1;i<=9;i++){
			const t=i/10
			const x=start.x+(end.x-start.x)*t+Math.sin(Math.PI*t)*W*.018
			const y=start.y+(end.y-start.y)*t-H*.028*Math.sin(Math.PI*t)
			const r=(1.5+1.3*Math.sin(Math.PI*t))*W/390
			ctx.save()
			ctx.globalAlpha=.4+.48*Math.sin(Math.PI*t)
			oval(x,y,r*2.2,r*2.2,'#a8f3ff72')
			oval(x,y,r,r,i%2?'#fff2b0':'#e6fbff')
			ctx.restore()
		}
	}

	function drawHUD(game,shared,stageY=hud+ 15){
		if(shared)topBar.draw(shared)
  else{
   box(12,hud,77,30,15,'#092143dd');drawStar(26,hud+15,6,0);label(game.stars,55,hud+15,13)
   label('第 '+(START_STAGE+game.n)+' 阶',mid,stageY,20)
   label(game.n+' / '+MAX_STAGE,W-44,hud+15,12,'#c8e7ff')
  }
		const reward=shared?shared.reward:game.reward
		const landed=shared?shared.landed:game.landed
		if(shared){
			// Short displays need the sky below the HUD for the distant Sun
			// and the planet's first sliver of light. Leave fresh event tags room.
			const tagged=shared.trip?.fresh&&!shared.trip.ended&&shared.time-shared.trip.start<4.25
			if(game.base>=OUTER_START&&H<=710&&!tagged&&!(screen.capsule&&screen.capsule.left<W/2+60)){
				ctx.save()
				ctx.translate(mid,hud+89)
				ctx.scale(.84,.84)
				ctx.translate(-mid,0)
				light.banner(shared,0)
				ctx.restore()
			}else light.banner(shared,hud+88)
		}
		else if(reward&&game.time- landed<1.17&&game.phase!=='lost'&&game.phase!=='air'){
			const message=game.n===MOON_INDEX?'抵达月面'
				:game.n===40?'抵达着陆区'
				:game.n===60?'月海流光'
				:game.n===MAX_STAGE?'火星赤境'
				:reward.music?'星海乐章已解锁'
				:reward.heart||reward.bonusHeart?'获得复活心'
				:reward.perfect?'完美跃迁 +3':'稳定抵达 +1'
			box(mid- 63,hud+ 46,126,26,13,'#082547cc')
			label(message,mid,hud+ 59,12,'#ffeeb2')
		}
		if(shared||game.phase!=='won'&&game.phase!=='lost')return
		const won=game.phase==='won'
		ctx.fillStyle='#03132ac7'
		ctx.fillRect(0,0,W,H)
		label(won?'已抵达火星':game.loss,mid,H*.38,26)
		label(won?'获 '+ game.stars+ ' 星 · 完美跃迁 '+ game.perfectHits+ ' 次':'已通过 '+ game.n+ ' / '+ MAX_STAGE+ ' 个航段',mid,H*.45,15,'#c4e7ff')
		box(restart.x,restart.y,restart.w,restart.h,23,'#ffcd5d')
		label('再飞一次',mid,restart.y+ restart.h/ 2,17,'#14213b')
	}

	function draw(game,shared,exitTarget,listening){
  if(shared?.rift&&require('./rift').opaque(shared.rift))return
  require('../celestial').begin(ctx,screen,shared||game)
		ctx.setTransform(dpr,0,0,dpr,0,0)
		const camera=require('./terrain').attach(pose(game),game)
  if(game.jump?.thread&&game.phase==='air'){
   require('./saturn').draw(ctx,screen,game,shared,camera,{drawBackground,drawHero,heroStand,drawPad})
   drawHUD(game,shared)
   if(shared)travel.marker(shared,...topBar.marker)
   return
  }
  if(game.jump?.moon===2&&game.phase==='air'){
   camera.lateralScale*=1-.19*camera.thrust
  }
  if(camera.view){
   ctx.save()
   const zoom=1+Math.abs(camera.view)*.22
   ctx.translate(W*(1-zoom)*.5,H*((1-zoom)*.5+camera.view*.09))
   ctx.scale(zoom,zoom)
   drawBackground(game,camera,shared)
   ctx.restore()
  }else drawBackground(game,camera,shared)
		if(shared){
   travel.live(shared,W,H,game.base===OUTER_START?(camera.level??flightLevel(camera.z,game.base)):shared.n)
			if(game.base===RING_START)rings.arrival(shared)
			const lens=game.base===670?require('./eye').strength(camera.level??flightLevel(camera.z,670)):0
			const river=game.base===740?require('./galaxy').strength(camera.level??flightLevel(camera.z,740)):0
			const glow=maps(shared)||Math.min(1,lens*5)||river
			if(glow){
				ctx.save();ctx.globalAlpha*=1-(lens||river?1:.88)*glow
				light.sky(shared)
				ctx.restore()
			}else light.sky(shared)
			touchDown.rain(shared,glow)
			if(game.phase==='air'){
				const jump=game.jump
				light.trail(shared,jump.age,age=>{
					const p=pose(game,age)
					const loc=project(p.x,p.z,camera,W,H,camera.arc?.(age))
					return{x:loc.x-lens*W*.06*(jump.age-age)**2*3,y:loc.y-H*(p.lift*.115+(camera.extra?.(age)||0))-15*W/390}
				},W/390,true,1-smooth((jump.age/jump.duration-.65)/.35))
			}
		}
		if(game.base===740||game.base===790){
   const {line,star}=require('../art')(ctx),nodes=pathFor(game)
   ctx.save()
   for(let i=Math.max(0,game.n-1);i<Math.min(game.n+4,nodes.length-1);i++){
    const a=nodes[i],b=nodes[i+1]
    const u=project(a.x,a.z,camera,W,H,camera.deck(i)),v=project(b.x,b.z,camera,W,H,camera.deck(i+1))
    const f=(game.time*.8+i*.15)%1
    ctx.globalAlpha*=.88
    line(u.x,u.y,v.x,v.y,'#a4edff88',1.6)
    star(u.x+(v.x-u.x)*f,u.y+(v.y-u.y)*f,3.6,'#fff3b8')
   }
   ctx.restore()
  }
  if(game.base===950&&game.n<23){
   // Keep the glints on the planet outside the landing corridor.
   const u=smooth((camera.z-pathFor(game)[0].z)/6)
   const v=smooth((pathFor(game)[23].z-camera.z)/6)
   ctx.save();ctx.globalAlpha*=u*v
   glow(W*.5,H*.39,W*.36,H*.17,'#10163ec9')
   ctx.restore()
  }
  const relay=game.phase==='air'&&game.jump.nodes
  const front=relay?null:foregroundPad(game,camera)
		const path=pathFor(game)
		if(relay)require('./relay').field(ctx,game,camera,W,H,project)
  const baseIndex=game.n+(relay&&game.jump.age>game.jump.duration/2?game.jump.step:0)
  if(relay){ctx.save();ctx.globalAlpha*=Math.max(0,1-Math.min(game.jump.age,game.jump.duration-game.jump.age)*3)}
  if(ctx.globalAlpha>0)for(let index=Math.min(baseIndex+8,path.length-1);index>=Math.max(0,baseIndex-1);index--){
			if(path[index]!==front)drawPad(path[index],camera,game,null,shared)
		}
		if(relay)ctx.restore()
  drawMoonDust(game,camera,shared)
		if(shared?.phase==='ready'){
			const foot=heroStand(camera,game)
			light.feet(shared,foot.x,foot.y,1.25*W/390)
			touchDown.burst(shared,foot.x,foot.y,1.35*W/390)
			touchDown.badge(shared,foot.x,foot.y+H*.117)
		}
		drawGuide(game,camera,shared,exitTarget)
		if(shared){
			const foot=heroStand(camera,game)
			touchDown.aura(shared,foot.x,foot.y,1.42*W/390)
		}
  if(game.skid&&game.phase==='ready'&&game.hold===null&&game.time-game.landed<.21){
   const p=(game.time-game.landed)/.21,foot=heroStand(camera,game)
   ctx.save();ctx.globalAlpha*=1-p
   for(const side of [-1,1])for(let i=0;i<4;i++){
    const x=foot.x+side*W*.033,y=foot.y-3
    const dx=W*(side*(.03+i*.019)-game.skid*.08)*(.45+p)
    line(x,y,x+dx,y+H*(.014+i*.009)*(1+p),'#adfdff',2)
    oval(x+dx,y+H*(.014+i*.009)*(1+p),2,2,'#ffffff')
   }
   ctx.restore()
  }
  if((shared?.sling||shared?.beam)&&game.phase==='ready'){
   const foot=heroStand(camera,game),u=game.hold||0
   ctx.save()
   for(let i=0;i<14;i++){
    const k=(game.time*.95+i/14)%1,side=i%2?1:-1
    ctx.globalAlpha=.9*Math.sin(Math.PI*k)
    starSpark(foot.x+side*W*(.16-.105*k),foot.y-H*(.014+.067*k+.04*u),W*(.008+.005*u),i%3?'#9dfff2':'#ffea93')
   }
   ctx.restore()
  }
  if(game.phase==='air'&&game.jump.step===4){
   const j=game.jump,spot=heroStand(camera,game),u=j.age/j.duration
   ctx.save()
   ctx.translate(spot.x,spot.y-5)
   const h=H*.31*Math.sin(Math.PI*u)**.58
   const trail=gradient(0,h,shared?.beam?['#fff8ba','#90fffa','#b48bff00']:['#fffef6','#ffe269','#ff9d3500'])
   ctx.globalAlpha*=Math.min(1,h/60)
   for(let i=-1;i<=1;i++){
    const dx=W*(.08*i-.35*camera.lean)
    ctx.beginPath();ctx.moveTo(i*W*.026,0)
    ctx.quadraticCurveTo(dx*.18,h*.43,dx,h)
    ctx.strokeStyle=trail;ctx.lineWidth=i?2:6;ctx.stroke()
    for(let k=0;k<4;k++){
     const v=(u*2+k*.25+i*.09+1)%1
     require('../art')(ctx).star(dx*v*v+i*W*.031*(1-v),h*v,1+4*(1-v),'#fff8bc')
    }
   }
   ctx.restore()
  }else if(game.phase==='air'&&game.jump.glide){
   const j=game.jump,ice=j.glide==='ice',spot=heroStand(camera,game)
   ctx.save()
   for(let i=1;i<=12;i++){
    const f=i/12,t=j.age/j.duration
    ctx.globalAlpha=(1-f)*Math.sin(Math.min(1,t)*Math.PI)*(ice&&!j.step?smooth((t-.63)/.2):1)
    const x=spot.x+(i%2?1:-1)*W*(.023+f*.09)-camera.lean*f*W*.24
    const y=spot.y+f*H*(ice?.095:j.step===4?.27:.16)
    ctx.strokeStyle=ice?'#98f9ff':j.step===4?(i%3?'#86ffe9':'#fff3a1'):'#efcfff';ctx.lineWidth=1+3*(1-f)
    ctx.beginPath();ctx.moveTo(spot.x,spot.y-4);ctx.lineTo(x,y);ctx.stroke()
    if(i%3===0)require('../art')(ctx).star(x,y,5,'#ffffff')
   }
   ctx.restore()
  }
  if(game.jump?.moon&&game.phase==='air'){
   const foot=heroStand(camera,game)
   lunar.flight(game.jump,foot.x,foot.y-W*.11)
  }
  if(game.jump?.moon===2&&game.phase==='air'){
   const spot=heroStand(camera,game)
   spot.w*=1-.22*camera.thrust
   drawHero(game,camera,spot)
  }else if(game.phase==='air'&&game.jump?.move==='turn'){
   const p=game.jump.age/game.jump.duration
   drawHero(game,camera,undefined,false,undefined,shared?.n===122?aerial.phase(p):aerial.action(p))
  }else if(!shared?.rift||shared.rift.charging)drawHero(game,camera)
  if(front)drawPad(front,camera,game)
		drawMissContact(game,camera)
		ctx.save()
		ctx.globalAlpha=1-.69*(listening?.mix||0)
		if(!shared?.daily)drawHUD(game,shared)
		ctx.restore()
		if(shared)travel.marker(shared,...topBar.marker)
	}

	function drawTurnSky(game,camera,shared){
		ctx.setTransform(dpr,0,0,dpr,0,0)
		drawBackground(game,camera,shared)
	}

	function drawTurnFuture(game,camera,t){
		const alpha=ctx.globalAlpha
		for(let index=8;index>0;index--){
			const start=index===1?(game.base===START_STAGE?.66:.77):.42
			ctx.globalAlpha=alpha*smooth((t- start)/ (.94- start))
			if(ctx.globalAlpha>.001)drawPad(pathFor(game)[index],camera,game)
		}
		ctx.globalAlpha=alpha
	}

	function drawTurnPad(game,camera,position){
		drawPad(pathFor(game)[0],camera,game,position)
	}

	function drawExitPad(game,camera,position){
		const path=pathFor(game)
		drawPad(path[path.length-1],camera,game,position)
	}

	function hit(x,y,game,shared){
		if(shared&&topBar.hit(x,y)){
			if(shared.sprint||shared.daily)return null
   if(!shared.tour)return shared.hold===null?'menu':null
   return shared.phase==='ready'?'look':null
		}
		if(game.phase==='won'||game.phase==='lost'){
			return x>=restart.x&&x<=restart.x+ restart.w&&y>=restart.y&&y<=restart.y+ restart.h?'restart':null
		}
		return game.phase==='ready'&&y>hud+ 34?'jump':null
	}
	return{draw,drawPad,drawGuide,hit,drawHUD,heroStand,drawHero,departureHorizon,drawTurnSky,drawTurnFuture,drawTurnPad,drawExitPad}
}

module.exports={makeRenderer,project,projectedPad,foregroundPad,assetFiles}
