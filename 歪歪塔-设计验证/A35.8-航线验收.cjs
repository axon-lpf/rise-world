const get=k=>require('../wx-rise-climb-a31/'+k),m=get('model'),o=get('spaceway/model'),s=get('spaceway/segment'),r=get('rail'),h=get('spaceway/terrain'),v=get('spaceway/render'),a=require('assert/strict'),p=get('progress')
let bad={},cnt=0
function issue(k,n){(bad[k]??=new Set()).add(n)}
for(let n=100;n<999;n++)if(o.isFlight(n)){
 const g=m.trial('A',n,2,1),z=s.sceneFor(g),path=o.pathFor(z);g.rail=3
 for(const edge of [-1,0,1]){
 z.z=path[z.n].z+edge*path[z.n].halfDepth
 const cam=h.attach(o.pose(z),z)
 for(const [W,H] of [[320,568],[390,844],[430,932]]){
 cnt++
 let prev
 for(let i=z.n;i<=Math.min(path.length-1,z.n+2);i++){
 const node=path[i],poly=v.projectedPad(node,cam,W,H),y=poly.map(q=>q.y),x=poly.map(q=>q.x),l=Math.min(...x),t=Math.min(...y),right=Math.max(...x),b=Math.max(...y)
 if(i===z.n+1&&(l<-1||right>W+1))issue('clip',n)
 if(prev&&Math.max(l-prev.right,prev.l-right,prev.t-b,t-prev.b)<1)issue(i===z.n+1?'first':'second',n)
 prev={l,t,right,b}
 }
 if(r.ready(g)){
 const {near,far,pad}=r.points(g,z,W,H)
 if(!r.select(g,z,W,H,far.x,far.y))issue('far',n)
 if(r.select(g,z,W,H,pad(1).x,pad(1).y))issue('wrong',n)
 if(near.y+26>H-60||near.x<25||near.x>W-25)issue('button',n)
 }
 }
 }
}
for(const k in bad)console.log(k,bad[k].size,[...bad[k]].join(','))
console.log(cnt,Object.values(h.height).filter(Boolean).length,Object.keys(h.offsets).length)
a.deepEqual(bad,{})
let flights=0,saves=0
const game=m.trial('A',0,2,1)
for(let n=0;n<999;n++){
 a.equal(game.n,n)
 if(o.isFlight(n)){
 const scene=s.sceneFor(game)
 const ms=o.landingWindow(scene).center*o.CHARGE_MS,delta=(h.height[n+1]||0)-(h.height[n]||0)
 a.ok(!(ms<400&&delta>=.09||ms>550&&delta<=-.09),'cue at '+n)
 for(const edge of [-.08,.08]){
 const d=p.encode(game)
 delete d.relief
 d.space.z+=edge-(h.offsets[n]||0)
 const g=p.restore(d),z=s.sceneFor(g)
 a.ok(Math.abs(z.z-scene.z-edge)<1e-6,n+' restore')
 a.ok(Math.abs(s.sceneFor(p.restore(p.encode(g))).z-z.z)<1e-6)
 saves++
 }
 for(const ms of [740,755].includes(n)?[300,450,564]:[null]){
 const g=m.trial('A',n,2,1),z=s.sceneFor(g);g.rail=3
 if(!ms&&!r.ready(g))continue
 s.begin(g);g.remote=!ms;g.relayAim=!!ms
 const press=ms||o.landingWindow(z).center*o.CHARGE_MS
 s.charge(g,press,()=>{});s.release(g,press,()=>{})
 const step=ms?({300:5,450:8,564:12})[ms]:r.step(n)
 a.equal(z.jump.step,step)
 for(let i=0;i<350&&g.phase==='air';i++){
 const cam=h.attach(o.pose(z),z)
 a.ok(Number.isFinite(cam.floor))
 s.tick(g,1/60,()=>{})
 }
 a.equal(g.n,n+step);flights++
 }
}
const press=s.inFlightSegment(game)?o.landingWindow(s.sceneFor(game)).center*o.CHARGE_MS:game.zone.center*get('route').duration
 s.begin(game);s.charge(game,press,()=>{});s.release(game,press,()=>{})
 while(game.phase==='air')s.tick(game,1/30,()=>{})
}
a.equal(game.n,999);a.equal(game.phase,"won");console.log({flights,saves,end:game.n,stars:game.stars})
