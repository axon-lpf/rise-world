const{beltRoute,clamp,smooth}=require('./model')
const art=require('./art')
const tau=Math.PI*2
const endZ=beltRoute[beltRoute.length-1].z
const fract=x=>x-Math.floor(x)
const mix=(a,b,t)=>a+(b-a)*t

// Keep the planet, its highlight and the moons on the same path while
// leaving the belt. The side camera continues from precisely p = 1.
function jovian(c,W,H,images,p,time,departure=0,placement){
 const near=smooth((p-.15)/.85),out=smooth(departure)
 const x=placement?.x??W*mix(.73-.17*near,.55,out),y=placement?.y??H*mix(.244+.048*near,.72,out)
 const r=placement?.r??W*mix(.032+.34*near*near,.49,out)
 if(y-r>H*1.07)return
 const{oval}=art(c)
 c.save()
 const halo=c.createRadialGradient(x,y,r*.85,x,y,r*1.54)
 halo.addColorStop(0,'#ffc78369');halo.addColorStop(.34,'#ff945d23');halo.addColorStop(1,'#f4974600')
 c.fillStyle=halo;c.fillRect(x-1.55*r,y-1.55*r,3.1*r,3.1*r)
 c.save()
 c.translate(x,y);c.rotate(-.14+out*.14)
 c.beginPath();c.arc(0,0,r,0,tau);c.clip()
 if(images.jupiter?.width&&images.jupiter.height){
	const s=r*1.035
	c.drawImage(images.jupiter,-s,-s,2*s,2*s)
 }else{
	oval(0,0,r,r,'#cd916c')
	for(let i=-4;i<=4;i++)oval(0,r*i*.19,r,r*.046,i%2?'#a16959':'#e3b794')
 }
 const glow=c.createLinearGradient(-r,-r,r*.7,r*.7)
 glow.addColorStop(0,'#ffdc9166');glow.addColorStop(.52,'#ee743210');glow.addColorStop(1,'#0e10304d')
 c.fillStyle=glow;c.fillRect(-r,-r,2*r,2*r)
 c.beginPath();c.arc(0,0,r*.994,2.98,5.1);c.strokeStyle='#ffdfa587';c.lineWidth=1.6;c.stroke()
 c.restore()
 if(placement&&r>W*.39&&require('./jupiter').mode==='wake'){
  c.save();c.globalAlpha*=smooth((r/W-.39)/.46)
  const rim=c.createRadialGradient(x,y,r*.59,x,y,r*1.075)
  for(const [stop,tint]of [[0,'#100922db'],[.65,'#29143957'],[.8,'#ff9a3800'],[.844,'#fff2b8bd'],[.87,'#ffad5f79'],[1,'#ff9a3800']])rim.addColorStop(stop,tint)
  c.fillStyle=rim;c.fillRect(0,0,W,H);c.restore()
 }
 for(let i=0;i<3;i++){
	const a=time*(.023+i*.014)+i*2.3+.7
	const dx=Math.cos(a)*(r*(1.43+i*.47)+W*.055),dy=Math.sin(a)*r*.23-dx*.31
	if(Math.sin(a)<0&&dx*dx+dy*dy<r*r)continue
	const size=W*(.006+i*.002+near*.006)
	oval(x+dx,y+dy,size,size,'#473b45')
	oval(x+dx-size*.19,y+dy-size*.16,size*.84,size*.84,i===1?'#b5ceee':'#f9d199')
 }
 if(!departure&&!placement&&p>.52){
  const {mark,shown}=require('../celestial')
  mark(c,x-r*.86,y-r*.23,-1,'木星','JUPITER',shown(p,.52,1.18,.16),18)
 }
 c.restore()
}

