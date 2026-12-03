// §45. Митохондрия: разрез с деталями, органы-рекордсмены и симбиогенез. Очкур и др., с. 186–189.
import * as THREE from 'three'
import { C, gloss, matte, chrome, gold, glass, mesh, rbox, ball, drum, rod, tube, curveOf, floorShadow, word, plate, tweens, sparkPool, plinth, atom, V, rng, ease, easeOut } from './kit.js'
import { cutBean, cristae, synthase } from './cover.js'

// кольцевая двойная спираль
function ringDNA(parent, r, thick = 0.042, color = C.plum) {
  const g = new THREE.Group()
  parent?.add(g)
  for (const [phase, col] of [[0, color], [Math.PI, '#c668ae']]) {
    const pts = Array.from({ length: 120 }, (_, i) => {
      const a = (i / 120) * 6.28318, w = a * 14 + phase
      const rr = r + Math.cos(w) * r * 0.13
      return V(Math.cos(a) * rr, Math.sin(a) * rr * 0.82, Math.sin(w) * r * 0.13)
    })
    mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 360, thick, 10, true), gloss(col, 0.3), g)
  }
  return g
}

function ribosome(parent, x, y, z, s = 1) {
  const g = new THREE.Group()
  g.position.set(x, y, z)
  g.scale.setScalar(s)
  parent.add(g)
  atom(g, '#fff6ea', 0.13, 0, 0, 0, 0.35)
  atom(g, '#f3b98f', 0.09, 0.03, 0.15, 0.02, 0.35)
  return g
}

