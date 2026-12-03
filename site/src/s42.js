// §42. Кислородный этап: цикл Кребса (рис. 101), дыхательная цепь, итог 38 АТФ. Очкур и др., с. 177–179.
import * as THREE from 'three'
import { C, gloss, matte, chrome, gold, glass, mesh, rbox, ball, drum, rod, rails, curveOf, floorShadow, word, plate, tweens, sparkPool, atpCap, CAP_GEO, chain, co2mol, waterMol, atom, V, rng, ease } from './kit.js'
import { cutBean, cristae } from './cover.js'

// ── цикл Кребса ──
const KREBS = [
  { n: 2, name: 'ацетил-КоА · 2C', eq: 'ПВК теряет CO₂, отдаёт водород НАД⁺ и соединяется с КоА → ацетил-КоА', out: ['co2', 'nad'] },
  { n: 6, name: 'лимонная кислота · 6C', eq: 'Ацетил-КоА (2C) + щавелевоуксусная (4C) → лимонная кислота (6C)', at: 0, out: [] },
  { n: 6, name: 'перестроенная · 6C', eq: 'Молекула перестраивается', at: 1, out: [] },
  { n: 5, name: '5 атомов углерода', eq: 'Отдаёт 2H на НАД⁺ и один атом углерода в виде CO₂', at: 2, out: ['nad', 'co2'] },
  { n: 4, name: '4 атома углерода', eq: 'Ещё 2H и ещё один CO₂', at: 3, out: ['nad', 'co2'] },
  { n: 4, name: '4C', eq: 'Здесь образуется АТФ: АДФ + Фн → АТФ', at: 4, out: ['atp'] },
  { n: 4, name: '4C', eq: 'ФАД присоединяет 2H → ФАД·H₂', at: 5, out: ['fad'] },
  { n: 4, name: '4C', eq: 'Присоединяется вода, атомы переставляются', at: 6, out: ['h2o'] },
  { n: 4, name: 'щавелевоуксусная · 4C', eq: 'Последние 2H на НАД⁺ — щавелевоуксусная кислота снова готова', at: 8, out: ['nad'] },
]

