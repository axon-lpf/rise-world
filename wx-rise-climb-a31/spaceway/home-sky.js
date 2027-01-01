// Both cameras use the same stage distance. Pausing animates the sky but
// cannot unlock a moon, put the sprout closer to home or finish the journey.
const{makeWorld,span}=require('../home-world')
const{active,length}=require('../journey')
const{places}=require('../planet')
const art=require('../art')
const fract=x=>x-Math.floor(x)
const mix=(x,y,p)=>x+(y-x)*p
const arrival=g=>g?.phase==='won'?span(g.time-g.landed,.13,1.12):0
function gardenY({H,bottom=0,W}){
 return H-Math.max(bottom,10)-146-Math.min(W/390,(H-24)/790)*46
}
function approach(n){
 const first=span(n,806,853),sea=span(n,847,900)
 const orbit=span(n,895,935),near=span(n,930,964)
 return{
	x:.821-.165*first-.168*sea-.119*Math.sin(orbit*Math.PI)+.071*orbit-.059*near,
	y:.251+.032*first+.009*sea-.019*Math.sin(orbit*Math.PI)+.039*near,
	r:.009+.058*first+.076*sea+.092*orbit+.187*near
 }
}
module.exports=function homeSky(c,screen,outer){
 const{W,H,safe=24}=screen,k=W/390
 const porch=require('./porch')(c,screen)
 const world=makeWorld(c),{star,oval,line}=art(c)
 const decor=require('../planet-art')(c)
 const gardenSky=require('../garden-sky')(c)
 const floor=gardenY(screen),centre=(safe+135+floor-107*k)/2
 const finalR=Math.min(W*.292,Math.max(16,(floor-107*k-safe-139)*.44))
 function glow(x,y,r,col){
	const v=c.createRadialGradient(x,y,0,x,y,r)
	v.addColorStop(0,col);v.addColorStop(1,col.slice(0,7)+'00')
	c.fillStyle=v;c.fillRect(x-r,y-r,r*2,r*2)
 }
 // The nearer edge of the first ring spreads out past the camera.
 function arch(n,t){
	const p=span(n,824,887),strength=span(n,807,840)*(1-span(n,845,850))
	if(!strength)return
	c.save();c.globalAlpha*=strength
	c.translate(W*(.56+.19*p),H*(.37+.05*p));c.rotate(-.28)
	for(let i=0;i<4;i++){
	 const r=(.23+.92*p*p+.028*i)*W
	 const v=(.12+.59*p*p+.019*i)*H
	 const tint=['#ffeaba','#b2abff','#93f6ff','#f7aacb'][i]
	 c.save();c.scale(r,v)
	 c.beginPath();c.arc(0,0,1,Math.PI*1.02,Math.PI*1.99)
	 c.strokeStyle=tint+'2c';c.lineWidth=.06;c.stroke()
	 c.strokeStyle=tint+'ac';c.lineWidth=1.3/v;c.stroke()
	 c.restore()
	 for(let j=0;j<24;j++){
		const a=Math.PI*(1+fract(j*.618+t*.018+n*.003+i*.37))
		const d=.97+.06*fract(j*.38+i)
		star(Math.cos(a)*d*r,Math.sin(a)*d*v,k*(1+3*p),tint)
	 }
	}
	c.restore()
 }
 // Follow the actual distance travelled, so an ordinary approach, a leap
 // and a pause all meet the same rim at the same place.
 function crossing(n,t,j){
  if(n<=837||n>=851)return
  const u=span(n,837,847),rush=span(n,847,850),v=span(n,837,843)*(1-span(n,849.3,851))
  const radius=W*(.22+.25*u+.74*rush),h=H*(.075+.099*u+.41*rush)
  c.save()
  c.translate(W*(.68-.15*u),H*(.264+.126*u+.18*rush))
  c.rotate(-.36-.12*u)
  const arc=(scale,color,width)=>{
   c.beginPath();c.ellipse(0,0,radius*scale,h*scale,0,0,Math.PI*2)
   c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  const g=c.createLinearGradient(-radius,0,radius,0)
  ;['#79eaff','#d3bfff','#fff1c4','#ffe897','#ffac91'].forEach((s,i)=>g.addColorStop(i/4,s))
  // Moving through the rim in steps separates the layers. A leap
  // threads them together and stretches the departing sparks.
  const burst=j?.step?Math.sin(Math.PI*j.age/j.duration)**2:0
  const wave=span(n,847,848)*(1-span(n,849,850))*(1-burst)
  c.globalAlpha=v*(.18+.12*burst);arc(1,g,18*k)
  c.globalAlpha=v*.43;arc(.935-.23*wave,g,1.1*k);arc(1.085+.30*wave,g,2*k)
  c.globalAlpha=v;arc(1,g,(1.6+2*rush)*k)
  for(let i=0;i<92;i++){
   const a=(i*.618034+t*.009+n*.023)*Math.PI*2,s=.915+.18*fract(i*.393)
   const x=Math.cos(a)*radius*s,y=Math.sin(a)*h*s
   c.globalAlpha=v*(.33+.55*fract(i*.372))
   const tail=.025+.065*rush+.12*burst*u
   line(x,y,x+Math.sin(a)*radius*tail,y-Math.cos(a)*h*tail,g,k*(i%4?.85:1.65))
   if(i%7===0)star(x,y,k*(2+i%4),'#fff7de')
  }
  const theta=3.18+3.45*span(n,840,849.7)
  const x=radius*Math.cos(theta),y=h*Math.sin(theta)
  c.globalAlpha=v;glow(x,y,43*k,'#ffdf8bd9');star(x,y,10*k,'#fffbea')
  c.restore()
 }
 function aurora(n,t,x,y,r){
	const curtain=span(n,939,950)*(1-.68*span(n,951,970))
	if(!curtain)return
	c.save();c.globalAlpha*=curtain
	const u=(n-943)*.046+t*.32
	for(let j=0;j<3;j++){
	 const col=['#68ffd8','#ac8bff','#77dfff'][j]
	 const height=H*(.20+.031*j)
	 function arc(i){
		const d=i/62
		const a=(d-.5)*2.73
		const wave=.038*Math.sin(7*d+u+j)+.022*Math.sin(17*d-u*1.6+j)
		return[x+Math.sin(a)*r*(1.56+.16*j),y-r*Math.cos(a)*(.97+.083*j)+H*wave]
	 }
	 const edge=Array.from({length:63},(_,i)=>arc(i))
	 c.beginPath()
	 for(const[px,py]of edge)c.lineTo(px,py)
	 c.strokeStyle=col+'a3';c.lineWidth=k*(1.4+j*.26);c.stroke()
	 for(let i=edge.length-1;i>=0;i--){
		const[px,py]=edge[i]
		c.lineTo(px+height*.24,py-height*(.55+.16*Math.sin(i*.44+u)))
	 }
	 c.closePath()
	 const v=c.createLinearGradient(0,y-r-height*.55,0,y-r*.12)
	 v.addColorStop(0,col+'00');v.addColorStop(.45,col+'64');v.addColorStop(1,col+'03')
	 c.fillStyle=v;c.fill()
	 for(const[i,[px,py]]of edge.entries()){
		const l=height*(.095+.28*fract(i*.183+u*.2))
		line(px,py,px+l*.45,py-l,col+'41',k*1.6)
	 }
	}
	c.restore()
 }
 function path(n,t,camera,settled){
	const lit=span(n,955,987),wake=span(n,783,807)*(1-settled)
	if(!wake)return
	const cx=W*(.5-(camera?.x||0)*.055),cy=H*.33
	c.save()
	for(let i=1;i<69;i++){
	 const p=fract(i*.382+n*(.025+i%5*.0016)+t*.017)
	 const d=.08+p*p*.92,a=i*2.4
	 const x=cx+Math.cos(a)*W*d,y=cy+Math.sin(a)*H*d
	 if(x<0||x>W||y<0||y>H)continue
	 const size=(.5+p*1.68)*k,v=.022+.112*(camera?.thrust||0)
	 c.globalAlpha=wake*Math.sin(p*Math.PI)
	 line(x,y,x+(x-cx)*v,y+(y-cy)*v,i%3?'#acfcffb0':'#ffda9edb',size*.72)
	 if(i%4===0)star(x,y,size*2.1,'#fffce9')
	}
	// Little porch lights run along the sides, outside the playable lane.
	if(lit)for(let i=0;i<22;i++){
	 const p=fract(i*.435+n*.033+t*.021),side=i%2?-1:1
	 const x=W*(.5+side*(.23+.31*p+.036*Math.sin(p*6+t*.4)))
	 const y=H*(.34+.56*p*p),s=k*(1+4*p)
	 c.globalAlpha=lit*wake*Math.sin(p*Math.PI)
	 glow(x,y,s*6,'#ffab49c4')
	 oval(x,y,s*.7,s,'#ffe897')
	 star(x,y,s*1.74,'#fffddb')
	}
	c.restore()
 }
 return(n,t,camera,g)=>{
	if(n>=973&&!arrival(g)){porch(g,n,t,0);return}
 outer(n,t,camera)
	if(n===780)return
	const sky=span(n,787,900),warm=span(n,935,998),end=arrival(g)
	c.save()
	c.globalAlpha*=sky
	const v=c.createLinearGradient(0,0,0,H)
	v.addColorStop(0,'#101234bf');v.addColorStop(.47,'#0e418937');v.addColorStop(1,'#2556b358')
	c.fillStyle=v;c.fillRect(0,0,W,H)
	c.globalAlpha*=warm
	glow(.15*W,.64*H,W*.94,'#a35ba292')
	glow(.83*W,.75*H,W*.92,'#fc986b84')
	c.restore()
	arch(n,t)
	crossing(n,t,g?.phase==='air'?g.spaceway?.jump:null)
	const localSky=g?.homeStyle?.sky
	if(localSky&&n>980){
	 c.save();c.globalAlpha*=span(n,980,999)*(.45+.55*end)
	 gardenSky(localSky,t,W,H)
	 c.restore()
	}
	const reveal=span(n,802,824)
	if(reveal){
	 const pos=approach(n)
	 const first=span(n,847,850)*(1-span(n,850,863))
	 const x=mix(W*(pos.x+.085*first),W/2,end),y=mix(H*(pos.y+.047*first),centre,end),r=mix(W*pos.r*(1+.62*first),finalR,end)
	 const trip=g&&active(g)
	 const age=trip?.id==='ringLight'?g.time-trip.start:0
	 const light=span(age,0,.5)*(1-span(age,length-.85,length))
	 if(localSky&&n>980){
		c.save();c.globalAlpha*=1-span(n,980,999);aurora(n,t,x,y,r);c.restore()
	 }else aurora(n,t,x,y,r)
	 c.save();c.globalAlpha*=reveal
	 glow(x,y,r*1.9+30*k,'#6ce7ff7f')
	 const gain=span(n,876,900)
   const j=g?.spaceway?.jump
   const pass=g?.phase==='air'&&j?.glide==='moon'?Math.min(1,j.age/j.duration):0
	 world(x,y,r,g?.homeSeed||1,n,t,light,false,gain&&g?()=>{
		c.save();c.globalAlpha*=gain
		const count=places.filter(stage=>g.peak>=stage).length
		const fresh=g.peak===g.n&&places[count-1]===g.n
		decor.lampMap(count,t,fresh?1.85*(count-1)/count+g.time-g.landed:4,-1,true)
		c.restore()
	 }:null,pass,n>917&&n<923?{
    x:W*.264,y:H*.385+Math.sin(t*2)*2*k,
    weight:span(n,917,919.7)*(1-span(n,920.3,923))
   }:null)
   const {mark,shown}=require('../celestial')
   mark(c,x-r*.81,y-r*.22,-1,'我的星球','',shown(n,884,912,6)+shown(n,927,956,5),-12)
   if(n>917&&n<923)mark(c,W*.264,H*.385+Math.sin(t*2)*2*k,-1,'小卫星','',shown(n,917,923,1.6),-14)
	 if(end&&g.memories?.crown){
		c.save();c.translate(x+r*.71,y-r*.74);c.rotate(.46)
		const scale=Math.min(k,r/90)
		c.scale(scale,scale);decor.crown(0,t,end);c.restore()
	 }
	 c.globalAlpha*=1-span(n,840,850)
	 star(x,y,(8+Math.sin(t*2)*2)*k,'#fffbd4')
	 c.restore()
	}
	if(n<970)path(n,t,camera,Math.max(end,span(n,958,970)))
 if(n>=959)porch(g,n,t,end)
	if(end){
	 const shade=c.createLinearGradient(0,safe+90,0,safe+166)
	 shade.addColorStop(0,'#0d143db9');shade.addColorStop(1,'#0d143d00')
	 c.save();c.globalAlpha*=end;c.fillStyle=shade;c.fillRect(0,0,W,safe+166);c.restore()
	}
 }
}
module.exports.approach=approach
module.exports.gardenY=gardenY
module.exports.arrival=arrival