// ── разрез ──
function buildMito(ctx) {
  const { ui } = ctx
  const root = new THREE.Group()
  floorShadow(root, '#6b2b10', 0.25)
  const LEN = 12.8, R = 3.12, BEND = 0.34
  const body = new THREE.Group()
  body.position.set(0, 3.95, 0)
  root.add(body)
  cutBean(body, LEN, R, BEND)

  const yc = (x) => BEND * ((2 * x / LEN) ** 2 - 0.35)
  const half = (x, L, r) => { const k = Math.min(1, Math.abs(2 * x / L)); return r * Math.pow(Math.max(0, 1 - Math.pow(k, 2.7)), 0.52) * (1 - 0.07 * Math.cos(k * Math.PI * 0.5) ** 6) }
  const LI = LEN * 0.862, RI = R * 0.775

  // внутренняя мембрана: один замкнутый контур со складками
  function side(sign, folds) {
    const pts = []
    const at = (x, off = 0) => V(x, yc(x) + sign * (half(x, LI, RI) - off), 0)
    let x = -LI / 2 + 0.12
    for (const [fx, depth] of folds) {
      while (x < fx - 0.52) { pts.push(at(x)); x += 0.33 }
      pts.push(at(fx - 0.34), at(fx - 0.25, 0.3), at(fx - 0.19, depth * 0.55), at(fx - 0.2, depth), at(fx, depth + 0.24), at(fx + 0.2, depth), at(fx + 0.19, depth * 0.55), at(fx + 0.25, 0.3), at(fx + 0.34))
      x = fx + 0.56
    }
    while (x < LI / 2 - 0.12) { pts.push(at(x)); x += 0.33 }
    return pts
  }
  const topPts = side(1, [[-3.45, 1.55], [-1.4, 2.35], [0.75, 2.0], [2.9, 1.95]])
  const botPts = side(-1, [[-2.45, 1.8], [-0.35, 1.65], [1.8, 2.35], [3.75, 1.2]])
  const loop = [V(-LI / 2, yc(-LI / 2), 0), ...topPts, V(LI / 2, yc(LI / 2), 0), ...botPts.reverse()]
  const curve = new THREE.CatmullRomCurve3(loop, true, 'centripetal')
  const ig = new THREE.TubeGeometry(curve, 900, 0.115, 14, true)
  ig.scale(1, 1, 5.6)
  mesh(ig, gloss('#2f9a80', 0.3), body, 0, 0, -0.52)

  // АТФ-синтетазы торчат из внутренней мембраны в матрикс
  const N = 46
  const knobs = []
  const samples = curve.getSpacedPoints(500)
  for (let i = 0; i < N; i++) {
    const u = (i + 0.5) / N
    const p = curve.getPointAt(u), t = curve.getTangentAt(u)
    const n = V(t.y, -t.x, 0).normalize()
    const tip = p.clone().addScaledVector(n, 0.42)
    // не ставим там, где головка упёрлась бы в соседнюю стенку
    const crowded = samples.some((q) => q.distanceTo(tip) < 0.27) || Math.abs(p.x) > LI / 2 - 0.5
    if (crowded) continue
    const g = new THREE.Group()
    g.position.set(p.x + n.x * 0.12, p.y + n.y * 0.12, 0.13)
    g.rotation.z = Math.atan2(n.y, n.x) - Math.PI / 2
    body.add(g)
    const head = synthase(g, 0, 0, 0, 0.42)
    knobs.push({ head, tip })
  }

  // генетический аппарат и гранулы
  const dnaA = ringDNA(body, 0.62)
  dnaA.position.set(-4.5, yc(-4.5) - 0.05, 0.05)
  const dnaB = ringDNA(body, 0.4, 0.034)
  dnaB.position.set(4.95, yc(4.95) + 0.25, 0.0)
  const rn = rng(45)
  const placed = [dnaA.position, dnaB.position]
  const free = (r) => {
    for (let tries = 0; tries < 400; tries++) {
      const x = -5 + rn() * 10, y = yc(x) + (rn() * 2 - 1) * half(x, LI, RI) * 0.85
      const p = V(x, y, 0)
      if (samples.every((q) => q.distanceTo(p) > r) && placed.every((q) => Math.hypot(q.x - x, q.y - y) > (q === dnaA.position ? 1.05 : 0.5))) { placed.push(p); return p }
    }
    return null
  }
  const ribos = []
  for (let i = 0; i < 22; i++) { const p = free(0.34); if (p) ribos.push(ribosome(body, p.x, p.y, 0.05 + rn() * 0.25, 0.95)) }
  const grains = []
  for (let i = 0; i < 6; i++) { const p = free(0.34); if (p) grains.push(atom(body, C.cobalt, 0.16, p.x, p.y, 0.1, 0.18)) }

  // порины: короткие бочонки в наружной мембране
  const porinAt = [-3.9, -1.9, 0.2, 2.3, 4.2]
  const porins = []
  for (const s of [1, -1]) for (const x0 of porinAt) {
    const x = x0 + (s < 0 ? 0.7 : 0)
    const y = yc(x) + s * half(x, LEN, R)
    const dy = (yc(x + 0.05) + s * half(x + 0.05, LEN, R) - y) / 0.05
    const g = new THREE.Group()
    g.position.set(x, y, 0.03)
    g.rotation.z = Math.atan(dy)
    mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.34, 24, 1, true), gloss(C.butter, 0.3), g)
    for (const e of [-1, 1]) mesh(new THREE.TorusGeometry(0.17, 0.045, 10, 32).rotateX(Math.PI / 2), gloss(C.butter, 0.3), g, 0, e * 0.17, 0)
    body.add(g)
    porins.push(g)
  }

  // подставка
  mesh(drum(2.5, 0.42, 0.18), plinth(), root, 0, 0, -0.5)
  mesh(new THREE.TorusGeometry(2.3, 0.03, 8, 120).rotateX(Math.PI / 2), gold(0.3), root, 0, 0.43, -0.5)
  rod(V(0, 0.4, -0.6), V(0, 1.2, -0.6), 0.2, chrome(), root)

  const wd = word('МИТОХОНДРИЯ', 15.5, 0.28)
  wd.position.set(0, 8.35, -5)
  root.add(wd)

  const B = (x, y, z = 0.2) => V(x, 3.95 + y, z)
  // головка синтетазы, ближайшая к нужному месту
  const knob = (x, y) => { const k = knobs.reduce((a, b) => (Math.hypot(b.tip.x - x, b.tip.y - y) < Math.hypot(a.tip.x - x, a.tip.y - y) ? b : a)); return B(k.tip.x, k.tip.y, 0.3) }
  const PARTS = {
    outer: { name: 'внешняя мембрана · ≈7 нм', text: 'Гладкая, без складок. Порины дают поры 2–3 нм; есть контакты с ЭПС.', cam: [B(2.6, 2.3), 17], pt: B(2.3, yc(2.3) + half(2.3, LEN, R) + 0.2) },
    gap: { name: 'межмембранное пространство', text: '10–20 нм. В местах контакта мембран внутрь ввозятся белки.', cam: [B(-5, 0.4), 15], pt: B(-LEN / 2 + 0.55, yc(-5.8)) },
    inner: { name: 'внутренняя мембрана', text: 'Без отверстий. Её складки — кристы — увеличивают рабочую площадь.', cam: [B(-1.2, 0.5), 18], pt: B(-1.2, yc(-1.2) + 0.45) },
    synth: { name: 'АТФ-синтетаза', text: '«Грибки» на стороне матрикса: головка, ножка и основание. Собирают АТФ.', cam: [B(0.9, 0.9), 14], pt: knob(0.9, 1.3) },
    matrix: { name: 'матрикс', text: 'Ферменты цикла Кребса, окисление жирных кислот, фосфатные гранулы.', cam: [B(1.0, -0.7), 16], pt: B(0.6, yc(0.6) - 0.1) },
    genes: { name: 'своя ДНК и рибосомы', text: 'Кольцевая ДНК, РНК и рибосомы 55–70S: часть белков делает сама.', cam: [B(-4.3, 0), 14], pt: B(-4.5, yc(-4.5) + 0.62) },
  }
  const NAMES = { outer: 'Внешняя', gap: 'Щель', inner: 'Кристы', synth: 'АТФ-синтетаза', matrix: 'Матрикс', genes: 'ДНК и рибосомы' }
  let focus = null
  const idle = '<small>две мембраны</small><b>гладкая снаружи, складчатая внутри</b>'

  function select(k) {
    focus = focus === k ? null : k
    for (const key of Object.keys(PARTS)) ui.press(`[data-k="${key}"]`, key === focus)
    ui.html('#oStep', focus ? `<small>${PARTS[focus].name}</small><b>${PARTS[focus].text}</b>` : idle)
    ui.zoom(Boolean(focus))
    ctx.reframe(focus ? { t: PARTS[focus].cam[0], dist: PARTS[focus].cam[1], az: 0.06, el: 0.06 } : view.cam)
  }

  const st = {
    root, sun: V(-5, 14, 13), center: V(0, 2, 0),
    pal: { top: '#f9e3d3', bot: '#d99a7c', glow: '#fff3ea', ao: [0.28, 0.1, 0.05], hemi: '#cf977c' },
    update(t) {
      body.position.y = 3.95 + Math.sin(t * 0.8) * 0.05
      dnaA.rotation.z = t * 0.22
      dnaB.rotation.z = -t * 0.3
      knobs.forEach((k, i) => (k.head.rotation.y = t * (1.4 + (i % 3) * 0.35) + i))
      ribos.forEach((r, i) => (r.rotation.z = Math.sin(t * 1.1 + i) * 0.4))
      const beat = (key, list, s = 1) => list.forEach((o, i) => o.scale.setScalar(s * (focus === key ? 1 + Math.max(0, Math.sin(t * 4 - i * 0.5)) * 0.22 : 1)))
      beat('outer', porins)
      beat('genes', ribos, 0.95)
      beat('matrix', grains)
    },
  }
  const P = (v) => () => root.localToWorld(v.clone())
  const view = {
    id: 'mito', st, tab: 'Строение',
    cam: { t: V(0, 3.85, 0), dist: 33, az: 0.07, el: 0.07, range: 5.5 },
    html: `
      <h2>Силовая станция клетки</h2>
      <p>Две мембраны, а внутри — <b>матрикс</b>. Нажми на деталь, чтобы подлететь к ней.</p>
      <div class="chips">${Object.keys(NAMES).map((k) => `<button data-act="part" data-k="${k}">${NAMES[k]}</button>`).join('')}</div>
      <p class="step" id="oStep">${idle}</p>
      <div class="facts"><div><b>1,5–10</b><span>мкм в длину, 0,25–1 мкм в толщину</span></div><div><b>≈2000</b><span>штук в клетке — до 25 % её объёма</span></div></div>`,
    enter() { focus = null },
    act(n, el) { if (n === 'part') select(el.dataset.k) },
    space() {
      const keys = Object.keys(PARTS)
      const i = focus ? keys.indexOf(focus) + 1 : 0
      i < keys.length ? select(keys[i]) : ctx.go('organs')
    },
    tags() {
      if (focus) return [{ id: `p-${focus}`, html: NAMES[focus] === 'Щель' ? 'Межмембранное пространство' : NAMES[focus] === 'Кристы' ? 'Внутренняя мембрана' : NAMES[focus] === 'Внешняя' ? 'Внешняя мембрана' : NAMES[focus], pts: [P(PARTS[focus].pt)], dx: 70, dy: -70 }]
      return [
        { id: 'o', cls: 'red', html: 'Внешняя мембрана', pts: [P(PARTS.outer.pt)], dx: 70, dy: -50 },
        { id: 'i', html: 'Криста<small>складка внутренней мембраны</small>', pts: [P(B(-3.45, yc(-3.45) + 1.2))], dx: -120, dy: -118 },
        { id: 'd', html: 'Кольцевая ДНК', pts: [P(B(-4.5, yc(-4.5) - 0.65))], dx: -64, dy: 124, wide: true },
        { id: 's', cls: 'blue', html: 'АТФ-синтетазы', pts: [P(knob(1.4, -1.7))], dx: 40, dy: 118 },
        { id: 'm', cls: 'amber', html: 'Матрикс', pts: [P(B(3.25, -0.35))], dx: 190, dy: 112, wide: true },
      ]
    },
  }
  return view
}