function buildKrebs(ctx) {
  const { ui } = ctx
  const root = new THREE.Group()
  floorShadow(root, '#2c1650', 0.25)
  const tw = tweens()
  const W = V(0.15, 4.2, -0.2), RW = 2.85
  const rim = (i, z = 0.5) => { const a = Math.PI / 2 - (i / 8) * 6.28318; return V(W.x + Math.cos(a) * RW, W.y + Math.sin(a) * RW, W.z + z) }

  // колесо
  const frame = new THREE.Group()
  frame.position.copy(W)
  root.add(frame)
  for (const z of [-0.34, 0.34]) mesh(new THREE.TorusGeometry(RW, 0.075, 14, 160), chrome(), frame, 0, 0, z)
  const spokes = new THREE.Group()
  frame.add(spokes)
  mesh(new THREE.TorusGeometry(0.85, 0.12, 16, 80), gold(), spokes)
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * 6.28318
    rod(V(Math.cos(a) * 0.85, Math.sin(a) * 0.85, -0.34), V(Math.cos(a) * RW, Math.sin(a) * RW, -0.34), 0.035, chrome(), spokes)
    rod(V(Math.cos(a) * RW, Math.sin(a) * RW, -0.34), V(Math.cos(a) * RW, Math.sin(a) * RW, 0.34), 0.03, chrome(), frame)
  }
  const cups = [C.butter, C.cobalt, C.coral, C.sage, C.plum, C.butter, C.sage, C.coral]
  const pads = cups.map((c, i) => {
    const p = rim(i, -0.34)
    const m = mesh(new THREE.TorusGeometry(0.42, 0.1, 16, 48), gloss(c, 0.3), root, p.x, p.y, p.z)
    return m
  })
  const hub = mesh(drum(0.55, 0.5, 0.18, 64).translate(0, -0.25, 0).rotateX(Math.PI / 2), gloss(C.plum, 0.3), root, W.x, W.y, W.z)
  const t = plate('цикл Кребса', 1.9, 0.34, { color: '#3a2456', bg: '#fff6ea' })
  t.position.set(W.x, W.y - 1.33, W.z + 0.45)
  root.add(t)
  for (const s of [-1, 1]) rod(V(W.x + s * 2.1, 0.2, -1.05), V(W.x, W.y, -0.95), 0.17, gloss(C.cobalt, 0.3), root)
  rod(V(W.x, W.y, -0.95), V(W.x, W.y, -0.2), 0.14, chrome(), root)
  mesh(rbox(6, 0.34, 2, 0.14), matte(C.cream, 0.55), root, W.x, 0.17, -0.8)

  // жёлоб, по которому приезжает ПВК
  const entry = V(-4.6, 7.05, 0.35)
  const chute = curveOf([V(-6.4, 7.65, 0.2), entry, V(-2.7, 7.55, 0.35), V(W.x - 0.9, W.y + RW + 0.45, 0.35)])
  rails(chute, root, { gap: 0.3, r: 0.035, tie: 0.5 })
  rod(V(-5.4, 0, 0.2), V(-5.4, 7.2, 0.2), 0.08, chrome(), root)
  mesh(drum(0.45, 0.3, 0.1), gloss(C.cobalt), root, -5.4, 0, 0.2)

  // стеллаж для переносчиков водорода и чашка АТФ
  const S = V(5.45, 0, -0.6)
  mesh(rbox(2.5, 0.3, 1.2, 0.12), gloss(C.cobalt, 0.3), root, S.x, 0.55, S.z)
  rod(V(S.x, 0, S.z), V(S.x, 0.5, S.z), 0.18, chrome(), root)
  const slot = (i) => V(S.x - 0.58 + (i % 2) * 1.16, 0.95 + Math.floor(i / 2) * 0.52, S.z)
  const cup = V(3.8, 0, 2.7)
  mesh(drum(0.92, 0.5, 0.2), gloss(C.coral, 0.32), root, cup.x, 0, cup.z)
  mesh(drum(0.82, 0.12, 0.05), matte(C.cream, 0.5), root, cup.x, 0.48, cup.z)
  const cupSlot = (i) => V(cup.x - 0.36 + (i % 3) * 0.36, 0.74 + Math.floor(i / 3) * 0.2, cup.z)

  const made = []
  const carrier = (kind) => {
    const g = new THREE.Group()
    mesh(rbox(1.02, 0.44, 0.52, 0.14), gloss(kind === 'nad' ? C.sage : C.plum, 0.3), g)
    const l = plate(kind === 'nad' ? 'НАД·H' : 'ФАД·H₂', 0.94, 0.3, { color: '#ffffff' })
    l.position.z = 0.265
    g.add(l)
    return g
  }

  // сама молекула
  const mol = new THREE.Group(), oaa = new THREE.Group()
  root.add(mol, oaa)
  const fill = (g, n) => { g.clear(); chain(g, n, { r: 0.19, gap: 0.31, rise: 0.14 }) }
  const home = rim(0, 0.62)
  const wd = word('МАТРИКС', 14, 0.28)
  wd.position.set(0.6, 7.4, -4.6)
  root.add(wd)
  const pops = sparkPool(root, '#ffd25a', 3, 70)

  let k = -1, turn = 0, auto = false, wait = 0, hydrogens = 0, count = { co2: 0, nad: 0, atp: 0 }

  function render(pop) {
    if (!ctx.is('krebs')) return
    ui.html('#kStep', k < 0 ? `<small>${turn ? 'второй оборот' : 'старт'}</small><b>ПВК ждёт у входа в митохондрию</b>` : `<small>${turn ? 'второй оборот' : 'первый оборот'} · шаг ${k + 1} из 9</small><b>${KREBS[k].name}</b>`)
    ui.text('#kCO2', count.co2)
    ui.text('#kH', count.nad)
    ui.text('#kATP', count.atp)
    ui.press('#kAuto', auto)
    if (turn === 2) ui.readout('2 × оборот', 'На одну глюкозу: 6 CO₂ · 8 НАД·H + 2 ФАД·H₂ · 2 АТФ', pop)
    else ui.readout('', k < 0 ? 'Щавелевоуксусная кислота (4C) ждёт наверху' : KREBS[k].eq, false)
  }

  function emit(kind, from, i) {
    const delay = 0.12 * i
    if (kind === 'co2') {
      count.co2++
      const g = co2mol(root, 1.1)
      g.position.copy(from)
      g.visible = false
      const dir = from.x < W.x ? -1 : 1
      tw.add(1.7, (_, t) => { g.visible = true; g.position.set(from.x + dir * t * 1.5 + Math.sin(t * 8) * 0.15, from.y + t * 3.4, from.z + t); g.scale.setScalar(1.1 * (1 - t ** 4)); g.rotation.z = t * 3 }, { delay, done: () => root.remove(g) })
    } else if (kind === 'nad' || kind === 'fad') {
      const n = hydrogens++
      count.nad++
      const g = carrier(kind)
      g.position.copy(from)
      g.scale.setScalar(0.001)
      root.add(g)
      made.push(g)
      tw.add(0.25, (k) => g.scale.setScalar(Math.max(0.001, k)), { delay })
      tw.move(g, slot(n % 10), 1.0, { arc: 1.4, delay: delay + 0.1 })
    } else if (kind === 'atp') {
      const n = count.atp++
      const m = atpCap(root, from.x, from.y, from.z, 1.15)
      made.push(m)
      pops.burst(from, 20, 2.2, 0.6)
      tw.move(m, cupSlot(n), 1.0, { arc: 1.6 })
    } else if (kind === 'h2o') {
      const w = waterMol(root, 0.9)
      const s = from.clone().add(V(-2.2, 0.4, 1.2))
      w.position.copy(s)
      tw.add(0.75, (_, t) => { w.position.lerpVectors(s, from, ease(t)); w.scale.setScalar(0.9 * (1 - t ** 5)) }, { done: () => root.remove(w) })
    }
  }

  function next() {
    if (tw.busy) return
    if (turn === 2) return reset()
    k++
    const step = KREBS[k]
    if (k === 0) {
      fill(mol, 3)
      mol.visible = true
      mol.position.copy(chute.getPointAt(0)).add(V(0, 0.3, 0))
      tw.move(mol, entry.clone().add(V(0, 0.35, 0)), 0.8, {
        done() {
          fill(mol, 2)
          step.out.forEach((o, i) => emit(o, mol.position.clone(), i))
          const coa = atom(root, C.butter, 0.24)
          const s = mol.position.clone().add(V(0, 1.4, 0))
          coa.position.copy(s)
          tw.add(0.7, (_, t) => { coa.position.lerpVectors(s, mol.position, ease(t)); coa.scale.setScalar(1 - t ** 4) }, { done: () => root.remove(coa) })
          render()
        },
      })
    } else if (k === 1) {
      const path = curveOf([mol.position.clone(), V(-2.5, 7.95, 0.5), V(W.x - 1.1, W.y + RW + 0.75, 0.55), home])
      tw.add(1.0, (e) => mol.position.copy(path.getPoint(e)), {
        done() { oaa.visible = false; fill(mol, 6); mol.position.copy(home); pops.burst(home, 22, 2.4, 0.6); render() },
      })
    } else {
      const a = KREBS[k - 1].at ?? 0, b = step.at
      tw.add(0.9, (_, t) => { const e = ease(t); mol.position.copy(rim(a + (b - a) * e, 0.62)) }, {
        done() {
          fill(mol, step.n)
          step.out.forEach((o, i) => emit(o, mol.position.clone(), i))
          const pad = pads[b % 8]
          tw.add(0.5, (t) => pad.scale.setScalar(1 + Math.sin(t * Math.PI) * 0.45))
          if (k === 8) {
            turn++
            mol.visible = false
            fill(oaa, 4)
            oaa.visible = true
            oaa.position.copy(home)
            if (turn < 2) k = -1
            else auto = false
          }
          render(turn === 2)
        },
      })
    }
    render()
  }

  function reset() {
    tw.clear()
    made.splice(0).forEach((m) => root.remove(m))
    k = -1; turn = 0; auto = false; hydrogens = 0
    count = { co2: 0, nad: 0, atp: 0 }
    fill(oaa, 4); oaa.visible = true; oaa.position.copy(home)
    fill(mol, 3); mol.visible = true; mol.position.copy(chute.getPointAt(0)).add(V(0, 0.3, 0))
    render()
  }
  reset()

  const st = {
    root, sun: V(-5, 18, 11), center: V(0, 2, 0),
    pal: { top: '#e6d9f2', bot: '#a68cc6', glow: '#f7f0fc', ao: [0.15, 0.07, 0.26], hemi: '#a38cc0' },
    update(time, dt) {
      tw.update(dt)
      if (auto && !tw.busy) { wait -= dt; if (wait <= 0) { next(); wait = 0.4 } }
      spokes.rotation.z -= dt * (auto || tw.busy ? 0.9 : 0.12)
      if (!tw.busy) { mol.rotation.z = Math.sin(time * 1.6) * 0.1; oaa.rotation.z = Math.sin(time * 1.3) * 0.08 }
      pops.update(dt)
    },
  }
  const P = (v) => () => root.localToWorld(v.clone())
  return {
    id: 'krebs', st, tab: 'Цикл Кребса',
    cam: { t: V(0.1, 4.0, 0), dist: 33, az: 0.14, el: 0.13, range: 4.6 },
    html: `
      <h2>Колесо, которое крутится в митохондрии</h2>
      <p>С кислородом ПВК идёт в <b>митохондрию</b>. От неё отрывается CO₂, а двухуглеродный остаток — <b>ацетил-КоА</b> — входит в <b>цикл Кребса</b>.</p>
      <p class="step" id="kStep"></p>
      <div class="facts three"><div><b id="kCO2">0</b><span>молекул CO₂</span></div><div><b id="kH">0</b><span>переносчиков с водородом</span></div><div><b id="kATP">0</b><span>АТФ</span></div></div>
      <div class="actions"><button class="btn primary" data-act="next">Следующий шаг →</button><button class="btn" id="kAuto" data-act="auto" aria-pressed="false">Крутить сам</button></div>`,
    enter() { reset() },
    act(n) { if (n === 'next') { auto = false; next() } if (n === 'auto') { if (turn === 2) reset(); auto = !auto; wait = 0; render() } },
    space: () => (turn === 2 ? ctx.go('chain') : next()),
    tags: () => [
      { id: 'in', html: 'ПВК приезжает из цитоплазмы', pts: [P(entry.clone().add(V(-0.7, 0.1, 0.3)))], dx: 30, dy: -62, wide: true },
      { id: 'rk', html: 'Водород — в дыхательную цепь', pts: [P(V(S.x + 0.5, 0.7, S.z + 0.62))], dx: 4, dy: 100, wide: true },
      { id: 'cup', cls: 'amber', html: 'АТФ', pts: [P(cup.clone().add(V(-0.6, 0.55, 0.5)))], dx: -90, dy: 30 },
      ...(!tw.busy && k >= 0 && mol.visible ? [{ id: 'mol', html: KREBS[k].name, pts: [() => mol.localToWorld(V(0.45, 0.2, 0))], dx: 130, dy: -40 }] : []),
      ...(oaa.visible && !tw.busy ? [{ id: 'oaa', html: 'щавелевоуксусная · 4C', pts: [() => oaa.localToWorld(V(0.4, 0.25, 0))], dx: 150, dy: -44 }] : []),
    ],
  }
}

