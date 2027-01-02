const {silk,worn}=require('./scarf')
// One decision on release, independent of the render rate and gameplay RNG.
// The history belongs to this run only. It is never written to a save.
const recent=new WeakMap()
function launch(g,j,rate){
 const n=g.n
 if(!j?.ok||g.daily||g.sprint||g.tour||g.crossing||g.rift||n<5||n>=990||g.retryAt===n)return
 const rear=j.duration!=null
 const signature=n===42&&j.leap===3?'tuck':n===122&&rear?'turn':''
 if(!signature&&(j.pass||j.thread||j.tilt!=null||j.nodes||j.step||j.glide||j.spring||j.light||
  j.bend||j.alt||j.meteor||j.leap||j.moon===2||n>=295&&n<=310||n>=494&&n<=502||
  n>=713&&n<=730||n>=916&&n<=922||n>=38&&n<=42||n>=117&&n<=121))return
 const prev=recent.get(g)
 const last=prev&&prev.at<n&&prev.success<g.success?prev:null
 const gap=last?g.success-last.success:0
 const time=(j.duration||j.t)/rate
 const far=rear?j.targetZ-j.z>1.76:Math.abs(j.end-j.x)>181
 const high=j.wind||j.moon||j.float
 const first=n<10&&!last
 // Aim for half the successful jumps, including protected passages.
 // Distribute the quiet final nine steps over the preceding 990.
 const steps=last?last.steps+gap:first?g.success+1:1
 const count=last?.count||0
 const due=steps+Math.round(steps*9/990)-count*2
 const pair=gap===1
 if(!signature){
  if(first&&!far&&n<8||time<.43)return
  if(due<(far||high?1:2))return
  if(pair){
   // Through the city, follow a rotation with an open pose only.
   if(n<30&&last.spin!==g.success-1)return
   const spacing=g.success-(last.double??-10)
   if(spacing<3||spacing<4&&!far||due<3&&!far&&!high)return
  }
 }
 const sinceSpin=g.success-(last?.spin??-10)
 let move=signature
 if(!move){
  if(time>=.54&&sinceSpin>=3&&(far||high||first||sinceSpin>=5)){
   if(rear)move=time>=.69&&last?.rotation!=='turn'?'turn':'wheel'
   else move=first||last?.rotation==='wheel'||!last&&far?'tuck':'wheel'
  }else if(j.perfect&&g.perfect>=3&&last?.pose!=='split'){
   move='split'
  }else move=last?.pose==='stag'||last?.pose==='split'&&!far&&!high?'pike':'stag'
 }
 j.move=move
 const spin=rotates(move)
 recent.set(g,{at:n,success:g.success,steps,count:count+1,double:pair?g.success:last?.double,
  pose:spin?last?.pose:move,
  spin:spin?g.success:last?.spin,rotation:spin?move:last?.rotation})
}
function rotates(move){
 return move==='tuck'||move==='turn'||move==='wheel'
}
const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
// Finish with upright feet for the last quarter. Give the open pose a beat
// at the apex, and the rotating poses a less hurried middle than smoothstep.
function action(t){
 if(t<=.065||t>=.75)return 0
 const u=(t-.065)/.685
 return u-Math.sin(u*Math.PI*2)*.65/(Math.PI*2)
}
function spread(t){
 return ease((t-.085)/.25)*(1-ease((t-.48)/.27))
}
function finish(age,perfect,flourish){
 if(!perfect)return ease(age/.085)*(1-ease((age-.105)/.29))
 if(flourish)return ease(age/.125)*(1-ease((age-.20)/.19))
 return .48*ease(age/.09)*(1-ease((age-.115)/.16))
}
// Only the middle of a confirmed jump is choreographed. The approach
// uses the original feet, camera and contact frame, even on a slow device.
function phase(t){
 if(t<=.09||t>=.75)return 0
 const u=(t-.09)/.66
 return u*u*(3-2*u)
}
function lunar(c){
 const {oval,line,star}=require('./art')(c)
 const white='#fff8ef',blue='#36496b'
 function ball(x,y,w,h,light,mid,dark){
  const grad=c.createRadialGradient(x-w*.35,y-h*.52,0,x,y,Math.max(w,h))
  grad.addColorStop(0,light);grad.addColorStop(.62,mid);grad.addColorStop(1,dark)
  c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=grad;c.fill()
 }
 function limb(x,y,u,v,r){
  line(x,y,u,v,'#817990',r+1)
  line(x,y-1,u,v-1,'#eee7f1',r-1)
 }
 return function turn(p,dir,w){
  const yaw=p+.055*Math.sin(2*Math.PI*p)
  const a=dir*yaw*Math.PI*2,C=Math.cos(a),S=Math.sin(a),open=Math.sin(Math.PI*p)
  const [red,shade]=silk[worn.get(c)||0]
  c.save();c.scale(w/100,w/92);c.translate(0,-34)
  c.rotate(.16*S)
  c.lineCap='round'
  function arm(d){
   const hand=d*(23+12*open)*C-5*S,y=14-15*open+d*3*S
   limb(d*12*C,7,hand,y,8)
   oval(hand*.89,y*.88+1,4.6,4.6,blue)
   ball(hand,y,4.6,4.8,white,'#f3e7e1','#aa95a2')
  }
  const near=S<0?-1:1
  arm(-near)
  for(const d of [-near,near]){
   const x=d*(10+3*open)*C-4*S,y=30-6*open+d*4*open
   limb(d*8*C,17,x,y,12)
   oval(x,y-2,6.8,3,blue)
   ball(x-S*2,y+1,7.3,4.3,'#fff197','#ff9b31','#a33617')
  }
  ball(0,12,17,14,white,'#e1e2fa','#796a83')
  if(C>0)for(const d of [-1,1]){
   const x=12*S+d*6*C
   limb(x,6,x,17,10);oval(x,17,5,3,blue);oval(x,17,3,1.7,'#62ffff')
  }
  if(C<0)star(0,12,5,'#ffa628')
  ball(0,-11,24,22,'#ffffff','#d7efff','#8894c0')
  ball(0,-5,18,16,'#ffef60','#ffc634','#e68619')
  const root=-3*C
  line(root,-18,root,-23,'#4d770f',1.7)
  for(const d of [-1,1]){
   c.save();c.translate(root+d*5*C,-24+d*S);c.rotate(-d*.46*C)
   ball(0,0,3+3*Math.abs(C),2.9,'#eff897','#95ce24','#49810f');c.restore()
  }
  if(C<0){
   c.save();c.globalAlpha*=Math.min(1,-C*4)
   for(const d of [-1,1]){
    const x=-12*S-d*6*C
    oval(x,-7,1.6,2.6,'#502925');oval(x,-8,.55,.8,white)
    oval(x-d*3*C,-3,2.8,1.4,'#ff8d44')
   }
   oval(-12*S,-3,2.7,2.2,'#642826');oval(-12*S,-2,1.8,.8,'#ff9284')
   c.restore()
  }
  c.beginPath();c.arc(0,-11,21,3.6,4.36);c.strokeStyle='#ffffffcd';c.lineWidth=2;c.stroke()
  oval(0,4,18,3.8,shade);oval(0,3,18,2.7,red)
  const tail=-33*Math.cos(a-dir*.55)
  line(-10*C,4,tail,7+4*S,shade,6);line(tail,7+4*S,tail*1.28,4+4*S,red,5)
  arm(near)
  c.restore()
 }
}
module.exports={phase,lunar,launch,action,spread,finish,rotates}
