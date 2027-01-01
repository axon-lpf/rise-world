// The rear and side cameras share the same sky, clock and Martian orbit.
const{smooth}=require('./model')
const art=require('./art')

module.exports=function voyage(ctx,W,H,images){
	const{oval,line,star,poly}=art(ctx)
	const scale=W/ 390
	const tau=Math.PI*2
	const field=Array.from({length:103},(_,i)=>({
		u:(i*.618034)%1,v:(i*i*.0317+ i*.317)%1,
		speed:.007+ (i%4)*.002,r:(.5+ (i%7)*.16)*scale
	}))

	function haze(x,y,w,h,color,tilt=0){
		ctx.save()
		ctx.translate(x,y)
		ctx.rotate(tilt)
		ctx.scale(w,h)
		const g=ctx.createRadialGradient(0,0,0,0,0,1)
		g.addColorStop(0,color)
		g.addColorStop(1,color.slice(0,7)+'00')
		ctx.fillStyle=g
		ctx.fillRect(-1,-1,2,2)
		ctx.restore()
	}

	function sky(n,t){
		const warm=smooth((n-166)/32)
		const zoom=1.05+ .37*smooth((n-140)/60)
		const fog=images.dust
		ctx.save()
		ctx.fillStyle='#030b26'
		ctx.fillRect(0,0,W,H)
		if(fog?.width&&fog.height){
			const s=Math.max(W/fog.width,H/fog.height)*zoom
			const w=fog.width*s,h=fog.height*s
			ctx.globalAlpha=.32+ .61*smooth((n-148)/22)
			ctx.drawImage(fog,(W-w)*(.5+.13*Math.sin(t*.11)),(H-h)*.36,w,h)
		}
		ctx.globalAlpha=1
		haze(W*.18,H*.45,W*.65,H*.41,'#3442a277',-.54)
		if(warm>0){
			ctx.globalAlpha=warm
			haze(W*.83,H*.63,W*1.14,H*.24,'#cb504b85',-.64)
			haze(W*.04,H*.47,W*1.20,H*.15,'#ff8f5b4d',-.72)
		}
		const speed=n-140
		for(let i=0;i<field.length;i++){
			const p=field[i]
			const x=W*((p.u-(t+speed*.8)*p.speed%1+1)%1)
			const y=H*((p.v+speed*p.speed*.54+t*p.speed*.27)%1)
			ctx.globalAlpha=.53+.36*Math.sin(i*1.71+t*1.93)
			if(i%14===0)star(x,y,p.r*3.2,'#fff2bc')
			else oval(x,y,p.r,p.r,i%4?'#d5eaff':'#ffe0cb')
		}
		ctx.restore()
	}

	// Drop the lunar horizon through the frame. Only the top part of the
	// photograph blends into the star field, leaving the ground opaque.
	function lunarPass(n,t,rect){
		const image=images.lander
		const{x,y,w,h}=rect
		const lift=smooth((n-147)/26)
		const skyBlend=smooth((n-140)/12)
		const top=y+H*.86*lift
		if(image?.width&&image.height&&top+.207*h<H){
			ctx.save()
			const slice=(a,b,alpha)=>{
				if(alpha<=0||top+h*a>=H)return
				ctx.globalAlpha=alpha
				ctx.drawImage(image,0,a*image.height,image.width,(b-a)*image.height,
					x,top+h*a,w,(b-a)*h)
			}
			slice(0,.207,1-skyBlend)
			for(let i=0;i<10;i++){
				const a=.207+i*.005
				slice(a,a+.005,1-skyBlend*(1-smooth((i+.5)/10)))
			}
			slice(.257,1,1)
			ctx.restore()
		}
		if(n>141&&n<173){
			const horizon=top+.288*h
			ctx.save()
			ctx.globalAlpha=smooth((n-141)/10)*(1-smooth((n-162)/11))
			haze(W*.71,horizon-H*.02,W*.67,H*.09,'#8bc8ffa8',-.07)
			haze(W*.82,horizon-H*.033,W*.45,H*.027,'#ffdbbbac',-.07)
			// Foreshortened glints travel towards the viewer along the lunar plain.
			for(let i=0;i<23;i++){
				const d=((i*.38197+t*.092+(n-140)*.046)%1)**2
				const px=W*(.5+((i*1.618)%1-.5)*(.65+1.6*d))
				const py=horizon+H*(.036+d*.77)
				if(py>H)continue
				const size=scale*(1+3*d)
				oval(px,py,size*2.2,size*.48,'#c9eeffad')
			}
			ctx.restore()
		}
	}

	function meteors(n,t){
		const activity=smooth((n-147)/11)*(1-smooth((n-162)/12))
		if(!activity)return
		ctx.save()
		for(let i=0;i<8;i++){
			const phase=(t*(.145+.024*(i%4))+i*.382+(n-147)*.03)%1
			const x=W*(1.17-phase*1.56),y=H*(.09+.038*((i*5)%6)+phase*.265)
			const size=scale*(i%3===0?3.8:2.4)
			const gold=i%3===0
			ctx.globalAlpha=activity*smooth(phase/.16)*(1-smooth((phase-.67)/.27))
			const len=W*(.13+(i%3)*.04+.087*activity)
			const dy=len*H/W*.17
			const tail=ctx.createLinearGradient(x,y,x+len,y-dy)
			tail.addColorStop(0,gold?'#fff3cc':'#c2ffff')
			tail.addColorStop(.28,gold?'#ffc775a6':'#67cbffb0')
			tail.addColorStop(1,'#7aa5ff00')
			poly([x,y+size*.41,x+len,y-dy,x,y-size*.41],tail)
			haze(x,y,size*5,size*3,gold?'#ffc76ace':'#66dfffbd',-.34)
			star(x,y,size*1.4,'#fffde6')
		}
		// A second, shorter stream catches up at the crossing of the mare.
		const burst=smooth((n-156)/4)*(1-smooth((n-160)/4))
		if(burst){
			for(let i=0;i<13;i++){
				const p=(i*.271+t*.24+n*.071)%1
				const x=W*(1.17-p*1.42),y=H*(.14+(i%5)*.025+p*.22)
				ctx.globalAlpha=burst*Math.sin(p*Math.PI)*.84
				line(x,y,x+W*.055,y-H*.0085,'#ffdd993d',1.5*scale)
				star(x,y,scale*(1.5+(i%4)),i%2?'#ffe5ac':'#d5ffff')
			}
		}
		ctx.restore()
	}

	function planet(n,t){
		if(n<=163||n>=240)return
		const approach=smooth((n-163)/37)
		const recede=smooth((n-200)/40)
		const x=W*(.72-.35*approach+.48*recede+.015*Math.sin(t*.32))
		const y=H*(.234+.045*approach+.19*recede+.007*Math.sin(t*.24))
		const r=W*(.019+.32*approach**1.65-.21*recede)
		ctx.save()
		ctx.globalAlpha=smooth((n-163)/5)*(1-smooth((n-228)/12))
		const moon=(i,front)=>{
			const phase=t*(i?.34:.51)+n*.12+i*3.1
			if((Math.sin(phase)>0)!==front)return
			const dx=Math.cos(phase)*r*(i?1.65:1.29)
			const dy=Math.sin(phase)*r*.36-dx*.31
			const size=r*(i?.039:.066)
			ctx.save()
			ctx.translate(x+dx,y+dy)
			ctx.scale(size,size)
			ctx.rotate(phase*.61)
			poly([-1,-.32,-.46,-.94,.64,-.74,1.07,.13,.37,.98,-.78,.61],'#392938')
			poly([-1,-.32,-.46,-.94,.64,-.74,.1,.17,-.78,.61],'#c5886f')
			line(-.91,-.31,-.46,-.84,'#ffe4bc',.16)
			ctx.restore()
		}
		moon(0,false);moon(1,false)
		haze(x,y,r*1.75,r*1.75,'#ff7244cb')
		haze(x-r*.58,y-r*.65,r*.99,r*.64,'#ffa777a3',-.55)
		ctx.save()
		ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.clip()
		const mars=images.mars
		if(mars?.width&&mars.height)ctx.drawImage(mars,x-r*1.045,y-r*1.045,r*2.09,r*2.09)
		else oval(x,y,r,r,'#d9734f')
		const shade=ctx.createLinearGradient(x-r*.64,y-r*.74,x+r*.69,y+r*.69)
		shade.addColorStop(0,'#ffe4bbd9')
		shade.addColorStop(.29,'#ff71294d')
		shade.addColorStop(.74,'#67123b3d')
		shade.addColorStop(1,'#150e29e6')
		ctx.fillStyle=shade;ctx.fillRect(x-r,y-r,r*2,r*2)
		ctx.restore()
		const edge=ctx.createLinearGradient(x-r*.7,y-r*.7,x+r*.4,y+r*.4)
		edge.addColorStop(0,'#ffe9c4')
		edge.addColorStop(.64,'#ff8b6899')
		edge.addColorStop(1,'#ff8b6800')
		ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.strokeStyle=edge
		ctx.lineWidth=Math.max(.8,r*.014);ctx.stroke()
		// Keep the limb light attached to the planet through the camera turn.
		const light=smooth((n-189)/11)*(1-smooth((n-200)/9))
		if(light){
			const angle=3.69+.25*Math.sin(t*.46)+.022*(n-200)
			const sx=x+r*Math.cos(angle),sy=y+r*Math.sin(angle)
			ctx.save()
			ctx.globalAlpha=light*(.85+.15*Math.sin(t*2))
			haze(sx,sy,r*.32,r*.30,'#ffae56e3')
			haze(sx,sy,r*.46,r*.036,'#ffeabcdd',-.09)
			star(sx,sy,r*.065,'#fff9dd')
			ctx.restore()
		}
		moon(0,true);moon(1,true)
  const {mark,shown}=require('../celestial')
  mark(ctx,x+r*.94,y+r*(.4*smooth((n-190)/10)-.25),1,'火星','MARS',shown(n,171,222,6),-13)
		ctx.restore()
	}

	return function draw(n,t,rect){
		sky(n,t)
		if(rect)lunarPass(n,t,rect)
		planet(n,t)
		if(n<174)meteors(n,t)
	}
}
