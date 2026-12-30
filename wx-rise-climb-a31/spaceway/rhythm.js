// Absolute heights in thousandths of screen height, strides in hundredths
// of a world unit. Each phrase rejoins the original path at both ends.
module.exports=function rhythm(paths,height,outline){
 const shift={},pilot={}
 function run(base,start,strides,levels){
  const path=paths[base],i=start-base,last=i+strides.length
  let z=path[i].z
  const scale=(path[last].z-z)/strides.reduce((a,b)=>a+b,0)
  for(let j=0;j<strides.length-1;j++){
   z+=strides[j]*scale
   const pad=path[i+j+1]
   shift[start+j+1]=z-pad.z
   pad.z=z
   pad.outline=outline(pad)
  }
  levels.forEach((y,j)=>height[start+j]=y/1000)
 }
 // Lift over the moons, then follow the hollow rather than jumping into it.
 run(100,163,[150,209,175,145,153,146,199,175,145,162,127],
  [-16,-81,54,140,51,-51,-106,-13,36,25,74,6])
 // Two distinct ridges in the belt. Let the long jumps carry the climb.
 run(240,275,[171,195,164,143,199,157,131,216,185,181,188,138,164,190,151,144,214,165,134,163,148],
  [29,38,140,74,5,70,13,-55,55,45,0,0,-38,26,80,23,0,106,58,-4,-8])

 // A single arc around the ice ring. The glide still follows the rim.
 run(400,420,[137,148,171,196,211,194,176,159,148,133,141,168,173],
  [0,-42,-24,10,52,98,129,119,87,48,7,-35,-22])
 // Unequal swells on either side of the Neptune stop.
 run(600,607,[185,199,186,158,146,137,136,141,159,174,193,205,182],
  [-72,-17,51,94,108,70,11,-51,-92,-112,-79,-29,40])
 run(600,620,[167,143,133,148,166,192,212],[85,96,52,0,-10,14,62])
 run(600,627,[159,131,151,181,192,151,136],[100,57,-24,-2,83,101,41])
 // A dip on the approach, a rising bank, then a long descent into the well.
 run(670,673,[156,143,134,127,149,184,197,178,155,144,134,128,126],
  [76,52,5,-72,-132,-109,-28,79,134,109,61,14,-34])
 run(670,686,[130,131,190,200,186,166,153,133,160],
  [-81,-116,-120,-96,-42,37,101,48,0])
 // Build up twice on the descent. Rejoin before the black-hole transfer.
 run(670,705,[136,145,163,187,153,138,131,151,171,197,183,156],
  [55,64,70,75,70,27,-29,-90,-112,-99,-67,-26,0])
 // Two quick steps and one sustained jump to the original event horizon.
 run(670,717,[169,153,131,125,202],[0,0,0,0,0,0])

 // Landings from 5, 8 and 12-step relays each start with two close holds.
 run(740,740,[161,158,137,172,199],[0,0,0,-59,-33])
 run(740,745,[155,157,150],[0,39,74])
 run(740,748,[140,143,134,128],[105,110,96,62])
 run(740,752,[151,153,189],[26,0,-15])
 run(740,755,[150,153,132,138,173],[0,15,25,-9,-33])
 run(740,760,[168,171,207],[0,5,12])
 run(740,763,[146,142,135,193],[88,81,42,-10])
 run(740,767,[139,143,163,182,199,157,153,138,136,130,187,162,141],
  [26,-22,-63,-18,42,115,115,109,66,19,-28,0,0])

 // One deliberate long / short figure, then a ridge past the probe.
 run(790,790,[163,155,139,130,170,205,132,199,130,146],
  [0,0,0,-44,-88,-43,53,8,90,26])
 run(790,800,[161,170,182,193,156,139,132,199],
  [0,-12,5,59,114,90,-5,-99])
 run(790,808,[194,184,173,153,147,130,127,169],
  [-51,22,87,130,130,48,-49,-92])
 run(790,816,[174,196,216,171,143,128,134,153,176],
  [-92,-30,50,148,134,59,-6,-40,-24])

 // Recover the local depth of saves from the A36.0 trial.
 let z=paths[790][38].z
 const trial=[155,155,158,196,155,132,160,140,180,142,131,148,140,
  143,154,167,178,168,165,162,158,151,143,135,128,172,152,185,165,147,157]
 trial.forEach((d,i)=>{z+=d/100;pilot[829+i]=z-paths[790][39+i].z})
 // Preserve the original pilot coordinates above. Each group still
 // reaches its old stop, opening the view on the last stride to 850.
 run(790,828,[...trial.slice(0,12),148,172,200,134,128,
  125,132,174,201,172,155,125,126,174,185,169,142,152,167,133],
  [41,40,39,41,138,96,32,10,-44,19,5,-4,0,
   35,65,95,125,129,125,115,90,60,30,-12,-55,-95,9,92,82,17,0,0])
 // Relax the return in stages, keeping the last camera turn and finale.
 run(900,900,[151,158,184,207,169,144,128,147,141,165,192,174,149],
  [0,0,0,54,109,87,4,-76,-49,-60,-28,11,44])
 run(900,914,[156,145,129,139,163,190],[91,88,57,15,-17,-34])
 run(900,920,[165,201,159,142,130,149,172,194,170,158,148,138,135,146,154],
  [-16,0,62,49,4,-62,-49,0,74,67,54,17,-29,-60,-25])
 run(900,935,[201,184,171,159,151],[20,99,93,43,0])
 run(950,950,[147,154,192,134,126,149,164],[0,0,0,65,10,-44,-22])
 run(950,957,[168,190,201,171,152,128,136,157,168,145,133],
  [37,61,96,124,93,51,-12,-45,-31,0,-13])
 run(950,968,[195,185,166,151,137,129,164,178,171,160,150,142],
  [-21,46,81,74,37,-9,-52,-24,23,45,0,0])
 return {shift,pilot}
}
