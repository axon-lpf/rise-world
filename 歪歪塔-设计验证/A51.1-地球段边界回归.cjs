// node A51.1-地球段边界回归.cjs <candidate> <previous>
const path=require('node:path'),a=require('node:assert/strict')
const get=(name,i=2)=>require(path.resolve(process.argv[i],name))
const r=get('route'),old=get('route',3),c=get('city'),m=get('model'),p=get('progress'),magic=get('magic'),kit=get('guard')
const sameRoute=['A51.1.RC1','A53.6.RC1','A55.1.RC1'].includes(get('edition',3).version)
const noop=()=>{},rows=[]
function jump(g,power){
 const n=g.n,ms=Math.round(r.duration*power)
 a.ok(m.begin(g));m.charge(g,ms,noop);m.release(g,ms,noop)
 for(let i=0;i<240&&g.phase==='air';i++)m.tick(g,1/60,noop)
 a.ok(g.phase==='ready'||g.phase==='lost',n+' did not land')
}
for(const city of [1,2,3,4,5,6,7,8,0]){
 const main=m.trial('A',0,city,1);c.depart(main,true)
 const cityPath=city>=4?get('crossing').start(null,false,city):null
 const run={city,probes:0,minWindow:Infinity,retry:0,forks:0,space:0}
 for(let n=0;n<=999;n++){
  const pad=r.padAt(main,n)
  if(sameRoute||city<4||n>=100)a.deepEqual(pad,old.padAt(main,n))
  if(n>=100){run.space++;continue}
  if(cityPath&&n<=30)a.deepEqual(pad,r.padAt(cityPath,n))
  for(const key of ['sprint','tour','daily'])a.equal(r.padAt({city,[key]:true},n),r.route[n])
  const next=r.padAt(main,n+1)
  a.equal(pad.y+next.rise,next.y)
  a.equal(Math.sign(next.x-pad.x),n%2?-1:1)
  a.ok(pad.x-pad.width/2>=0&&pad.x+pad.width/2<=390)
  if(magic.pads[n])a.deepEqual(pad,r.route[n])
  for(const d of [-1,0,1]){
   const x=pad.x+d*(pad.width*.5-11),z=r.windowFor(n,x,next)
   const ms=Math.round(z.center*r.duration)
   a.ok(ms>=r.minPress&&ms<=r.duration)
   run.minWindow=Math.min(run.minWindow,Math.floor(Math.min(1,z.hi)*r.duration-Math.max(r.minPress,z.lo*r.duration)))
   const shot=r.shot(n,x,ms/r.duration,main)
   a.ok(shot.ok&&shot.perfect,city+' : '+n)
   run.probes++
  }
 }
 if(city>=4){
  a.equal(kit.unpack(kit.pack(main)).city,city)
  const trial=get('crossing').start(null,false,city)
  a.equal(p.save({setStorageSync(){a.fail('practice write')}},trial),false)
  a.throws(()=>kit.pack(trial))
  while(main.n<100){
   const n=main.n
   if(magic.branch(n+1)){
    const fork=p.restore(p.encode(main))
    const target=get('recovery').aim(fork).other
    jump(fork,target.center)
    a.ok(fork.alt);a.equal(fork.n,n+1)
    const save=kit.unpack(kit.pack(fork))
    a.ok(save.alt);a.equal(save.x,fork.x)
    jump(save,save.zone.center);a.equal(save.n,n+2)
    run.forks++
   }
   if(n===42){
    const leap=p.restore(p.encode(main))
    jump(leap,r.breeze(leap).center);a.equal(leap.n,45)
    a.equal(kit.unpack(kit.pack(leap)).n,45)
   }
   if([6,12,16,24,29,30,31,38,51,60,69,81,90,99].includes(n)){
    const g=p.restore(p.encode(main));jump(g,1)
    if(g.phase!=='lost')throw Error(city+' missed setup '+n)
    const saved=p.restore(p.encode(g))
    a.equal(saved.phase,'lost')
    m.retry(saved,false,noop);a.equal(saved.n,r.lastStop(n));a.equal(saved.city,city)
    jump(saved,saved.zone.center);a.equal(saved.n,r.lastStop(n)+1)
    m.retry(g,true,noop);a.equal(g.phase,'ready')
    jump(g,g.zone.center);a.equal(g.n,n+1)
    run.retry++
   }
   jump(main,main.zone.center);a.equal(main.n,n+1)
   main.time+=.25
  }
 }
 rows.push(run)
}
console.log(JSON.stringify(rows))
