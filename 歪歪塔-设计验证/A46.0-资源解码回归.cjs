const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),cp=require('node:child_process')
const root=path.resolve(process.argv[2]),source=path.resolve(__dirname,'../wx-rise-climb-a31')
const {entries,summary}=require(path.resolve(root,'../清单.json'))
assert.equal(summary.unchanged,50)
const waves=require(path.join(root,'waves'))
const wx={getFileSystemManager:()=>({readFileSync:f=>Uint8Array.from(fs.readFileSync(path.join(root,f))).buffer})}
const read=waves.files(wx).read
const events={}
for(const {file} of entries){
 const ext=path.extname(file)
 if(['.js','.json'].includes(ext))continue
 const sfx=ext==='.wav'||ext==='.bin'
 const bytes=sfx?Buffer.from(read(path.basename(file,ext))):fs.readFileSync(path.join(root,file))
 const original=fs.readFileSync(path.join(source,file.replace(/\.bin$/,'.wav')))
 assert(bytes.equals(original),file)
 cp.execFileSync('ffmpeg',['-nostdin','-v','error','-xerror','-i','pipe:0','-f','null','-'],{input:bytes,windowsHide:true})
 events[ext]=(events[ext]||0)+1
}
assert.equal(events['.bin'],20)
console.log(events)
