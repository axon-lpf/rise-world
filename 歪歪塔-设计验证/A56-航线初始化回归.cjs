// node A56-航线初始化回归.cjs <baseline> <candidate>
// Re-run the module bodies, not disk IO or WeChat download time.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const dirs=process.argv.slice(2).map(s=>path.resolve(s))
assert.equal(dirs.length,2)
function entry(dir){
 const root=path.join(dir,'spaceway'),get=f=>require(path.join(root,f))
 const files=['model','terrain','rhythm'].map(f=>require.resolve(path.join(root,f)))
 return ()=>{
  for(const file of files)delete require.cache[file]
  const start=performance.now()
  const model=get('model'),elapsed=performance.now()-start
  return {model,elapsed,terrain:get('terrain')}
 }
}
const init=dirs.map(entry),[a,b]=init.map(f=>f())
for(const key of ['offset30','offset36','pilot','shifts'])assert.deepEqual(a.model[key],b.model[key])
for(const key of ['height','offsets'])assert.deepEqual(a.terrain[key],b.terrain[key])
const starts=new Set()
let pads=0,vertices=0
for(let n=0;n<=999;n++){
 const base=a.model.baseFor(n)
 assert.equal(base,b.model.baseFor(n))
 if(base===undefined||starts.has(base))continue
 starts.add(base)
 const current=b.model.pathFor({base})
 assert.deepEqual(a.model.pathFor({base}),current)
 for(const p of current){
  assert.deepEqual(p.outline,b.model.roundedOutline(p))
  pads++;vertices+=p.outline.length
 }
}
const groups=init.map(()=>[])
for(let j=0;j<36;j++){
 for(const i of [j%2,1-j%2]){
  const {elapsed}=init[i]()
  if(j>=6)groups[i].push(elapsed)
 }
}
const times=groups.map(values=>{
 values.sort((x,y)=>x-y)
 return [values.length,values[15],values[28]].map(x=>+x.toFixed(3))
})
const assets=dirs.map(d=>JSON.parse(fs.readFileSync(path.join(d,'../清单.json'))).entries.filter(e=>!e.file.match(/\.js(on)?$/)))
assert.deepEqual(assets[0],assets[1])
console.log(JSON.stringify({paths:starts.size,pads,vertices,times,media:assets[1].length}))
