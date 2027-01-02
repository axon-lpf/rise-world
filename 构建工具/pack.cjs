// node 构建工具/pack.cjs. Local builds never write into the source or the RC project.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {createHash}=require('node:crypto'),{minify}=require('terser')
const base=path.resolve(__dirname,'..'),game='wx-rise-climb-a31',src=path.join(base,game)
const rc=require('../歪歪塔-设计验证/A45.3-RC1-包清单.json')
const hash=data=>createHash('sha256').update(data).digest('hex')
const config=require(path.join(src,'project.config.json')),edition=require(path.join(src,'edition'))
const ignored=new Set(config.packOptions.ignore.map(i=>{assert.equal(i.type,'file');return i.value}))
const list=folder=>fs.readdirSync(folder,{recursive:true,withFileTypes:true}).flatMap(f=>{
 assert(!f.isSymbolicLink(),f.name)
 return f.isFile()?[path.relative(folder,path.join(f.parentPath,f.name)).split(path.sep).join('/')]:[]
}).sort()
function checkGraph(files){
 const seen=new Set()
 function visit(name){
  if(seen.has(name))return
  assert(files.has(name),'missing '+name)
  seen.add(name)
  for(const [,ref] of files.get(name).toString().matchAll(/\brequire\(['"](.+?)['"]\)/g))
   visit(path.posix.join(path.posix.dirname(name),ref)+(path.posix.extname(ref)?'':'.js'))
 }
 visit('game.js')
 for(const name of files.keys())if(name.endsWith('.js'))assert(seen.has(name),'unreachable '+name)
}
async function build(){
 assert.equal(config.appid,rc.appid)
 assert.equal(config.description,edition.description)
 assert.equal(require(path.join(src,'preview-start')),0)
 const files=new Map(),source=new Map(),entries=[]
 let assets=0,unchanged=0
 for(const name of list(src)){
  if(name==='project.private.config.json'||ignored.has(name))continue
  assert(/^(?:[\w-]+\/)*[\w.-]+\.(?:js|png|jpg|mp3|bin|wav)$/.test(name)||['project.config.json','game.json'].includes(name),name)
  const raw=fs.readFileSync(path.join(src,name))
  const js=name.endsWith('.js')
  const out=js?Buffer.from((await minify(raw.toString(),{
   ecma:2020,compress:{passes:3,toplevel:true,unsafe:false},mangle:{toplevel:true,properties:false},format:{comments:false}
  })).code):raw
  if(!js&&!name.endsWith('.json')){
   assets++
   if(rc.files.some(e=>e.file===name&&e.sha256===hash(out)))unchanged++
  }
  source.set(name,raw);files.set(name,out)
  entries.push({file:name,original:raw.length,sourceHash:hash(raw),size:out.length,sha256:hash(out)})
 }
 checkGraph(source);checkGraph(files)
 const srcBytes=entries.reduce((n,f)=>n+f.original,0),bytes=entries.reduce((n,f)=>n+f.size,0)
 const budget=4*1024*1024,free=budget-bytes
 assert(free>=0,'local budget exceeded')
 const summary={version:edition.version,terser:require('terser/package.json').version,count:files.size,assets,unchanged,srcBytes,bytes,free,runtime:bytes-files.get('project.config.json').length}
 const report=JSON.stringify({summary,entries},null,2)+'\n'
 const dest=path.join(base,'本地构建',edition.version+'-'+hash(report).slice(0,12))
 const root=path.join(dest,game),manifest=path.join(dest,'清单.json')
 if(!fs.existsSync(dest)){
  fs.mkdirSync(root,{recursive:true})
  for(const [name,data] of files){
   const target=path.join(root,name)
   fs.mkdirSync(path.dirname(target),{recursive:true})
   fs.writeFileSync(target,data,{flag:'wx'})
  }
  fs.writeFileSync(manifest,report,{flag:'wx'})
 }
 assert.equal(fs.readFileSync(manifest,'utf8'),report)
 assert.deepEqual(list(root),[...files.keys()])
 for(const [name,data] of files)assert(fs.readFileSync(path.join(root,name)).equals(data),name)
 console.log(JSON.stringify({...summary,root}))
}
build().catch(e=>{console.error(e);process.exitCode=1})