// Fixed, asymmetric rock meshes. Vertex normals are shaded again as the
// rock turns so the lit edge always faces the same distant light source.
const meshes=Array.from({length:9},(_,m)=>{
 const rim=[]
 for(let i=0;i<10;i++){
	const a=tau*i/10,r=.8+.27*fract((i+3)*(m+19)*.4313)
	rim.push([Math.cos(a)*r,Math.sin(a)*r*(.62+.28*fract(m*.317))])
 }
 return rim
})
const tones=[
 ['#1b2035','#313850','#464b62','#706c76','#a58f83','#f3bd88'],
 ['#1e243a','#303b52','#41536d','#627ba0','#91acc6','#e4e2db'],
 ['#241d32','#493440','#664647','#8e5d52','#c48864','#f6cb8c']
]
function stone(c,x,y,r,a,index){
 const rim=meshes[index%meshes.length],palette=tones[index%3]
 const co=Math.cos(a),si=Math.sin(a)
 c.save();c.translate(x,y);c.scale(r,r);c.rotate(a)
 c.beginPath()
 for(const v of rim)c.lineTo(v[0],v[1])
 c.closePath();c.fillStyle=palette[1];c.fill()
 if(r<4){c.restore();return}
 let prev=rim[9]
 const cx=-.18+.13*Math.sin(index),cy=-.075
 for(let j=0;j<10;j++){
	const v=rim[j],dx=v[0]-prev[0],dy=v[1]-prev[1]
	const lit=((dx*co-dy*si)*.76-(dx*si+dy*co)*.64)/(Math.sqrt(dx*dx+dy*dy)||1)
	c.beginPath();c.moveTo(prev[0],prev[1]);c.lineTo(v[0],v[1]);c.lineTo(cx,cy);c.closePath()
	c.fillStyle=palette[Math.min(4,Math.floor(2.25+lit*2.16))];c.fill()
	if(lit>.58){
	 c.beginPath();c.moveTo(prev[0],prev[1]);c.lineTo(v[0],v[1])
	 c.strokeStyle=palette[5];c.lineWidth=.046;c.stroke()
	}
	prev=v
 }
 if(r>13){
	c.globalAlpha*=.47
	for(let j=0;j<4;j++){
	 const px=Math.cos(2.3*j+index)*.43,py=Math.sin(2.3*j+index)*.37
	 c.beginPath();c.arc(px,py,.045+.019*j,0,tau);c.fillStyle=palette[0];c.fill()
	}
 }
 c.restore()
}
function beltSky(c,W,H,images){
 const{oval,line,star}=art(c),k=W/390
 const field=Array.from({length:82},(_,i)=>({
	start:fract((i+1)*.618033),side:i%2?1:-1,
	span:.99+.82*fract(i*.539),height:-.38+1.63*fract(i*i*.03212+.817*i),
	r:.033+.126*fract(i*.307),spin:(i%3===0?-1:1)*(.07+.14*fract(i*.712)),
	tint:i%7===0?2:i%2
 }))
 const stones=field.map((item,i)=>({item,i,z:0}))
 return function draw(camera,t){
	const p=clamp(camera.z/endZ),speed=camera.thrust
	const density=smooth(p*3.5)*(1-smooth((p-.65)/.35))
	const blue=smooth((p-.3)/.35),warm=smooth((p-.64)/.32)
	const base=c.createLinearGradient(0,0,0,H)
	base.addColorStop(0,'#040923');base.addColorStop(.47,'#172b55');base.addColorStop(1,'#194d77')
	c.fillStyle=base;c.fillRect(0,0,W,H)
	const nebula=images.dust
	if(nebula?.width&&nebula.height){
	 const zoom=Math.max(W/nebula.width,H/nebula.height)*(1.14+.38*p)
	 const w=nebula.width*zoom,h=nebula.height*zoom
	 c.save();c.globalAlpha=.61
	 c.drawImage(nebula,(W-w)*(.46+.15*p)-camera.x*W*.027,(H-h)*(.45-.23*p),w,h)
	 c.restore()
	}
	const cx=W*(.5-camera.x*.095),cy=H*(.292-camera.lift*.015)
	const light=c.createRadialGradient(cx,cy,0,cx,cy,W*1.07)
	light.addColorStop(0,'rgba('+Math.round(mix(109,255,warm))+','+Math.round(mix(207,161,warm))+','+Math.round(mix(255,109,warm))+',.38)');light.addColorStop(1,'#18295500')
	c.save();c.globalAlpha=.62+.34*blue
	c.fillStyle=light;c.fillRect(0,0,W,H);c.restore()
	c.save()
	for(let i=1;i<=114;i++){
	 const u=fract(i*.618034+.018*p+t*.00094),v=fract(i*i*.4183)
	 const x=W*u-camera.x*(i%4),y=H*v
	 const size=k*(.6+.65*fract(i*.19)+.31*Math.sin(t*1.9+i))
	 if(i%17===0)star(x,y,size*3,'#ffe7bb')
	 else oval(x,y,size,size,'#e3f6ffbf')
	 if(speed>.08&&i%3===0)line(x,y,x+(x-cx)*.046*speed,y+(y-cy)*.046*speed,'#a7dfff88',k)
	}
	c.restore()
	jovian(c,W,H,images,p,t)
	const fade=1-smooth((p-.82)/.17)
	if(fade<=0)return
	for(const s of stones)s.z=fract(s.item.start-camera.z/26-t*.0019)
	stones.sort((a,b)=>b.z-a.z)
	c.save()
	for(const{item:f,i,z}of stones){
	 const d=.79+z*15
	 const side=f.side*f.span
	 const x=cx+W*(side-.12*camera.x)/d
	 const y=cy+H*(f.height+.035*camera.lift)/d
	 const r=W*f.r/d*(1.03+.52*density)
	 if(x+r<0||x-r>W||y+r<0||y-r>H)continue
	 const far=smooth((z-.25)/.59)
	 c.globalAlpha=fade*(.76+.24*density)*(1-smooth((z-.68)/.32))*(1-.69*far)
	 if(i%4===0&&density<1)c.globalAlpha*=density
	 stone(c,x,y,r,t*f.spin+i+camera.z*.021,i*9+f.tint*4+i%7*3)
	}
	// A few much closer bodies cross the lower corners. The clear corridor
	// is wider than the two green pads, even at the tightest bend.
	for(let j=0;j<6;j++){
	 const u=fract(j*.497+j*.179-camera.z/27-t*.0025)
	 const side=j%2?1:-1,z=.93+u*5.2
	 const y=H*(.32+(.86+.24*Math.cos(j*1.7))/z)
	 const x=cx+side*W*(1.04+.13*Math.sin(j*2))/z
	 const r=W*(.244+.072*Math.cos(j*1.8))/z
	 if(x-r>W||x+r<0||y-r>H)continue
	 c.globalAlpha=fade*density*(1-smooth((u-.33)/.45))
	 stone(c,x,y,r,side*.09*t+j*2.41,8+j)
	}
	c.restore()
 }
}
module.exports=beltSky
module.exports.jovian=jovian
