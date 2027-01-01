// Both camera views use the same fractional stage, planet and ring plane.
// When the observer crosses the plane the near half changes sides. The
// gaps between bands remain clear, even against the sunlit hemisphere.
const{RING_START,RING_CROSS,RING_END,smooth,clamp}=require('./model')
const art=require('./art')
const pi=Math.PI,tau=2*pi
const fract=x=>x-Math.floor(x)
const bands=[
 [1.17,1.28,'#ccadd126'],[1.30,1.46,'#dac8cd6a'],[1.40,1.42,'#f9caa8a4'],
 [1.48,1.61,'#bf9a94'],[1.63,1.86,'#ecd0a7'],[1.69,1.74,'#fff3d1'],
 [1.77,1.78,'#ab8d83'],[1.87,1.93,'#fff0c7'],[1.95,1.966,'#fbd59d'],
 [2.04,2.22,'#9baac2'],[2.06,2.09,'#ffe4be'],[2.17,2.18,'#687795'],
 [2.23,2.29,'#fce5c3'],[2.35,2.364,'#ecfbff']
]

function saturn(c,x,y,r,tilt,angle,time){
 c.save()
 c.translate(x,y);c.rotate(angle)
 const glow=c.createRadialGradient(0,0,r*.93,0,0,r*1.42)
 glow.addColorStop(0,'#ffd79d73');glow.addColorStop(.4,'#ffad7523');glow.addColorStop(1,'#e9967400')
 c.fillStyle=glow;c.fillRect(-r*1.43,-r*1.43,r*2.86,r*2.86)
 // Draw concentric annuli in their own plane, with a broad shadow on
 // the far side. Never draw the far arc across the disc.
 function arc(front){
	const f=front?1:-1
	c.save()
	c.scale(r,r*(Math.abs(tilt)<.005?(tilt<0?-.005:.005):tilt))
	for(const[a,b,tint]of bands){
	 c.beginPath()
	 c.arc(0,0,b,0,f*pi,!front)
	 c.arc(0,0,a,f*pi,0,front)
	 c.closePath()
	 c.fillStyle=tint;c.fill()
	}
	const shade=c.createLinearGradient(-2.36,0,2.36,0)
	shade.addColorStop(0,'#d8efff8f');shade.addColorStop(.32,'#ffe4ae1a')
	shade.addColorStop(.7,'#a9819333');shade.addColorStop(1,'#231d48c4')
	for(const[a,b]of[[1.48,1.93],[2.04,2.29]]){
	 c.beginPath();c.arc(0,0,b,0,f*pi,!front);c.arc(0,0,a,f*pi,0,front)
	 c.closePath();c.fillStyle=shade;c.fill()
	}
	c.restore()
 }
 arc(false)
 c.save()
 c.scale(1,.916)
 c.beginPath();c.arc(0,0,r,0,tau);c.clip()
 const body=c.createLinearGradient(0,-r,0,r)
 for(const[u,col]of[[0,'#7595aa'],[.18,'#c8b592'],[.35,'#e4b585'],[.54,'#ffdc9d'],[.66,'#dfa170'],[.85,'#ae837e'],[1,'#526791']])body.addColorStop(u,col)
 c.fillStyle=body;c.fillRect(-r,-r,r*2,r*2)
 for(let i=0;i<28;i++){
	const u=(i-13.5)/14,h=r*u
	const sag=tilt*r*(1-u*u)*1.64
	const w=r*(.009+.051*fract(i*.381))
	c.beginPath();c.moveTo(-r,h);c.quadraticCurveTo(0,h+sag,r,h)
	c.lineWidth=w;c.strokeStyle=['#ffefd252','#96595e40','#ffe6a427','#9e765b47','#fff0bb61'][i%5];c.stroke()
 }
 const shade=c.createRadialGradient(-r*.50,-r*.42,r*.06,-r*.52,-r*.39,r*1.55)
 shade.addColorStop(0,'#fffae676');shade.addColorStop(.42,'#ffc48219')
 shade.addColorStop(.72,'#4b315f4d');shade.addColorStop(.89,'#161735bd');shade.addColorStop(1,'#101539eb')
 c.fillStyle=shade;c.fillRect(-r,-r,r*2,r*2)
 c.beginPath();c.arc(0,0,r*.99,2.88,5.14)
 c.lineWidth=r*.024;c.strokeStyle='#fff2c79c';c.stroke()
 c.restore()
 arc(true)
 // A handful of sun glints move along the ring, including while idle.
 for(let i=0;i<14;i++){
	const a=pi*fract(i*.618+time*(.011+.001*(i%4))),d=r*(i%2?1.73:2.24)
	const size=Math.max(.5,r*.009*(1+.61*Math.cos(time*2.6+i)))
	c.beginPath();c.arc(d*Math.cos(a),d*tilt*Math.sin(a),size,0,tau)
	c.fillStyle='#fffbee';c.fill()
 }
 c.restore()
}

