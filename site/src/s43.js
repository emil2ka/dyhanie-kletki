// §43. Метаболизм: дробилка (катаболизм), сборочный пресс (анаболизм) и весы гомеостаза. Очкур и др., с. 180–182.
import * as THREE from 'three'
import { C, gloss, matte, chrome, gold, glass, mesh, rbox, ball, drum, rod, floorShadow, word, tweens, sparkPool, atpCap, atom, carbon, link, chain, co2mol, waterMol, V, rng, ease } from './kit.js'

const KIND = {
  protein: { name: 'Белок', mono: 'мономеры — аминокислоты', build: 'на рибосомах', n: 5, from: 'белок из аминокислот' },
  carb: { name: 'Полисахарид', mono: 'мономеры — простые сахара', build: 'в комплексе Гольджи', n: 5, from: 'полисахарид из простых сахаров' },
  lipid: { name: 'Липид', mono: 'глицерин и жирные кислоты', build: 'в эндоплазматической сети', n: 4, from: 'липид из глицерина и жирных кислот' },
}

const HEX = new THREE.CylinderGeometry(0.36, 0.36, 0.3, 6).rotateX(Math.PI / 2)
const BEADS = [C.cobalt, C.butter, C.sage, C.coral, C.plum]

// где стоит i-я часть в собранной молекуле
const at = (kind, i) => kind === 'protein' ? V(-1.22 + i * 0.61, i % 2 ? 0.15 : -0.15, 0)
  : kind === 'carb' ? V(-1.34 + i * 0.67, i % 2 ? 0.08 : -0.08, 0)
    : i ? V(0.02, [0.46, 0, -0.46][i - 1], 0) : V(-1.0, 0, 0)

function part(kind, i) {
  const g = new THREE.Group()
  if (kind === 'protein') mesh(ball(0.33, 36), gloss(BEADS[i], 0.26), g)
  else if (kind === 'carb') { mesh(HEX, gloss(i % 2 ? '#ffd27a' : C.butter, 0.28), g); atom(g, C.white, 0.09, 0.12, 0.3, 0.1) }
  else if (!i) mesh(rbox(0.4, 1.32, 0.4, 0.17), gloss(C.plum, 0.3), g)
  else for (let j = 0; j < 5; j++) atom(g, C.butter, 0.17, -0.58 + j * 0.29, j % 2 ? 0.07 : -0.07, 0)
  return g
}

// пара точек, которую соединяет j-я связь
const joint = (kind, j) => kind === 'lipid'
  ? [V(-0.85, [0.46, 0, -0.46][j], 0), V(-0.55, [0.46, 0, -0.46][j], 0)]
  : [at(kind, j), at(kind, j + 1)]

function molecule(kind, whole = true) {
  const g = new THREE.Group()
  const parts = Array.from({ length: KIND[kind].n }, (_, i) => { const p = part(kind, i); p.position.copy(at(kind, i)); g.add(p); return p })
  const links = Array.from({ length: KIND[kind].n - 1 }, (_, j) => {
    const l = link(g, 0.07)
    l.set(...joint(kind, j))
    l.m.visible = whole
    return l.m
  })
  return { g, parts, links }
}

