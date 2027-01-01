// Small procedural portraits on the two existing Jovian stops.
const {mark,shown}=require('./celestial')
module.exports=function moons(c,W,H,n,t){
 const ice=n>=330
 const gain=ice?shown(n,331,350,6):shown(n,312,329,6)
 if(!gain)return
 const u=(n-(ice?340:320))/10
 const r=W*(.065+.083*gain)
 const x=W*((ice?.68:.36)+u*.135),y=H*((ice?.30:.314)+.028*u)
 c.save();c.globalAlpha*=gain
 c.translate(x,y);c.scale(r,r)
 const halo=c.createRadialGradient(0,0,.91,0,0,1.57)
 halo.addColorStop(0,ice?'#b5eeff8c':'#ff873f80');halo.addColorStop(1,ice?'#4485dd00':'#fe512a00')
 c.fillStyle=halo;c.fillRect(-1.6,-1.6,3.2,3.2)
 c.save();c.beginPath();c.arc(0,0,1,0,Math.PI*2)
 c.fillStyle=ice?'#96b9cf':'#e0a044';c.fill();c.clip()
 c.rotate((ice?-.56:.38)+t*.018)
 for(let i=0;i<23;i++){
  const y0=.88*Math.sin(4.32*i),x0=.92*Math.cos(i*2.21)
  const s=.022+(i*.316%1)**2*.19
  c.fillStyle=ice?(i%3?'#effdff4d':'#74a3b460'):(i%3?'#ac3f2e91':'#ffe792cd')
  c.beginPath();c.arc(x0,y0,s,0,Math.PI*2);c.fill()
  if(ice&&i<12){
   c.beginPath();c.moveTo(-1,y0)
   c.quadraticCurveTo(x0*.72,y0*.41,x0,y0*.5)
   c.lineTo(x0+.16,y0*.68);c.lineTo(1,y0+.32*Math.sin(i))
   c.strokeStyle=i%3?'#753e3fa8':'#fff6d2';c.lineWidth=i%2?.018:.011;c.stroke()
  }
  if(!ice&&i%4===0){
   c.beginPath();c.arc(x0,y0,s*.62,0,Math.PI*2)
   c.fillStyle='#573034';c.fill()
   c.strokeStyle='#fff5a3';c.lineWidth=.016;c.stroke()
  }
 }
 const shade=c.createRadialGradient(-.48,-.57,.04,-.48,-.57,1.61)
 shade.addColorStop(0,ice?'#f3feffed':'#ffefa0e6');shade.addColorStop(.52,'#ffffff00')
 shade.addColorStop(.78,'#28194579');shade.addColorStop(1,'#061236ef')
 c.fillStyle=shade;c.fillRect(-1.5,-1.5,3,3);c.restore()
 c.beginPath();c.arc(0,0,.99,2.74,5.34);c.lineWidth=.024;c.strokeStyle=ice?'#e4fcff':'#ffe6a7';c.stroke()
 if(!ice)for(let i=0;i<18;i++){
  const a=(t*.69+.373*i)%1
  c.fillStyle=i%2?'#ffab57':'#ffeb93'
  c.globalAlpha=gain*(1-a)
  c.beginPath();c.arc(-.76-a*(.72+.39*Math.sin(i*1.63)),-.63-1.52*a+1.39*a*a,.024,0,Math.PI*2);c.fill()
 }
 c.restore()
 const d=ice?-1:1
 mark(c,x+d*r*.95,y-r*.25,d,ice?'木卫二':'木卫一',ice?'EUROPA':'IO',gain,-15)
}
