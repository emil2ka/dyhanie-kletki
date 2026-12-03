// Обложка.
import { buildCover } from './cover.js'
import { V } from './kit.js'

export default function s0(ctx) {
  const c = buildCover()
  c.warm(0)
  const st = {
    root: c.root, sun: V(-9, 17, 11), center: V(0.6, 2, 0),
    pal: { top: '#f0d0c6', bot: '#d98678', glow: '#fceade', ao: [0.28, 0.11, 0.15], hemi: '#d29484' },
    update(t) { c.update(t) },
  }
  let dropping = false
  function drop() {
    if (dropping) return
    dropping = true
    c.drop(ctx.now)
    ctx.later(1.35, () => { dropping = false; if (ctx.is('cover')) ctx.go('atp', 2.7) })
  }
  return {
    id: 'start', nav: 'Старт', short: '', num: '', title: 'Начало',
    views: [{ id: 'cover', st, cam: { t: V(0.75, 3.75, 0.4), dist: 37, az: 0.2, el: 0.235, range: 4.6 }, space: drop, act: (n) => n === 'drop' && drop() }],
  }
}
