// §44. Энергетический обмен: костёр против клетки и три этапа. Очкур и др., с. 183–185.
import * as THREE from 'three'
import { C, gloss, matte, chrome, gold, light, mesh, rbox, ball, drum, rod, floorShadow, word, plate, tweens, sparkPool, atpCap, CAP_GEO, atom, carbon, link, chain, co2mol, waterMol, V, rng, ease, easeOut } from './kit.js'
import { cutBean, cristae } from './cover.js'

// ── костёр и клетка ──
function buildFire(ctx) {
  const { ui } = ctx
  const root = new THREE.Group()
  floorShadow(root, '#05030c', 0.42)
  const tw = tweens()
  const R = rng(44)
  const F = V(-4.5, 0, 0.3)

  // кострище
  mesh(drum(2.35, 0.34, 0.14), matte('#5b4a63', 0.8), root, F.x, 0, F.z)
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 6.283
    const s = mesh(ball(0.3 + R() * 0.1, 24), matte(i % 2 ? '#a99bab' : '#8d8095', 0.7), root, F.x + Math.cos(a) * 1.72, 0.47, F.z + Math.sin(a) * 1.72)
    s.scale.y = 0.72
  }
  const wood = new THREE.MeshStandardMaterial({ color: '#8a5334', roughness: 0.75 })
  const logGeo = new THREE.CylinderGeometry(0.2, 0.23, 2.7, 20)
  const endGeo = new THREE.CircleGeometry(0.2, 24).rotateX(-Math.PI / 2)
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * 6.283 + 0.25
    const log = new THREE.Group()
    mesh(logGeo, wood, log)
    mesh(endGeo, matte('#e8b982', 0.8), log, 0, 1.352, 0)
    const foot = V(F.x + Math.cos(a) * 1.25, 0.5, F.z + Math.sin(a) * 1.25)
    const top = V(F.x - Math.cos(a) * 0.22, 2.25, F.z - Math.sin(a) * 0.22)
    log.position.copy(foot).add(top).multiplyScalar(0.5)
    log.quaternion.setFromUnitVectors(V(0, 1, 0), top.sub(foot).normalize())
    root.add(log)
  }
  // языки пламени
  const drop = [[0, 0], [0.5, 0.18], [0.62, 0.46], [0.5, 0.85], [0.28, 1.35], [0.1, 1.85], [0, 2.25]].map(([x, y]) => new THREE.Vector2(x, y))
  const flameGeo = new THREE.LatheGeometry(drop, 32)
  const flameMat = (c, k, o) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), transparent: true, opacity: o, depthWrite: false, toneMapped: false })
  const flames = [
    [0, 0, 1.45, '#ff5a14', 1.5, 0.72], [0, 0.05, 1.0, '#ffa724', 2.0, 0.85], [0, 0.12, 0.58, '#ffe89a', 2.4, 0.95],
    [-0.7, 0.25, 0.7, '#ff6a18', 1.6, 0.7], [0.72, -0.1, 0.78, '#ff7a1c', 1.6, 0.7], [0.15, -0.65, 0.86, '#ff4d10', 1.4, 0.65], [-0.25, 0.7, 0.55, '#ffb02e', 2.0, 0.75],
  ].map(([x, z, s, c, k, o], i) => {
    const m = mesh(flameGeo, flameMat(c, k, o), root, F.x + x, 0.75, F.z + z, false)
    m.renderOrder = 3 + i * 0.1
    return { m, s, f: R() * 6 }
  })
  const embers = Array.from({ length: 14 }, () => mesh(ball(0.07 + R() * 0.06, 10), light('#ff6a1e', 2.2), root, F.x + (R() - 0.5) * 1.5, 0.4 + R() * 0.12, F.z + (R() - 0.5) * 1.5, false))
  const sparks = sparkPool(root, '#ffb236', 3.4, 240, 0.06)

  // лестница уровней энергии
  const X = (i) => 0.6 + i * 1.36
  const H = (i) => 4.9 - i * 1.02
  const cols = [C.sage, C.cream, C.coral, C.cream, C.cobalt]
  mesh(rbox(7.6, 0.26, 2.5, 0.11), matte('#d9cbe0', 0.7), root, X(2), 0.13, 0)
  for (let i = 0; i < 5; i++) mesh(rbox(1.34, H(i), 1.8, 0.18), gloss(cols[i], 0.34), root, X(i), H(i) / 2 + 0.2, 0)
  const top = (i) => V(X(i), H(i) + 0.62, 0.15)
  const e = new THREE.Group()
  mesh(new THREE.SphereGeometry(0.26, 24, 18), light('#ffe14d', 3.6), e, 0, 0, 0, false)
  mesh(new THREE.SphereGeometry(0.46, 24, 18), new THREE.MeshBasicMaterial({ color: '#ffd21f', transparent: true, opacity: 0.25, depthWrite: false }), e, 0, 0, 0, false)
  root.add(e)
  const donor = new THREE.Group()
  for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283; carbon(donor, Math.cos(a) * 0.45, Math.sin(a) * 0.45, 0, 0.21) }
  donor.position.set(X(0) - 0.15, H(0) + 1.75, -0.3)
  root.add(donor)
  const O = V(X(4) + 1.35, 1.1, 0.75)
  const oxy = new THREE.Group()
  atom(oxy, C.red, 0.31, -0.27); atom(oxy, C.red, 0.31, 0.27)
  oxy.position.copy(O)
  root.add(oxy)
  rod(V(O.x, 0, O.z), V(O.x, O.y - 0.35, O.z), 0.07, chrome(), root)
  const bank = (i) => V(2.95 + i * 0.86, 6.85, -0.7)
  mesh(rbox(3.7, 0.18, 0.8, 0.08), gloss(C.plum, 0.3), root, 4.25, 6.5, -0.7)
  rod(V(5.8, 0, -1.4), V(5.8, 6.45, -0.85), 0.09, chrome(), root)
  const caps = Array.from({ length: 4 }, (_, i) => { const p = bank(i); const m = atpCap(root, p.x, p.y, p.z, 1.45); m.rotation.z = 1.5708; m.visible = false; return m })
  const temp = []

  let burn = 0, burning = false, lit = false, step = 0, busy = false, flash = 0, got = 0
  function ignite() {
    if (burning) return
    burning = lit = true
    flash = 0.9
    sparks.burst(V(F.x, 1.9, F.z + 0.4), 90, 4.2, 1.3, 2.4)
    ui.readout('', 'Окисление разом: свет и жар во все стороны')
    tw.add(0.45, (k) => (burn = k), { e: easeOut })
    tw.add(1.3, (k) => (burn = 1 - k), { delay: 2.3, done: () => { burning = false; ui.readout('0<small>АТФ</small>', 'Костёр сгорел: запасти энергию было не во что', true) } })
  }
  function oxidize() {
    if (busy) return
    if (step >= 4) rewind()
    busy = true
    donor.visible = true
    ui.readout('', 'Донор отдаёт электрон — он спускается по уровням')
    tw.add(0.5, (k) => { e.position.lerpVectors(donor.position, top(0), k); e.position.y += Math.sin(k * Math.PI) * 0.7 })
    for (let i = 1; i <= 4; i++) {
      const d = 0.6 + (i - 1) * 0.95
      tw.add(0.5, (k) => { e.position.lerpVectors(top(i - 1), top(i), k); e.position.y += Math.sin(k * Math.PI) * 0.75 }, {
        delay: d,
        done() {
          step = i
          const from = top(i).add(V(-0.35, 0.3, 0.4))
          sparks.burst(from, 20, 1.5, 0.8, 1.4)
          const c = atpCap(root, from.x, from.y, from.z, 1.45)
          temp.push(c)
          tw.move(c, bank(i - 1), 0.8, { arc: 0.9, done: () => { root.remove(c); caps[i - 1].visible = true; got = i; ui.readout(`${i}<small>порции в АТФ</small>`, 'Остальное на каждой ступени уходит теплом', true) } })
        },
      })
    }
    tw.add(0.55, (k) => { e.position.lerpVectors(top(4), O, k); e.position.y += Math.sin(k * Math.PI) * 0.9 }, {
      delay: 4.55,
      done() {
        e.visible = false
        oxy.visible = false
        const w = waterMol(root, 1.5)
        w.position.copy(O)
        temp.push(w)
        sparks.burst(O, 18, 1.6, 0.6)
        tw.add(0.35, (k) => w.scale.setScalar(1.5 * (0.5 + 0.5 * k)), { done: () => { busy = false; ui.readout('55 / 45<small>%</small>', 'Электрон принял акцептор — кислород: получилась вода', true) } })
      },
    })
  }
  function rewind() {
    temp.splice(0).forEach((m) => root.remove(m))
    caps.forEach((c) => (c.visible = false))
    step = got = 0
    e.visible = oxy.visible = true
    e.position.copy(donor.position)
  }
  function reset() {
    tw.clear()
    rewind()
    burn = 0; burning = busy = lit = false
  }
  reset()

  const lamp = new THREE.PointLight('#ff8a30', 0, 14, 1.6)
  lamp.position.set(F.x, 2.4, F.z + 1.2)
  root.add(lamp)

  const st = {
    root, sun: V(-5, 18, 11), center: V(0, 2, 0),
    pal: { top: '#3c2c52', bot: '#150f25', glow: '#6b4468', ao: [0.02, 0.01, 0.05], hemi: '#4a3a66', tone: 'dark' },
    update(t, dt) {
      tw.update(dt)
      flames.forEach((q, i) => {
        const w = 1 + Math.sin(t * 11 + q.f) * 0.1 + Math.sin(t * 17 + q.f * 3) * 0.07
        const k = Math.max(0.001, burn * q.s)
        q.m.visible = burn > 0.01
        q.m.scale.set(k * (2 - w), k * w * 1.18, k * (2 - w))
        q.m.rotation.z = Math.sin(t * 6 + q.f) * 0.08
        q.m.rotation.x = Math.cos(t * 5 + i) * 0.05
      })
      embers.forEach((m, i) => m.scale.setScalar(0.45 + burn * 0.8 + Math.sin(t * 3 + i * 2) * 0.12))
      if (burn > 0.25 && R() < dt * 26) sparks.burst(V(F.x + (R() - 0.5), 2.4 + burn, F.z + 0.4), 2, 1.1, 1.2, 2.2)
      lamp.intensity = 5 + burn * 60 * (1 + Math.sin(t * 23) * 0.12)
      flash = Math.max(0, flash - dt * 1.6)
      if (!busy && step === 0) e.position.set(donor.position.x, donor.position.y + Math.sin(t * 2.4) * 0.08, 0.4)
      donor.rotation.z = t * 0.35
      sparks.update(dt)
    },
    flash: () => flash,
  }
  const P = (x, y, z) => () => root.localToWorld(V(x, y, z))
  return {
    id: 'fire', st, tab: 'Не костёр',
    cam: { t: V(0.1, 3.25, 0), dist: 33.5, az: 0.07, el: 0.15, range: 5 },
    html: `
      <h2>Горение без пламени</h2>
      <p><b>Энергетический обмен</b> (диссимиляция, катаболизм) — это окисление: электроны переходят от <b>доноров</b> к <b>акцепторам</b>, спускаясь на всё более низкие уровни.</p>
      <p class="note">Доноры — органические вещества. Акцепторы — O₂, НАДФ⁺, НАД⁺. Копят энергию <b>АТФ</b>, <b>НАД(Н)</b> и <b>НАДФ(Н)</b>.</p>
      <div class="actions"><button class="btn primary" data-act="fire">Поджечь костёр</button><button class="btn" data-act="cell">Окислить в клетке</button></div>
      <div class="actions"><button class="btn" data-go="stages">Три этапа →</button></div>`,
    enter() { reset(); ui.readout('', 'Одно и то же окисление — два разных темпа') },
    act(n) { if (n === 'fire') ignite(); if (n === 'cell') oxidize() },
    space: () => (got >= 4 ? ctx.go('stages') : !lit ? ignite() : oxidize()),
    tags: () => [
      { id: 'f', cls: 'amber', html: 'Костёр<small>вся энергия разом</small>', pts: [P(F.x - 1.7, 0.6, F.z + 0.9)], dx: -10, dy: 82 },
      { id: 'd', html: 'Донор<small>органическое вещество</small>', pts: [P(X(0) - 0.6, H(0) + 2.0, -0.3)], dx: -112, dy: -40 },
      { id: 'a', cls: 'red', html: 'Акцептор<small>кислород</small>', pts: [P(O.x, O.y - 0.2, O.z + 0.3)], dx: 20, dy: 84 },
      { id: 'b', cls: 'amber', html: 'Клетка копит порциями', pts: [P(2.8, 6.85, -0.4)], dx: -92, dy: -52, wide: true },
    ],
  }
}