// ── протонная плотина (общий зал с § 46) ──
function buildChain(ctx, M) {
  const { ui } = ctx
  const P = M.at
  function render() {
    ui.text('#cATP', M.atp)
    ui.text('#cMV', `${M.mv} мВ`)
    ui.press('#cAuto', M.auto)
    ui.readout(`${M.mv}<small>мВ</small>`, M.open ? 'Порог пройден: протоны идут через АТФ-синтетазу — рождается АТФ' : M.mv < 200 ? 'Электроны качают протоны наружу. Нужно 200 мВ' : 'Напряжение держится')
  }
  return {
    id: 'chain', st: M.station, tab: 'Турбина',
    cam: { t: V(0, 3.45, 0), dist: 34, az: 0.08, el: 0.12, range: 4.4 },
    html: `
      <h2>Протонная плотина</h2>
      <p>Водород с НАД·H₂ отдаёт электроны <b>дыхательной цепи</b>. Они прыгают по белкам внутренней мембраны и по дороге выталкивают <b class="blue">протоны H⁺</b> наружу.</p>
      <p class="note">Накопилось <b>200 мВ</b> — протоны протискиваются обратно через канал <b>АТФ-синтетазы</b>, и она собирает АТФ из АДФ и фосфорной кислоты. Главное условие — целые мембраны.</p>
      <div class="facts"><div><b id="cMV">40 мВ</b><span>разность потенциалов на мембране</span></div><div><b id="cATP">0</b><span>молекул АТФ собрала турбина</span></div></div>
      <div class="actions"><button class="btn primary" data-act="pair">Пара электронов</button><button class="btn" id="cAuto" data-act="auto" aria-pressed="false">Поток без остановки</button></div>`,
    enter() { M.reset(); M.showMini(false) },
    leave(to) { if (to.st !== M.station) M.auto = false },
    act(n) { if (n === 'pair') M.pair(); if (n === 'auto') M.auto = !M.auto },
    space: () => (M.atp >= 6 ? ctx.go('total') : M.pair()),
    tick: render,
    tags: () => [
      { id: 'in', cls: 'blue', html: 'Снаружи: копятся H⁺<small>межмембранное пространство</small>', pts: [P.inter], dx: -10, dy: -78 },
      { id: 'mx', html: 'Матрикс', pts: [P.matrix], dx: -14, dy: 98, wide: true },
      { id: 'v', cls: 'blue', html: 'АТФ-синтетаза', pts: [P.c5], dx: 20, dy: 98 },
      { id: 'o2', cls: 'red', html: 'O₂ забирает электроны<small>получается вода</small>', pts: [P.o2], dx: -170, dy: 40 },
    ],
  }
}

