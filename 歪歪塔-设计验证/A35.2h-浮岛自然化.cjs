const get=k=>require('../wx-rise-climb-a31/'+k),m=get('model'),o=get('spaceway/model'),s=get('spaceway/segment'),h=get('spaceway/height-test'),v=get('spaceway/render'),a=require('assert/strict'),draw=get('spaceway/island'),rail=get('rail')
const {createCanvas}=require('../.rise-qa/node_modules/@napi-rs/canvas')
h.config.mode=4;h.config.style=12
let total=0,bad=new Set()
for(const [W,H] of [[320,568],[390,844],[430,932]]){
 const c=createCanvas(W,H).getContext('2d')
 for(let n=160;n<=170;n++)for(let i=-10;i<=10;i++){
 const g=m.trial('A',n,2,1),z=s.sceneFor(g),pad=o.pathFor(z)[z.n];g.rail=3
 z.z+=pad.halfDepth*i/10
 const cam=h.attach(o.pose(z),z)
 for(let k=1;k>=0;k--){
 const target=o.pathFor(z)[z.n+k],p=v.projectedPad(target,cam,W,H),xs=p.map(t=>t.x),foot=v.project(cam.x,cam.z,cam,W,H)
 c.clearRect(0,0,W,H)
 const center=v.project(target.x,target.z,cam,W,H,cam.deck(target.index))
 draw(c,p,center.x,Math.max(...xs)-Math.min(...xs),n+k,1,false,0,1,false,n+k<=170)
 if(!k){a(c.isPointInPath(foot.x,foot.y+(i>0?.9:i<0?-.9:0)),[n,i].join());total++}
 if(rail.ready(g)){
 const {near,far}=rail.points(g,z,W,H)
 a(rail.select(g,z,W,H,near.x,near.y)&&rail.select(g,z,W,H,far.x,far.y))
 const pixels=c.getImageData(Math.round(near.x)-27,Math.round(near.y)-27,54,54).data
 for(let j=0;j<2916;j++)if(pixels[j*4+3]>64&&(j%54-27)**2+(Math.floor(j/54)-27)**2<27**2){bad.add([n,k,W].join());break}
 }
 }
 }
}
console.log(total,[...bad]);a.equal(bad.size,0)
