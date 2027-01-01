// node A46.14-八城踏板回归.cjs <A46.11 游戏目录> <A46.14 游戏目录>
// Compare built games. Resolve the same Canvas dependency as the local replay tool.
const path=require('node:path'), fs=require('node:fs'), assert=require('node:assert/strict')
const canvasPath=require.resolve('@napi-rs/canvas',{paths:[__dirname,path.resolve(__dirname,'../../.rise-qa')]})
const {createCanvas}=require(canvasPath)
const [prev,current]=process.argv.slice(2).map(p=>path.resolve(p))
assert(prev&&current,'请指定两个版本的游戏目录')
const files=dir=>fs.readdirSync(dir,{recursive:true}).filter(f=>fs.statSync(path.join(dir,f)).isFile()).sort()
const list=files(prev)
assert.deepEqual(list,files(current))
const diff=list.filter(f=>!fs.readFileSync(path.join(prev,f)).equals(fs.readFileSync(path.join(current,f))))
assert.deepEqual(diff,['city-trim.js','edition.js','project.config.json'])
assert.equal(require(path.join(current,'preview-start')),0)
assert.equal(require(path.join(current,'project.config.json')).appid,'wx3e3065ae28a94a11')
function renderer(root){
 const ctx=createCanvas(152,72).getContext('2d')
 const renderer=require(path.join(root,'sprites'))(ctx)
 return (w,kind,city,n)=>{
  ctx.clearRect(0,0,152,72)
  renderer.pad(76,24,w,kind,1.45,false,city,n)
  return Buffer.from(ctx.getImageData(0,0,152,72).data)
 }
}
const before=renderer(prev),after=renderer(current)
let tested=0,changed=0
for(let w=80;w<=122;w++)for(const kind of ['normal','target']){
 for(let id=0;id<=8;id++)for(const n of id===6?[0,1,5]:[0]){
  const tag=[w,kind,id,n].join('/')
  const a=before(w,kind,id,n),b=after(w,kind,id,n)
  tested++
  if([0,4,6,8].includes(id)){
   assert(a.equals(b),tag+' 应保留原样')
   continue
  }
  assert(!a.equals(b),tag+' 缺少城市纹样变化')
  changed++
  // Pad top is at row 24. The visible landing surface ends at row 25.
  const cut=152*26*4
  assert(a.subarray(0,cut).equals(b.subarray(0,cut)),tag+' 顶沿变化')
  for(let k=3;k<b.length;k+=4){
   const y=Math.floor(k/4/152)-24
   if(y>29||y< -6)assert.equal(b[k],0,tag+' 超出踏板范围')
  }
 }
}
console.log({tested,changed,unchanged:tested-changed})
