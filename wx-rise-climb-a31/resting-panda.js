// Standing boatman. Both feet stay on the deck as weight shifts over the pole.
module.exports=function(c){
 const {oval,line}=require('./art')(c)
 const ink='#102338',cream='#fffef2',rose='#ff9e88'
 return function panda(t,happy){
  const phase=t*2.76,stroke=Math.sin(phase),lift=Math.max(0,Math.cos(phase))
  const wave=.5-.5*Math.cos(t*1.67),lean=stroke*3.3
  const y=-29+1.8*Math.sin(phase+.7)-3*happy
  oval(0,-2,23,3,'#35443b8c')
  // Planted feet and flexing knees.
  for(const d of [-1,1]){
   line(lean+d*7,y+10,d*10,-6,ink,10)
   oval(d*11,-4,8,4.4,ink)
  }
  oval(lean,y+7,16,16,ink)
  oval(lean-1,y+9,13.3,12.1,'#ccdfdc')
  oval(lean-2,y+7,12.5,10.5,cream)
  // The lower end leaves the river on the return stroke.
  const x=lean+20+stroke*6,h=y+lift*-7+3
  const dx=15+13*stroke,dy=39-10*lift
  const tip=x+dx,wet=lift<.38
  if(wet){
   const a=.5-.5*stroke
   c.save();c.globalAlpha*=Math.min(1,(.38-lift)*5)
   oval(tip,h+dy,7+7*a,2.3,'#d5ffeb')
   oval(tip,h+dy,5+7*a,1.3,'#328f8f')
   for(const d of [-1,1])oval(tip+8*d,h+dy-3-6*a*(1-a),1.6,1.9,'#ecfff4')
   c.restore()
  }
  for(const [w,col] of [[4.5,'#52392b'],[2.7,'#ffc765']])line(x-dx*.78,h-dy*.78,tip,h+dy,col,w)
  for(const f of [-.6,-.15,.3,.75])line(x+dx*f-1.5,h+dy*f+.5,x+dx*f+1.5,h+dy*f-.5,'#7c603d',1.5)
  line(lean+6,y+1,x,h,ink,10);oval(x,h,6.4,6.2,ink)
  // A broad greeting, with a faster return wave after a perfect landing.
  const raise=Math.max(wave*wave,happy)
  const a=1.05-raise*2.1+.38*raise*Math.cos(t*12)
  const px=lean-12-16*Math.cos(a),py=y+3+16*Math.sin(a)
  line(lean-7,y+3,px,py,ink,10)
  c.save();c.translate(px,py);c.rotate(a-.34)
  oval(0,0,6.3,7,ink)
  if(raise>.2){
   oval(0,1,2.9,2.3,'#e08d8b')
   for(let i=-1;i<=1;i++)oval(i*2.8,-2.4-Math.cos(i),1.05,1.15,'#ffb49e')
  }
  c.restore()
  // Head and muzzle follow the shoulders, not the rocking of the raft.
  c.save();c.translate(lean-.6,y-13-happy*1.8);c.rotate(.10*stroke-.13*raise)
  for(const d of [-1,1]){
   oval(d*13,-10,6.6,6.9,ink);oval(d*13,-10,3.7,3.9,'#495366')
  }
  oval(0,0,19,16,ink);oval(0,0,17.6,14.7,'#d1e0dc');oval(0,-1.4,17.25,13.1,cream)
  for(const d of [-1,1]){
   c.save();c.translate(d*7.6,-.6);c.rotate(-d*.46)
   oval(0,0,4.8,6.1,ink);c.restore()
   const a=d*7.3
   if(Math.cos(t*2.31)>.994||happy>.55){
    c.beginPath();c.arc(a,.25,2.4,3.35,6.1);c.strokeStyle=cream;c.lineWidth=1.4;c.stroke()
   }else{
    oval(a-.75,-1.9,1.5,1.7,cream)
    oval(a+1,.55,.7,.7,'#99cee1')
   }
   oval(d*12.4,4,2.8,1.5,rose)
  }
  oval(0,3,2.3,1.6,ink);line(0,3,0,5.4,ink,1)
  oval(0,6.3,2.6,1.75+raise,ink);oval(0,7.1,1.55,.7+raise*.56,rose)
  c.restore()
 }
}
