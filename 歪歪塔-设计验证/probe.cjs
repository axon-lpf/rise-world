// Local design probe for the unmodified rise-03 simulation. No player data.
const fs = require('fs')
const path = require('path')
global.WXWebAssembly = {
  instantiate: (p, imports) => WebAssembly.instantiate(
    fs.readFileSync(path.join(__dirname, '../wx-rise', p)), imports)
}
const R = require('../wx-rise/rapier')
const {sim, charge} = require('../wx-rise/sim')

function run(seed, error, stars) {
  const s = sim(R, seed)
  let x = seed * 731 + 123
  function jitter() {
    x = (Math.imul(1664525, x) + 1013904223) >>> 0
    return x / 4294967296 * 2 - 1
  }
  const history = []
  try {
    while (s.phase === 'ready' && s.score < 24) {
      const {w, d} = s.shot
      const goal = stars ? (s.starX() ?? 0) : 0
      let ms = 150
      while (ms < 1380 && s.velocity(charge(ms), w).x * 1.20 < d + goal) ms += 2
      ms = Math.min(1380, Math.max(145, Math.round(ms + error * jitter())))
      history.push(ms)
      const ticks = Math.round((ms + 300) * 0.1716)
      for (let i = 0; i < ticks && s.phase === 'ready'; i++) s.step()
      if (s.phase !== 'ready') break
      s.fire(charge(ms))
      let i = 0
      while (!['ready', 'end'].includes(s.phase) && i < 2400) {
        s.step()
        i++
      }
      if (i > 930) console.log('long shot', {
        seed, error, stars, history, ticks: i, phase: s.phase, score: s.score,
        at: s.active?.b.translation(), expectedY: s.active?.origin, impact: s.impact
      })
      if (!['ready', 'end'].includes(s.phase)) break
    }
    return s.score
  } finally {
    s.world.free()
  }
}

// Replay a few input sequences through play.js with drawing and sound disabled.
function checkWaits() {
  require.cache[require.resolve('../wx-rise/render')] = {
    exports: () => ({draw() {}, mute() { return false }})
  }
  const play = require('../wx-rise/play')
  for (const [seed, sequence] of [
    [4, [678,854,508,828,478,894,454,910]],
    [4, [653,900,396,815,360,1013,518,807,525]],
    [16,[773,766,452,751,469,1063,529,1146]],
    [6, [775,818,588,1039,640,976,652,1125]]
  ]) {
    let t = 0
    const game = play(R, {}, {seed, load() {}, save() {}, note() {}, buzz() {}, unlock() {}})
    const s = game.state.s
    function frame(ms) {
      const until = t + ms
      while (t < until) game.frame(t = Math.min(t + 16, until))
    }
    game.frame(t)
    const waits = []
    for (const ms of sequence) {
      frame(300)
      if (s.phase !== 'ready') break
      game.down(100, 510, 1, t)
      frame(ms)
      game.up(1, t)
      const start = t
      while (t - start < 16000 && !['end', 'ready'].includes(s.phase)) frame(16)
      waits.push(t - start)
    }
    console.log({seed, waits, phase: s.phase, impact: s.impact, score: s.score})
    s.world.free()
  }
}

R.init().then(() => {
  if (process.argv.includes('--waits')) return checkWaits()
  for (const [error, stars] of [[100, false], [150, false], [0, true], [0, false]]) {
    const scores = Array.from({length: 16}, (_, i) => run(i + 1, error, stars))
    const reach = [3, 4, 6, 8, 12, 18, 24].map(t => [t, scores.filter(n => n >= t).length])
    console.log({error, stars, scores, reach})
  }
}).catch(e => { console.error(e); process.exitCode = 1 })
