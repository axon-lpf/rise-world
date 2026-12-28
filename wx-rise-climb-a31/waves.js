// Mono PCM16, original 44-byte header, 256 samples per Rice block.
// Only the larger clips are packed. Keep tap and launch sounds directly playable.
const packed=new Set('arrival chain flight flock gift over revive short star tension welcome'.split(' '))
const predictors=[[],[1],[2,-1],[3,-3,1],[4,-6,4,-1],[5,-10,10,-5,1],[6,-15,20,-15,6,-1]]
function decode(input){
 const bytes=new Uint8Array(input)
 const length=new DataView(bytes.buffer).getUint32(40,true)
 if(!length||length>100000||length%2)throw Error('Bad sound header')
 const output=new ArrayBuffer(44+length)
 new Uint8Array(output).set(bytes.subarray(0,44))
 const pcm=new Int16Array(output,44)
 let bit=352
 function take(n){
  const p=bit>>3,shift=bit&7
  bit+=n
  return ((bytes[p]|bytes[p+1]<<8|bytes[p+2]<<16)>>>shift)&((1<<n)-1)
 }
 for(let i=0;i<pcm.length;){
  const coeff=predictors[take(3)],k=take(4),end=Math.min(i+256,pcm.length)
  while(i<end){
   let q=0
   while(!(bytes[bit>>3]&(1<<(bit&7)))){
    if(++bit>=bytes.length*8)throw Error('Short sound')
    q++
   }
   bit++
   const z=(q<<k)|take(k)
   let sample=(z>>>1)^-(z&1)
   for(let j=0;j<coeff.length&&j<i;j++)sample+=coeff[j]*pcm[i-1-j]
   pcm[i++]=sample
  }
 }
 if(bit>bytes.length*8)throw Error('Short sound')
 return output
}
function files(wx){
 const ready=new Set()
 function read(name){
  const compressed=packed.has(name)
  const data=wx.getFileSystemManager().readFileSync('sounds/'+name+(compressed?'.bin':'.wav'))
  return compressed?decode(data):data
 }
 function path(name){
  if(!packed.has(name)||!wx.getFileSystemManager)return 'sounds/'+name+'.wav'
  // InnerAudioContext needs a URL. Materialize only on WebAudio fallback.
  const url=wx.env.USER_DATA_PATH+'/rise-'+name+'.wav'
  if(!ready.has(name)){
   wx.getFileSystemManager().writeFileSync(url,read(name))
   ready.add(name)
  }
  return url
 }
 return {read,path}
}
module.exports={files,packed,decode}
