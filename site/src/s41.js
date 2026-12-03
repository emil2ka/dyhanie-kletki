// §41. Анаэробный этап: гликолиз (рис. 100 и 102) и брожение. Очкур и др., с. 173–175.
import * as THREE from 'three'
import { C, gloss, matte, chrome, gold, glass, mesh, rbox, ball, drum, rod, rails, rollTable, curveOf, floorShadow, word, plate, tweens, atpCap, carbon, phos, link, chain, atom, co2mol, waterMol, V, rng, ease } from './kit.js'

const X = (i) => -6.35 + i * 1.23
const H = (i) => 5.2 - i * 0.43
const NAMES = [
  ['Глюкоза', 'C₆H₁₂O₆ — шесть атомов углерода'],
  ['Глюкозо-6-фосфат', 'Глюкоза + АТФ → глюкозо-6-фосфат + АДФ', '−1 АТФ'],
  ['Фруктозо-6-фосфат', 'Глюкозо-6-фосфат → фруктозо-6-фосфат'],
  ['Фруктозо-1,6-бисфосфат', 'Фруктозо-6-фосфат + АТФ → фруктозо-1,6-бисфосфат + АДФ', '−1 АТФ'],
  ['Два сахара по 3 атома', 'Фруктозо-1,6-бисфосфат делится пополам', '6C → 3C + 3C'],
  ['2 × глицеральдегид-3-фосфат', 'Дигидроксиацетонфосфат ⇄ глицеральдегид-3-фосфат'],
  ['2 × 1,3-бисфосфоглицериновая', 'Водород забирает НАД, добавляется ещё фосфат', '+2 НАД·H₂'],
  ['2 × 3-фосфоглицериновая', 'Фосфаты переходят на АДФ', '+2 АТФ'],
  ['2 × 2-фосфоглицериновая', 'Фосфат переезжает на средний атом'],
  ['2 × фосфоенолпировиноградная', 'Отщепляется вода', '−2 H₂O'],
  ['2 × ПВК', 'C₆H₁₂O₆ + 2АДФ + 2H₃PO₄ + 2НАД → 2C₃H₄O₃ + 2АТФ + 2H₂O + 2НАД·H₂', '+2 АТФ<small>чистыми</small>'],
]

// положения шести атомов углерода и четырёх фосфатов после k реакций
function pose(k) {
  const ring = (n, r, a0) => Array.from({ length: n }, (_, i) => V(Math.cos(a0 + (i / n) * 6.2832) * r, Math.sin(a0 + (i / n) * 6.2832) * r, 0))
  const out = (c, i, d = 0.47) => ({ h: i, o: c[i].clone().normalize().multiplyScalar(d) })
  if (k <= 1) {
    const c = ring(6, 0.42, 0)
    return { c, b: ['01', '12', '23', '34', '45', '50'], p: [k ? out(c, 5) : null, null, null, null] }
  }
  if (k <= 3) {
    const c = [...ring(5, 0.38, -0.31), V(0, 0, 0)]
    c[5] = c[1].clone().add(V(0.1, 0.4, 0))
    return { c, b: ['01', '12', '23', '34', '40', '15'], p: [{ h: 5, o: V(0.25, 0.4, 0) }, k === 3 ? out(c, 3) : null, null, null] }
  }
  const bend = k === 4 ? -1 : 1
  const A = (x, y) => V(x, 0.46 + y, 0), B = (x, y) => V(x, -0.4 + y * bend, 0)
  const c = [B(0.36, -0.08), A(0.36, -0.08), A(0, 0.1), A(-0.36, -0.08), B(0, 0.1), B(-0.36, -0.08)]
  const b = ['12', '23', '45', '40']
  const left = { h: 3, o: V(-0.46, 0.05, 0) }, left2 = { h: 5, o: V(-0.46, 0.05, 0) }
  const right = { h: 1, o: V(0.46, 0.05, 0) }, right2 = { h: 0, o: V(0.46, 0.05, 0) }
  const mid = { h: 2, o: V(0, 0.44, 0) }, mid2 = { h: 4, o: V(0, 0.44, 0) }
  let p = [left2, left, null, null]
  if (k === 6) p = [left2, left, right, right2]
  if (k === 8 || k === 9) p = [mid2, mid, null, null]
  if (k === 10) p = [null, null, null, null]
  return { c, b, p }
}

