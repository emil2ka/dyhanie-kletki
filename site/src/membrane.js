// Внутренняя мембрана митохондрии: дыхательная цепь (рис. 105), протонная «плотина» и АТФ-синтетаза.
// Один зал на две главы: § 42 (как копится напряжение) и § 46 (комплексы и опыты).
import * as THREE from 'three'
import { C, gloss, matte, chrome, gold, light, mesh, ball, drum, rod, tube, curveOf, floorShadow, plate, tweens, sparkPool, atpCap, atom, waterMol, rbox, V, rng, ease } from './kit.js'
import { cristae, cutBean } from './cover.js'

const YT = 4.4, YB = 3.0
const MVP = 5 // милливольт на один «лишний» протон снаружи

export function buildMembrane() {
  const root = new THREE.Group()
  floorShadow(root, '#0d2f36', 0.26)
  const tw = tweens()
  const R = rng(61)

  // опоры
  for (const s of [-1, 1]) {
    mesh(drum(0.46, 2.85, 0.16), gloss(C.cobalt, 0.3), root, s * 7.65, 0, -0.35)
    mesh(rbox2(0.7, 2.0, 2.1), gloss(C.cream, 0.45), root, s * 7.65, 3.7, -0.35)
    mesh(ball(0.3), gold(), root, s * 7.65, 4.95, -0.35)
  }

  // липиды: головки и хвосты
  const gaps = [[-5.9, -3.8], [-3.0, 0.0], [1.15, 2.55], [4.22, 5.58]]
  const spots = []
  for (let x = -7.1; x <= 7.15; x += 0.43) {
    for (const z of [-1.0, -0.56, -0.12, 0.32]) {
      if (gaps.some(([a, b]) => x > a && x < b)) continue
      spots.push([x + (R() - 0.5) * 0.04, z])
    }
  }
  // у передней кромки заполняем и под белками, чтобы мембрана читалась сплошной
  const heads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.2, 22, 16), new THREE.MeshPhysicalMaterial({ color: '#bfe3d2', roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1 }), spots.length * 2)
  const tails = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.035, 0.035, 0.5, 8), matte('#f3dfae', 0.6), spots.length * 4)
  heads.castShadow = heads.receiveShadow = tails.receiveShadow = true
  const d = new THREE.Object3D()
  let h = 0, t = 0
  for (const [x, z] of spots) {
    for (const [y, dir] of [[YT, -1], [YB, 1]]) {
      d.position.set(x, y, z); d.rotation.set(0, 0, 0); d.updateMatrix(); heads.setMatrixAt(h++, d.matrix)
      for (const off of [-0.07, 0.07]) { d.position.set(x + off, y + dir * 0.37, z); d.rotation.set(0, 0, off * dir * 0.9 + (R() - 0.5) * 0.2); d.updateMatrix(); tails.setMatrixAt(t++, d.matrix) }
    }
  }
  root.add(heads, tails)

  // белки дыхательной цепи
  const P = [
    ['FMN', -5.34, 3.55, 0.52, 1.12, '#f6bd3d'],
    ['FeS', -4.37, 3.86, 0.5, 1.06, '#fbd66f'],
    ['b₅₆₂', -2.5, 3.12, 0.5, 0.48, '#f29a6a'],
    ['b₅₆₆', -2.06, 4.2, 0.5, 0.48, '#f29a6a'],
    ['c₁', -1.26, 4.46, 0.44, 0.44, '#f08a5c'],
    ['FeS', -0.6, 3.6, 0.58, 1.05, '#ea7450'],
    ['c', 0.55, 4.72, 0.4, 0.4, '#d4506a'],
    ['a·a₃', 1.85, 3.72, 0.68, 1.18, '#c668ae'],
  ]
  const proteins = P.map(([name, x, y, rx, ry, color]) => {
    const m = mesh(ball(1, 48), gloss(color, 0.34), root, x, y, -0.1)
    m.scale.set(rx, ry, Math.min(0.78, rx * 1.35))
    const label = plate(name, Math.min(1.05, rx * 1.75), 0.38, { color: '#2a1420' })
    label.position.set(x, y, -0.1 + Math.min(0.78, rx * 1.35) + 0.015)
    root.add(label)
    return { m, label, x, y, base: [rx, ry] }
  })

  // АТФ-синтетаза
  const SX = 4.9
  const rotor = new THREE.Group()
  rotor.position.set(SX, 3.7, -0.15)
  root.add(rotor)
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * 6.2832
    mesh(new THREE.CapsuleGeometry(0.15, 1.15, 8, 16), gloss(i % 2 ? '#8e6bc0' : C.plum, 0.3), rotor, Math.cos(a) * 0.46, 0, Math.sin(a) * 0.46)
  }
  const stalk = mesh(new THREE.CylinderGeometry(0.15, 0.2, 1.35, 24), chrome(), root, SX, 2.4, -0.15)
  const head = new THREE.Group()
  head.position.set(SX, 1.62, -0.15)
  root.add(head)
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * 6.2832 + 0.3
    const m = mesh(ball(0.43, 40), gloss(i % 2 ? C.cobalt : C.sky, 0.28), head, Math.cos(a) * 0.46, 0, Math.sin(a) * 0.46)
    m.scale.y = 1.22
  }
  mesh(ball(0.26), gold(), head, 0, -0.52)
  const arm = tube(curveOf([V(SX + 0.85, 1.75, 0.1), V(SX + 1.18, 2.4, 0.15), V(SX + 1.02, 3.2, 0.1), V(SX + 0.75, 3.75, 0)]), 0.075, gloss(C.cobalt, 0.3), root, 60)

  // лоток АТФ
  const TR = V(6.5, 0, 2.15)
  mesh(drum(1.05, 0.55, 0.2), gloss(C.cobalt, 0.3), root, TR.x, 0, TR.z)
  mesh(drum(0.95, 0.12, 0.05), matte(C.cream, 0.5), root, TR.x, 0.53, TR.z)
  const pileAt = (i) => { const l = Math.floor(i / 9), j = i % 9; const a = j * 0.7 + l; const r = j ? 0.62 - l * 0.12 : 0; return V(TR.x + Math.cos(a) * r, 0.77 + l * 0.2, TR.z + Math.sin(a) * r) }
  const pile = Array.from({ length: 27 }, (_, i) => { const p = pileAt(i); const m = atpCap(root, p.x, p.y, p.z); m.rotation.y = R() * 6; m.visible = false; return m })
  const flyers = []

  // источник электронов и кислород
  const NH = V(-5.55, 1.35, 0.95)
  const nadh = new THREE.Group()
  nadh.position.copy(NH)
  root.add(nadh)
  mesh(rbox2(1.35, 0.62, 0.62), gloss(C.sage, 0.3), nadh)
  const nl = plate('НАД·H₂', 1.22, 0.4, { color: '#ffffff' })
  nl.position.z = 0.32
  nadh.add(nl)
  rod(V(NH.x, 0, NH.z), V(NH.x, NH.y - 0.3, NH.z), 0.07, chrome(), root)
  const O2 = V(1.9, 1.38, 0.95)
  const oxygen = new THREE.Group()
  oxygen.position.copy(O2)
  root.add(oxygen)
  atom(oxygen, C.red, 0.3, -0.26); atom(oxygen, C.red, 0.3, 0.26)
  rod(V(O2.x, 0, O2.z), V(O2.x, O2.y - 0.34, O2.z), 0.07, chrome(), root)

  // протоны
  const pm = new THREE.MeshStandardMaterial({ color: '#58b4ff', emissive: '#1d6fe0', emissiveIntensity: 0.75, roughness: 0.2 })
  const pg = new THREE.SphereGeometry(0.135, 18, 14)
  const homeTop = () => V(-6.9 + R() * 13.8, 5.0 + R() * 1.2, -0.85 + R() * 1.7)
  const homeBot = () => { let x = -4.6 + R() * 7.8; if (x > 1.1 && x < 2.7) x -= 2.4; return V(x, 1.25 + R() * 1.1, -0.55 + R() * 1.35) }
  const protons = Array.from({ length: 64 }, (_, i) => {
    const m = mesh(pg, pm, root, 0, 0, 0, false)
    return { m, side: 'bot', home: V(0, 0, 0), busy: false, f: R() * 6, i }
  })
  function placeProtons() {
    protons.forEach((p, i) => { p.side = i < 8 ? 'top' : 'bot'; p.busy = false; p.home.copy(p.side === 'top' ? homeTop() : homeBot()); p.m.position.copy(p.home) })
  }
  const topCount = () => protons.reduce((n, p) => n + (p.side === 'top' ? 1 : 0), 0)
  const pick = (side, x) => protons.filter((p) => !p.busy && p.side === side).sort((a, b) => Math.abs(a.home.x - x) - Math.abs(b.home.x - x))[0]
  function pathMove(p, pts, side, dur, done) {
    p.busy = true
    p.side = side
    const c = curveOf([p.m.position.clone(), ...pts])
    tw.add(dur, (k) => p.m.position.copy(c.getPoint(k)), { done() { p.busy = false; p.home.copy(pts[pts.length - 1]); done?.() } })
  }
  function pump(x, n) {
    for (let i = 0; i < n; i++) tw.wait(i * 0.07, () => {
      if (topCount() >= 52) return
      const p = pick('bot', x)
      if (p) pathMove(p, [V(x + 0.15, 2.5, 0.85), V(x + 0.2, 3.7, 0.95), V(x + 0.1, 4.9, 0.8), homeTop()], 'top', 0.85)
    })
  }

  // электроны
  const em = light('#ffe14d', 4.2)
  const halo = new THREE.MeshBasicMaterial({ color: '#ffd21f', transparent: true, opacity: 0.28, depthWrite: false })
  const NODES = [NH, V(-5.34, 4.08, 0.8), V(-4.37, 4.4, 0.72), V(-3.4, 3.7, 0.7), V(-2.5, 3.42, 0.62), V(-2.06, 4.52, 0.62), V(-1.26, 4.76, 0.56), V(-0.6, 4.12, 0.78), V(0.55, 4.98, 0.5), V(1.85, 4.38, 0.74), V(O2.x, O2.y + 0.05, 1.28)]
  const PUMPS = { 2: [-4.85, 2], 7: [-0.95, 2], 9: [1.9, 1] }
  const electrons = Array.from({ length: 12 }, () => {
    const g = new THREE.Group()
    mesh(new THREE.SphereGeometry(0.13, 16, 12), em, g, 0, 0, 0, false)
    mesh(new THREE.SphereGeometry(0.23, 16, 12), halo, g, 0, 0, 0, false)
    g.visible = false
    root.add(g)
    return { g, on: false, seg: 0, t: 0 }
  })

  const heat = sparkPool(root, '#ff7a2c', 2.6, 110, 0.065)
  const pops = sparkPool(root, '#ffd25a', 3, 60)

  // дыры в мембране
  const holes = [-3.45, 3.25, 6.35].map((x) => {
    const g = new THREE.Group()
    g.position.set(x, 3.7, 0.55)
    mesh(new THREE.TorusGeometry(0.36, 0.1, 14, 48), new THREE.MeshStandardMaterial({ color: '#ff6a2a', emissive: '#ff4a00', emissiveIntensity: 1.1 }), g)
    mesh(new THREE.CircleGeometry(0.34, 40), new THREE.MeshBasicMaterial({ color: '#1a0c0a' }), g, 0, 0, -0.02)
    g.scale.setScalar(0.001)
    g.visible = false
    root.add(g)
    return g
  })

  // маленькая митохондрия: показывает кристы
  const mini = new THREE.Group()
  mini.position.set(5.5, 7.75, -3.2)
  root.add(mini)
  const folds = new THREE.Group()
  folds.position.y = -0.12
  mini.add(folds)
  cristae(3.0, 0.5, gloss('#f2844a', 0.34), folds, -0.2, 0.48, 5).position.z = -0.25
  cutBean(mini, 4.3, 1.15, 0.2)
  mini.visible = false

  // стрелочный вольтметр
  const G = V(-6.25, 7.15, -0.6)
  const dial = new THREE.Group()
  dial.position.copy(G)
  root.add(dial)
  mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.2, 64, 1, false, Math.PI / 2, Math.PI).rotateX(Math.PI / 2), matte('#fbf4ea', 0.5), dial, 0, 0, -0.12)
  mesh(new THREE.TorusGeometry(1.2, 0.07, 12, 80, Math.PI), chrome(), dial)
  mesh(rbox2(2.65, 0.16, 0.34), chrome(), dial, 0, -0.04, -0.05)
  const ang = (mv) => Math.PI * (1 - Math.min(260, mv) / 260)
  for (let v = 0; v <= 250; v += 25) {
    const a = ang(v)
    rod(V(Math.cos(a) * 0.9, Math.sin(a) * 0.9, 0), V(Math.cos(a) * (v % 50 ? 0.98 : 1.04), Math.sin(a) * (v % 50 ? 0.98 : 1.04), 0), 0.018, matte('#3a3b4a', 0.5), dial)
  }
  mesh(new THREE.TorusGeometry(0.97, 0.06, 10, 30, ang(200)), gloss(C.red), dial, 0, 0, 0.01)
  const needle = new THREE.Group()
  needle.position.z = 0.12
  dial.add(needle)
  rod(V(0, 0, 0), V(0.92, 0, 0), 0.04, gloss(C.red), needle)
  mesh(ball(0.13), gold(), dial, 0, 0, 0.13)
  const dl = plate('мВ', 0.7, 0.32, { color: '#3a3b4a' })
  dl.position.set(0, 0.45, 0.02)
  dial.add(dl)
  rod(V(G.x, 4.9, -0.6), V(G.x, G.y - 0.1, -0.6), 0.07, chrome(), root)

  const flags = { noO2: false, leaky: false, noHeads: false, flat: false }
  let auto = false, autoT = 0, open = false, flowT = 0, leakT = 0, passes = 0, atp = 0, pairs = 0
  let spin = 0, spinTo = 0, shown = 40, flash = 0, needleV = 40
  const made = [] // времена появления АТФ для счётчика в минуту
  const back = [] // протоны, вернувшиеся за последние секунды: мимо турбины или через неё
  const returned = (lost) => back.push({ at: clock, lost })
  let clock = 0

  function spawnElectron(delay) {
    tw.wait(delay, () => {
      const e = electrons.find((x) => !x.on)
      if (!e) return
      e.on = true; e.seg = 0; e.t = 0
      e.g.visible = true
      e.g.position.copy(NODES[0])
    })
  }
  function pair() {
    if (flags.noO2 && electrons.filter((e) => e.on).length >= 4) return
    pairs++
    spawnElectron(0); spawnElectron(0.2)
    tw.add(0.35, (k) => nadh.scale.setScalar(1 + Math.sin(k * Math.PI) * 0.18))
  }

  function makeATP() {
    const m = atpCap(root, SX, 1.2, 0.35, 1.15)
    flyers.push(m)
    const slot = atp % pile.length
    if (atp && slot === 0) pile.forEach((c) => (c.visible = false))
    atp++
    made.push(clock)
    pops.burst(V(SX, 1.45, 0.5), 10, 2.2, 0.5)
    flash = 0.45
    tw.move(m, pileAt(slot), 0.75, { arc: 1.2, done: () => { root.remove(m); flyers.splice(flyers.indexOf(m), 1); pile[slot].visible = true } })
  }

  function flow(dt) {
    const mv = topCount() * MVP
    if (flags.noHeads) {
      // без головок канал открыт: протоны возвращаются, а АТФ не собирается
      flowT -= dt
      if (mv > 60 && flowT <= 0) { flowT = 0.12; const p = pick('top', SX); if (p) { returned(true); pathMove(p, [V(SX, 4.9, 0.65), V(SX, 3.6, 0.62), V(SX - 0.2, 2.3, 0.75), homeBot()], 'bot', 0.8); spinTo += 0.6 } }
      open = false
      return
    }
    if (mv >= 200) open = true
    if (mv <= 165) open = false
    flowT -= dt
    if (open && flowT <= 0) {
      flowT = 0.12
      const p = pick('top', SX)
      if (!p) return
      spinTo += Math.PI / 3
      returned(false)
      pathMove(p, [V(SX, 4.95, 0.7), V(SX + 0.05, 3.8, 0.72), V(SX - 0.75, 2.55, 0.85), homeBot()], 'bot', 0.95)
      if (++passes % 3 === 0) makeATP()
    }
  }

  function reset() {
    tw.clear()
    flyers.splice(0).forEach((m) => root.remove(m))
    electrons.forEach((e) => { e.on = false; e.g.visible = false })
    Object.keys(flags).forEach((k) => (flags[k] = false))
    auto = open = false
    autoT = flowT = leakT = passes = atp = pairs = 0
    made.length = back.length = 0
    placeProtons()
    pile.forEach((c) => (c.visible = false))
    head.position.set(SX, 1.62, -0.15); head.rotation.set(0, 0, 0); stalk.visible = arm.visible = true
    holes.forEach((g) => { g.visible = false; g.scale.setScalar(0.001) })
    oxygen.visible = true; oxygen.scale.setScalar(1)
    folds.scale.y = 1
    nadh.scale.setScalar(1)
  }

  function toggle(name) {
    const on = (flags[name] = !flags[name])
    if (name === 'noO2') {
      oxygen.visible = true
      tw.add(0.45, (k) => oxygen.scale.setScalar(Math.max(0.001, on ? 1 - k : k)), { done: () => (oxygen.visible = !on) })
    }
    if (name === 'leaky') holes.forEach((g, i) => { g.visible = true; tw.add(0.5, (k) => g.scale.setScalar(Math.max(0.001, on ? k : 1 - k)), { delay: i * 0.1, done: () => (g.visible = on) }) })
    if (name === 'noHeads') {
      stalk.visible = arm.visible = !on
      const from = head.position.clone(), to = on ? V(SX - 1.5, 0.62, 1.9) : V(SX, 1.62, -0.15)
      tw.add(0.8, (k) => { head.position.lerpVectors(from, to, k); head.position.y += Math.sin(k * Math.PI) * 0.8; head.rotation.z = (on ? k : 1 - k) * 0.22 })
    }
    if (name === 'flat') { const a = folds.scale.y, b = on ? 0.07 : 1; tw.add(0.8, (k) => (folds.scale.y = a + (b - a) * k)) }
    return on
  }

  function update(time, dt) {
    clock += dt
    tw.update(dt)
    if (auto) { autoT -= dt; if (autoT <= 0) { autoT = flags.flat ? 3.6 : 1.25; pair() } }
    flow(dt)
    if (flags.leaky) {
      leakT -= dt
      if (leakT <= 0) {
        leakT = 0.085
        const hx = holes[Math.floor(R() * 3)].position.x
        if (topCount() > 5) {
          const p = pick('top', hx)
          if (p) { returned(true); pathMove(p, [V(hx, 4.9, 0.85), V(hx, 3.7, 0.75), V(hx, 2.6, 0.85), homeBot()], 'bot', 0.7, () => heat.burst(V(hx, 3.4, 0.9), 5, 1.2, 0.9, 1.6)) }
        }
      }
    }
    while (back.length && clock - back[0].at > 6) back.shift()

    for (const e of electrons) {
      if (!e.on) continue
      const stuck = flags.noO2 && e.seg >= 8
      if (!stuck) e.t += dt / (e.seg === 0 ? 0.42 : 0.24)
      if (stuck) { e.g.position.copy(NODES[8]).add(V(Math.sin(time * 9 + e.t * 7) * 0.12 - (electrons.indexOf(e) % 4) * 0.22, Math.cos(time * 11) * 0.06, 0.15)); continue }
      if (e.t >= 1) {
        e.t = 0; e.seg++
        const q = PUMPS[e.seg]
        if (q && !flags.noO2) pump(q[0], q[1])
        if (e.seg >= NODES.length - 1) {
          e.on = false; e.g.visible = false
          pops.burst(NODES[NODES.length - 1], 8, 1.6, 0.45)
          if (electrons.indexOf(e) % 2 === 0) {
            const w = waterMol(root, 0.85)
            w.position.copy(O2).add(V(0.2, 0, 0.6))
            const s = w.position.clone()
            tw.add(1.3, (k) => { w.position.set(s.x + k * 1.3, s.y - k * 0.9 + Math.sin(k * Math.PI) * 0.5, s.z + k * 0.4); w.scale.setScalar(0.85 * (1 - k ** 4)) }, { done: () => root.remove(w) })
          }
          continue
        }
      }
      const a = NODES[e.seg], b = NODES[e.seg + 1]
      e.g.position.lerpVectors(a, b, ease(e.t))
      e.g.position.y += Math.sin(e.t * Math.PI) * 0.22
    }
    for (const p of protons) if (!p.busy) p.m.position.set(p.home.x + Math.sin(time * 1.3 + p.f) * 0.08, p.home.y + Math.cos(time * 1.7 + p.f * 2) * 0.08, p.home.z)

    spin += (spinTo - spin) * Math.min(1, dt * 9)
    rotor.rotation.y = spin
    stalk.rotation.y = spin
    if (!flags.noHeads) head.rotation.y = Math.sin(spin) * 0.07
    shown = topCount() * MVP
    needleV += (shown - needleV) * Math.min(1, dt * 7)
    needle.rotation.z = ang(needleV) + (open ? Math.sin(time * 31) * 0.012 : 0)
    if (flags.leaky) proteins.forEach((q, i) => q.m.scale.x = q.base[0] * (1 + Math.sin(time * 14 + i) * 0.012))
    flash = Math.max(0, flash - dt * 2)
    heat.update(dt); pops.update(dt)
    while (made.length && clock - made[0] > 10) made.shift()
  }

  reset()

  const P3 = (x, y, z) => () => root.localToWorld(V(x, y, z))
  const station = {
    root, sun: V(-5, 18, 11), center: V(0, 2, 0),
    pal: { top: '#c3e1e4', bot: '#6fa3ad', glow: '#e9f7f6', ao: [0.04, 0.17, 0.2], hemi: '#7fb0b8' },
    update, flash: () => flash,
  }
  return {
    station, reset, pair, toggle, flags,
    showMini: (v) => (mini.visible = v),
    set auto(v) { auto = v; autoT = 0 },
    get auto() { return auto },
    get mv() { return shown },
    get atp() { return atp },
    get rate() { return made.length * 6 },
    get heat() { return back.length ? Math.round((100 * back.filter((b) => b.lost).length) / back.length) : 0 },
    get open() { return open },
    get electrons() { return electrons.some((e) => e.on) },
    at: {
      c1: P3(-4.85, 5.0, 0.2), c3: P3(-1.3, 4.95, 0.4), c4: P3(1.85, 4.9, 0.3), c5: P3(SX - 0.85, 1.55, 0.4),
      channel: P3(SX + 0.55, 4.4, 0.3), inter: P3(-3.4, 5.6, 0.6), matrix: P3(-2.9, 1.55, 0.7),
      nadh: P3(NH.x, NH.y - 0.05, NH.z + 0.35), o2: P3(O2.x + 0.35, O2.y - 0.2, O2.z + 0.2), tray: P3(TR.x + 0.2, 0.95, TR.z + 0.6),
      mini: P3(4.2, 7.2, -2.8), hole: P3(3.25, 3.35, 0.65),
    },
  }
}

function rbox2(w, h, d) {
  return rbox(w, h, d, Math.min(0.14, Math.min(w, h, d) * 0.4))
}