// ── итог: 38 АТФ ──
function buildTotal(ctx) {
  const { ui } = ctx
  const root = new THREE.Group()
  floorShadow(root, '#2a1c52', 0.24)
  const tw = tweens()
  const groups = [
    { x: -4.85, n: 2, cols: 2, color: C.coral, w: 2.0 },
    { x: -2.35, n: 2, cols: 2, color: C.plum, w: 2.0 },
    { x: 2.65, n: 34, cols: 7, color: C.cobalt, w: 6.0 },
  ]
  const caps = []
  for (const g of groups) {
    mesh(rbox(g.w, 0.8, 2.0, 0.24), gloss(g.color, 0.32), root, g.x, 0.4, 0)
    mesh(rbox(g.w - 0.2, 0.16, 1.8, 0.07), matte(C.cream, 0.55), root, g.x, 0.87, 0)
    for (let i = 0; i < g.n; i++) {
      const col = i % g.cols, row = Math.floor(i / g.cols)
      const p = V(g.x + (col - (g.cols - 1) / 2) * 0.72, 1.45 + row * 0.98, 0)
      const m = mesh(CAP_GEO, gold(0.22), root, p.x, p.y, p.z)
      m.rotation.z = Math.PI / 2
      m.scale.setScalar(1.55)
      caps.push({ m, p, g })
    }
  }
  // стойки большой стойки
  for (const s of [-1, 1]) rod(V(2.65 + s * 2.8, 0.9, -0.55), V(2.65 + s * 2.8, 6.1, -0.55), 0.08, chrome(), root)
  for (let r = 0; r < 5; r++) rod(V(-0.15, 1.0 + r * 0.98, -0.45), V(5.45, 1.0 + r * 0.98, -0.45), 0.035, chrome(), root)
  const w38 = word('38', 9.5, 0.34)
  w38.position.set(-3.6, 5.7, -4)
  root.add(w38)
  const pops = sparkPool(root, '#ffd25a', 3, 90)
  let shown = 0, running = false, t = 0

  function render(pop) {
    if (!ctx.is('total')) return
    ui.readout(`${shown}<small>АТФ</small>`, shown >= 38 ? '2 (гликолиз) + 2 (цикл Кребса) + 34 (дыхательная цепь) = 38' : shown > 4 ? 'Дыхательная цепь' : shown > 2 ? 'Цикл Кребса' : 'Гликолиз', pop)
  }
  function drop(i) {
    const c = caps[i]
    c.m.visible = true
    tw.add(0.42, (_, k) => { const e = 1 - (1 - k) ** 2; c.m.position.set(c.p.x, c.p.y + (1 - e) * 3.2, c.p.z); c.m.rotation.y = (1 - e) * 5 }, { done: () => { if (i < 4 || i === 37) pops.burst(c.p, i === 37 ? 40 : 10, 2.4, 0.6) } })
  }
  function run() {
    tw.clear()
    caps.forEach((c) => (c.m.visible = false))
    shown = 0; running = true; t = 0.25
    render()
  }
  const st = {
    root, sun: V(-6, 18, 11), center: V(0, 2, 0),
    pal: { top: '#d9d8f6', bot: '#8f8fcf', glow: '#f2f1ff', ao: [0.1, 0.09, 0.3], hemi: '#9593c6' },
    update(time, dt) {
      tw.update(dt)
      if (running) {
        t -= dt
        if (t <= 0) { drop(shown); shown++; t = shown < 4 ? 0.55 : shown === 4 ? 0.8 : 0.085; if (shown >= 38) running = false; render(shown === 38) }
      }
      pops.update(dt)
    },
  }
  const P = (x, y, z) => () => root.localToWorld(V(x, y, z))
  return {
    id: 'total', st, tab: '38 АТФ',
    cam: { t: V(0, 2.75, 0), dist: 32.5, az: 0.1, el: 0.15 },
    html: `
      <h2>38 молекул АТФ из одной глюкозы</h2>
      <p>Гликолиз и цикл Кребса дают по 2 АТФ, а <b>дыхательная цепь — целых 34</b>.</p>
      <div class="eqs"><span>C₆H₁₂O₆ + 6H₂O → 6CO₂ + 12H₂ + 4 АТФ</span><span>12H₂ + 6O₂ → 12H₂O + 34 АТФ</span><b>C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + 38 АТФ</b></div>
      <p class="note">Это цифры учебника. Современные расчёты дают около 30–32 АТФ.</p>
      <div class="actions"><button class="btn primary" data-act="run">Посчитать заново</button><button class="btn" data-go="eff">А КПД? →</button></div>`,
    enter() { run() },
    act: (n) => n === 'run' && run(),
    space: () => (shown >= 38 ? ctx.go('eff') : run()),
    tags: () => [
      { id: 'g', cls: 'red', html: 'Гликолиз · 2', pts: [P(-4.85, 0.45, 1.02)], dx: -4, dy: 74 },
      { id: 'k', html: 'Цикл Кребса · 2', pts: [P(-2.35, 0.45, 1.02)], dx: 20, dy: 74 },
      { id: 'c', cls: 'blue', html: 'Дыхательная цепь · 34', pts: [P(2.65, 0.45, 1.02)], dx: 0, dy: 74 },
    ],
  }
}

