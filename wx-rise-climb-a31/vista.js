const {cap}=require('./route')
const frac=v=>v-Math.floor(v)
const ease=a=>{a=cap(a);return a*a*(3-2*a)}
// Origin is on the water beneath the middle of the bridge. +z points downstream
// towards the viewer, +x across the river and h up. Pivot round the bridge.
function camera(level,W,H,opts={},sweep=false){
 const depart=ease((level-30)/20)
 level=cap(level,0,30)
 const k=Math.min(W/390,H/770)
 const turn=ease((level-2)/28)
 // With the deck visible, widen the ground footprint through the last landing.
 const wide=ease((level-13)/17)
 // Keep pitching until touchdown. The far bridge used to stop at step 27.
 const tail=cap((level-20)/10)
 // Raise the eye above the eaves before widening the field. Follow the
 // near bank through the last turn without rotating the horizon separately.
 const lift=sweep&&opts.lift||0
 const street=lift*ease(level/7)*(1-ease((level-8)/10))
 // Over the railway, distribute the vertical camera offset across the
 // climb. Keep the downward pitch free to reveal the station roof.
 const rail=opts.span&&sweep
 const track=rail?lift*(.8*ease(level/5.7)+.13*ease((level-7)/7))*(1-ease((level-8)/15)):street
 const overhead=lift*ease((level-23)/7)
 // Open the bend between the two banks before the first long crossing.
 const bend=(opts.bend||0)*(1-ease((level-7)/12))
 const pitch=.108+bend*(.024+.118*ease(level/6))+1.061*turn+.145*wide-.31*tail*tail*(1-tail)*(1-overhead)+.048*street+.063*overhead, yaw=(opts.yaw??.32)*ease((level-3)/23)
 const sp=Math.sin(pitch),cp=Math.cos(pitch),sn=Math.sin(yaw),cs=Math.cos(yaw)
 const scale=(1-.12*bend)*(1-.62*ease((level-1)/29))*(1-.28*wide)*(1-(opts.recede??.21)*depart),lens=495
 // Leave clearance below the avatar for the spire on shorter displays.
 const low=.015+.024*cap((2.1-H/W)/.32)
 const cx=W*.5+k*((opts.x??-84)+((opts.pan??6)-(opts.x??-84))*turn)
 const cy=H*(-.052*bend+(opts.y??.817)+.026*ease(level/8)-.045*turn+low*ease((level-9)/9)+.125*depart+.021*track+.032*overhead*(1-depart)+
   (sweep?Math.min(.066,Math.max(.017,.955-opts.y-low))*ease((level-16)/15)+.08*depart:0))
 function point(x,z,h=0){
  const depth=cs*z-sn*x
  const size=scale/Math.max(.1,1-scale*(depth*cp+h*sp)/lens)
  return [cx+k*size*(cs*x+sn*z),cy+k*size*(depth*sp-h*cp)]
 }
 return {point,turn,scale,cy,cx,depart,sky:cy-k*lens*sp/cp}
}

function projector(W,H){
 const k=Math.min(W/390,H/770)
 return function project(c,P){
  // Reject only objects wholly beyond the same viewport edge. A segment
  // between off-screen points can still cross the screen as the camera turns.
  const edge=p=>(p[0]<-2?1:p[0]>W+2?2:0)|(p[1]<-2?4:p[1]>H+2?8:0)
  function path(points,col){
   const a=points[0]
   let mask=edge(a)
   for(let i=1;mask&&i<points.length;i++)mask&=edge(points[i])
   if(mask)return
   c.beginPath();c.moveTo(a[0],a[1])
   for(let i=1;i<points.length;i++)c.lineTo(points[i][0],points[i][1])
   c.closePath();c.fillStyle=col;c.fill()
  }
  function stroke(a,b,col,w=1){
   const r=w*k+1
   if(a[0]<-r&&b[0]<-r||a[0]>W+r&&b[0]>W+r||a[1]<-r&&b[1]<-r||a[1]>H+r&&b[1]>H+r)return
   c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.strokeStyle=col;c.lineWidth=w*k;c.stroke()
  }
  function face(a,b,d,e,col){
   if(edge(a)&edge(b)&edge(d)&edge(e))return
   c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(d[0],d[1]);c.lineTo(e[0],e[1])
   c.closePath();c.fillStyle=col;c.fill()
  }
  const plane=(x,z,r,s,h,col)=>face(P(x,z,h),P(x+r,z,h),P(x+r,z+s,h),P(x,z+s,h),col)
  const visible=([x,y],r)=>x>-r&&x<W+r&&y>-r&&y<H+r
  return {path,stroke,face,plane,visible}
 }
}
// All cities on one screen share one backing surface. Never reuse it
// across a city, palette or height change. Missing canvas support is fine.
const surfaces=new WeakMap()
function cache(c,W,H,scale=0){
 let last
 return function city(level,paint,variant=0,blending=false){
  if((!blending&&last!==level)||typeof wx==='undefined'||!wx.createOffscreenCanvas){
   last=level;paint(c);return
  }
  let slot=surfaces.get(c)
  if(slot===false){paint(c);return}
  try{
   if(!slot||slot.scale!==scale){
    const dpr=Math.min(2,c.canvas?.width/W||2,Math.sqrt(1500000/(W*H)))
    const width=scale?Math.floor(W*scale):Math.ceil(W*dpr)
    const height=scale?Math.floor(H*scale):Math.ceil(H*dpr)
    const reuse=slot&&slot.layer.width===width&&slot.layer.height===height
    const layer=reuse?slot.layer:wx.createOffscreenCanvas({type:'2d',width,height})
    const pen=layer.getContext('2d')
    pen.setTransform(scale||layer.width/W,0,0,scale||layer.height/H,0,0)
    slot={layer,pen,scale}
    surfaces.set(c,slot)
   }
   const {layer,pen}=slot
   if(slot.id!==city||slot.variant!==variant||slot.level!==level){
    pen.clearRect(0,0,W,H)
    paint(pen)
    slot.id=city;slot.variant=variant;slot.level=level
   }
   if(scale){
    // Blit the exact backing pixels. Rounding a fractional DPR twice shifts the street.
    c.save()
    try{c.setTransform(1,0,0,1,0,0);c.drawImage(layer,0,0)}finally{c.restore()}
   }else c.drawImage(layer,0,0,W,H)
  }catch(e){
   surfaces.set(c,false)
   paint(c)
  }
 }
}

function release(c){
 if(surfaces.get(c))surfaces.delete(c)
}
module.exports={camera,projector,cache,ease,frac,release}