// ── органы-рекордсмены ──
function buildOrgans(ctx) {
  const { ui } = ctx
  const root = new THREE.Group()
  floorShadow(root, '#1d2557', 0.24)
  const tw = tweens()
  const shell = new THREE.CapsuleGeometry(0.2, 0.42, 8, 20).rotateZ(Math.PI / 2)
  const stripe = new THREE.TorusGeometry(0.205, 0.022, 8, 28).rotateY(Math.PI / 2)
  const mini = () => {
    const g = new THREE.Group()
    mesh(shell, gloss('#ee6f47', 0.28), g)
    for (const x of [-0.17, 0, 0.17]) mesh(stripe, gloss(C.cream, 0.4), g, x, 0, 0)
    return g
  }
  const rn = rng(77)
  const organs = [
    { x: -4.9, pct: '35,8 %', n: 36 },
    { x: 0, pct: '18,4 %', n: 18 },
    { x: 4.9, pct: '7,9 %', n: 8 },
  ]
  const all = []
  organs.forEach((o, k) => {
    mesh(drum(2.05, 0.6, 0.2), gloss([C.red, '#8e3f4e', C.butter][k], 0.34), root, o.x, 0, 0)
    mesh(drum(1.9, 0.16, 0.07), matte(C.cream, 0.55), root, o.x, 0.56, 0)
    const box = mesh(rbox(3.3, 3.5, 2.5, 0.35), glass('#ffffff', 0.035, 0.42), root, o.x, 2.52, 0)
    box.renderOrder = 4
    const spots = []
    for (let y = 0; y < 4; y++) for (let x = 0; x < 3; x++) for (let z = 0; z < 3; z++) spots.push(V(o.x + (x - 1) * 0.98 + (rn() - 0.5) * 0.16, 1.08 + y * 0.84 + (rn() - 0.5) * 0.2, (z - 1) * 0.72 + (rn() - 0.5) * 0.12))
    // малое число митохондрий рассыпаем по всему объёму
    const order = spots.map((p) => ({ p, k: rn() })).sort((a, b) => a.k - b.k).slice(0, o.n).map((q) => q.p)
    order.forEach((p, i) => {
      const m = mini()
      m.position.copy(p)
      m.rotation.set((rn() - 0.5) * 0.7, (rn() - 0.5) * 1.3, (rn() - 0.5) * 1.1)
      root.add(m)
      all.push({ m, p, r: m.rotation.z, i, k })
    })
    const label = plate(o.pct, 2.0, 0.56, { color: '#ffffff' })
    label.position.set(o.x, 0.3, 2.07)
    root.add(label)
  })
  // значки органов
  const heart = new THREE.Shape()
  heart.moveTo(0, -0.75)
  heart.bezierCurveTo(-0.25, -0.5, -0.95, -0.1, -0.95, 0.32)
  heart.bezierCurveTo(-0.95, 0.86, -0.22, 0.9, 0, 0.42)
  heart.bezierCurveTo(0.22, 0.9, 0.95, 0.86, 0.95, 0.32)
  heart.bezierCurveTo(0.95, -0.1, 0.25, -0.5, 0, -0.75)
  const hg = new THREE.ExtrudeGeometry(heart, { depth: 0.3, bevelEnabled: true, bevelSize: 0.16, bevelThickness: 0.2, bevelSegments: 8, curveSegments: 32 }).translate(0, 0, -0.15)
  const h = mesh(hg, gloss(C.red, 0.28), root, -4.9, 5.55, 0)
  h.scale.setScalar(0.82)
  const liver = new THREE.Shape()
  liver.moveTo(-1.1, 0.25)
  liver.bezierCurveTo(-0.9, 0.75, 0.5, 0.8, 1.12, 0.42)
  liver.bezierCurveTo(1.2, 0.2, 0.55, 0.02, 0.2, -0.18)
  liver.bezierCurveTo(-0.15, -0.48, -0.75, -0.68, -0.98, -0.45)
  liver.bezierCurveTo(-1.16, -0.22, -1.18, 0.05, -1.1, 0.25)
  const lg = new THREE.ExtrudeGeometry(liver, { depth: 0.26, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.2, bevelSegments: 8, curveSegments: 32 }).translate(0, 0, -0.13)
  const l = mesh(lg, gloss('#8e3f4e', 0.3), root, 0, 5.5, 0)
  l.scale.setScalar(0.9)
  const pan = new THREE.Group()
  for (let i = 0; i < 11; i++) {
    const s = 0.4 - i * 0.022
    atom(pan, C.butter, Math.round(s * 100) / 100, -0.9 + i * 0.19, Math.sin(i * 0.55) * 0.14 - i * 0.012, (i % 2) * 0.07, 0.4)
  }
  pan.position.set(4.9, 5.5, 0)
  root.add(pan)

  function pour() {
    tw.clear()
    all.forEach((a) => {
      a.m.visible = false
      tw.add(0.6, (_, t) => {
        const e = 1 - (1 - t) ** 3
        a.m.visible = true
        a.m.position.set(a.p.x, a.p.y + (1 - e) * 4.2, a.p.z)
        a.m.scale.setScalar(Math.min(1, t * 2.5))
      }, { delay: 0.5 + a.k * 0.5 + a.i * 0.032 })
    })
  }

  const st = {
    root, sun: V(-6, 18, 11), center: V(0, 2, 0),
    pal: { top: '#dfe3f6', bot: '#8e99cb', glow: '#f3f5ff', ao: [0.09, 0.11, 0.3], hemi: '#929cc6' },
    update(t, dt) {
      tw.update(dt)
      if (!tw.busy) all.forEach((a, n) => { a.m.position.y = a.p.y + Math.sin(t * 1.2 + n) * 0.045; a.m.rotation.z = a.r + Math.sin(t * 0.7 + n * 2) * 0.1 })
      const beat = Math.pow(Math.max(0, Math.sin(t * 5.2)), 6) * 0.09
      h.scale.setScalar(0.82 + beat)
      l.rotation.y = Math.sin(t * 0.7) * 0.35
      pan.rotation.y = Math.sin(t * 0.6 + 1) * 0.35
    },
  }
  const P = (x) => () => root.localToWorld(V(x, 0.05, 2.0))
  return {
    id: 'organs', st, tab: 'Где их больше',
    cam: { t: V(0, 3.2, 0), dist: 33, az: 0.1, el: 0.17, range: 5 },
    html: `
      <h2>Кто больше тратит — у того их больше</h2>
      <p>Доля митохондрий в объёме клетки у крысы. Сердце работает без остановки — ему нужнее всех.</p>
      <p class="note"><b>Где стоят в клетке.</b> В печени свободно «плавают», в мышцах выстроены вдоль миофибрилл, в эпителии — по ходу секреции. Перед делением собираются у оболочки ядра, а в метафазе окружают хромосомы.</p>
      <div class="actions"><button class="btn primary" data-act="pour">Насыпать заново</button><button class="btn" data-go="symb">Откуда они взялись →</button></div>`,
    enter() { pour(); ui.readout('', 'Объём клетки, занятый митохондриями') },
    act: (n) => n === 'pour' && pour(),
    space: () => ctx.go('symb'),
    tags: () => [
      { id: 'h', cls: 'red', html: 'Сердце', pts: [P(-4.9)], dx: 0, dy: 54 },
      { id: 'l', html: 'Печень', pts: [P(0)], dx: 0, dy: 54 },
      { id: 'p', cls: 'amber', html: 'Поджелудочная железа', pts: [P(4.9)], dx: 0, dy: 54 },
    ],
  }
}