function buildMetab(ctx) {
  const { ui } = ctx
  const root = new THREE.Group()
  floorShadow(root, '#0e2f55', 0.25)
  const tw = tweens()
  const R = rng(43)
  const CR = V(-4.85, 0, 0.1), RES = V(0, 0, -0.9), PR = V(4.75, 0, 0.1)

  const pad = (p, r, color) => {
    mesh(drum(r, 0.46, 0.18), matte(C.cream, 0.55), root, p.x, 0, p.z)
    mesh(new THREE.TorusGeometry(r - 0.17, 0.035, 8, 110).rotateX(Math.PI / 2), gloss(color), root, p.x, 0.47, p.z)
  }
  pad(CR, 2.2, C.coral)
  pad(PR, 2.35, C.cobalt)

  // дробилка: воронка и две шестерни
  for (const s of [-1, 1]) {
    mesh(drum(0.2, 3.9, 0.08), gloss(C.coral, 0.32), root, CR.x + s * 1.35, 0.4, CR.z - 0.85)
    rod(V(CR.x + s * 1.35, 3.15, CR.z - 0.85), V(CR.x + s * 0.58, 3.15, CR.z - 0.85), 0.1, chrome(), root)
    rod(V(CR.x + s * 0.58, 3.15, CR.z - 0.85), V(CR.x + s * 0.58, 3.15, CR.z), 0.1, chrome(), root)
  }
  const gears = [-1, 1].map((s) => {
    const g = new THREE.Group()
    g.position.set(CR.x + s * 0.6, 3.15, CR.z)
    mesh(drum(0.46, 1.4, 0.1, 40).translate(0, -0.7, 0).rotateX(Math.PI / 2), gloss(C.coral, 0.3), g)
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * 6.283
      const t = mesh(rbox(0.26, 0.17, 1.28, 0.06), chrome(), g, Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0)
      t.rotation.z = a
    }
    mesh(ball(0.17, 24), gold(), g, 0, 0, 0.74)
    root.add(g)
    return { g, s }
  })
  const prof = [[0.82, 0], [0.94, 0.12], [1.62, 1.35], [1.7, 1.5]].map(([x, y]) => new THREE.Vector2(x, y))
  const hopper = mesh(new THREE.LatheGeometry(prof, 56), glass('#f4fbff', 0.08, 0.7), root, CR.x, 3.82, CR.z)
  hopper.renderOrder = 4
  mesh(new THREE.TorusGeometry(1.7, 0.065, 12, 100).rotateX(Math.PI / 2), chrome(), root, CR.x, 5.32, CR.z)

  // сборочный пресс
  mesh(drum(0.66, 1.75, 0.2), gloss(C.sage, 0.32), root, PR.x, 0.4, PR.z)
  mesh(rbox(3.7, 0.34, 1.7, 0.14), matte(C.cream, 0.5), root, PR.x, 2.18, PR.z)
  for (const s of [-1, 1]) mesh(drum(0.19, 5.9, 0.08), chrome(), root, PR.x + s * 1.9, 0.4, PR.z - 1.15)
  mesh(rbox(4.5, 0.5, 0.8, 0.2), gloss(C.cobalt, 0.3), root, PR.x, 6.4, PR.z - 1.15)
  mesh(rbox(0.8, 0.4, 1.4, 0.15), gloss(C.cobalt, 0.3), root, PR.x, 6.4, PR.z - 0.45)
  const headG = new THREE.Group()
  root.add(headG)
  mesh(rbox(3.5, 0.38, 1.3, 0.16), gloss(C.cobalt, 0.28), headG)
  const piston = mesh(new THREE.CylinderGeometry(0.16, 0.16, 1, 24), chrome(), root, PR.x, 5.4, PR.z)
  let press = 0 // 0 — наверху, 1 — прижат
  const placeHead = () => {
    const y = 4.75 - press * 1.15
    headG.position.set(PR.x, y, PR.z)
    piston.position.set(PR.x, (y + 6.35) / 2, PR.z)
    piston.scale.y = 6.35 - y
  }
  placeHead()

  // запас АТФ
  mesh(drum(1.25, 0.85, 0.24), gloss(C.plum, 0.32), root, RES.x, 0, RES.z)
  mesh(drum(1.12, 0.14, 0.05), matte(C.cream, 0.5), root, RES.x, 0.82, RES.z)
  const jar = mesh(new THREE.CylinderGeometry(1.08, 1.08, 3.1, 64, 1, true), glass('#f6fbff', 0.045, 0.55), root, RES.x, 2.46, RES.z)
  jar.renderOrder = 4
  mesh(new THREE.TorusGeometry(1.08, 0.065, 12, 90).rotateX(Math.PI / 2), chrome(), root, RES.x, 4.02, RES.z)
  const slot = (i) => { const l = Math.floor(i / 4), a = (i % 4) * 1.5708 + l * 0.7; return V(RES.x + Math.cos(a) * 0.54, 1.14 + l * 0.36, RES.z + Math.sin(a) * 0.54) }
  const store = Array.from({ length: 28 }, (_, i) => {
    const p = slot(i)
    const m = atpCap(root, p.x, p.y, p.z, 1.35)
    m.rotation.y = -((i % 4) * 1.5708 + Math.floor(i / 4) * 0.7) + 1.5708
    m.visible = false
    return m
  })

  const wd = word('ОБМЕН', 13, 0.3)
  wd.position.set(-0.4, 7.35, -5)
  root.add(wd)
  const heat = sparkPool(root, '#ff7a2c', 2.7, 130, 0.065)
  const pops = sparkPool(root, '#ffd25a', 3, 80)

  let kind = 'protein', stock = 8, shown = 8, broke = 0, built = 0, auto = false, busyB = false, busyA = false
  let spin = 0, fast = 0, wait = 0
  const temp = new Set()
  let tray = []
  const add = (o) => { temp.add(o); root.add(o); return o }
  const drop = (o) => { temp.delete(o); root.remove(o) }
  const showStock = () => store.forEach((m, i) => (m.visible = i < shown))

  function render() {
    if (!ctx.is('metab')) return
    ui.text('#mBroke', broke)
    ui.text('#mBuilt', built)
    ui.text('#mStock', shown)
    ui.press('#mAuto', auto)
    ui.html('#mStep', `<small>${KIND[kind].name}: ${KIND[kind].mono}</small><b>строят ${KIND[kind].build}, расщепляют в лизосомах</b>`)
    for (const k of Object.keys(KIND)) ui.press(`[data-k="${k}"]`, k === kind)
  }

  function split() {
    if (busyB) return
    if (stock > 23) return ui.readout('', 'Банк АТФ полон — теперь что-нибудь собери')
    busyB = true
    const k = kind
    tray.forEach(drop)
    tray = []
    const m = molecule(k)
    add(m.g)
    m.g.position.set(CR.x, 7.35, CR.z + 0.1)
    ui.readout('', `Катаболизм: ${KIND[k].name.toLowerCase()} отправляется на расщепление`)
    tw.move(m.g, V(CR.x, 4.75, CR.z + 0.1), 0.75, { e: (t) => t * t })
    tw.add(0.5, (t) => { m.g.position.y = 4.75 - t * 1.4; m.g.scale.setScalar(1 - t * 0.75); m.g.rotation.z = t * 1.4; fast = 1 }, {
      delay: 0.75,
      done() {
        drop(m.g)
        heat.burst(V(CR.x, 3.5, CR.z + 0.9), 46, 2.6, 1.1, 1.6)
        for (let i = 0; i < KIND[k].n; i++) {
          const p = add(part(k, i))
          tray.push(p)
          p.position.set(CR.x, 2.5, CR.z + 0.5)
          p.scale.setScalar(0.72)
          const to = k === 'lipid' ? V(CR.x - 1.25 + (i ? 1.15 : 0) + (i === 2 ? 0.35 : 0), i ? 0.64 + (i === 3 ? 0.24 : 0) : 0.96, CR.z + (i ? 0.75 + i * 0.36 : 1.2)) : V(CR.x - 1.2 + i * 0.6, 0.74, CR.z + 1.25 + (i % 2) * 0.3)
          tw.move(p, to, 0.75, { arc: 0.5, delay: i * 0.09 })
        }
        const gain = KIND[k].n - 2
        stock += gain
        for (let j = 0; j < gain; j++) {
          const c = atpCap(root, CR.x + 0.2, 3.1, CR.z + 0.9, 1.35)
          add(c)
          c.visible = false
          tw.add(0.001, () => {}, { delay: 0.15 + j * 0.2, done: () => (c.visible = true) })
          tw.move(c, slot(Math.min(27, shown + j)), 0.85, { arc: 2.1, delay: 0.17 + j * 0.2 })
          tw.wait(1.03 + j * 0.2, () => {
            drop(c); shown++; showStock(); render()
            pops.burst(slot(Math.min(27, shown - 1)), 8, 1.4, 0.45)
            if (j === gain - 1) { broke++; busyB = false; render(); ui.readout(`+${gain}<small>АТФ</small>`, 'Распад: мономеры, энергия в АТФ и тепло', true) }
          })
        }
      },
    })
  }

  function assemble() {
    if (busyA) return
    const k = kind, n = KIND[k].n, need = n - 1
    if (stock < need) {
      tw.add(0.5, (t) => jar.scale.set(1 + Math.sin(t * 9.4) * 0.07 * (1 - t), 1, 1 + Math.sin(t * 9.4) * 0.07 * (1 - t)))
      return ui.readout('', `Не хватает АТФ: нужно ${need}, есть ${stock}. Сначала расщепи что-нибудь`)
    }
    busyA = true
    stock -= need
    const m = molecule(k, false)
    add(m.g)
    m.g.position.set(PR.x, 2.97, PR.z + 0.12)
    ui.readout('', `Анаболизм: собираем ${KIND[k].from}`)
    m.parts.forEach((p, i) => {
      const to = at(k, i)
      const from = V(1.4 + (i % 2) * 0.4 - to.x * 0.2, -2.0, 1.7)
      p.position.copy(from)
      p.visible = false
      tw.add(0.001, () => {}, { delay: i * 0.14, done: () => (p.visible = true) })
      tw.move(p, to, 0.6, { arc: 1.5, delay: i * 0.14 })
    })
    const t0 = n * 0.14 + 0.62
    for (let j = 0; j < need; j++) {
      const d = t0 + j * 0.6
      tw.wait(d, () => {
        shown--
        showStock()
        const c = add(atpCap(root, 0, 0, 0, 1.35))
        c.position.copy(slot(shown))
        const [a, b] = joint(k, j)
        const goal = a.clone().add(b).multiplyScalar(0.5).add(m.g.position).add(V(0, 0.2, 0.5))
        tw.move(c, goal, 0.34, { arc: 1.1, done: () => { drop(c); m.links[j].visible = true; pops.burst(goal, 14, 1.8, 0.45) } })
        tw.add(0.52, (_, t) => (press = Math.sin(t * Math.PI)), { delay: 0.04 })
        render()
      })
    }
    tw.wait(t0 + need * 0.6 + 0.2, () => {
      built++
      render()
      ui.readout(`−${need}<small>АТФ</small>`, `Синтез ${KIND[k].build}: энергия ушла в новые связи`, true)
      tw.add(1.25, (t) => { m.g.position.set(PR.x - t * 1.2, 2.97 + t * 4.9, PR.z + 0.12 - t * 2.4); m.g.rotation.y = t * 0.9; m.g.scale.setScalar(1 - t ** 5) }, { done: () => { drop(m.g); busyA = false } })
    })
  }

  function reset() {
    tw.clear()
    temp.forEach((o) => root.remove(o))
    temp.clear()
    tray = []
    stock = shown = 8; broke = built = 0; auto = busyA = busyB = false; press = 0
    jar.scale.set(1, 1, 1)
    placeHead()
    showStock()
    render()
  }
  reset()

  const st = {
    root, sun: V(-6, 18, 11), center: V(0, 2, 0),
    pal: { top: '#cfe2f4', bot: '#7fa6cc', glow: '#edf6ff', ao: [0.05, 0.13, 0.28], hemi: '#86a6c8' },
    update(t, dt) {
      tw.update(dt)
      if (auto) {
        wait -= dt
        if (wait <= 0) { if (!busyB && stock < 16) { split(); wait = 1.1 } else if (!busyA && stock >= KIND[kind].n - 1) { assemble(); wait = 1.1 } }
      }
      fast = Math.max(0, fast - dt * 0.9)
      spin += dt * (0.35 + fast * 8)
      gears.forEach((q) => (q.g.rotation.z = -q.s * spin))
      placeHead()
      heat.update(dt); pops.update(dt)
    },
  }
  const P = (x, y, z) => () => root.localToWorld(V(x, y, z))
  return {
    id: 'metab', st, tab: 'Две стороны',
    cam: { t: V(0, 3.2, 0), dist: 34, az: 0.07, el: 0.16, range: 5 },
    html: `
      <h2>Одно ломаем, другое строим</h2>
      <p><b>Метаболизм</b> — обмен веществ и энергии. <b class="red">Катаболизм</b> расщепляет и даёт энергию, <b class="blue">анаболизм</b> строит и тратит её.</p>
      <div class="chips"><button data-act="kind" data-k="protein">Белки</button><button data-act="kind" data-k="carb">Полисахариды</button><button data-act="kind" data-k="lipid">Липиды</button></div>
      <p class="step" id="mStep"></p>
      <div class="facts three"><div><b id="mBroke">0</b><span>расщеплено</span></div><div><b id="mStock">8</b><span>АТФ в банке</span></div><div><b id="mBuilt">0</b><span>собрано</span></div></div>
      <div class="actions"><button class="btn primary" data-act="split">Расщепить</button><button class="btn" data-act="build">Собрать</button><button class="btn" id="mAuto" data-act="auto" aria-pressed="false">Само</button></div>`,
    enter() { reset(); ui.readout('', 'Катаболизм кормит энергией анаболизм') },
    act(n, el) {
      if (n === 'split') { auto = false; split() }
      if (n === 'build') { auto = false; assemble() }
      if (n === 'auto') { auto = !auto; wait = 0 }
      if (n === 'kind') kind = el.dataset.k
      render()
    },
    space: () => (broke && built ? ctx.go('homeo') : broke ? assemble() : split()),
    tags: () => [
      { id: 'cat', cls: 'red', html: 'Катаболизм<small>энергетический обмен</small>', pts: [P(CR.x - 1.55, 0.35, CR.z + 1.6)], dx: -20, dy: 66 },
      { id: 'ana', cls: 'blue', html: 'Анаболизм<small>пластический обмен</small>', pts: [P(PR.x + 1.65, 0.35, PR.z + 1.7)], dx: 6, dy: 66 },
      { id: 'res', cls: 'amber', html: 'Банк АТФ', pts: [P(RES.x, 4.05, RES.z + 1.05)], dx: 0, dy: -70 },
    ],
  }
}