// ── КПД ──
function buildEff(ctx) {
  const { ui } = ctx
  const root = new THREE.Group()
  floorShadow(root, '#2c1b46', 0.24)
  const tw = tweens()
  const bars = [
    { x: -3.9, lo: 12, hi: 15, text: '12–15 %', color: '#a79aa8' },
    { x: 0.1, lo: 35, hi: 35, text: '35 %', color: C.cobalt },
    { x: 4.1, lo: 55, hi: 55, text: '55 %', color: C.coral },
  ]
  const U = 0.1
  const tops = bars.map((b) => {
    mesh(drum(1.55, 0.5, 0.2), matte(C.cream, 0.55), root, b.x, 0, 0)
    const col = mesh(drum(1.05, 1, 0.1), gloss(b.color, 0.32), root, b.x, 0.45, 0)
    const full = mesh(new THREE.CylinderGeometry(1.1, 1.1, 7.4, 56, 1, true), glass('#ffffff', 0.025, 0.36), root, b.x, 4.15, 0)
    full.renderOrder = 3
    mesh(new THREE.TorusGeometry(1.1, 0.05, 10, 80).rotateX(Math.PI / 2), chrome(), root, b.x, 7.86, 0)
    const label = plate(b.text, 1.85, 0.52, { color: '#ffffff' })
    root.add(label)
    const top = new THREE.Group()
    root.add(top)
    if (b.hi !== b.lo) {
      const extra = mesh(new THREE.CylinderGeometry(1.0, 1.0, (b.hi - b.lo) * U, 48), new THREE.MeshPhysicalMaterial({ color: b.color, transparent: true, opacity: 0.45, roughness: 0.3 }), top, 0, ((b.hi - b.lo) * U) / 2, 0)
      extra.castShadow = false
    }
    return { b, col, label, top }
  })
  // шапки колонн: труба с паром, шестерня, митохондрия
  const pipe = new THREE.Group()
  mesh(drum(0.34, 0.85, 0.06), gloss('#6e5f70', 0.35), pipe)
  mesh(new THREE.TorusGeometry(0.36, 0.07, 10, 40).rotateX(Math.PI / 2), gold(), pipe, 0, 0.86)
  root.add(pipe)
  const puffs = Array.from({ length: 5 }, () => mesh(ball(0.3, 24), matte('#ffffff', 0.9), root, 0, 0, 0, false))
  const gear = new THREE.Group()
  mesh(new THREE.TorusGeometry(0.52, 0.2, 14, 40), chrome(), gear)
  for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283; const t = mesh(rbox(0.3, 0.3, 0.34, 0.07), chrome(), gear, Math.cos(a) * 0.76, Math.sin(a) * 0.76); t.rotation.z = a }
  mesh(ball(0.2), gold(), gear)
  root.add(gear)
  const mito = new THREE.Group()
  cristae(1.55, 0.35, gloss('#e9573b', 0.34), mito, -0.14, 0.26, 4).position.z = -0.2
  cutBean(mito, 2.2, 0.66, 0.16)
  root.add(mito)
  let g = 0
  function set(k) {
    g = k
    tops.forEach(({ b, col, label, top }, i) => {
      const h = Math.max(0.2, b.lo * U * k)
      col.scale.y = h
      label.position.set(b.x, 0.45 + Math.max(0.38, h - 0.42), 1.1)
      top.position.set(b.x, 0.45 + h, 0)
    })
  }
  const st = {
    root, sun: V(-6, 18, 11), center: V(0, 2, 0),
    pal: { top: '#ecd9ea', bot: '#b78bb0', glow: '#fbeffa', ao: [0.2, 0.08, 0.2], hemi: '#b48fb0' },
    update(time, dt) {
      tw.update(dt)
      const h = (i) => 0.45 + Math.max(0.2, bars[i].hi * U * g)
      pipe.position.set(bars[0].x, h(0) + 0.1, 0)
      puffs.forEach((p, i) => { const k = (time * 0.35 + i / 5) % 1; p.position.set(bars[0].x + k * 0.6 + Math.sin(k * 9) * 0.15, h(0) + 1.1 + k * 2.4, 0); p.scale.setScalar(Math.sin(k * Math.PI) * 0.9) })
      gear.position.set(bars[1].x, h(1) + 1.0, 0); gear.rotation.z = time * 1.1
      mito.position.set(bars[2].x, h(2) + 0.85 + Math.sin(time * 1.5) * 0.08, 0); mito.rotation.y = Math.sin(time * 0.7) * 0.25
    },
  }
  set(0)
  const P = (i, y) => () => root.localToWorld(V(bars[i].x, y, 1.15))
  return {
    id: 'eff', st, tab: 'КПД',
    cam: { t: V(0.1, 4.05, 0), dist: 34, az: 0.1, el: 0.12 },
    html: `
      <h2>Клетка — отличный двигатель</h2>
      <p>Больше половины энергии, которая выделяется на кислородном этапе, клетка запасает в АТФ. Остальное — тепло, им мы и греемся.</p>
      <div class="facts"><div><b>2600</b><span>кДж/моль освобождает кислородный этап</span></div><div><b>55 / 45</b><span>% — в АТФ и в тепло</span></div></div>
      <p class="note">При тяжёлой нагрузке кислорода не хватает, копится молочная кислота и мы начинаем часто дышать. Кислород вернулся — наступает «второе дыхание». Гепарду после рывка нужен долгий отдых.</p>`,
    enter() { tw.clear(); set(0); tw.add(1.6, set, { delay: 0.7 }); ui.readout('', 'Какая часть энергии топлива идёт в дело') },
    tags: () => [
      { id: 's', html: 'Паровая машина', pts: [P(0, 0.24)], dx: 0, dy: 62 },
      { id: 'e', cls: 'blue', html: 'Двигатель автомобиля', pts: [P(1, 0.24)], dx: 0, dy: 62 },
      { id: 'c', cls: 'red', html: 'Клетка', pts: [P(2, 0.24)], dx: 0, dy: 62 },
    ],
  }
}

export default function s42(ctx, membrane) {
  return { id: 'p42', nav: '42', short: 'кислород', num: '§ 42 · кислородный этап', title: '§ 42. Аэробный этап', views: [buildKrebs(ctx), buildChain(ctx, membrane), buildTotal(ctx), buildEff(ctx)] }
}