function titan(c,x,y,r,img,light){
 const haze=c.createRadialGradient(x,y,r*.89,x,y,r*1.36)
 haze.addColorStop(0,'#ffdc8cb0');haze.addColorStop(.47,'#ffac603f');haze.addColorStop(1,'#fc977200')
 c.fillStyle=haze;c.fillRect(x-r*1.37,y-r*1.37,2.74*r,2.74*r)
 c.save();c.beginPath();c.arc(x,y,r,0,tau);c.clip()
 c.fillStyle='#dc9e52';c.fill()
 if(img?.width&&img.height)c.drawImage(img,x-1.05*r,y-1.05*r,r*2.1,r*2.1)
 const shadow=c.createRadialGradient(x-.53*r,y-.39*r,0,x-.58*r,y-.39*r,r*1.58)
 shadow.addColorStop(0,'#ffe5a372');shadow.addColorStop(.56,'#e3964120');shadow.addColorStop(1,'#1c133ecb')
 c.fillStyle=shadow;c.fillRect(x-r,y-r,2*r,2*r)
 // Only the sun-facing limb catches the light as the haze clears.
 c.globalAlpha*=light
 const rim=c.createRadialGradient(x+r*.024,y+r*.02,r*.82,x+r*.024,y+r*.02,r*1.04)
 rim.addColorStop(0,'#ffb84600');rim.addColorStop(.62,'#ffd27a3d');rim.addColorStop(1,'#ffe6aca9')
 c.fillStyle=rim;c.fillRect(x-r,y-r,2*r,2*r)
 c.beginPath();c.arc(x,y,r*.976,3.32,4.94)
 c.strokeStyle='#fff3c8ab';c.lineWidth=r*.024;c.stroke()
 c.restore()
}

