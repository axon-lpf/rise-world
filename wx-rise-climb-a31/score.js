// Listening on a pad is independent of earning the track for the album.
const themes=[
 {start:0,   file:'city',  title:'清晨出发'},
 {start:52,  file:'cloud', title:'云端来信'},
 {start:100, file:'earth', title:'回望蓝星'},
 {start:120, file:'moon',  title:'月海漫步'},
 {start:180, file:'mars',  title:'赤色远航'},
 {start:240, file:'deep',  title:'星海彼岸'},
 {start:600, file:'sun',   title:'太阳渐远'},
 {start:740, file:'lamp',  title:'远方的灯'},
 {start:900,file:'home',  title:'终于抵达'}
]
const tracks=[...themes,{file:'reward',title:'星海乐章'}]
const region=n=>themes.reduce((zone,s,i)=>s.start<=n?i:zone,0)
// Use different passages when several landmarks share a theme.
const excerpts={10:0,52:0,100:0,120:0,180:0,240:0,300:8,420:18,500:28,600:0,740:0,780:8,900:0,999:8}
function excerpt(g){
 if(g.n===755&&g.rift?.deep)return 0
 return excerpts[g.n]
}
// Save slots are stable across releases. Home was slot 6 before the two
// new regions arrived. Only the gallery uses the on-screen travel order.
const slots=[0,1,2,3,4,5,7,8,6]
const songBit=i=>1<<slots[i]
const savedMask=g=>themes.reduce((mask,_,i)=>g.songs&songBit(i)?mask|(1<<i):mask,
 g.musicUnlocked?1<<themes.length:0)
function collect(g){
 if(g.combo<10)return ''
 const i=region(g.n),bit=songBit(i)
 if(g.songs&bit)return ''
 g.songs|=bit
 g.musicUnlocked=1
 return themes[i].title
}
function restore(g,d){
 if(Number.isInteger(d.songs)&&d.songs>=0)g.songs=d.songs&((1<<themes.length)-1)
 // The current continuous run is the only verifiable history in older saves.
 if(!g.carry&&g.combo>=10&&g.combo<=g.success){
  const first=region(g.n-g.combo+10)
  for(let i=first;i<=region(g.n);i++)g.songs|=songBit(i)
  g.musicUnlocked=1
 }
}
module.exports={tracks,region,savedMask,collect,restore,excerpt}