const BONDS = ['01', '12', '23', '34', '45', '50', '40', '15']

function buildStairs(ctx) {
  const { ui } = ctx
  const root = new THREE.Group()
  floorShadow(root, '#5a3606', 0.24)
  const tw = tweens()

  const cols = [C.cream, C.coral, C.cream, C.coral, C.plum, C.cream, C.sage, C.cobalt, C.cream, C.cream, C.cobalt]
  mesh(rbox(14.4, 0.24, 3.3, 0.1), matte('#fff3e2', 0.7), root, -0.2, 0.12, 0)
  const tops = []
  for (let i = 0; i < 11; i++) {
    const m = mesh(rbox(1.14, H(i), 2.2, 0.17), gloss(cols[i], 0.36), root, X(i), H(i) / 2 + 0.1, 0)
    const light = cols[i] === C.cream
    if (i) {
      const n = plate(String(i), 0.9, 0.6, { color: light ? '#1c1d28' : '#fff7ee' })
      n.position.set(X(i), H(i) - 0.42, 1.115)
      root.add(n)
    }
    tops.push(m)
  }
  const pos = (i) => V(X(i), H(i) + 1.08, 0.15)

  // молекула
  const mol = new THREE.Group()
  mol.scale.setScalar(0.92)
  mol.position.copy(pos(0))
  root.add(mol)
  const cs = Array.from({ length: 6 }, () => carbon(mol, 0, 0, 0, 0.2))
  const bonds = BONDS.map((key) => ({ key, a: +key[0], b: +key[1], l: link(mol, 0.055) }))
  const ps = Array.from({ length: 4 }, () => phos(mol, 0.21))
  const stems = Array.from({ length: 4 }, () => link(mol, 0.045))

  // банк АТФ
  const T = V(-4.55, 0, 3.35)
  mesh(drum(1.3, 0.62, 0.2), gloss(C.cobalt, 0.3), root, T.x, 0, T.z)
  mesh(drum(1.18, 0.14, 0.05), matte(C.cream, 0.5), root, T.x, 0.6, T.z)
  const slots = [[-0.42, -0.3], [0.42, -0.3], [-0.42, 0.36], [0.42, 0.36]].map(([x, z]) => V(T.x + x, 0.92, T.z + z))
  const caps = slots.map((s) => atpCap(root, s.x, s.y, s.z, 1.15))

  // полка для НАД·H₂
  const S = V(4.9, 0, -2.5)
  mesh(drum(0.46, 0.34, 0.12), gloss(C.sage, 0.34), root, S.x, 0, S.z)
  rod(V(S.x, 0.3, S.z), V(S.x, 4.7, S.z), 0.07, chrome(), root)
  mesh(rbox(2.1, 0.2, 1.1, 0.08), gloss(C.sage, 0.34), root, S.x, 4.78, S.z)
  const nadSlot = (i) => V(S.x - 0.5 + i, 5.15, S.z)
  const nads = [0, 1].map((i) => {
    const g = new THREE.Group()
    mesh(rbox(0.86, 0.46, 0.5, 0.14), gloss(C.sage, 0.3), g)
    const t = plate('НАД·H₂', 0.82, 0.3, { color: '#ffffff' })
    t.position.z = 0.256
    g.add(t)
    g.position.copy(nadSlot(i))
    g.visible = false
    root.add(g)
    return g
  })

  // цитоплазма: прозрачные пузыри на заднем плане
  const R = rng(17)
  const bubbles = Array.from({ length: 9 }, () => {
    const m = mesh(ball(0.3 + R() * 0.55, 40), glass('#fff1d6', 0.05, 0.45), root, -7 + R() * 14, 3 + R() * 5.4, -3.5 - R() * 3)
    m.renderOrder = 2
    m.userData = { y: m.position.y, f: R() * 6 }
    return m
  })
  const w6 = word('C₆', 8.5), w3 = word('2·C₃', 10.5)
  for (const w of [w6, w3]) { w.position.set(2.9, 6.1, -4.5); root.add(w) }
  let wk = 0

  const extra = [] // временные детали (вода)
  let k = 0, bank = 2, auto = false, wait = 0
  const showBank = () => caps.forEach((c, i) => (c.visible = i < bank))
  const toLocal = (w) => w.clone().sub(mol.position).divideScalar(mol.scale.x)

  function apply(p) {
    cs.forEach((c, i) => c.position.copy(p.c[i]))
    bonds.forEach((bd) => { bd.l.m.visible = p.b.includes(bd.key); if (bd.l.m.visible) bd.l.set(cs[bd.a].position, cs[bd.b].position) })
    p.p.forEach((q, j) => {
      ps[j].visible = stems[j].m.visible = !!q
      if (q) { ps[j].position.copy(cs[q.h].position).add(q.o); stems[j].set(cs[q.h].position, ps[j].position) }
    })
  }

  function render(pop) {
    if (!ctx.is('glyco')) return
    const spent = k >= 3 ? 2 : k >= 1 ? 1 : 0
    const got = k >= 10 ? 4 : k >= 7 ? 2 : 0
    ui.html('#gStep', `<small>${k ? `реакция ${k} из 10` : 'старт'}</small><b>${NAMES[k][0]}</b>`)
    ui.text('#gIn', spent)
    ui.text('#gOut', got)
    ui.text('#gNet', got - spent > 0 ? `+${got - spent}` : String(got - spent).replace('-', '−'))
    ui.text('#gNext', k === 10 ? 'Ещё раз с начала' : 'Следующая реакция →')
    ui.readout(NAMES[k][2] || '', NAMES[k][1], pop)
  }

  function reset() {
    tw.clear()
    extra.splice(0).forEach((m) => root.remove(m))
    k = 0; bank = 2; auto = false
    mol.position.copy(pos(0))
    apply(pose(0))
    nads.forEach((n) => (n.visible = false))
    showBank()
    ui.press('#gAll', false)
    render()
  }

  function next() {
    if (tw.busy) return
    if (k >= 10) return reset()
    const a = pose(k), b = pose(k + 1)
    const to = k + 1
    const from = mol.position.clone(), dest = pos(to)
    const flights = []
    // откуда прилетают и куда улетают фосфаты
    let spendSlot = -1
    for (let j = 0; j < 4; j++) {
      const pa = a.p[j], pb = b.p[j]
      if (!pa && pb) {
        if (to === 1 || to === 3) { bank--; spendSlot = bank; flights[j] = { from: slots[spendSlot].clone() } }
        else flights[j] = { from: from.clone().add(V(j === 2 ? 1.6 : 2.2, 2.4, 1.2)) }
      } else if (pa && !pb) {
        const n = bank + flights.filter((f) => f?.to).length
        flights[j] = { to: slots[Math.min(3, n)].clone() }
      }
    }
    showBank()
    tw.add(1.0, (t) => {
      mol.position.lerpVectors(from, dest, t)
      mol.position.y += Math.sin(t * Math.PI) * 0.95
      cs.forEach((c, i) => c.position.lerpVectors(a.c[i], b.c[i], t))
      const on = t < 0.5 ? a.b : b.b
      bonds.forEach((bd) => { bd.l.m.visible = on.includes(bd.key); if (bd.l.m.visible) bd.l.set(cs[bd.a].position, cs[bd.b].position) })
      for (let j = 0; j < 4; j++) {
        const pa = a.p[j], pb = b.p[j], f = flights[j]
        const A = pa && cs[pa.h].position.clone().add(pa.o)
        const B = pb && cs[pb.h].position.clone().add(pb.o)
        ps[j].visible = !!(pa || pb)
        if (pa && pb) ps[j].position.lerpVectors(A, B, t)
        else if (pb) { ps[j].position.lerpVectors(toLocal(f.from), B, t); ps[j].position.y += Math.sin(t * Math.PI) * 0.9 }
        else if (pa) { ps[j].position.lerpVectors(A, toLocal(f.to), t); ps[j].position.y += Math.sin(t * Math.PI) * 1.3 }
        stems[j].m.visible = ps[j].visible && ((pa && pb) || (pb && t > 0.9) || (pa && t < 0.1))
        if (stems[j].m.visible) stems[j].set(cs[(t < 0.5 && pa ? pa : pb || pa).h].position, ps[j].position)
      }
    }, {
      done() {
        k = to
        const gained = flights.filter((f) => f?.to).length
        bank = Math.min(4, bank + gained)
        showBank()
        apply(b)
        render(true)
      },
    })
    if (to === 6) nads.forEach((n, i) => {
      n.visible = true
      n.position.copy(from)
      tw.move(n, nadSlot(i), 1.0, { arc: 2.2, delay: i * 0.12 })
    })
    if (to === 9) for (const side of [-1, 1]) {
      const w = waterMol(root, 0.9)
      w.position.copy(dest).add(V(0, side * 0.4, 0.2))
      extra.push(w)
      const s = w.position.clone()
      tw.add(1.5, (t) => { w.position.set(s.x + side * 0.9 * t, s.y + 2.6 * t, s.z + t); w.scale.setScalar(0.9 * (1 - t * t)) }, { delay: 0.6, done: () => root.remove(w) })
    }
    if (ctx.is('glyco')) ui.readout('', NAMES[to][1])
  }

  reset()

  const st = {
    root, sun: V(-5, 18, 10), center: V(0, 2, 0),
    pal: { top: '#f7e5bf', bot: '#d9a763', glow: '#fff4da', ao: [0.24, 0.13, 0.04], hemi: '#d2a96f' },
    update(t, dt) {
      tw.update(dt)
      if (auto && !tw.busy) { wait -= dt; if (wait <= 0) { next(); wait = 0.35; if (k >= 9) { auto = false; ui.press('#gAll', false) } } }
      mol.rotation.y = Math.sin(t * 0.7) * 0.14
      if (!tw.busy) mol.position.y = pos(k).y + Math.sin(t * 2) * 0.05
      bubbles.forEach((b) => (b.position.y = b.userData.y + Math.sin(t * 0.6 + b.userData.f) * 0.2))
      wk += ((k >= 4 ? 1 : 0) - wk) * Math.min(1, dt * 4)
      w6.material.opacity = 0.34 * (1 - wk); w3.material.opacity = 0.34 * wk
      w6.visible = wk < 0.98; w3.visible = wk > 0.02
    },
  }

  const view = {
    id: 'glyco', st, tab: 'Гликолиз',
    cam: { t: V(0, 3.5, 0.2), dist: 32.5, az: 0.2, el: 0.19, range: 5 },
    html: `
      <h2>Лестница из десяти реакций</h2>
      <p>В <b>цитоплазме</b>, без кислорода, глюкоза распадается на две молекулы <b>пировиноградной кислоты</b> (ПВК). Каждую ступень ведёт свой фермент.</p>
      <p class="step" id="gStep"></p>
      <div class="facts three"><div><b id="gIn">0</b><span>вложено АТФ</span></div><div><b id="gOut">0</b><span>получено АТФ</span></div><div><b id="gNet">0</b><span>чистый выход</span></div></div>
      <div class="actions"><button class="btn primary" id="gNext" data-act="next">Следующая реакция →</button><button class="btn" id="gAll" data-act="all" aria-pressed="false">Все подряд</button></div>`,
    enter() { reset() },
    act(n) {
      if (n === 'next') { auto = false; ui.press('#gAll', false); next() }
      if (n === 'all') { if (k >= 10) reset(); auto = !auto; wait = 0; ui.press('#gAll', auto) }
    },
    space: () => (k >= 10 ? ctx.go('ferment') : next()),
    tags: () => [
      { id: 'bank', cls: 'amber', html: 'Банк АТФ', pts: [() => root.localToWorld(V(T.x - 0.7, 0.95, T.z + 0.3))], dx: -64, dy: 54 },
      ...(k >= 6 ? [{ id: 'nad', html: 'Переносчики водорода', pts: [() => root.localToWorld(V(S.x, 5.45, S.z))], dx: 40, dy: -62, wide: true }] : []),
      ...(!tw.busy && k < 10 ? [{ id: 'mol', html: NAMES[k][0], pts: [() => root.localToWorld(mol.position.clone().add(V(0, 0.62, 0)))], dx: 26, dy: -58, wide: true }] : []),
    ],
  }
  return view
}

