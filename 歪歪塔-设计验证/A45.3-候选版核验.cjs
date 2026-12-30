// Run from the repository with Node. Reads local files and Git only.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {execFileSync}=require('node:child_process')
const lock=require('./A45.3-RC1-包清单.json')
const sha=b=>require('node:crypto').createHash('sha256').update(b).digest('hex')
const git=(...args)=>execFileSync('git',args,{cwd:__dirname,encoding:'utf8',windowsHide:true}).trim()
const base=git('rev-parse','--show-toplevel')
const root=path.join(base,lock.root)
assert.equal(lock.root,'wx-rise-climb-a31')
assert.equal(fs.realpathSync(root),fs.realpathSync(path.resolve(__dirname,'../wx-rise-climb-a31')))
assert(!fs.lstatSync(root).isSymbolicLink())
assert(process.argv.length<=3)
if(process.argv[2])assert.equal(path.resolve(process.argv[2]),root,'Wrong game directory')
const ref='refs/tags/'+lock.tag
assert.equal(git('rev-parse',ref+':'+lock.root),lock.tree)
assert.equal(git('rev-parse',ref+'^'),lock.rollback)
assert.equal(git('rev-parse','HEAD:'+lock.root),lock.tree,'Candidate source has changed')
const read=k=>fs.readFileSync(path.join(root,k))
const files=new Set(lock.files.map(f=>f.file))
assert.equal(files.size,lock.files.length)
const local='project.private.config.json'
for(const p of fs.readdirSync(root,{recursive:true})){
 const f=p.replaceAll('\\','/'),stat=fs.lstatSync(path.join(root,p))
 assert(!stat.isSymbolicLink(),f)
 if(stat.isDirectory())continue
 assert(stat.isFile())
 if(f===local){
  assert.equal(sha(read(f)),lock.privateConfigSha256,'Developer settings differ from tested machine')
  continue
 }
 assert(files.delete(f),'Unexpected file '+f)
}
assert.equal(files.size,0,'Missing '+[...files].join(', '))
for(const f of lock.files){
 const buf=read(f.file)
 assert.equal(sha(buf),f.sha256,f.file)
 assert.equal(buf.length,f.size)
}
const config=JSON.parse(read('project.config.json'))
assert.equal(config.appid,'wx3e3065ae28a94a11')
assert.equal(config.compileType,'game')
assert.equal(config.projectname,'rise-climb-999-'+lock.version)
assert.deepEqual(config.packOptions,{ignore:lock.exclude.map(value=>({value,type:'file'})),include:[]})
const runtime=lock.files.filter(f=>f.role==='runtime')
assert.equal(sha(JSON.stringify(runtime)),lock.runtimeSha256)
assert.equal(require(path.join(root,'preview-start')),0)
assert.equal(require(path.join(root,'route')).MAX_STAGE,999)
assert.equal(require(path.join(root,'edition')).description,config.description)
assert.equal(require(path.join(root,'edition')).version,lock.version)
assert(!require(path.join(root,'project.config.json')).cloudfunctionRoot)
const bytes=runtime.reduce((a,f)=>a+f.size,0)
assert.equal(bytes,lock.runtimeBytes)
assert.equal(bytes+read('project.config.json').length+lock.devtools.unusedCodeFilesSize,lock.devtools.allSize)
assert(lock.devtools.allSize<4*1024*1024)
console.log(lock.tag,git('rev-parse',ref),root,runtime.length,bytes,lock.runtimeSha256)
