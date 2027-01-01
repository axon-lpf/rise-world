// The rear camera and the two side-on looks back share one moving sky.
// Stage distance sets apparent scale. Idle time only animates the scenery.
const{smooth,BOUNDARY}=require('./model')
const art=require('./art')
const {mark,shown}=require('../celestial')
const tau=Math.PI*2
const fract=x=>x-Math.floor(x)
const between=(n,a,b)=>b===a?Number(n>=a):smooth((n-a)/(b-a))
function sunlight(n){
 const distance=Math.max(0,n-600)
 return{
	x:.698-.26*between(n,604,650)-.301*between(n,651,681)+.038*between(n,717,778),
	y:.287+.012*between(n,630,658)-.046*between(n,658,700),
	r:.122*Math.exp(-distance/33)+.0037,
	// A little warm diffraction stays visible after the disc has shrunk.
	beam:.039+.195*Math.exp(-distance/64)
 }
}
module.exports=function outerSky(c,W,H,images){
 const{line,oval,star,poly}=art(c)
 const {dot,flush}=require('./points')(c)
 const k=W/390
 function glow(x,y,r,col){
	const g=c.createRadialGradient(x,y,0,x,y,r)
	g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
	c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 function flare(x,y,size,tint){
	const w=size*.082
	poly([x-size,y,x-w,y-w,x,y-size*.72,x+w,y-w,x+size,y,x+w,y+w,x,y+size*.72,x-w,y+w],tint)
 }
 const galaxy=require('./galaxy')(c,W,H,images)
 const eye=require('./eye')(c,W,H)
 const system=require('./solar-system')(c,W,H,glow)
 function solar(n,t){
	if(n<=568||n>=811)return
	const sun=sunlight(n)
	const close=between(n,629,632)*(1-between(n,636.75,638))
	const x=sun.x*W,y=sun.y*H,r=sun.r*W*(1+1.34*close)
	const recall=1-between(Math.abs(n-660),0,5)
	const beam=W*sun.beam*(1+.045*Math.sin(t*1.91)+recall*.46)
	const fade=between(n,568,594)*(1-between(n,780,811))
	c.save();c.globalAlpha*=fade;c.translate(x,y)
	const intensity=c.globalAlpha
	glow(0,0,beam*2.9,'#ff624645')
	glow(0,0,beam*1.54,'#ff96257e')
	glow(0,0,beam*.77,'#ffce5bbc')
	system.orbits(n,t,r)
	const disc=1-between(n,637,662)
	if(close>0){
	 c.save();c.globalAlpha*=close
	 for(let i=0;i<9;i++){
	  c.rotate(2.4)
	  const h=r*(.21+.09*Math.sin(t*1.4+i))
	  c.beginPath();c.moveTo(.91*r,-h)
	  c.bezierCurveTo(r+2*h,-h*1.8,r+h,h*1.6,.95*r,h)
	  c.strokeStyle='#ff9139ab';c.lineWidth=k*3;c.stroke()
	  c.strokeStyle='#fff5be';c.lineWidth=k;c.stroke()
	 }
	 c.restore()
	}
	if(disc>0){
	 c.globalAlpha=intensity*disc
	 for(let i=0;i<27;i++){
		const a=i*2.4+.06*t,f=1.12+.34*fract(i*.731)+.12*Math.cos(i+t*2)
		line(.93*r*Math.cos(a),.93*r*Math.sin(a),f*r*Math.cos(a),f*r*Math.sin(a),'#ffde7b64',k*1.4)
	 }
	 const g=c.createRadialGradient(-r*.25,-r*.27,0,0,0,r)
	 g.addColorStop(0,'#fffff0');g.addColorStop(.56,close?'#ffdf78':'#fff8bb');g.addColorStop(.92,close?'#ff842c':'#ffbe52');g.addColorStop(1,'#fff6d6')
	 oval(0,0,r,r,g)
	 if(close>0){
	  c.save();c.globalAlpha*=close
	  for(let j=1;j<=120;j++){
	   const angle=j*2.4+t*.04,d=r*.95*Math.sqrt(j/120)
	   oval(Math.cos(angle)*d,Math.sin(angle)*d,.084*r,.035*r,j%2?'#fff5a280':'#ff933740')
	  }
	  c.restore()
	 }
	 for(let i=0;i<6;i++){
		c.save();c.rotate(i*1.64+t*.064)
		c.beginPath();c.arc(r*.88,0,r*(.151+.053*Math.sin(i+t)),0,tau)
		c.strokeStyle='#ffe5a47d';c.lineWidth=1.4*k;c.stroke()
		c.restore()
	 }
	}
	c.globalAlpha=intensity*(1-.78*disc)
	glow(0,0,beam*.46,'#fff3b2ed')
	flare(0,0,beam,'#ffdd8fad')
	flare(0,0,beam*.6,'#fff8dc')
	oval(0,0,r*.91,r*.91,'#fffef0')
	if(recall>0){
	 // Subtle concentric waves, anchored to this Sun even on a reload.
	 for(let i=0;i<2;i++){
		const p=fract(t*.39+i*.5)
		c.globalAlpha=intensity*recall*Math.sin(p*Math.PI)*.73
		c.beginPath();c.arc(0,0,beam*(.35+p*1.3),0,tau)
		c.strokeStyle='#ffe2a2';c.lineWidth=k;c.stroke()
	 }
	}
	c.restore()
  if(n>629&&n<668)mark(c,x+r*.88,y-r*.36,1,'太阳','SUN',shown(n,630,637,1.5)+shown(n,655,667,3),-14)
 }
 function neptune(n,t){
	const rise=between(n,552,598),away=between(n,598,633)
	const x=W*(.54-.39*rise-.56*away),y=H*(.67-.188*rise+.36*away)
	const r=W*(.159+.305*rise-.16*away)
	c.save()
	glow(x,y,r*1.48,'#3386ffa4')
	const rim=c.createRadialGradient(x,y,r*.94,x,y,r*1.18)
	rim.addColorStop(0,'#76ffffa1');rim.addColorStop(.4,'#217bff54');rim.addColorStop(1,'#3563ff00')
	c.fillStyle=rim;c.fillRect(x-r*1.2,y-r*1.2,r*2.4,r*2.4)
	c.translate(x,y);c.rotate(.23)
	c.save();c.beginPath();c.arc(0,0,r,0,tau);c.clip()
	const img=images.neptune
	if(img?.width&&img.height)c.drawImage(img,-r*1.04,-r*1.04,r*2.08,r*2.08)
	else oval(0,0,r,r,'#3055bb')
	const shade=c.createRadialGradient(r*.61,-r*.81,0,r*.62,-r*.83,r*1.89)
	shade.addColorStop(0,'#dcfbffdc');shade.addColorStop(.24,'#178fff2b')
	shade.addColorStop(.62,'#0a195e73');shade.addColorStop(1,'#050b2df9')
	c.fillStyle=shade;c.fillRect(-r,-r,r*2,r*2)
	oval(r*(.35+.18*Math.sin(t*.14)),-r*.14,r*.23,r*.048,'#a4e4ff4e')
	for(let i=0;i<6;i++)oval(Math.sin(t*.08+i)*r*.8,(.12-i*.12)*r,r*.39,r*.007,'#adf2ff42')
	c.restore()
	c.beginPath();c.arc(0,0,r,4.12,6.42);c.strokeStyle='#a4efff';c.lineWidth=1.92*k;c.stroke()
	c.restore()
  mark(c,x+r*.35,y-r*.77,-1,'海王星','NEPTUNE',shown(n,570,613,6),-18)
 }
 // Advancing through a curved sheet of solar wind: at first the edge
 // is a fine arc. The folds spread past the sides and overhead in sequence.
 function wind(n,t,pan){
	const phase=n-BOUNDARY
	const visible=between(n,662,678)*(1-between(n,712,734))
	if(visible<=0)return
	const nearness=between(n,669,700)
	const passed=between(n,699,722)
	const cx=W*(.564-.064*nearness-.047*pan),cy=H*(.34+.119*nearness)
	const colors=['#a495ff','#58f5ed','#9dcdff','#ffba9e']
	c.save();c.globalAlpha*=visible
	const alpha=c.globalAlpha
	glow(cx,cy,W*.66,'#595ce844')
	const anchor=.109+.456*nearness+1.5*passed
	for(let j=0;j<4;j++){
	 const a=anchor*(.77+j*.175)+.027*Math.sin(t*.46+j)
	 const r=W*a,h=H*a*.531
	 const tint=colors[j]
	 c.globalAlpha=alpha*(j===1?.98:.61)*(1-between(phase,8-j*3,18-j*3))
	 if(c.globalAlpha<.005)continue
	 c.save();c.translate(cx,cy)
	 c.rotate(-.155+.026*Math.sin(t*.43)+j*.053)
	 const depth=1+.21*Math.sin(t*.31+j*.47)
	 const edge=i=>{
		const u=i/60,angle=(.858+1.27*u)*Math.PI
		const wave=.042*Math.sin(12*u+t*.47+j)+.014*Math.sin(17*u-t*.65)
		return[r*(1+wave)*Math.cos(angle),h*(depth+wave)*Math.sin(angle)]
	 }
	 const pts=Array.from({length:61},(_,i)=>edge(i))
	 c.beginPath()
	 for(const[x,y]of pts)c.lineTo(x,y)
	 c.strokeStyle=tint+'29';c.lineWidth=15*k*a;c.stroke()
	 c.strokeStyle=tint+'83';c.lineWidth=(2.6+2*a)*k;c.stroke()
	 c.strokeStyle=j===1?'#edffff':tint;c.lineWidth=1.3*k;c.stroke()
	 for(let i=60;i>=0;i--){
		const[x,y]=pts[i],s=1.08+.15*nearness+.075*Math.sin(i*.3-t)
		c.lineTo(x*s,y*s)
	 }
	 c.closePath()
	 const curtain=c.createLinearGradient(0,-h*1.4,0,h*.36)
	 curtain.addColorStop(0,tint+'00');curtain.addColorStop(.28,tint+'5a');curtain.addColorStop(1,tint+'03')
	 c.fillStyle=curtain;c.fill()
	 for(let i=0;i<60;i++){
		const[x,y]=pts[i],s=1.04+.32*fract(i*.391+j*.23+t*.14)
		line(x,y,x*s,y*s,tint+'3d',k)
		if(i%6===0){
		 const z=fract(i*.382+t*(j%2?.085:-.051))
		 const[px,py]=edge(z*60)
		 star(px,py,(2+3*nearness)*k*Math.sin(z*Math.PI),'#eeffff')
		}
	 }
	 c.restore()
	}
	// Small streamers wrap around the outside of the safe landing corridor.
	const sweep=between(n,685,699)*(1-between(n,704,729))
	if(sweep){
	 for(let i=0;i<69;i++){
		const u=fract(i*.618+phase*.071+t*.037),side=i%2?1:-1
		const x=cx+side*W*(.099+u*u*.58)
		const y=cy+H*(fract(i*i*.3765)-.44)*u*1.22
		const w=(1+u*3)*k
		c.globalAlpha=alpha*sweep*Math.sin(u*Math.PI)
		line(x,y,x+(cx-x)*.17,y+(cy-y)*.17,colors[i%4]+'83',w*.64)
		if(i%4===0)star(x,y,w*1.76,'#f6ffe9')
	 }
	}
	c.restore()
 }
 function world(n,t){
	if(n<=739||n>=860)return
	const reveal=between(n,739,760),lit=between(n,758,780)
	const approach=between(n,744,784),leave=between(n,812,860)
	const x=W*(.79-.228*approach-.54*leave),y=H*(.255+.054*approach+.079*leave)
	const r=W*(.013+.05*reveal+.227*approach-.19*leave)
	const rim=between(n,801,819)
	c.save()
	c.globalAlpha*=reveal*(1-leave)
	glow(x,y,r*1.61,'#b0a9ffcf')
	c.translate(x,y);c.rotate(-.32)
	function band(front){
	 if(!rim)return
	 c.save();c.globalAlpha*=rim;c.scale(1,.20)
	 for(const[a,w,color]of[[1.55,.21,'#fdb5de8a'],[1.73,.035,'#ffe6cc'],[1.43,.022,'#89deff']]){
		c.beginPath();c.arc(0,0,r*a,front?0:Math.PI,front?Math.PI:tau)
		c.strokeStyle=color;c.lineWidth=w*r;c.stroke()
	 }
	 c.restore()
	}
	band(false)
	c.save();c.beginPath();c.arc(0,0,r,0,tau);c.clip()
	if(lit===0){
	 // Draw a single dark disc while the rim first comes into view. A
	 // stack of individually translucent cloud bands would show through.
	 c.fillStyle='#0b102e';c.fill()
	}else{
	 cloudBands(r,t,lit)
	}
	c.restore()
	c.beginPath();c.arc(0,0,r*.99,3.11,5.53);c.strokeStyle='#ffe6bd';c.lineWidth=k*(.9+lit);c.stroke()
	band(true)
	if(lit>0){
	 const a=t*.057+n*.09,dx=Math.cos(a)*r*1.34,dy=Math.sin(a)*r*.52
	 if(Math.sin(a)>0||dx*dx+dy*dy>r*r){
		c.globalAlpha*=lit
		oval(dx,dy,r*.108,r*.108,'#ffdfb9')
		oval(dx+r*.025,dy+r*.022,r*.097,r*.097,'#373469')
	 }
	}
	c.restore()
  mark(c,x-r*.85,y-r*.2,-1,'系外行星','',shown(n,767,818,5),-17)
 }
 function cloudBands(r,t,lit){
	const ocean=c.createLinearGradient(0,-r,0,r)
	for(const[u,col]of[[0,'#ffc892'],[.21,'#dc888d'],[.48,'#71447e'],[.69,'#6772d0'],[.92,'#3640a1'],[1,'#748aff']])ocean.addColorStop(u,col)
	c.fillStyle=ocean;c.fillRect(-r,-r,r*2,r*2)
	for(let i=0;i<17;i++){
	 const v=(i-8)/9,w=r*(.011+.066*fract(i*.713))
	 const shift=.32*Math.sin(t*.098+i*3.1)
	 c.beginPath();c.moveTo(-r,r*v)
	 c.bezierCurveTo(-r*.51,r*(v+.21+shift*.26),r*.51,r*(v-.10+shift*.23),r,r*(v+.09))
	 c.lineWidth=w;c.strokeStyle=i%4===1?'#42256c83':i<8?'#ffd6ad85':'#9dcfff7a';c.stroke()
	}
	const dusk=c.createRadialGradient(-r*.55,-r*.9,0,-r*.58,-r*.98,r*2.01)
	dusk.addColorStop(0,'#ffffc7c7');dusk.addColorStop(.32,'#ff947e19')
	dusk.addColorStop(.75,'#1617418f');dusk.addColorStop(1,'#080d2cf3')
	c.fillStyle=dusk;c.fillRect(-r,-r,r*2,r*2)
	// The distant silhouette catches light along the edge first.
	c.globalAlpha*=1-lit
	oval(r*.32*lit,r*.38*lit,r,r,'#0b102e')
 }
 function draw(n,t,camera=null,alpha=1,busy=false){
	const dusk=between(n,604,664),blue=between(n,652,691)
	const milky=require('./galaxy').strength(n)
	const lens=require('./eye').strength(n)
	const beyond=between(n,696,734)*(1-.87*lens),dawn=between(n,738,780)
	const pan=(camera?.x||0)*Math.max(...[[600,640],[670,730],[740,780]].map(([a,b])=>between(n,a,a+3)*(1-between(n,b-3,b))))
	const speed=camera?.thrust||0
	// In the middle of the crossing an opaque JPEG and its lower fill cover
	// the full sky. Keep both layers for dissolves or if the texture is late.
	if(milky===1&&alpha===1&&c.globalAlpha===1&&Math.abs(pan)<1.5&&images.galaxy?.width&&images.galaxy.height){
	 return galaxy(n,t,pan,busy)
	}
	c.save();c.globalAlpha*=alpha
	const sky=c.createLinearGradient(0,0,0,H)
	sky.addColorStop(0,'#040721');sky.addColorStop(.45,'#14234b');sky.addColorStop(1,'#133970')
	c.fillStyle=sky;c.fillRect(0,0,W,H)
	c.save();c.globalAlpha*=dusk*.72
	c.fillStyle='#04091d';c.fillRect(0,0,W,H);c.restore()
	const img=images.dust
	if(img?.width&&img.height){
	 const zoom=Math.max(W/img.width,H/img.height)*(1.23+.17*Math.sin(n*.052))
	 const w=img.width*zoom,h=img.height*zoom
	 c.save();c.globalAlpha*=.56-.29*blue+.31*beyond
	 c.drawImage(img,(W-w)*(.45+.25*Math.sin(n*.028))+.019*W*(Math.sin(t*.08)-pan),(H-h)*(.46+.26*Math.cos(n*.034)),w,h)
	 c.restore()
	}
	if(blue<1){
	c.save();c.globalAlpha*=1-blue
	glow(W*.3,H*.19,W*1.23,'#a2465c62')
	glow(W*.85,H*.39,W*.91,'#f29c5d52')
	c.restore()
	}
	if(blue>0){
	 c.save();c.globalAlpha*=blue
	 glow(W*.08,H*(.66-.34*beyond),W*.94,'#1eb8bb51')
	 glow(W*(.90-.33*beyond),H*.45,W*.91,'#4745aa7a')
	 c.restore()
	}
	if(beyond>0){
	 // A thin band of stars resolves into a galaxy as the last curtain passes.
	 c.save();c.globalAlpha*=beyond
	 const h=.62-.31*between(n,722,785)
	 c.translate(W*(.49-.035*pan),H*h);c.rotate(-.67+.23*dawn)
	 c.save();c.scale(1,.23)
	 glow(0,0,W*1.26,'#c67cc584');glow(W*.47,0,W*.86,'#ffbb8554');c.restore()
	 for(let i=0;i<207;i++){
		const a=fract(i*.618+t*.0021+n*.0013),x=(a-.5)*W*1.89
		const width=.046+.106*fract(i*.725)
		const y=W*((fract(i*i*.594)-.5)*width+.024*Math.sin(a*15+t*.16))
		const size=k*(.52+fract(i*.219)*1.07)
		dot(x,y,size,i%3?'#fdf4d798':'#babdffcc')
	 }
	 flush('#fdf4d798','#babdffcc')
	 c.restore()
	}
	const cx=W*(.5-pan*.094),cy=H*.317
 const focus=lens&&require('./eye').center(n,pan,W,H)
	for(let i=1;i<=146;i++){
	 const u=fract(i*.618034+n*.0012+t*(.0005+.00039*(i%4)))
	 let x=W*u-pan*(i%6),y=H*fract(i*(i*.31519+.053))
   if(focus){
    const dx=x-focus.x,dy=y-focus.y,q=1/(1+24*(dx*dx+dy*dy)/(W*W))
    const bend=q*q*lens*(3.6+.45*Math.sin(2.8*t))
    const cos=Math.cos(bend),sin=Math.sin(bend)
    x=focus.x+dx*cos-dy*sin;y=focus.y+dx*sin+dy*cos
   }
	 const size=k*(.96+.37*(i%3)+.46*Math.sin(t*1.82+i))
	 if(i%19===0)star(x,y,size*2.24,i%2?'#bfefff':'#ffe5c4')
	 else dot(x,y,size,i%3?'#d2fbffbf':'#afacfb94')
	}
	flush('#d2fbffbf','#afacfb94')
	if(milky)galaxy(n,t,pan,busy)
	c.save();c.globalAlpha*=1-milky;solar(n,t);c.restore()
	if(n<635)neptune(n,t)
	wind(n,t,pan)
	if(n>617&&n<654)system.near(n,t,busy)
	if(n<=822){c.save();c.globalAlpha*=1-milky;world(n,t);c.restore()}
	if(lens)eye(n,t,pan,focus)
	const field=(1-milky)*(1-lens)*between(n,578,601)*(1-between(n,788,819))
	if(field){
	 for(let i=1;i<=69;i++){
		const a=i*2.4,run=fract(i*.38196+n*(.026+.002*(i%5))+t*.012)
		const radius=.064+run*run*1.14
		const x=cx+Math.cos(a)*W*radius,y=cy+Math.sin(a)*H*radius
		const s=k*(.45+run*1.47)
		if(x<0||x>W||y<0||y>H)continue
		c.globalAlpha=alpha*field*smooth(run*3)*(1-smooth((run-.83)/.17))
		line(x,y,x+(x-cx)*(.018+.145*speed),y+(y-cy)*(.018+.145*speed),i%3?'#88d5ffaf':'#ffe2ba85',s*.76)
		if(i%5===0)star(x,y,s*2,'#ffe8bc')
	 }
	}
	c.restore()
	if(n>822)world(n,t)
 }
 draw.world=world
 return draw
}
module.exports.sunlight=sunlight
