// Build a separate internal WeChat project with isolated storage.
// Import the printed directory in DevTools. Never upload it as the production build.
const fs=require('node:fs'),path=require('node:path')
const heights=[0,3,10,30,60,100,120,150,180,200,220,240,260,280,300,320,340,360,380,395,400,415,420,440,460,480,495,500,515,520,540,560,580,595,600,680,750,850,950,1000,2000,5000]
const height=Number(process.argv[2])
if(process.argv[2]==null||!heights.includes(height)){
 console.error('Usage: node rise-wechat-preview.cjs '+heights.join('|'))
 process.exit(1)
}
const src=path.join(__dirname,'wx-rise-world')
const dest=path.join(__dirname,'.rise-qa','微信分段试玩-'+height)
fs.mkdirSync(dest,{recursive:true})
fs.cpSync(src,dest,{recursive:true,filter:p=>!p.endsWith('project.private.config.json')})
const entry=path.join(dest,'game.js')
let code=fs.readFileSync(entry,'utf8')
if(!code.includes('const platform={')||!code.includes("'rise-world-v1'"))throw Error('Unexpected game entry')
code=code.replace('const platform={','const platform={\n preview:'+height+',')
 .replace("'rise-world-v1'","'rise-world-internal-preview-"+height+"'")
fs.writeFileSync(entry,code)
console.log('Internal test project: '+dest)