module.exports=function ringSky(c,W,H,images,bottom=0){
 const{star,poly,line}=art(c),k=W/390
 // Keep the receding disc clear of the charge meter on inset displays.
 const deckY=clamp(1-(Math.max(10,bottom)+46+.119*W)/H,.765,.821)
 const flock=Array.from({length:80},(_,i)=>({
	along:fract(i*.618+.213),side:i%2?1:-1,span:.73+.86*fract(i*.437),
	v:fract(i*i*.01355+i*.735)-.5,spin:(i%3?-1:1)*(.11+.38*fract(i*.357)),
	r:.012+.062*fract(i*.8573)
 }))
 function halo(x,y,r,tint){
	const fill=c.createRadialGradient(x,y,0,x,y,r)
	fill.addColorStop(0,tint);fill.addColorStop(1,tint.slice(0,7)+'00')
	c.fillStyle=fill;c.fillRect(x-r,y-r,r*2,r*2)
 }
 function ice(x,y,r,a,warm){
	if(r<2.1){c.fillStyle=warm?'#fff6d6':'#b6eeff';c.fillRect(x-r*.5,y-r*.5,r,r);return}
	c.save();c.translate(x,y);c.rotate(a);c.scale(r,r)
	poly([-.81,-.07,-.27,-1,.62,-.52,.74,.45,-.13,.94,-.72,.36],warm?'#ebb28c':'#66a4de')
	poly([-.81,-.07,-.27,-1,.62,-.52,.1,-.20],warm?'#fff4d0':'#efffff')
	poly([.10,-.20,.62,-.52,.74,.45,-.13,.94],warm?'#b78491':'#516cb1')
	poly([-.81,-.07,.1,-.2,-.13,.94],warm?'#faddbe':'#9ce3f9')
	line(-.27,-1,.1,-.2,'#fffcec',.081)
	c.restore()
 }
 // The projected height of each depth strip changes sign at the crossing.
 // The nearest strips move fastest and sweep past the edges of the screen.
 function plane(n,t,camera,cx,cy,slope,strength){
	const altitude=RING_CROSS-n
	const side=altitude>=0?1:-1
	const near=1-smooth(Math.abs(altitude)/11)
	const h=H*(altitude*.073)
	const speed=camera?.thrust||0,pan=camera?.x||0
	const origin=cy+(W*.5-cx)*slope
	c.save()
	c.globalAlpha*=strength
	c.translate(W*.5,origin)
	c.transform(1,slope,0,1,0,0)
	const haze=c.createLinearGradient(0,-H*.114,0,H*.114)
	haze.addColorStop(0,'#79deff00');haze.addColorStop(.5,'#b9eeff91');haze.addColorStop(1,'#7192ff00')
	c.fillStyle=haze;c.fillRect(-W*.5,-H*.114,W,H*.228)
	const base=c.globalAlpha
	const curve=d=>-side*W*(.013+.083*d)*Math.min(1,Math.abs(altitude)*.68)
	const y=d=>d*h
	const strips=[
	 [.018,.035,'#fff3dadd'],[.05,.091,'#8bb7ecbb'],[.095,.102,'#c9efffd1'],
	 [.108,.19,'#c7e2fd96'],[.143,.153,'#e6fbffed'],[.198,.21,'#fbf3eead'],
	 [.28,.36,'#bbbdea76'],[.32,.326,'#fefcebaf'],[.374,.51,'#7fb9e14b'],
	 [.41,.43,'#b7ebff9c'],[.496,.51,'#fff6dcb9'],[.68,.76,'#739ddd65'],
	 [.77,.794,'#c1edfebe'],[.828,.99,'#abcbea49'],[1.14,1.28,'#8eb4ef46'],
	 [1.21,1.222,'#dbf6ff98'],[1.47,1.62,'#ffdbb941'],[2.1,2.36,'#8bd9f842']
	]
	for(const[a,b,col]of strips){
	 const ay=y(a),by=y(b)
	 c.beginPath();c.moveTo(-W*.5,ay)
	 c.quadraticCurveTo(0,ay+curve(a)*2,W*.5,ay)
	 c.lineTo(W*.5,by);c.quadraticCurveTo(0,by+curve(b)*2,-W*.5,by)
	 c.closePath();c.fillStyle=col;c.fill()
	}
	for(let i=0;i<170;i++){
	 const f=fract(i*.381966+t*(.026+.003*(i%7))+.013*n)
	 const d=.056+fract(i*i*.3743)*1.56
	 const x=(f-.5)*W,v=y(d)+curve(d)*4*f*(1-f)+Math.sin(i*14)*k*1.7
	 const radius=k*(.6+1.3*d)*(.8+.39*Math.sin(i+t*2))
	 if(i%19===0)star(x,v,radius*2.6,'#fff5d5')
	 else{c.fillStyle=i%3?'#e4fcffbd':'#ffd5a689';c.fillRect(x,v,radius*1.5,radius)}
	}
	const sun=W*(-.326+.036*Math.sin(n*.28))
	halo(sun,0,W*(.19+near*.19),'#ff9479a5')
	halo(sun,0,W*.087,'#ffeac4')
	const flare=k*(7+near*11+Math.sin(t*2)*1.6)
	poly([sun-flare*2,0,sun-flare*.14,-flare*.14,sun,-flare,sun+flare*.14,-flare*.14,
		sun+flare*2,0,sun+flare*.14,flare*.14,sun,flare,sun-flare*.14,flare*.14],'#fffcef')
	// Ice grains are tied to the camera's forward position, not to jump count.
	for(let i=0;i<flock.length;i++){
	 const s=flock[i],u=fract(s.along-(n-RING_START)/9-t*.006)
	 const z=.86+u*11
	 const x=W*(s.span*s.side-pan*.21)/z
	 const depth=3.62/z
	 const v=depth*h+s.v*W*(.56+near*1.56)/z
	 const r=W*s.r/z*(.64+near*1.1)
	 if(Math.abs(x)>W*.51+r||Math.abs(v)>H+r)continue
	 c.globalAlpha=base*(1-smooth((u-.64)/.36))*(.97-.44*u)
	 if(speed>.08)line(x,v,x*(1-.135*speed),v*(1-.135*speed),'#bcefff93',1.2*k)
	 ice(x,v,r,s.spin*t+i+n*.154,i%5===1)
	}
	// The ring has a little vertical thickness. Keep a few loose flakes
	// below the player when the distant bands collapse to a hairline.
	if(near>0){
	 for(let i=0;i<16;i++){
		const u=fract(.618*i-(n-RING_START)/5.2-.021*t)
		const z=.84+u*2.43,sign=i%2?1:-1
		const x=sign*W*(.88+.26*fract(i*.34))/z
		const v=(H*(.27+.64*fract(i*.71))+h*2.2)/z
		const r=W*(.034+.043*fract(i*.31))/z
		if(Math.abs(x)>W*.52+r||v>H)continue
		c.globalAlpha=base*near*.87*smooth((1-u)/.33)
		ice(x,v,r,sign*t*.2+i+n*.43,i%6===0)
	 }
	}
	c.restore()
 }

 function draw(n,t,camera=null,opacity=1,scene){
	const approach=smooth((n-370)/29),close=smooth((n-397)/22)
	const clear=smooth((n-421)/20),out=smooth((n-440)/16)
	const pass=camera?.thread
	// Depth can overshoot the ring even on a miss. Only a successful
	// crossing changes the view. A load on either lip of pad 420 counts.
	let beyond=smooth(n-RING_CROSS+1)
	if(pass)beyond=pass.beyond
	else if(scene){
	 const at=scene.base+scene.n,j=scene.jump
	 beyond=at>=RING_CROSS?1:at===RING_CROSS-1&&scene.phase==='air'&&j?.ok?smooth(j.age/j.duration):0
	}
	const intensity=smooth((n-402)/11)*(1-beyond)*(1-(pass?.clear||0))
	const travel=smooth((n-RING_START)/4)*(1-smooth((n-(RING_END-4))/4))
	const pan=(camera?.x||0)*travel,thrust=camera?.thrust||0
	let x=W*(.69-.17*approach+.57*close-.89*clear-.42*out-.037*pan)
	let y=H*(.345-.045*approach+.036*close-.054*clear+.046*out)
	let r=W*(.036+.16*approach+.353*close-.425*clear-.042*out)
	let tilt=.37*Math.tanh((RING_CROSS-n)/7.5)
	let angle=-.34+.19*close+.36*clear
	// One continuous departure for the wide shot, playable route and
	// side view. Leave the forward lanes open for Titan.
	// Apparent radius falls with distance, so the first steps carry the
	// most motion. Keep both lips of the landing pad at the same distance.
	const d=Math.max(0,n-RING_CROSS-.2),drift=d/(4+d),away=smooth((d-4)/12)
	if(beyond){
	 x+=(W*(.125-.114*drift-.145*away)-x)*beyond
	 y+=(H*(deckY+.043*drift+.054*away)-y)*beyond
	 r+=(W*.119/(1+.194*d)-r)*beyond
	 tilt+=(.43-.108*drift-tilt)*beyond
	 angle+=(-.306-.23*drift-angle)*beyond
	}
	if(pass){
  ({x,y,r,tilt,angle}=pass.planet(x,y,r,tilt,angle))
  pass.ice=ice;pass.halo=halo;pass.star=star
 }
 c.save();c.globalAlpha*=opacity
	const sky=c.createLinearGradient(0,0,0,H)
	sky.addColorStop(0,'#070d2a');sky.addColorStop(.35,'#252458')
	sky.addColorStop(.65,'#132149');sky.addColorStop(1,'#084269')
	c.fillStyle=sky;c.fillRect(0,0,W,H)
	if(images.dust?.width&&images.dust.height){
	 const img=images.dust,zoom=Math.max(W/img.width,H/img.height)*(1.2+.19*close)
	 const w=img.width*zoom,h=img.height*zoom
	 c.save();c.globalAlpha*=.44
	 c.drawImage(img,(W-w)*(.41+.13*clear)+W*(pan*.036+.015*Math.sin(t*.09)),(H-h)*(.68-.48*clear),w,h)
	 c.restore()
	}
	halo(x,y,W*(.85-beyond*(.38+.24*away)),'#ff957e40')
	halo(.06*W,H*(.78-.35*intensity),W*.89,'#238ec956')
	for(let i=0;i<102;i++){
	 const f=fract(i*.381966+t*(.0011+.00054*(i%5))+.003*n)
	 const sx=f*W-pan*(2+i%4),sy=fract(i*(i+9)*.46701)*H
	 const size=k*(.86+.46*Math.sin(t*1.34+i*5)+.25*(i%3))
	 if(i%13===0)star(sx,sy,size*3.3,'#ffe3af')
	 else{c.fillStyle=i%3?'#daf0ffcf':'#b7c2ffcc';c.fillRect(sx,sy,size,size)}
	 if(thrust>.15&&i%4===0)line(sx,sy,sx+(sx-W*.5)*thrust*.04,sy+(sy-H*.32)*thrust*.04,'#bae5ff88',k)
	}
	if(!pass){
	 if(x+r*2.37>0)saturn(c,x,y,r,tilt,angle,t)
	}else if(pass.disc>0){
  c.save();c.globalAlpha*=pass.disc
  saturn(c,x,y,r,tilt,angle,t)
  c.restore()
 }
	const {mark,shown}=require('../celestial')
	if(!pass)mark(c,x-r*.78,y-r*.53,-1,'土星','SATURN',shown(n,376,410,5),-12)
	if(intensity>0)plane(n,t,camera,x,y,Math.tan(angle),intensity)
	const moon=smooth((n-426)/14),dawn=smooth((n-424)/3)
	if(dawn>0){
	 const mx=W*(.862-.07*moon-.152*out),my=H*(.285+.017*moon+.069*out)
	 const mr=W*(.024+.125*moon+.036*out),reveal=smooth((n-425.6)/3)
	 c.save()
	 c.globalAlpha*=dawn*(1-.78*reveal)
	 halo(mx,my,mr*1.7+W*.057,'#ff9f4a9c')
	 const glint=mx-mr*.46
	 halo(glint,my,mr*1.19,'#ffaf52ed')
	 halo(glint,my,mr*.61,'#fffecbfa')
	 c.restore()
	 if(reveal>0){
	  c.save();c.globalAlpha*=reveal
	  titan(c,mx,my,mr,images.titan,smooth((n-427)/6))
    mark(c,mx-mr*.91,my-mr*.21,-1,'土卫六','TITAN',shown(n,429,450,4),-13)
	  c.restore()
	 }
	}
	// Keep the distant pads legible against the brightest part of the ice.
	if(intensity>0){
	 c.save();c.globalAlpha*=intensity
	 halo(W*.5,H*.477,W*.62,'#080f37ae')
	 c.restore()
	}
	c.restore()
 }
 draw.arrival=g=>{
	if(g.encounter?.step!==RING_CROSS||g.phase==='lost')return
	const life=(g.time-g.encounter.start)/2.6
	if(life<0||life>=1)return
	const p=1-(1-life)**3
	c.save()
	c.globalAlpha*=smooth(life/.09)*(1-smooth((life-.39)/.61))
	for(let i=0;i<26;i++){
	 const side=i%2?1:-1
	 const x=W*(.5+side*(.16+p*(.16+.27*fract(i*.618))))
	 const y=H*(.67-p*(.18+.48*fract(i*.318))+life*life*.26)
	 const size=k*(3+6*fract(i*.785))*(1-life*.6)
	 if(i%3)ice(x,y,size,life*side*4.3+i,i%5===0)
	 else star(x,y,size,'#fffed7')
	}
	c.restore()
 }
 return draw
}
module.exports.saturn=saturn