// ── три этапа ──
const STAGES = [
  { name: 'подготовительный · вне клеток', text: 'В пищеварительном тракте крупное режется на мелкое. АТФ нет — всё в тепло.' },
  { name: 'бескислородный · в цитоплазме', text: 'Гликолиз: C₆H₁₂O₆ → 2C₃H₄O₃ + 4H, всего 2 АТФ.' },
  { name: 'кислородный · в митохондрии', text: 'ПВК окисляется до CO₂ и воды: ещё 36 АТФ.' },
]

function buildStages(ctx) {
  const { ui } = ctx
  const root = new THREE.Group()
  floorShadow(root, '#073a30', 0.25)
  const tw = tweens()
  const XS = [-5.0, 0, 5.0]
  const colors = [C.sage, C.coral, C.cobalt]
  const gs = XS.map(() => { const g = new THREE.Group(); root.add(g); return g })
  const arrows = new THREE.Group()
  root.add(arrows)
  XS.forEach((x, i) => {
    mesh(rbox(4.35, 0.72, 3.1, 0.24), gloss(colors[i], 0.34), gs[i], x, 0.36, 0)
    mesh(rbox(4.05, 0.18, 2.82, 0.08), matte(C.cream, 0.55), gs[i], x, 0.77, 0)
    const n = plate(String(i + 1), 0.8, 0.56, { color: '#fff8ee', scale: 0.9 })
    n.position.set(x, 0.36, 1.565)
    gs[i].add(n)
  })
  for (const x of [-2.5, 2.5]) {
    const arrow = new THREE.Group()
    rod(V(-0.4, 0, 0), V(0.18, 0, 0), 0.09, gold(0.3), arrow)
    mesh(new THREE.ConeGeometry(0.25, 0.42, 28).rotateZ(-Math.PI / 2), gold(0.3), arrow, 0.36, 0, 0)
    arrow.position.set(x, 0.62, 1.55)
    arrows.add(arrow)
  }

  // 1: белок, полисахарид и жир
  const HEX = new THREE.CylinderGeometry(0.34, 0.34, 0.28, 6).rotateX(Math.PI / 2)
  const food = []
  const piece = (obj, home, broken) => { obj.position.copy(home); gs[0].add(obj); food.push({ obj, home, broken }) }
  const sticks = []
  const stick = (a, b) => { const l = link(gs[0], 0.065); l.set(a, b); sticks.push(l.m) }
  const beads = [C.cobalt, C.butter, C.plum, C.sage]
  for (let i = 0; i < 4; i++) {
    const m = new THREE.Group(); mesh(ball(0.3, 32), gloss(beads[i], 0.26), m)
    const home = V(XS[0] - 0.95 + i * 0.58, 4.35 + (i % 2) * 0.28, -0.3)
    piece(m, home, V(XS[0] - 1.45 + i * 0.95, 4.55 + (i % 2 ? 0.55 : -0.15), -0.3 + (i % 2) * 0.5))
    if (i) stick(food[i - 1].home, home)
  }
  for (let i = 0; i < 4; i++) {
    const m = new THREE.Group(); mesh(HEX, gloss(C.butter, 0.28), m)
    const home = V(XS[0] - 1.0 + i * 0.64, 2.95 + (i % 2) * 0.12, 0.2)
    piece(m, home, V(XS[0] - 1.45 + i * 0.97, 2.75 + (i % 2 ? 0.5 : -0.1), 0.2 + (i % 2) * 0.4))
    if (i) stick(food[food.length - 2].home, home)
  }
  {
    const g = new THREE.Group(); mesh(rbox(0.34, 1.0, 0.34, 0.15), gloss(C.plum, 0.3), g)
    const gh = V(XS[0] - 0.85, 1.65, 0.55)
    piece(g, gh, V(XS[0] - 1.4, 1.5, 0.8))
    for (let j = 0; j < 3; j++) {
      const t = new THREE.Group()
      for (let k = 0; k < 5; k++) atom(t, C.coral, 0.14, -0.5 + k * 0.25, k % 2 ? 0.06 : -0.06, 0)
      const home = V(XS[0] + 0.1, 2.0 - j * 0.35, 0.55)
      piece(t, home, V(XS[0] + 0.6 + (j % 2) * 0.2, 2.05 - j * 0.46, 0.6 + j * 0.2))
      stick(V(gh.x, home.y, 0.55), V(home.x - 0.55, home.y, 0.55))
    }
  }

  // 2: глюкоза и две ПВК
  const sugar = new THREE.Group()
  const ring = Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * 6.283; return V(Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0) })
  ring.forEach((p) => carbon(sugar, p.x, p.y, p.z, 0.24))
  ring.forEach((p, i) => link(sugar, 0.065).set(p, ring[(i + 1) % 6]))
  gs[1].add(sugar)
  const G = V(XS[1], 3.1, 0.3)
  const pvk = [0, 1].map(() => { const g = chain(gs[1], 3, { r: 0.24, gap: 0.41, rise: 0.18 }); return g })
  const two = [0, 1].map(() => atpCap(gs[1], 0, 0, 0, 1.6))
  const twoAt = (i) => V(XS[1] - 0.48 + i * 0.96, 1.17, 0.85)

  // 3: митохондрия
  const M = V(XS[2], 2.65, 0)
  const mito = new THREE.Group()
  mito.position.copy(M)
  cristae(2.75, 0.6, gloss('#e9573b', 0.34), mito, -0.2, 0.42, 4).position.z = -0.3
  cutBean(mito, 3.95, 1.18, 0.26)
  gs[2].add(mito)
  rod(V(M.x, 0.8, -0.45), V(M.x, 1.6, -0.45), 0.13, chrome(), gs[2])
  const slot = (i) => V(XS[2] - 1.64 + (i % 9) * 0.41, 4.75 + Math.floor(i / 9) * 0.52, -0.35)
  for (let r = 0; r < 4; r++) rod(V(XS[2] - 1.9, 4.5 + r * 0.52, -0.35), V(XS[2] + 1.9, 4.5 + r * 0.52, -0.35), 0.028, chrome(), gs[2])
  for (const s of [-1, 1]) rod(V(XS[2] + s * 1.93, 0.8, -0.8), V(XS[2] + s * 1.93, 6.65, -0.38), 0.06, chrome(), gs[2])
  const caps = Array.from({ length: 36 }, (_, i) => { const m = mesh(CAP_GEO, gold(0.22), gs[2]); m.rotation.z = 1.5708; m.scale.setScalar(0.92); return m })

  const wd = word('38 АТФ', 12.5, 0.3)
  wd.position.set(-2.3, 7.5, -5)
  root.add(wd)
  const heat = sparkPool(root, '#ff7a2c', 2.7, 150, 0.065)
  const pops = sparkPool(root, '#ffd25a', 3, 90)
  const temp = []
  let busy = false, done = 0, total = 0, focus = -1, pulse = 0

  function setDone(k) {
    // мгновенно ставим всё в состояние «пройдено k этапов»
    done = k
    food.forEach((f) => f.obj.position.copy(k >= 1 ? f.broken : f.home))
    sticks.forEach((s) => (s.visible = k < 1))
    sugar.visible = k < 2; sugar.position.copy(G); sugar.scale.setScalar(1)
    pvk.forEach((p, i) => { p.visible = k === 2; p.position.set(G.x + (i ? 0.85 : -0.85), G.y + (i ? -0.25 : 0.25), G.z); p.scale.setScalar(1) })
    two.forEach((m, i) => { m.visible = k >= 2; m.position.copy(twoAt(i)) })
    caps.forEach((c, i) => { c.visible = k >= 3; c.position.copy(slot(i)) })
    total = k >= 3 ? 38 : k >= 2 ? 2 : 0
  }
  function say(pop) {
    if (!ctx.is('stages')) return
    ui.readout(`${total}<small>АТФ</small>`, done === 0 ? 'Одна молекула глюкозы. Запускаем?' : done === 1 ? 'Этап 1: энергия только в тепло' : done === 2 ? 'Этап 2: гликолиз дал 2 АТФ' : '2 + 36 = 38 АТФ на одну глюкозу', pop)
  }
  function run() {
    if (busy) return
    if (done) reset()
    zoom(-1)
    busy = true
    ui.readout('0<small>АТФ</small>', 'Этап 1: крупные молекулы распадаются')
    // этап 1
    sticks.forEach((s, i) => tw.wait(0.25 + i * 0.07, () => { s.visible = false; heat.burst(s.position.clone().add(V(0, 0, 0.3)), 8, 1.1, 0.8, 1.2) }))
    food.forEach((f) => tw.move(f.obj, f.broken, 0.9, { delay: 0.5 }))
    tw.wait(1.55, () => {
      done = 1; say(true)
      const hex = new THREE.Group(); mesh(HEX, gloss(C.butter, 0.28), hex)
      root.add(hex); temp.push(hex)
      hex.position.copy(food[7].broken)
      sugar.visible = false
      tw.move(hex, G, 0.9, { arc: 1.5, done: () => { root.remove(hex); sugar.visible = true; sugar.position.copy(G); pops.burst(G, 16, 2, 0.5); split() } })
    })
  }
  function split() {
    // этап 2
    tw.add(0.5, (k) => sugar.scale.set(1 + Math.sin(k * Math.PI) * 0.2, 1 + Math.sin(k * Math.PI) * 0.2, 1), {
      delay: 0.35,
      done() {
        sugar.visible = false
        pops.burst(G, 26, 2.6, 0.6)
        heat.burst(G, 14, 1.4, 0.9, 1.3)
        pvk.forEach((p, i) => { p.visible = true; p.position.copy(G); tw.move(p, V(G.x + (i ? 0.85 : -0.85), G.y + (i ? -0.25 : 0.25), G.z), 0.55, { arc: 0.3 }) })
        two.forEach((m, i) => { m.visible = true; m.position.copy(G); tw.move(m, twoAt(i), 0.8, { arc: 1.9, delay: 0.1 + i * 0.12 }) })
        tw.wait(1.05, () => { done = 2; total = 2; say(true); respire() })
      },
    })
  }
  function respire() {
    // этап 3
    pvk.forEach((p, i) => tw.move(p, V(M.x - 0.4 + i * 0.8, M.y, 0.2), 1.0, { arc: 1.6, delay: 0.5 + i * 0.15, done: () => { p.visible = false; pulse = 1; heat.burst(V(M.x, M.y, 0.7), 20, 1.7, 1, 1) } }))
    tw.wait(1.75, () => {
      for (let i = 0; i < 6; i++) {
        const g = i % 2 ? waterMol(root, 0.9) : co2mol(root, 1.05)
        temp.push(g)
        g.visible = false
        const s = V(M.x + (i % 2 ? 1.5 : -1.5), M.y - 0.2, 0.7)
        tw.add(1.6, (_, t) => { g.visible = true; g.position.set(s.x + (i % 2 ? 1 : -1) * t * 1.3, s.y + t * 2.2 + Math.sin(t * 7 + i) * 0.2, s.z + t * 0.8); g.scale.setScalar(1 - t ** 4) }, { delay: i * 0.24, done: () => root.remove(g) })
      }
      caps.forEach((c, i) => tw.add(0.55, (k, t) => { c.visible = true; c.position.lerpVectors(V(M.x, M.y + 0.6, 0.3), slot(i), k); c.position.z += Math.sin(t * Math.PI) * 0.8 }, {
        delay: i * 0.062,
        done() { total = 3 + i; done = i === 35 ? 3 : 2; if (i === 35) { busy = false; pops.burst(slot(31), 40, 2.8, 0.7) } if (i % 3 === 2 || i === 35) say(i === 35) },
      }))
    })
  }
  function show(k) {
    gs.forEach((g, i) => (g.visible = k < 0 || k === i))
    arrows.visible = wd.visible = k < 0
  }
  function zoom(k) {
    focus = k
    for (let i = 0; i < 3; i++) ui.press(`[data-k="${i}"]`, i === k)
    ui.html('#sStep', k < 0 ? '<small>как читать</small><b>слева направо: от еды до 38 АТФ</b>' : `<small>этап ${k + 1}: ${STAGES[k].name}</small><b>${STAGES[k].text}</b>`)
    if (k < 0) { show(-1); say() }
    else { ui.readout(); ctx.later(0.4, () => focus === k && show(k)) }
    ctx.reframe(k < 0 ? view.cam : { t: V(XS[k], k === 2 ? 3.7 : 2.9, 0), dist: 20.5, az: 0.06 + (1 - k) * 0.05, el: 0.13 })
  }
  function reset() {
    tw.clear()
    temp.splice(0).forEach((m) => root.remove(m))
    busy = false; pulse = 0
    setDone(0)
  }
  setDone(0)

  const st = {
    root, sun: V(-5, 18, 11), center: V(0, 2, 0),
    pal: { top: '#d2ece3', bot: '#79b4a4', glow: '#eefaf5', ao: [0.04, 0.2, 0.16], hemi: '#82b3a4' },
    update(t, dt) {
      tw.update(dt)
      pulse = Math.max(0, pulse - dt * 1.4)
      mito.scale.setScalar(1 + Math.sin(pulse * 14) * pulse * 0.07)
      mito.rotation.y = Math.sin(t * 0.55) * 0.13
      if (!busy) {
        sugar.rotation.z = t * 0.4
        if (done === 0) food.forEach((f, i) => (f.obj.rotation.y = Math.sin(t * 0.8 + 1) * 0.08))
        if (done >= 1) food.forEach((f, i) => { f.obj.position.y = f.broken.y + Math.sin(t * 1.5 + i * 1.7) * 0.09; f.obj.rotation.z = Math.sin(t * 0.9 + i) * 0.2 })
      } else food.forEach((f) => (f.obj.rotation.y = 0))
      heat.update(dt); pops.update(dt)
    },
  }
  const P = (x, y, z) => () => root.localToWorld(V(x, y, z))
  const view = {
    id: 'stages', st, tab: 'Три этапа',
    cam: { t: V(0, 2.65, 0), dist: 33.5, az: 0.08, el: 0.15, range: 5 },
    html: `
      <h2>Три этапа одного пути</h2>
      <p>Еда превращается в АТФ не за один раз. Нажми на этап, чтобы рассмотреть его.</p>
      <div class="chips"><button data-act="stage" data-k="0">1 · Подготовка</button><button data-act="stage" data-k="1">2 · Без O₂</button><button data-act="stage" data-k="2">3 · С O₂</button></div>
      <p class="step" id="sStep"></p>
      <div class="facts"><div><b>1520</b><span>кДж: 38 АТФ × 40 кДж/моль</span></div><div><b>55 / 45</b><span>% — в АТФ и в тепло</span></div></div>
      <div class="actions"><button class="btn primary" data-act="run">Запустить конвейер</button></div>`,
    enter() { reset(); focus = -1; show(-1); ui.html('#sStep', '<small>как читать</small><b>слева направо: от еды до 38 АТФ</b>'); say() },
    act(n, el) {
      if (n === 'run') run()
      if (n === 'stage') {
        const k = +el.dataset.k
        if (focus === k) return zoom(-1)
        tw.clear(); temp.splice(0).forEach((m) => root.remove(m)); busy = false
        setDone(k + 1); say()
        zoom(k)
      }
    },
    space: () => (done >= 3 && focus < 0 ? ctx.go('mito') : run()),
    tags: () => focus >= 0 ? [] : [
      { id: 's1', html: 'Подготовительный<small>пищеварительный тракт · 0 АТФ</small>', pts: [P(XS[0], 0.12, 1.57)], dx: 0, dy: 52 },
      { id: 's2', cls: 'red', html: 'Бескислородный<small>цитоплазма · 2 АТФ</small>', pts: [P(XS[1], 0.12, 1.57)], dx: 0, dy: 52 },
      { id: 's3', cls: 'blue', html: 'Кислородный<small>митохондрия · 36 АТФ</small>', pts: [P(XS[2], 0.12, 1.57)], dx: 0, dy: 52 },
    ],
  }
  return view
}

export default function s44(ctx) {
  return { id: 'p44', nav: '44', short: 'этапы', num: '§ 44 · энергетический обмен', title: '§ 44. Энергетический обмен', views: [buildFire(ctx), buildStages(ctx)] }
}
