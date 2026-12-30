// Mono PCM16, original 44-byte header, 256 samples per Rice block.
// Keep both touch-down cues directly playable on the first press.
const packed=new Set('arrival chain charge echo flight flock gift land over perfect revive ring-exit ring-ice ring-rush short snap space-snap star tension welcome'.split(' '))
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
 // Mode 7 shares one set of signed LPC taps across 1–8 Rice blocks.
 // Accumulate in Number, as the fixed-point sum can exceed 32 bits.
 let blocks=0,coeff,scale
 for(let i=0;i<pcm.length;){
  if(!blocks){
   coeff=predictors[take(3)]
   blocks=1;scale=1
   if(!coeff){
    blocks+=take(3)
    const order=take(4)+1
    scale=1<<take(4)
    coeff=[]
    for(let j=0;j<order;j++)coeff.push(take(16)<<16>>16)
   }
  }
  blocks--
  const k=take(4),end=Math.min(i+256,pcm.length)
  while(i<end){
   let q=0
   while(!(bytes[bit>>3]&(1<<(bit&7)))){
    if(++bit>=bytes.length*8)throw Error('Short sound')
    q++
   }
   bit++
   const z=(q<<k)|take(k)
   let sum=0
   for(let j=0;j<coeff.length&&j<i;j++)sum+=coeff[j]*pcm[i-1-j]
   pcm[i++]=Math.round(sum/scale)+((z>>>1)^-(z&1))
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
