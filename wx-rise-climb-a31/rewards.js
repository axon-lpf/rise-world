// Both cameras use the same settlement. Only a successful landing calls this.
const {collect}=require('./score')
const {record}=require('./memories')
const {visits}=require('./route')
const durations={shower:2.7,resonance:4.8,aurora:4.5,crown:5}
const guideSteps=[5,15,25]

function collection(g){
 return {legacyPeak:g.legacyPeak,legacyBest:g.legacyBest,starBest:g.starBest||0,bestRoute:g.bestRoute||0,threadBest:g.threadBest,scarf:g.scarf,peak:g.peak,record:Math.max(g.best,g.record),unseenLamp:g.unseenLamp,stampCity:g.stampCity,musicUnlocked:g.musicUnlocked,songs:g.songs,memories:g.memories,auroraTail:g.auroraTail,century:g.century,homeSeed:g.homeSeed,homeName:g.homeName,homeStyle:{...g.homeStyle},homePick:g.homePick,photos:g.photos}
}

// Freeze the first voyage's colours and coastline. Legacy saves use only
// information already present in the save, even when the player has restarted.
function homeSeed(g){
 return 1+(g.city*1543+g.perfectHits*117+g.best*29+Math.floor(g.elapsed*10))%65535
}

function settle(g){
 const c=g.combo,p=g.perfect
 if(g.tour){
  const song=collect(g)
  return {combo:c,music:!!song,song}
 }
 if(g.n>=780&&!g.homeSeed)g.homeSeed=homeSeed(g)
 const guide=(guideSteps.includes(c)||p===5)&&g.guideCharges<3
 const song=collect(g),music=!!song
 const bonusHeart=c===20
 const newTail=p===20&&!g.auroraTail
 const event=c%100===0?'crown':c%50===0?'aurora':c%30===0?'resonance':p===10?'shower':null
 if(guide)g.guideCharges++
 if(bonusHeart){g.bonusHearts++;g.hearts++}
 if(newTail)g.auroraTail=true
 if(c===100)g.century=true
 if(event)g.skyEvent={kind:event,start:g.time,duration:durations[event],repeat:!!g.memories[event]}
 record(g,event)
 return {chain:c===3||c===15||c%10===0||guide,combo:c,guide,music,song,bonusHeart,newTail,event}
}

// Display only one message. Other grants are reflected in the counter or art.
function notice(g){
 const r=g.reward,age=g.time-g.landed,revive=g.time-g.revivedAt
 if(g.phase!=='ready')return null
 if(revive<1.15&&revive<age)return {text:'原地复活 · 保留 '+g.stars+' 分',age:revive,kind:'heart'}
 if(r?.windRide&&age<1.3)return {text:'借风 +'+r.gain,age,kind:'bank'}
 if(g.n===3&&r?.newLamp)return g.unseenLamp&&g.hold===null&&age<2.6?
  {text:'你的星球亮起了第一盏灯',age,kind:'lamp'}:null
 if(!r||age>=(r.moon?1.62:1.22))return null
 if(g.tour&&!r.music)return null
 const c=g.combo,amount=Number(!!r.heart)+Number(!!r.bonusHeart)
 const chain=c+' 连跳 · '
 const result=(text,kind='star')=>({text,kind,age})
 if(g.n===750&&!g.tour&&!g.sprint&&!g.daily)return result('璀璨银河 · 鹊桥相会','sky')
 if(g.n===722&&!g.tour&&!g.sprint&&!g.daily)return result('黑洞之眼 · '+(r.perfect?'完美':'落稳')+' +'+r.gain,'sky')
 if(r.moon)return result((r.moon===2?'月海星跃':'月面高跳')+' · '+(r.perfect?'完美':'落稳')+' +'+r.gain,'sky')
 if(r.newLamp&&(g.n===30||g.n===420)){
  const place=g.n===420?'穿越冰环':r.event==='resonance'?'星海共鸣':'城市天际线'
  const text=c===15?'流星尾迹':r.newTail?'极光星尾':amount?'复活心 +'+amount:place
  return result(text+(g.n===30?' · 收到故乡邮票':' · 收到冰环碎片'),g.n===30?'star':'sky')
 }
 if(r.golden)return result('本跳 +'+r.gain,'bank')
 if(r.meteor)return result('接住'+r.meteor.name+' +'+r.prize+' · 共 '+r.gain+' 分')
 if(r.prize&&g.jump?.span&&g.n>=40)return result('本跳 +'+r.gain+' · 含窄台 2 分')
 if(r.prize)return result((g.alt?require('./magic').branch(g.n).title:g.jump?.span?'窄台':'星心')+'奖励 +'+r.prize+' · 共 '+r.gain+' 分')
 if(amount&&r.guide)return result('复活心 +'+amount+' · 指引 +1','heart')
 if(amount&&r.newTail)return result('极光星尾 · 复活心 +'+amount,'sky')
 if(r.event&&g.skyEvent?.repeat&&visits[g.n])return result(chain+visits[g.n],r.event==='crown'?'crown':'sky')
 if(r.event==='crown')return result(chain+'星冠','crown')
 if(r.event==='aurora')return result(chain+'极光','sky')
 if(r.event==='resonance')return result(chain+({420:'穿越冰环',660:'太阳渐远',700:'穿过边界弧光'}[g.n]||'星海共鸣'),'sky')
 if(r.newTail)return result('完美 20 连 · 极光星尾','sky')
 if(c===15)return result(chain+'流星尾迹','sky')
 if(r.music)return result(c===10?'10 连跳 · 收藏《'+r.song+'》':'已收藏《'+r.song+'》','music')
 if(r.event==='shower')return result('完美 10 连 · 流星雨','sky')
 if(r.bonusHeart)return result(chain+'复活心 +'+amount,'heart')
 if(r.guide)return result((guideSteps.includes(c)?chain:'完美 5 连 · ')+'指引 +1','guide')
 if(guideSteps.includes(c))return result(chain+'指引已满','guide')
 if(c===3)return result(chain+'星光点亮')
 if(g.perfect===3)return result('连续完美 3 次 · 金色尾迹')
 if(amount)return result('复活心 +'+amount,'heart')
 const place=({120:'抵达月面',140:'抵达着陆区',160:'月海流光',200:'火星赤境',420:'穿越冰环',600:'海王星',660:'太阳渐远',700:'穿过边界弧光',760:'远方的剪影',780:'系外行星',850:'穿过陌生环影',900:'看见我的星球',920:'小卫星',935:'星环初遇',950:'星球极光',980:'家里的灯亮了'})[g.n]
 if(place)return result(place,'sky')
 if(require('./lucky').kind(g)===2)return result('本跳 +'+r.gain,'bank')
 const gain=(r.perfect?'完美 +':'落稳 +')+r.gain
 return result((c>=3?chain:'')+gain,'score')
}
module.exports={collection,settle,notice,homeSeed}
