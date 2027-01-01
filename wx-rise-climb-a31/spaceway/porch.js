const {span}=require('../home-world')
const records=require('../souvenirs')
const lit=n=>Math.max(0,Math.min(9,n-990))
module.exports=function porch(c,{W,H,safe=24,dpr=1}){
 const {star,oval,line}=require('../art')(c)
 const yard=require('../home-garden')(c)
 const k=Math.min(W/390,H/780)
 function halo(x,y,r,color){
  const v=c.createRadialGradient(x,y,0,x,y,r)
  v.addColorStop(0,color);v.addColorStop(1,color.slice(0,7)+'00')
  c.fillStyle=v;c.fillRect(x-r,y-r,r*2,r*2)
 }
 const puff=typeof c.ellipse==='function'?(x,y,w,h,col)=>{
  c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=col;c.fill()
 }:oval
 function cloud(x,y,w){
  c.save();c.translate(x,y);c.scale(w,w)
  for(let i=-3;i<=3;i++){
   const h=.09+.06*Math.cos(i*2.4)
   puff(i*.12,.015,.16,h,'#ffebdb')
   puff(i*.12,.04,.16,h*.78,'#eee1ee')
  }
  puff(0,.072,.5,.056,'#d4cbe9')
  c.restore()
 }
 // Only the outgoing scenery is held for the dissolve. Lights remain live.
 let shot,attempt
 return function draw(g,n,t,end,backgroundOnly=false){
  const day=span(n,959,973),approach=span(n,976,989)
  if(!day)return
  if(!backgroundOnly){
   if(g?.phase!=='won'||end===1||shot&&shot.reward!==g.reward)shot=null
   if(g?.phase==='won'&&g.reward&&attempt!==g.reward&&g.time>g.landed&&end<1){
    attempt=g.reward
    if(typeof wx!=='undefined'&&wx.createOffscreenCanvas)try{
     const scale=Math.min(dpr,Math.sqrt(800000/(W*H)))
     const width=Math.ceil(W*scale),height=Math.ceil(H*scale)
     const layer=wx.createOffscreenCanvas({type:'2d',width,height})
     const ctx=layer.getContext('2d')
     ctx.scale(width/W,height/H)
     porch(ctx,{W,H,safe})(g,n,t,0,true)
     shot={layer,reward:g.reward}
    }catch(e){shot=null}
   }
  }
  if(shot){
   c.save();c.globalAlpha*=1-end
   try{c.drawImage(shot.layer,0,0,W,H)}catch(e){shot=null}
   c.restore()
  }
  if(!shot&&end<1){
  c.save();c.globalAlpha*=day*(1-end)
  const sky=c.createLinearGradient(0,0,0,H)
  for(const [u,color] of [[0,'#263a88'],[.24,'#649de5'],[.43,'#ffb5a5'],[.52,'#ffde9d'],[.73,'#706ca8'],[1,'#27396b']])sky.addColorStop(u,color)
  c.fillStyle=sky;c.fillRect(0,0,W,H)
  const sx=W*(.25+.04*approach),sy=H*.397
  halo(sx,sy,W*.46,'#fff2ae');oval(sx,sy,W*.066,W*.066,'#fff7ce')
  for(let i=0;i<18;i++){
   const u=(i*.382+n*.023+t*.002)%1
   c.save();c.globalAlpha*=.76*Math.sin(u*Math.PI)
   cloud(W*(.5+(i%2?1:-1)*(.24+.3*Math.sin(i*37+t*.065))),H*(.12+.85*u),W*(.18+.31*u))
   c.restore()
  }
  for(let j=0;j<4;j++){
   const y=H*(.49+j*.099-.065*approach)
   c.beginPath();c.moveTo(0,H)
   for(let i=0;i<=54;i++){
    const u=i/54,v=u*7+j*2+(n-980)*.023
    c.lineTo(u*W,y+H*(.043*Math.sin(v)+.011*Math.cos(v*3)+.007*Math.sin(v*8)))
   }
   c.lineTo(W,H);c.closePath()
   c.fillStyle=['#bb849ca6','#816e9fc9','#52588cdd','#283c6c'][j];c.fill()
  }
  if(approach&&g){
   c.save();c.globalAlpha*=approach
   const s=k*(.36+.43*approach),y=H*(.338+.012*approach)
   c.translate(W*.5,y);c.scale(s,s)
   halo(0,-22,186,'#ffdb8799')
   yard(t,g.homeSeed||1,4,null,null,records.collection(g),g.homeStyle)
   c.restore()
  }
  c.restore()
  }
  if(backgroundOnly||n<988||!g)return
  const age=g.time-g.landed,count=lit(g.n)
  if(g.phase==='won'&&age>=1.62)return
  c.save();c.globalAlpha*=span(n,988,990)*(g.phase==='won'?1-span(age,.84,1.62):1)
  const x=i=>W*(.12+.095*i),y=i=>Math.max(safe+78,H*.177)+Math.sin(i*Math.PI/8)*18*k
  for(let i=0;i<9;i++){
   if(i)line(x(i-1),y(i-1),x(i),y(i),'#49356e',2*k)
   const a=x(i),b=y(i)+8*k,on=i<count,p=i===count-1?1-span(age,0,.86):0
   line(a,y(i),a,b,'#593555',2*k)
   oval(a,b,8*k,9*k,'#57375a')
   if(on)halo(a,b,k*(25+p*36),'#ffb629')
   oval(a,b,6*k,7*k,on?'#ffaf39':'#927b99')
   if(on)star(a,b,k*(6+p*12),'#fffbc7')
   if(p)for(let j=0;j<8;j++){
    const r=k*38*(1-p),u=j*.7854
    star(a+Math.cos(u)*r,b+Math.sin(u)*r,4*k*p,'#fffaca')
   }
  }
  c.restore()
 }
}
module.exports.lit=lit