// ── симбиогенез ──
function buildSymb(ctx) {
  const { ui } = ctx
  const root = new THREE.Group()
  floorShadow(root, '#0f3a23', 0.22)
  const tw = tweens()
  const CE = V(-1.7, 3.85, 0)

  // клетка-хозяин
  const cell = mesh(new THREE.SphereGeometry(3.15, 80, 56), glass('#d9fff0', 0.055, 0.7), root, CE.x, CE.y, CE.z)
  cell.scale.set(1.3, 1, 0.9)
  cell.renderOrder = 6
  const wall = mesh(new THREE.TorusGeometry(3.13, 0.07, 14, 160), gloss('#74c4a2', 0.3), root, CE.x, CE.y, CE.z)
  wall.scale.set(1.3, 1, 1)
  const NU = V(CE.x - 1.5, CE.y + 0.5, -0.5)
  const nucleus = new THREE.Group()
  nucleus.position.copy(NU)
  root.add(nucleus)
  mesh(ball(1.12, 64), gloss('#8e6bc0', 0.34), nucleus)
  for (let i = 0; i < 3; i++) { const d = ringDNA(nucleus, 0.55 - i * 0.12, 0.034, '#f6e9ff'); d.position.set([-0.18, 0.32, 0.05][i], [0.2, -0.12, -0.42][i], 1.02 + i * 0.03); d.rotation.set(0.15 * i, 0.2 - i * 0.2, i * 1.1) }
  const rn = rng(52)
  const bits = Array.from({ length: 16 }, () => {
    const a = rn() * 6.28, r = 1.6 + rn() * 1.1
    const p = V(CE.x + Math.cos(a) * r * 1.2, CE.y + Math.sin(a) * r * 0.85, -1.3 + rn() * 1.2)
    const m = atom(root, ['#bfe3d2', '#f3c9a8', '#fff3e2'][Math.floor(rn() * 3)], 0.09 + Math.round(rn() * 3) * 0.04, p.x, p.y, p.z, 0.3)
    return { m, p, f: rn() * 6 }
  })

  // гость: бактерия со жгутиком
  const bact = new THREE.Group()
  root.add(bact)
  const skin = mesh(new THREE.CapsuleGeometry(0.72, 1.35, 16, 48).rotateZ(Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: '#ff8a4e', transparent: true, opacity: 0.48, roughness: 0.18, clearcoat: 1 }), bact)
  skin.renderOrder = 3
  const own = ringDNA(bact, 0.38, 0.034)
  for (let i = 0; i < 9; i++) ribosome(bact, -0.95 + rn() * 1.9, (rn() - 0.5) * 0.9, (rn() - 0.5) * 0.4, 0.75)
  const tailPts = (ph) => Array.from({ length: 24 }, (_, i) => { const s = i / 23; return V(1.38 + s * 2.1, Math.sin(s * 11 - ph) * 0.27 * Math.min(1, s * 3), Math.cos(s * 11 - ph) * 0.14 * Math.min(1, s * 3)) })
  const flag = mesh(new THREE.TubeGeometry(curveOf(tailPts(0)), 90, 0.065, 8), gloss('#ee6f47', 0.3), bact)

  // то, чем она стала
  const mito = new THREE.Group()
  root.add(mito)
  cristae(2.15, 0.45, gloss('#2f9a80', 0.32), mito, -0.14, 0.34, 4).position.z = -0.2
  cutBean(mito, 3.0, 0.92, 0.2)
  const small = ringDNA(mito, 0.2, 0.025)
  small.position.set(-1.02, 0.12, 0.08)

  const OUT = V(5.35, 3.0, 0.9), IN = V(CE.x + 1.65, CE.y - 0.75, 1.25)
  const genes = Array.from({ length: 7 }, () => atom(root, '#c668ae', 0.12, 0, 0, 0, 0.2))
  const pops = sparkPool(root, '#ffe08a', 3, 90)
  const wd = word('СИМБИОЗ', 12.5, 0.3)
  wd.position.set(2.2, 8.1, -5)
  root.add(wd)

  let phase = 0 // 0 снаружи, 1 летит, 2 внутри
  function reset() {
    tw.clear()
    phase = 0
    bact.visible = true; bact.scale.setScalar(1); bact.position.copy(OUT)
    mito.visible = false; mito.position.copy(IN)
    genes.forEach((g) => (g.visible = false))
    cell.scale.set(1.3, 1, 0.9)
    wall.scale.set(1.3, 1, 1)
    ui.text('#yBtn', 'Впустить бактерию')
  }
  function invade() {
    if (phase === 1) return
    if (phase === 2) return reset()
    phase = 1
    ui.readout('', 'Древняя бактерия, умеющая дышать кислородом…')
    const path = curveOf([OUT.clone(), V(4.0, 3.9, 1.2), V(2.2, 3.4, 1.5), IN.clone()])
    tw.add(2.0, (k) => { bact.position.copy(path.getPoint(k)); bact.scale.setScalar(1 - k * 0.12) })
    tw.add(0.55, (_, t) => { const q = Math.sin(t * Math.PI); cell.scale.set(1.3 - q * 0.07, 1 + q * 0.04, 0.9); wall.scale.set(cell.scale.x, cell.scale.y, 1) }, { delay: 0.75 })
    tw.add(0.4, (k) => bact.scale.setScalar(0.88 * (1 - k) + 0.001), {
      delay: 2.15,
      done() {
        bact.visible = false
        mito.visible = true
        pops.burst(IN, 50, 3, 0.8)
        tw.add(0.5, (k) => mito.scale.setScalar(0.2 + 0.8 * k), { e: easeOut })
        genes.forEach((g, i) => {
          const to = NU.clone().add(V(Math.cos(i * 0.9) * 0.7, Math.sin(i * 0.9) * 0.7, 0.95))
          const from = IN.clone().add(V(-0.9, 0.2, 0.2))
          tw.add(1.1, (k) => { g.visible = true; g.position.lerpVectors(from, to, k); g.position.y += Math.sin(k * Math.PI) * (0.9 + i * 0.1); g.position.z += Math.sin(k * Math.PI) * 0.7 }, {
            delay: 0.8 + i * 0.22,
            done() { g.visible = false; pops.burst(to, 6, 1, 0.4); if (i === genes.length - 1) { phase = 2; ui.text('#yBtn', 'Ещё раз'); ui.readout('', 'Бактерия стала митохондрией, часть её генов переехала в ядро') } },
          })
        })
      },
    })
  }

  let tick = 0
  const st = {
    root, sun: V(-6, 18, 11), center: V(0, 2, 0),
    pal: { top: '#d8eedb', bot: '#7fae8d', glow: '#f1fbf0', ao: [0.06, 0.18, 0.1], hemi: '#86ae93' },
    update(t, dt) {
      tw.update(dt)
      if (phase === 0) { bact.position.set(OUT.x + Math.sin(t * 0.9) * 0.22, OUT.y + Math.sin(t * 1.4) * 0.28, OUT.z); bact.rotation.z = Math.sin(t * 1.1) * 0.14 }
      own.rotation.z = t * 0.4
      small.rotation.z = -t * 0.5
      tick += dt
      if (bact.visible && tick > 0.033) { tick = 0; flag.geometry.dispose(); flag.geometry = new THREE.TubeGeometry(curveOf(tailPts(t * 9)), 60, 0.065, 8) }
      if (mito.visible) { mito.position.set(IN.x, IN.y + Math.sin(t * 1.1) * 0.09, IN.z); mito.rotation.z = Math.sin(t * 0.6) * 0.06 - 0.1 }
      nucleus.rotation.y = Math.sin(t * 0.4) * 0.18
      bits.forEach((b) => (b.m.position.y = b.p.y + Math.sin(t * 0.7 + b.f) * 0.12))
      pops.update(dt)
    },
  }
  const P = (f) => () => root.localToWorld(f())
  return {
    id: 'symb', st, tab: 'Происхождение',
    cam: { t: V(0.3, 3.8, 0), dist: 33, az: 0.07, el: 0.11, range: 5 },
    html: `
      <h2>Бывшая бактерия</h2>
      <p>По <b>гипотезе симбиоза</b> предки митохондрий жили сами по себе, а потом поселились внутри чужой клетки — и остались.</p>
      <p class="note">Следы прошлого: своя кольцевая ДНК, свои рибосомы, две мембраны. Многие её белки теперь записаны уже в ядре.</p>
      <div class="eqs"><span>1850 · Р. Кёлликер описал «саркосомы»</span><span>1894 · Р. Альтман назвал их «биобластами»</span><span>1898 · К. Бенда дал имя «митохондрия»</span></div>
      <div class="actions"><button class="btn primary" id="yBtn" data-act="in">Впустить бактерию</button></div>`,
    enter() { reset(); ui.readout('', 'Два соседа: большая клетка и маленькая бактерия') },
    act: (n) => n === 'in' && invade(),
    space: () => (phase === 2 ? ctx.go('etc') : invade()),
    tags: () => [
      { id: 'n', html: 'Ядро клетки-хозяина', pts: [P(() => NU.clone().add(V(-0.5, 0.9, 0.6)))], dx: -86, dy: -80 },
      ...(phase === 0 ? [{ id: 'b', cls: 'red', html: 'Бактерия<small>своя ДНК и рибосомы</small>', pts: [P(() => bact.position.clone().add(V(0, -0.75, 0.3)))], dx: 10, dy: 90 }] : []),
      ...(phase === 2 ? [{ id: 'm', cls: 'red', html: 'Митохондрия', pts: [P(() => mito.position.clone().add(V(1.1, -0.55, 0.3)))], dx: 120, dy: 66 }] : []),
    ],
  }
}

export default function s45(ctx) {
  return { id: 'p45', nav: '45', short: 'митохондрия', num: '§ 45 · митохондрия', title: '§ 45. Митохондрия', views: [buildMito(ctx), buildOrgans(ctx), buildSymb(ctx)] }
}
