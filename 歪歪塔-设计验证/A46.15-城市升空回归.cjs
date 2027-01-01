// node A46.15-城市升空回归.cjs <built directory> <A46.14 directory>
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const {createCanvas}=require(require.resolve('@napi-rs/canvas',{paths:[__dirname,path.resolve(__dirname,'../../.rise-qa')]}))
const [root,prev]=process.argv.slice(2).map(s=>path.resolve(s))
const get=k=>require(path.join(root,k))
const allowed=['bamboo-grove.js','resting-panda.js','wuhan.js','city-vistas.js','mountain-city.js','city-height.js','riverside.js','crossing.js','render.js','edition.js','project.config.json']
const list=dir=>fs.readdirSync(dir,{recursive:true}).filter(f=>fs.statSync(path.join(dir,f)).isFile()).sort()
const files=list(root)
assert.deepEqual(files,list(prev).concat('city-height.js').sort())
assert.deepEqual(files.filter(f=>f==='city-height.js'||!fs.readFileSync(path.join(prev,f)).equals(fs.readFileSync(path.join(root,f)))),allowed.sort())
const city=get('crossing'),{height}=get('city-height')
assert.equal(height(0),0);assert.equal(height(30),1)
for(let n=0;n<300;n++)assert(height(n*.1)<height((n+1)*.1))
const names=['重庆','兰州','西安','成都','武汉','贵阳']
let paints=0,bars=0
for(const [W,H,safe,bottom] of [[320,568,20,0],[360,780,36,32],[390,844,47,34],[430,932,53,34]]){
 const ctx=createCanvas(W,H).getContext('2d')
 const words=[],text=ctx.fillText.bind(ctx)
 ctx.fillText=function(t,...args){words.push(t);text(t,...args)}
 const view=city.view(ctx,{W,H,safe,bottom},get('sprites')(ctx))
 view.menu(2)
 for(const name of names)assert(words.includes(name))
 for(let id=3;id<=8;id++){
  const g=city.start(null,false,id),scene=view.place(g)
  for(const n of [0,4,9,12,16,19,24,28,29]){
   g.n=n;g.time=3+n*1.4;g.landed=g.time-.15;g.reward={perfect:true}
   for(const phase of ['ready','air']){
    words.length=0;g.phase=phase
    view.hud(g)
    assert(!words.some(t=>names.some(name=>t.includes(name))))
    assert(words.includes('第 '+n+' 阶'));assert(words.includes('30 阶'));bars++
   }
   g.phase='ready'
   for(const level of [n,n+.5]){
    ctx.clearRect(0,0,W,H);scene.scene(g,level)
    const {a,b,c,d,e,f}=ctx.getTransform();assert.deepEqual([a,b,c,d,e,f],[1,0,0,1,0,0])
    assert.equal(ctx.globalAlpha,1)
    const img=ctx.getImageData(0,0,W,H).data
    for(let y=0;y<H;y+=31)for(let x=0;x<W;x+=45)assert.equal(img[(y*W+x)*4+3],255)
    paints++
   }
   assert.equal(view.hit(g,42,safe+27),'leaveCross')
   assert.equal(view.hit(g,W/2,safe+68),null)
   assert.equal(view.hit(g,W/2,H*.77),'jump')
  }
  g.n=30;g.time+=1;words.length=0;view.hud(g)
  assert(words.some(s=>s.includes(names[id-3])))
 }
}
console.log('scene draws',paints,'HUD frames',bars)
