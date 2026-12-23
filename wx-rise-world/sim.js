// A guided spring gives one initial impulse. No forces, pose corrections or
// velocity changes are applied to any released block, including on a catch.
const gravity=23, h=.59, drop=3.14, apex=2.74
const launchOffset=drop-h/2
const vy=Math.sqrt(2*gravity*(apex+drop))
const time=(vy+Math.sqrt(2*gravity*apex))/gravity
function rng(seed){
 let x=seed>>>0
 return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296}
}
function charge(ms){
 const u=Math.max(0,Math.min(1,ms/1380))-.5
 return .5+.81*u+.76*u*u*u
}
function velocity(q,w){
 return {x:(1.46+5.72*q)*Math.pow(2.44/w,.19)/time,y:vy,z:0}
}
function sim(R,seed=Math.floor(Math.random()*4294967296)){
 const world=new R.World({x:0,y:-gravity,z:0}),random=rng(seed),pieces=[]
 world.timestep=1/120;world.numSolverIterations=13;world.maxCcdSubsteps=4
 const half=.88
 world.createCollider(R.ColliderDesc.cuboid(half,2.55,.8).setTranslation(0,-2.55,0).setFriction(.98))
 world.createCollider(R.ColliderDesc.cuboid(30,.15,.8).setTranslation(0,-5.25,0))
 let phase='ready',score=0,age=0,settled=0,riding=0,reason='',shot,active=null,impact=false,last=null
 const pos=p=>p.b.translation()
 const angle=p=>2*Math.atan2(p.b.rotation().z,p.b.rotation().w)
 function center(){
  let total=0,sum=0
  for(let i=0;i<score;i++){
   const p=pieces[i]
   total+=p.w;sum+=p.w*pos(p).x
  }
  return total?sum/total:0
 }
 function top(){
  const p=pieces[score-1]
  return p?pos(p).y+h/2:0
 }
 function prepare(){
  const old=shot?shot.d:4.24
  const near=score<3?3.56:3.34,far=score<3?5.12:score<6?5.56:6.12
  let d=old
  if(score){
   for(let i=0;i<20&&Math.abs(d-old)<(score<3?.45:score<6?.98:1.24);i++)d=near+(far-near)*random()
  }
  const widths=score<3?[2.52,2.36,2.6]:[2.12,2.36,2.65,2.86,2.27]
  const w=score?widths[Math.floor(random()*widths.length)]:2.52
  const target=score>=2&&(score===2||random()<.68)
  let side=random()<.5?-1:1
  // Keep the moving launcher clear of a stack leaning into its lane.
  for(let i=Math.max(0,score-9);i<score;i++){
   const p=pieces[i],a=pos(p)
   if(a.y>top()-drop-1&&a.y<top()-drop+1.1)
    d=Math.max(d,Math.min(6.12,(p.w+w)*.5-a.x+.24))
  }
  if(target){
   const tip=pos(pieces[score-1]).x
   if(tip+d>6.34||tip>1.1)side=-1
   else if(tip+d<2.2||tip< -1.1)side=1
  }
  const mark=target?side*(.39+.20*random()):null
  shot={w,d,old,y:top()-launchOffset,star:score>=3?mark:null}
  impact=false;phase='ready';age=settled=riding=0;active=null
 }
 function starX(){
  if(shot.star===null)return null
  return pos(pieces[score-1]).x+shot.star
 }
 function fire(q){
  if(phase!=='ready')return
  shot.q=q;shot.before=center()
  phase='snap';age=0
 }
 function launch(){
  const b=world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(-shot.d,shot.y,0)
   .enabledTranslations(true,true,false).enabledRotations(false,false,true).setCcdEnabled(true))
  world.createCollider(R.ColliderDesc.cuboid(shot.w/2,h/2,.45).setFriction(.91).setRestitution(.015),b)
  active={b,w:shot.w,level:score,origin:shot.y+drop}
  pieces.push(active)
  const v=velocity(shot.q,shot.w),mass=b.mass()
  b.applyImpulse({x:mass*v.x,y:mass*v.y,z:0},true)
  age=0;phase='air'
 }
 function fail(s){
  reason=s;phase='fall';age=0;return 'fall'
 }
 function toppled(){
  for(let i=score-1;i>=0;i--){
   const p=pieces[i],rotation=p.b.rotation()
   // A rectangular brick can land flat after a half-turn. Measure the
   // tilt from the nearest horizontal face, with the same tipping limit.
   if(pos(p).y<p.origin-.48||Math.min(Math.abs(rotation.z),Math.abs(rotation.w))>.48)return true
  }
  return false
 }
 function step(){
  if(phase==='end')return
  world.step();age++
  if(phase==='fall'){
   // A sliding brick can knock the stack over after the initial miss.
   if(reason!=='塔倒了'&&toppled())return fail('塔倒了')
   if(age>166)phase='end'
   return
  }
  if(toppled())return fail('塔倒了')
  if(phase==='snap'&&age>=9){launch();return 'launch'}
  if(phase!=='air')return
  const t=pos(active),b=active.b,v=b.linvel(),omega=Math.abs(b.angvel().z)
  if(t.y<active.origin-.42&&v.y<0&&age>80){
   if(impact)return fail(t.x<(score?pos(pieces[score-1]).x:0)?'左边滑落':'右边滑落')
   return fail(t.x<(score?pos(pieces[score-1]).x:0)?'力气小了':'飞过头了')
  }
  if(age>84&&!impact&&v.y>-3&&t.y<active.origin+.55){impact=true;return 'hit'}
  if(impact&&Math.abs(v.x)<.52&&Math.abs(v.y)<.28&&omega<.30&&t.y>active.origin-.26)settled++
  else settled=0
  // A rocking stack can carry the top brick without it sliding. Check
  // relative motion at the contact surface, never snap it into place.
  if(impact&&age>300&&score){
   const base=pieces[score-1],u=pos(base),vel=base.b.linvel()
   const relX=v.x-vel.x+(b.angvel().z+base.b.angvel().z)*h/2
   const bearing=Math.abs(t.x-u.x)<(base.w+active.w)/2-.18 &&
    Math.abs(t.y-u.y-h)<.067 && Math.abs(angle(active)-angle(base))<.06 &&
    Math.abs(angle(active))<.16 && Math.abs(relX)<.20 &&
    Math.abs(v.y-vel.y)<.28 && Math.abs(b.angvel().z-base.b.angvel().z)<.16
   riding=bearing?riding+1:0
  }
  if(settled>=23||riding>=29){
   const prev=score?pos(pieces[score-1]).x:0
   const star=shot.star!==null&&Math.abs(t.x-starX())<.31
   active.star=star;score++
   const mass=center()
   last={star,offered:shot.star!==null,x:t.x,y:t.y,
    perfect:Math.abs(t.x-prev)<.18,
    rescue:Math.abs(shot.before)>.24&&Math.abs(mass)<Math.abs(shot.before)-.13}
   prepare()
   return 'ok'
  }
  if(age>430)return fail('没能站稳')
  if(age>300&&t.y<=active.origin-.26&&Math.abs(v.y)<.08&&omega<.1)return fail('没落上塔顶')
 }
 prepare()
 return {world,seed,pieces,h,half,launchOffset,gravity,velocity,angle,center,top,fire,step,starX,
  get score(){return score},get phase(){return phase},get reason(){return reason},
  get shot(){return shot},get age(){return age},get last(){return last},get impact(){return impact},get active(){return active}}
}
module.exports={sim,charge,velocity}