// ── брожение ──
function buildFerment(ctx) {
  const { ui } = ctx
  const root = new THREE.Group()
  floorShadow(root, '#5a2a10', 0.24)
  const tw = tweens()

  const SRC = V(-0.7, 0, -2.3)
  mesh(drum(0.52, 3.2, 0.18), gloss(C.plum, 0.32), root, SRC.x, 0, SRC.z)
  mesh(drum(1.15, 0.22, 0.09), matte(C.cream, 0.55), root, SRC.x, 3.2, SRC.z)
  const home = [V(SRC.x - 0.55, 4.25, SRC.z), V(SRC.x + 0.6, 4.25, SRC.z)]
  const pvk = home.map((p) => { const g = chain(root, 3, { r: 0.22, gap: 0.37 }); g.position.copy(p); return g })

  const pad = (p, r) => { mesh(drum(r, 0.44, 0.17), matte(C.cream, 0.55), root, p.x, 0, p.z); mesh(new THREE.TorusGeometry(r - 0.2, 0.03, 8, 96).rotateX(Math.PI / 2), gold(0.3), root, p.x, 0.445, p.z) }

  // мышца
  const MU = V(-5, 0, 0.9)
  pad(MU, 1.95)
  const muscle = new THREE.Group()
  muscle.position.set(MU.x, 1.75, MU.z)
  root.add(muscle)
  const disc = drum(0.82, 0.3, 0.13, 64).translate(0, -0.15, 0).rotateZ(Math.PI / 2)
  for (const s of [-1, 1]) { mesh(disc, gloss(C.cobalt, 0.28), muscle, s * 1.4, 0); rod(V(s * 1.4, -1.35, 0), V(s * 1.4, -0.6, 0), 0.1, chrome(), muscle) }
  const prof = Array.from({ length: 31 }, (_, i) => { const s = i / 30; return new THREE.Vector2(0.08 + 0.2 * Math.pow(Math.sin(Math.PI * s), 1.5), s - 0.5) })
  const fg = new THREE.LatheGeometry(prof, 32).rotateZ(-Math.PI / 2)
  const fibers = [[0, 0], [0.45, 0.12], [-0.45, 0.12], [0.2, 0.46], [-0.2, -0.44]].map(([y, z], i) => { const m = mesh(fg, gloss(i % 2 ? C.coral : C.red, 0.34), muscle, 0, y, z); m.scale.x = 2.65; return m })

  // кефир
  const KE = V(-0.55, 0, 3.15)
  pad(KE, 1.25)
  const bp = [[0, 0.02], [0.62, 0.02], [0.74, 0.2], [0.74, 1.5], [0.6, 1.85], [0.36, 2.05], [0.34, 2.5]].map(([x, y]) => new THREE.Vector2(x, y))
  const bottle = mesh(new THREE.LatheGeometry(bp, 56), glass('#f4fbff', 0.07, 0.65), root, KE.x, 0.45, KE.z)
  bottle.renderOrder = 4
  mesh(new THREE.TorusGeometry(0.35, 0.055, 10, 48).rotateX(Math.PI / 2), gloss(C.cobalt), root, KE.x, 2.96, KE.z)
  const milk = mesh(new THREE.CylinderGeometry(0.66, 0.66, 1, 48).translate(0, 0.5, 0), gloss('#fbf6ec', 0.4), root, KE.x, 0.5, KE.z)
  let milkLevel = 0.55

  // квас
  const KV = V(4.15, 0, 0.9)
  pad(KV, 1.65)
  const jar = mesh(new THREE.CylinderGeometry(1.14, 1.14, 3.1, 64, 1, true), glass('#fff8ea', 0.05, 0.6), root, KV.x, 2.0, KV.z)
  jar.renderOrder = 4
  mesh(new THREE.TorusGeometry(1.14, 0.065, 12, 80).rotateX(Math.PI / 2), chrome(), root, KV.x, 3.56, KV.z)
  mesh(drum(1.1, 2.05, 0.12), new THREE.MeshPhysicalMaterial({ color: '#c8741f', roughness: 0.18, clearcoat: 1 }), root, KV.x, 0.46, KV.z)
  mesh(drum(1.1, 0.22, 0.1), matte('#f6e3bd', 0.8), root, KV.x, 2.5, KV.z)
  const R = rng(23)
  const BN = 46
  const bub = new THREE.InstancedMesh(ball(0.07, 12), gloss('#fff4dc', 0.15), BN)
  root.add(bub)
  const bd = Array.from({ length: BN }, () => ({ a: R() * 6.28, r: Math.sqrt(R()) * 0.98, y: R(), v: 0.25 + R() * 0.55, s: 0.5 + R() }))
  const dummy = new THREE.Object3D()
  let fizz = 0.15

  // дорожки
  const start = V(SRC.x, 3.75, SRC.z + 0.7)
  const track = {
    muscle: curveOf([start, V(-2.1, 3.9, -0.5), V(-3.6, 3.6, 0.45), V(-4.7, 2.95, 0.9)]),
    kefir: curveOf([start, V(-0.35, 4.15, -0.1), V(-0.5, 4.2, 1.9), V(KE.x, 3.35, KE.z)]),
    kvass: curveOf([start, V(0.9, 4.2, -0.7), V(2.8, 4.45, 0.25), V(KV.x, 4.05, KV.z)]),
  }
  const tables = {}
  const paint = { muscle: gloss(C.coral, 0.3), kefir: gloss(C.cobalt, 0.3), kvass: gold(0.28) }
  for (const [name, c] of Object.entries(track)) { rails(c, root, { gap: 0.3, r: 0.045, tie: 0.5, mat: paint[name] }); tables[name] = rollTable(c, { v0: 3.2, g: 1.4 }) }

  // доска энергии: 100 кубиков = вся энергия глюкозы
  const E = V(5.65, 4.15, -3.1)
  const cube = rbox(0.27, 0.27, 0.27, 0.06)
  for (let i = 0; i < 100; i++) {
    const x = (i % 10) - 4.5, y = Math.floor(i / 10)
    mesh(cube, i < 2 ? gold(0.22) : i < 5 ? gloss(C.coral, 0.3) : matte('#fdf0d8', 0.7), root, E.x + x * 0.32, E.y + y * 0.32, E.z)
  }
  mesh(rbox(3.5, 0.2, 0.7, 0.08), gloss(C.cobalt), root, E.x, E.y - 0.3, E.z)
  rod(V(E.x, 0, E.z), V(E.x, E.y - 0.35, E.z), 0.12, chrome(), root)

  const wd = word('БРОЖЕНИЕ', 13, 0.3)
  wd.position.set(-1.8, 7.2, -5)
  root.add(wd)

  // продукты
  const made = []
  function lactic() {
    const g = chain(null, 3, { r: 0.17, gap: 0.3, rise: 0.12 })
    atom(g, C.red, 0.12, 0.46, 0.1)
    atom(g, C.white, 0.09, -0.46, 0.1)
    atom(g, C.white, 0.09, 0, 0.36)
    return g
  }
  function ethanol() {
    const g = chain(null, 2, { r: 0.17, gap: 0.3, rise: 0.08 })
    atom(g, C.red, 0.13, 0.42, 0.14)
    atom(g, C.white, 0.09, 0.62, 0.02)
    return g
  }
  const keep = (g, from, to, dur, opts) => {
    root.add(g); made.push(g); g.position.copy(from)
    tw.move(g, to, dur, opts)
    while (made.length > 10) root.remove(made.shift())
  }

  const counts = { muscle: 0, kefir: 0, kvass: 0 }
  const TEXT = {
    muscle: ['молочная кислота', '2C₃H₄O₃ + 2НАД·H₂ → 2C₃H₆O₃ + 2НАД — в мышцах человека и животных'],
    kefir: ['молочная кислота', 'Молочнокислые бактерии: простокваша, кефир, силос для скота'],
    kvass: ['спирт + CO₂', '2C₃H₄O₃ + 2НАД·H₂ → 2C₂H₅OH + 2CO₂ + 2НАД — дрожжи, квас'],
  }
  let busy = false
  function run(kind) {
    if (busy) return
    busy = true
    ui.readout('', 'ПВК принимает водород от НАД·H₂…')
    const c = track[kind], table = tables[kind]
    pvk.forEach((g, i) => {
      g.scale.setScalar(1)
      tw.move(g, c.getPointAt(0).add(V(0, 0.25, 0)), 0.35, { delay: i * 0.4, arc: 0.4 })
      tw.add(table.total, (_, t) => { g.position.copy(c.getPointAt(table.at(t * table.total))).add(V(0, 0.28, 0)) }, {
        delay: 0.36 + i * 0.4,
        done() {
          g.scale.setScalar(0)
          arrive(kind, c.getPointAt(1), i)
          if (i === 1) {
            tw.add(0.4, (k) => pvk.forEach((p, j) => { p.position.copy(home[j]); p.scale.setScalar(k) }), { delay: 0.5, done: () => (busy = false) })
            ui.readout(`2 × <small>${TEXT[kind][0]}</small>`, TEXT[kind][1], true)
          }
        },
      })
    })
  }
  function arrive(kind, at, i) {
    const n = counts[kind]++
    if (kind === 'muscle') {
      keep(lactic(), at, V(MU.x - 0.75 + (n % 4) * 0.5, 0.72, MU.z + 1.15 + Math.floor(n / 4) % 2 * 0.25), 0.7, { arc: 0.9 })
      tw.add(0.8, (_, t) => { const q = Math.sin(t * Math.PI); muscle.scale.set(1 - q * 0.13, 1 + q * 0.14, 1 + q * 0.14) })
    } else if (kind === 'kefir') {
      const g = lactic()
      g.scale.setScalar(0.8)
      keep(g, at, V(KE.x, 1.2, KE.z), 0.6, { done: () => root.remove(g) })
      const from = milkLevel
      milkLevel = Math.min(1.45, milkLevel + 0.18)
      const to = milkLevel
      tw.add(0.8, (k) => (milk.scale.y = from + (to - from) * k), { delay: 0.45 })
    } else {
      keep(ethanol(), at, V(KV.x - 0.9 + (n % 4) * 0.55, 0.75, KV.z + 1.75), 0.8, { arc: 1.0 })
      const gas = co2mol(root, 1.15)
      gas.position.copy(at)
      const s = at.clone()
      tw.add(2.1, (_, t) => { gas.position.set(s.x + Math.sin(t * 7 + i) * 0.25 + t * (i ? 0.8 : -0.5), s.y + t * 3.6, s.z); gas.scale.setScalar(1.15 * (1 - t ** 3)) }, { done: () => root.remove(gas) })
      fizz = 1
    }
  }
  function reset() {
    tw.clear(); busy = false
    made.splice(0).forEach((m) => root.remove(m))
    pvk.forEach((p, i) => { p.position.copy(home[i]); p.scale.setScalar(1) })
    milkLevel = 0.55; milk.scale.y = 0.55; counts.muscle = counts.kefir = counts.kvass = 0; fizz = 0.15
  }

  const st = {
    root, sun: V(-6, 18, 10), center: V(0, 2, 0),
    pal: { top: '#f4d7bb', bot: '#cf8e66', glow: '#fdeddd', ao: [0.26, 0.1, 0.05], hemi: '#c98f6c' },
    update(t, dt) {
      tw.update(dt)
      if (!busy) pvk.forEach((p, i) => { p.position.y = home[i].y + Math.sin(t * 1.8 + i * 2) * 0.09; p.rotation.y = Math.sin(t * 0.9 + i) * 0.3 })
      fizz = Math.max(0.15, fizz - dt * 0.12)
      bd.forEach((b, i) => {
        b.y = (b.y + dt * b.v * (0.4 + fizz)) % 1
        const top = i < BN * fizz
        dummy.position.set(KV.x + Math.cos(b.a) * b.r, 2.7 + b.y * 1.15, KV.z + Math.sin(b.a) * b.r)
        dummy.scale.setScalar(top ? b.s * Math.sin(b.y * Math.PI) : 0)
        dummy.updateMatrix()
        bub.setMatrixAt(i, dummy.matrix)
      })
      bub.instanceMatrix.needsUpdate = true
    },
  }
  milk.scale.y = 0.55

  const P = (x, y, z) => () => root.localToWorld(V(x, y, z))
  return {
    id: 'ferment', st, tab: 'Без кислорода',
    cam: { t: V(0.15, 2.8, 0), dist: 34.5, az: -0.04, el: 0.2, range: 5.5 },
    html: `
      <h2>Нет кислорода — идёт брожение</h2>
      <p>ПВК забирает водород обратно у НАД·H₂ и превращается в конечный продукт: в мышцах — в <b>молочную кислоту</b>, у дрожжей — в <b>спирт и CO₂</b>.</p>
      <p class="note">Выгоды мало, зато клетка выживает при остром дефиците кислорода. Некоторые бактерии и обитатели морского ила живут только так.</p>
      <div class="facts"><div><b>40,8 %</b><span>КПД: 2 × 30,6 = 61,2 из 150 кДж/моль</span></div><div><b>5 %</b><span>всей энергии глюкозы освобождается, остальное «заперто»</span></div></div>
      <div class="actions"><button class="btn primary" data-act="muscle">В мышце</button><button class="btn" data-act="kefir">В молоке</button><button class="btn" data-act="kvass">У дрожжей</button></div>`,
    enter() { reset(); ui.readout('', 'Две молекулы ПВК ждут: куда их отправить?') },
    act: (n) => run(n),
    space() { const order = ['muscle', 'kefir', 'kvass']; const i = order.findIndex((k) => !counts[k]); i < 0 ? ctx.go('krebs') : run(order[i]) },
    tags: () => [
      { id: 'pvk', html: 'ПВК × 2', pts: [P(SRC.x - 0.55, 4.62, SRC.z)], dx: -40, dy: -48 },
      { id: 'mus', cls: 'red', html: 'Мышцы<small>молочная кислота</small>', pts: [P(MU.x - 0.9, 2.55, MU.z)], dx: -20, dy: -74 },
      { id: 'kef', cls: 'blue', html: 'Бактерии<small>кефир</small>', pts: [P(KE.x - 0.74, 1.6, KE.z)], dx: -96, dy: 22 },
      { id: 'kva', cls: 'amber', html: 'Дрожжи<small>квас: спирт и CO₂</small>', pts: [P(KV.x + 1.14, 1.5, KV.z)], dx: 70, dy: 74 },
      { id: 'brd', html: 'Энергия глюкозы: 2921 кДж/моль<small>освободилось 5 кубиков из 100, в АТФ — 2</small>', pts: [P(E.x - 1.55, E.y + 1.9, E.z + 0.2)], dx: -190, dy: -52, wide: true },
    ],
  }
}

export default function s41(ctx) {
  return { id: 'p41', nav: '41', short: 'гликолиз', num: '§ 41 · бескислородный этап', title: '§ 41. Анаэробный этап', views: [buildStairs(ctx), buildFerment(ctx)] }
}