// ── весы гомеостаза ──
function buildHomeo(ctx) {
  const { ui } = ctx
  const root = new THREE.Group()
  floorShadow(root, '#33430d', 0.24)
  const tw = tweens()
  const PY = 6.1, ARM = 4.75, HANG = 3.7

  mesh(drum(1.7, 0.5, 0.2), matte(C.cream, 0.55), root, 0, 0, -0.4)
  mesh(drum(0.42, PY, 0.16), gloss(C.cobalt, 0.3), root, 0, 0.3, -0.4)
  mesh(ball(0.5), gold(), root, 0, PY + 0.55, -0.4)
  const beam = new THREE.Group()
  beam.position.set(0, PY, 0.15)
  root.add(beam)
  mesh(rbox(ARM * 2 + 0.5, 0.3, 0.34, 0.14), chrome(), beam)
  mesh(drum(0.34, 0.5, 0.1, 40).translate(0, -0.25, 0).rotateX(Math.PI / 2), gold(), beam)

  const pans = [-1, 1].map((s) => {
    const g = new THREE.Group()
    root.add(g)
    mesh(drum(1.95, 0.24, 0.1), matte(C.cream, 0.5), g, 0, -HANG, 0)
    mesh(new THREE.TorusGeometry(1.95, 0.07, 12, 120).rotateX(Math.PI / 2), gloss(s < 0 ? C.sage : C.coral), g, 0, -HANG + 0.15, 0)
    mesh(ball(0.17), gold(), g)
    for (const a of [Math.PI * 0.5, Math.PI * 1.17, Math.PI * 1.83]) rod(V(0, 0, 0), V(Math.cos(a) * 1.9, -HANG + 0.2, -Math.sin(a) * 1.9), 0.028, chrome(), g)
    return { g, s, items: [] }
  })

  // что приходит и что уходит
  const salt = () => { const g = new THREE.Group(); mesh(rbox(0.36, 0.36, 0.36, 0.07), gloss('#eef2ff', 0.15), g).rotation.set(0.5, 0.6, 0.1); return g }
  const oxy = () => { const g = new THREE.Group(); atom(g, C.red, 0.2, -0.16); atom(g, C.red, 0.2, 0.16); return g }
  const food = () => chain(null, 4, { r: 0.18, gap: 0.27, rise: 0.12 })
  const urea = () => { const g = new THREE.Group(); carbon(g, 0, 0, 0, 0.17); atom(g, C.red, 0.15, 0, 0.27); atom(g, C.cobalt, 0.15, -0.25, -0.14); atom(g, C.cobalt, 0.15, 0.25, -0.14); return g }
  const IN = [food, oxy, () => waterMol(null, 1), salt]
  const OUT = [() => co2mol(null, 1), () => waterMol(null, 1), urea, salt]
  const place = (i) => {
    const spots = [[-0.95, 0.55], [0.15, 0.85], [1.1, 0.4], [-0.35, -0.1], [0.75, -0.45], [-1.15, -0.5], [-0.1, -0.95], [1.3, -0.3], [0.1, 0.1]]
    const [x, z] = spots[i % 9]
    return V(x, -HANG + 0.58 + Math.floor(i / 9) * 0.45, z)
  }

  const word1 = word('ГОМЕОСТАЗ', 14.5, 0.3)
  word1.position.set(0, 8.2, -5)
  root.add(word1)

  let tilt = 0, vel = 0, auto = false, wait = 0, made = [0, 0]
  function put(side, quick = false) {
    const pan = pans[side]
    const make = (side ? OUT : IN)[made[side]++ % 4]
    const o = make()
    pan.g.add(o)
    const to = place(pan.items.length)
    pan.items.push(o)
    if (quick) o.position.copy(to)
    else {
      o.position.copy(to).add(V(0, 4.6, 0))
      tw.add(0.55, (_, t) => { o.position.y = to.y + 4.6 * (1 - t * t); o.rotation.y = (1 - t) * 3 }, { done: () => (vel += side ? -0.12 : 0.12) })
      o.position.x = to.x; o.position.z = to.z
    }
    // одинаковую «пару» убираем с обеих чаш: обмен идёт, а равновесие то же
    if (pans[0].items.length > 7 && pans[1].items.length > 7) pans.forEach((p) => p.g.remove(p.items.shift()))
    pans.forEach((p) => { while (p.items.length > 14) p.g.remove(p.items.shift()) })
    pans.forEach((p) => p.items.forEach((it, i) => { if (it !== o) it.position.copy(place(i)) }))
  }
  const diff = () => pans[0].items.length - pans[1].items.length

  function render(pop) {
    if (!ctx.is('homeo')) return
    const d = diff()
    ui.press('#hAuto', auto)
    ui.readout(d === 0 ? '=' : `${d > 0 ? '+' : '−'}${Math.abs(d)}`, d === 0 ? 'Гомеостаз: приход равен расходу' : d > 0 ? 'Приход больше расхода: вещества накапливаются' : 'Расход больше прихода: организм тратит запасы', pop)
  }
  function reset() {
    tw.clear()
    pans.forEach((p) => { p.items.splice(0).forEach((o) => p.g.remove(o)) })
    made = [0, 0]; auto = false; tilt = vel = 0
    for (let i = 0; i < 5; i++) { put(0, true); put(1, true) }
    render()
  }
  reset()

  const st = {
    root, sun: V(-5, 18, 11), center: V(0, 2, 0),
    pal: { top: '#e5eac8', bot: '#a7b172', glow: '#f8fbe7', ao: [0.14, 0.17, 0.04], hemi: '#a4ad78' },
    update(time, dt) {
      tw.update(dt)
      if (auto) { wait -= dt; if (wait <= 0) { const d = diff(); if (d) put(d > 0 ? 1 : 0); else { put(0); tw.wait(0.45, () => { put(1); render() }) } wait = d ? 0.5 : 1.5; render() } }
      const goal = THREE.MathUtils.clamp(diff() * 0.055, -0.2, 0.2)
      vel += (goal - tilt) * dt * 14
      vel *= Math.max(0, 1 - dt * 2.6)
      tilt += vel * dt * 3
      beam.rotation.z = tilt + Math.sin(time * 1.1) * 0.004
      pans.forEach((p) => p.g.position.set(p.s * ARM * Math.cos(beam.rotation.z), PY + p.s * ARM * Math.sin(beam.rotation.z), 0.15))
    },
  }
  const P = (s, dx = 0) => () => pans[s].g.localToWorld(V(dx, -HANG + 0.1, 1.95))
  return {
    id: 'homeo', st, tab: 'Гомеостаз',
    cam: { t: V(0, 3.4, 0), dist: 33.5, az: 0.05, el: 0.2 },
    html: `
      <h2>Всё меняется, а мы те же</h2>
      <p>Организм берёт из среды <b>кислород, органические вещества, соли и воду</b>, а отдаёт <b>углекислый газ, лишнюю воду, соли и мочевину</b>.</p>
      <p class="note">Постоянство внутренней среды при непрерывном обмене — <b>гомеостаз</b>.</p>
      <div class="facts"><div><b>450 млрд</b><span>эритроцитов обновляется за сутки, лейкоцитов — до 30 млрд</span></div><div><b>3 раза</b><span>в год полностью обновляется кровь</span></div></div>
      <div class="actions"><button class="btn primary" data-act="in">Получить</button><button class="btn" data-act="out">Выделить</button><button class="btn" id="hAuto" data-act="auto" aria-pressed="false">Регулировать</button></div>`,
    enter() { reset() },
    act(n) {
      if (n === 'in') { auto = false; put(0) }
      if (n === 'out') { auto = false; put(1) }
      if (n === 'auto') { auto = !auto; wait = 0 }
      render(true)
    },
    space() { auto = false; const d = diff(); put(d > 0 ? 1 : 0); render(true) },
    tags: () => [
      { id: 'in', html: 'Поступает<small>O₂, органика, соли, вода</small>', pts: [P(0, -0.4)], dx: -10, dy: 74 },
      { id: 'out', cls: 'red', html: 'Выделяется<small>CO₂, вода, соли, мочевина</small>', pts: [P(1, 0.4)], dx: 10, dy: 74 },
    ],
  }
}

export default function s43(ctx) {
  return { id: 'p43', nav: '43', short: 'обмен', num: '§ 43 · метаболизм', title: '§ 43. Метаболизм', views: [buildMetab(ctx), buildHomeo(ctx)] }
}
