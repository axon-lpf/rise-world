const get=k=>require('../wx-rise-climb-a31/'+k),m=get('model'),o=get('spaceway/model'),s=get('spaceway/segment'),h=get('spaceway/height-test'),v=get('spaceway/render'),a=require('assert/strict'),draw=get('spaceway/island')
const {createCanvas}=require('../.rise-qa/node_modules/@napi-rs/canvas')
h.config.mode=4
let total=0
for(const [W,H] of [[320,568],[390,844],[430,932]]){
 const c=createCanvas(W,H).getContext('2d')
 for(let n=160;n<=170;n++)for(let i=-10;i<=10;i++){
 const z=s.sceneFor(m.trial('A',n,2,1)),pad=o.pathFor(z)[z.n]
 z.z+=pad.halfDepth*i/10
 const cam=h.attach(o.pose(z),z),p=v.projectedPad(pad,cam,W,H),xs=p.map(t=>t.x),foot=v.project(cam.x,cam.z,cam,W,H)
 for(const crystal of [true,false]){
 draw(c,p,foot.x,Math.max(...xs)-Math.min(...xs),n,1,false,0,1,crystal)
 const y=foot.y+(i>0?.9:i<0?-.9:0)
 a(c.isPointInPath(foot.x,y),[W,n,i,foot.y].join('/'));total++
 }
 }
}
console.log(total,'island contacts OK')
