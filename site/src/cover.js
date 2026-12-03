// Обложка: вся машина. Глюкоза падает в чашу, катится по десяти ступеням, делится пополам и уходит в митохондрию.
import * as THREE from 'three'
import { C, gloss, matte, chrome, gold, glass, mesh, rbox, ball, drum, rod, tube, rails, rollTable, curveOf, V, rng, easeOut, floorShadow } from './kit.js'

const BALL = 0.235
const LIFT = 0.215
const PERIOD = 3.9
const GAP = 0.24

// сечение «боба» в точке t: центр по высоте и радиус
function beanAt(t, R, bend) {
  const k = 2 * t - 1
  const r = R * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(k), 2.7)), 0.52) * (1 - 0.07 * Math.cos(k * Math.PI * 0.5) ** 6)
  return { k, r, y: bend * (k * k - 0.35) }
}

export function beanGeometry(len, R, bend = 0.25, a0 = 0, arc = Math.PI * 2, M = 72, N = 64) {
  const pos = [], idx = []
  const full = arc > Math.PI * 1.999
  const cols = full ? M : M + 1
  for (let i = 0; i <= N; i++) {
    const { k, r, y } = beanAt((1 - Math.cos(Math.PI * i / N)) / 2, R, bend)
    for (let j = 0; j < cols; j++) {
      const a = a0 + j / M * arc
      pos.push(k * len / 2, y + Math.cos(a) * r, Math.sin(a) * r)
    }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {
    const a = i * cols + j, b = i * cols + (j + 1) % cols, c = a + cols, d = b + cols
    idx.push(a, b, c, b, d, c)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

const outline = (len, R, bend, n = 90) => {
  const top = [], bottom = []
  for (let i = 0; i <= n; i++) {
    const { k, r, y } = beanAt((1 - Math.cos(Math.PI * i / n)) / 2, R, bend)
    top.push(V(k * len / 2, y + r, 0))
    bottom.push(V(k * len / 2, y - r, 0))
  }
  return top.concat(bottom.reverse().slice(1, -1))
}

// Митохондрия в разрезе: задняя половина — две оболочки, спереди открыто.
export function cutBean(parent, len, R, bend) {
  const half = [Math.PI, Math.PI]
  const shell = new THREE.MeshPhysicalMaterial({ color: '#ee7450', roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1, side: THREE.DoubleSide })
  const matrix = new THREE.MeshStandardMaterial({ color: '#ffd9ae', roughness: 0.75, side: THREE.DoubleSide, envMapIntensity: 0.5 })
  mesh(beanGeometry(len, R, bend, ...half), shell, parent)
  mesh(beanGeometry(len * 0.91, R * 0.85, bend, ...half), matrix, parent)
  const outer = outline(len, R, bend), inner = outline(len * 0.91, R * 0.85, bend)
  const face = new THREE.Shape(outer.map((p) => new THREE.Vector2(p.x, p.y)))
  face.holes.push(new THREE.Path(inner.map((p) => new THREE.Vector2(p.x, p.y)).reverse()))
  mesh(new THREE.ShapeGeometry(face, 1), gloss('#ffb58c', 0.4), parent, 0, 0, 0.002)
  for (const [pts, r, m] of [[outer, 0.075, gloss('#ee7450', 0.3)], [inner, 0.05, gloss(C.cream, 0.4)]]) {
    mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true, 'centripetal'), 300, r, 12, true), m, parent)
  }
}

export function cristae(len, depth, mat, parent, y = -0.45, amp = 0.62, waves = 5) {
  const pts = [V(-len / 2, y - amp, 0)]
  for (let i = 0; i < waves; i++) {
    const x0 = -len / 2 + len * (i + 0.25) / waves, x1 = -len / 2 + len * (i + 0.75) / waves
    const h = amp * (0.7 + 0.5 * Math.sin(Math.PI * (i + 0.5) / waves))
    pts.push(V(x0, y - amp, 0), V((x0 + x1) / 2 - 0.1, y + h * 0.35, 0), V((x0 + x1) / 2 + 0.1, y + h * 0.35, 0), V(x1, y - amp, 0))
  }
  pts.push(V(len / 2, y - amp, 0))
  const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'centripetal'), 260, 0.085, 14, false)
  g.scale(1, 1, depth / 0.17)
  return mesh(g, mat, parent)
}

export function synthase(parent, x, y, z, s = 1) {
  const g = new THREE.Group()
  g.position.set(x, y, z)
  g.scale.setScalar(s)
  parent.add(g)
  mesh(drum(0.2, 0.22, 0.07), gloss(C.plum), g, 0, -0.06)
  mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.5, 16), chrome(), g, 0, 0.38)
  const head = new THREE.Group()
  head.position.y = 0.72
  g.add(head)
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * Math.PI * 2
    const m = mesh(ball(0.17, 24), gloss(i % 2 ? C.cobalt : C.sky), head, Math.cos(a) * 0.2, 0, Math.sin(a) * 0.2)
    m.scale.y = 1.3
  }
  mesh(ball(0.1, 16), gold(), head, 0, 0.24)
  return head
}

export function co2() {
  const g = new THREE.Group()
  mesh(ball(0.17, 24), gloss(C.ink, 0.18), g)
  mesh(ball(0.12, 20), gloss(C.red), g, 0.22)
  mesh(ball(0.12, 20), gloss(C.red), g, -0.22)
  return g
}

export function buildCover() {
  const root = new THREE.Group()
  floorShadow(root, '#6e2036', 0.27)
  const R = rng(5)

  // ── колонна с чашей ──
  const P1 = V(-6.05, 0, -1.9)
  mesh(drum(0.95, 6.95, 0.2), gloss(C.cobalt, 0.3), root, P1.x, 0, P1.z)
  mesh(drum(1.12, 0.34, 0.12), matte(C.cream, 0.6), root, P1.x, 0, P1.z)
  mesh(drum(1.05, 0.2, 0.08), matte(C.cream, 0.6), root, P1.x, 6.9, P1.z)
  for (const y of [5.7, 5.95]) mesh(new THREE.TorusGeometry(0.95, 0.045, 10, 96).rotateX(Math.PI / 2), gold(), root, P1.x, y, P1.z)
  const bowlPts = [[0.34, 0], [0.62, 0.07], [0.98, 0.34], [1.2, 0.72], [1.3, 1.18]].map(([x, y]) => new THREE.Vector2(x, y))
  const bowl = mesh(new THREE.LatheGeometry(bowlPts, 64), glass('#fff6f0', 0.09, 0.75), root, P1.x, 7.08, P1.z)
  bowl.renderOrder = 3
  mesh(new THREE.TorusGeometry(1.3, 0.05, 12, 96).rotateX(Math.PI / 2), chrome(), root, P1.x, 8.26, P1.z)
  mesh(drum(0.45, 0.16, 0.06), chrome(), root, P1.x, 7.08, P1.z)

  // ── колонна гликолиза и рельсы ──
  const cx = -1.9, cz = 0.2, RS = 1.78, y0 = 6.85, y1 = 3.72
  const pts = [V(-5.3, 7.52, -1.68), V(-4.7, 7.34, -1.6), V(-3.95, 7.1, -1.08)]
  const SN = 54
  for (let i = 0; i <= SN; i++) {
    const a = Math.PI - (i / SN) * 4.5 * Math.PI
    pts.push(V(cx + Math.cos(a) * RS, y0 + (y1 - y0) * (i / SN), cz + Math.sin(a) * RS))
  }
  pts.push(V(-0.75, 3.6, 1.99), V(0.75, 3.45, 1.86))
  const main = curveOf(pts)
  const split = pts[pts.length - 1]
  const brA = curveOf([split, V(1.62, 3.3, 1.38), V(2.2, 3.14, 0.62), V(3.0, 3.0, 0.38), V(3.95, 2.9, 0.4)])
  const brB = curveOf([split, V(1.72, 3.2, 2.34), V(2.55, 2.8, 2.28), V(3.3, 2.42, 1.55), V(4.05, 2.28, 0.95)])
  rails(main, root)
  rails(brA, root)
  rails(brB, root)

  mesh(drum(1.15, 6.35, 0.3), gloss(C.coral, 0.36), root, cx, 0, cz)
  mesh(drum(1.34, 0.4, 0.14), matte(C.cream, 0.6), root, cx, 0, cz)
  const dome = mesh(ball(0.72), gloss(C.butter), root, cx, 6.35, cz)
  dome.scale.y = 0.7
  mesh(ball(0.2), chrome(), root, cx, 7.0, cz)
  for (const y of [1.25, 1.5, 1.75]) mesh(new THREE.TorusGeometry(1.15, 0.05, 10, 96).rotateX(Math.PI / 2), matte(C.cream, 0.5), root, cx, y, cz)
  // стойки спирали
  for (let i = 1; i < 20; i++) {
    const u = i / 20
    const a = Math.PI - u * 4.5 * Math.PI
    const y = y0 + (y1 - y0) * u - 0.2
    rod(V(cx + Math.cos(a) * 1.1, y - 0.12, cz + Math.sin(a) * 1.1), V(cx + Math.cos(a) * RS, y + 0.14, cz + Math.sin(a) * RS), 0.04, chrome(), root)
  }
  // десять реакций — десять золотых отметок на спирали
  const marks = []
  for (let i = 0; i < 10; i++) {
    const u = (i + 0.6) / 10
    const a = Math.PI - u * 4.5 * Math.PI
    const y = y0 + (y1 - y0) * u
    const p = V(cx + Math.cos(a) * (RS + 0.42), y - 0.02, cz + Math.sin(a) * (RS + 0.42))
    rod(V(cx + Math.cos(a) * (RS + 0.18), y - 0.02, cz + Math.sin(a) * (RS + 0.18)), p, 0.028, chrome(), root)
    const m = mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.09, 32).rotateX(Math.PI / 2), gold(), root, p.x, p.y, p.z)
    m.rotation.y = Math.atan2(Math.cos(a), Math.sin(a))
    marks.push(m)
  }
  // развилка
  rod(V(split.x, 0, split.z), V(split.x, split.y - 0.16, split.z), 0.09, chrome(), root)
  mesh(drum(0.42, 0.2, 0.08), gloss(C.cobalt), root, split.x, 0, split.z)
  const wedge = mesh(new THREE.OctahedronGeometry(0.22, 0), gloss(C.cobalt), root, split.x + 0.12, split.y - 0.14, split.z)
  wedge.scale.set(1.4, 0.7, 1.4)
  rod(V(2.2, 0, 0.62), V(2.2, 2.9, 0.62), 0.05, chrome(), root)
  rod(V(2.55, 0, 2.28), V(2.55, 2.56, 2.28), 0.05, chrome(), root)
  rod(V(-4.55, 0, -1.55), V(-4.55, 7.1, -1.55), 0.05, chrome(), root)

  // ── митохондрия ──
  const mito = new THREE.Group()
  mito.position.set(5.55, 2.84, 0)
  root.add(mito)
  mesh(rbox(5.3, 0.95, 3.3, 0.34), gloss(C.sage, 0.34), root, 5.55, 0.48, 0)
  mesh(rbox(5.7, 0.22, 3.7, 0.1), matte(C.cream, 0.6), root, 5.55, 0.11, 0)
  const cradle = new THREE.TorusGeometry(1.76, 0.085, 12, 64, Math.PI * 0.8).rotateZ(-Math.PI * 0.9).rotateY(Math.PI / 2)
  mesh(cradle, chrome(), mito, -1.85, 0.0)
  mesh(cradle, chrome(), mito, 1.85, 0.0)
  cutBean(mito, 5.95, 1.72, 0.34)
  cristae(4.05, 0.85, gloss('#e9573b', 0.34), mito, -0.55, 0.55, 5).position.z = -0.42
  const wheel = new THREE.Group()
  wheel.position.set(-1.05, 0.14, 0.82)
  mito.add(wheel)
  mesh(new THREE.TorusGeometry(0.86, 0.065, 14, 90), chrome(), wheel)
  mesh(new THREE.TorusGeometry(0.22, 0.07, 12, 40), gold(), wheel)
  const cups = [C.butter, C.cobalt, C.coral, C.sage]
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2
    const p = V(Math.cos(a) * 0.86, Math.sin(a) * 0.86, 0)
    rod(V(Math.cos(a) * 0.22, Math.sin(a) * 0.22, 0), p, 0.028, chrome(), wheel)
    mesh(ball(0.175, 28), gloss(cups[i % 4]), wheel, p.x, p.y, p.z)
  }
  rod(V(-1.05, -1.2, 0.72), V(-1.05, 0.14, 0.72), 0.06, chrome(), mito)
  const heads = [synthase(mito, 0.45, -1.2, 0.85, 0.95), synthase(mito, 1.35, -1.12, 0.65, 1.1), synthase(mito, 2.12, -0.85, 0.55, 0.78)]
  mesh(beanGeometry(5.95, 1.72, 0.34, 0, Math.PI), glass('#ffe0d2', 0.0, 0.26), mito).renderOrder = 5
  for (const [x, y, z] of [[-2.92, 0.16, 0.4], [-2.55, -0.55, 0.98]]) {
    const ring = mesh(new THREE.TorusGeometry(0.3, 0.06, 12, 40).rotateY(Math.PI / 2), chrome(), mito, x, y, z)
    ring.rotation.y = -0.2
  }
  const pipe = V(6.65, 0, -0.1)
  mesh(drum(0.24, 0.95, 0.04), chrome(), root, pipe.x, 4.35, pipe.z)
  mesh(new THREE.TorusGeometry(0.26, 0.06, 12, 40).rotateX(Math.PI / 2), gloss(C.coral), root, pipe.x, 5.3, pipe.z)

  // ── лоток с АТФ ──
  const tray = V(2.55, 0, 4.35)
  mesh(drum(1.45, 0.72, 0.24), gloss(C.cobalt, 0.3), root, tray.x, 0, tray.z)
  const dish = [[0, 0], [1.3, 0], [1.56, 0.2], [1.62, 0.36], [1.52, 0.38], [1.4, 0.2], [0, 0.14]].map(([x, y]) => new THREE.Vector2(x, y))
  mesh(new THREE.LatheGeometry(dish, 80), matte(C.cream, 0.45), root, tray.x, 0.72, tray.z)
  const chute = curveOf([V(4.55, 1.55, 1.35), V(3.95, 1.62, 2.55), V(3.15, 1.55, 3.55), V(2.82, 1.42, 4.0)])
  rails(chute, root, { gap: 0.3, r: 0.035, tie: 0.42 })

  const capGeo = new THREE.CapsuleGeometry(0.115, 0.22, 8, 18).rotateZ(Math.PI / 2)
  const PILE = 96
  const pile = new THREE.InstancedMesh(capGeo, gold(0.22), PILE)
  pile.castShadow = pile.receiveShadow = true
  root.add(pile)
  const dummy = new THREE.Object3D()
  const spots = []
  for (let i = 0; i < PILE; i++) {
    const layer = i < 46 ? 0 : i < 76 ? 1 : 2
    const rad = Math.sqrt(R()) * [1.18, 0.85, 0.5][layer], a = R() * 6.283
    spots.push({ p: V(tray.x + Math.cos(a) * rad, 0.98 + layer * 0.19 + R() * 0.05, tray.z + Math.sin(a) * rad), r: [R() * 0.5 - 0.25, R() * 6.283, R() * 0.5 - 0.25] })
    dummy.position.copy(spots[i].p)
    dummy.rotation.set(...spots[i].r)
    dummy.updateMatrix()
    pile.setMatrixAt(i, dummy.matrix)
  }
  let pileCount = 38
  pile.count = pileCount

  // ── декорации ──
  mesh(new THREE.TorusGeometry(3.75, 0.3, 28, 110, Math.PI), gloss(C.sage, 0.36), root, 4.9, 0.1, -4.1).rotation.y = -0.12
  mesh(new THREE.TorusGeometry(3.0, 0.14, 20, 110, Math.PI), matte(C.cream, 0.55), root, 4.9, 0.1, -4.1).rotation.y = -0.12
  mesh(drum(0.62, 0.9, 0.16), matte(C.cream, 0.6), root, -4.55, 0, 3.75)
  mesh(ball(0.72), gloss(C.butter), root, -4.55, 1.6, 3.75)
  mesh(ball(0.5), chrome(), root, -6.75, 0.5, 2.5)
  mesh(ball(0.27), gloss(C.cobalt), root, -5.7, 0.27, 3.6)
  for (let i = 0; i < 3; i++) mesh(rbox(0.6, 0.45 * (i + 1), 1.1, 0.1), gloss(C.cream, 0.45), root, 6.95 + i * 0.62, 0.225 * (i + 1), 3.35)
  mesh(ball(0.28), chrome(), root, 8.19, 1.63, 3.35)
  mesh(ball(0.2), gloss(C.butter), root, 0.1, 0.2, 5.55)

  // ── глюкоза ──
  const carbon = gloss(C.ink, 0.16)
  const ballGeo = ball(BALL, 36)
  const linkGeo = new THREE.CylinderGeometry(0.055, 0.055, 1, 12)
  const HOVER = V(P1.x, 9.45, P1.z)
  const waiting = new THREE.Group()
  waiting.position.copy(HOVER)
  root.add(waiting)
  const hex = Array.from({ length: 6 }, (_, i) => { const a = i / 6 * Math.PI * 2 + Math.PI / 6; return V(Math.cos(a) * 0.56, Math.sin(a) * 0.56, 0) })
  hex.forEach((p, i) => { mesh(ballGeo, carbon, waiting, p.x, p.y, 0); rod(p, hex[(i + 1) % 6], 0.055, chrome(), waiting) })

  const tMain = rollTable(main, { v0: 2.1, g: 2.1 })
  const tA = rollTable(brA, { v0: 2.4, g: 2 })
  const tB = rollTable(brB, { v0: 2.4, g: 2 })
  const trains = Array.from({ length: 6 }, () => {
    const g = new THREE.Group()
    g.visible = false
    root.add(g)
    const balls = Array.from({ length: 6 }, () => mesh(ballGeo, carbon, g))
    const links = Array.from({ length: 5 }, () => mesh(linkGeo, chrome(), g))
    return { g, balls, links, born: -1e9, done: 0 }
  })
  const bubbles = Array.from({ length: 30 }, () => { const m = co2(); m.visible = false; root.add(m); return { m, born: -1e9, phase: R() * 6 } })
  const fliers = Array.from({ length: 24 }, () => { const m = mesh(capGeo, gold(0.22), root); m.visible = false; return { m, born: -1e9 } })
  let bi = 0, fi = 0, next = 0.0, ti = 0

  const UP = new THREE.Vector3(0, 1, 0)
  const tmp = new THREE.Vector3()
  const onTrack = (curve, u, out) => { curve.getPointAt(u, out); out.y += LIFT; return out }

  function spawn(now) {
    const tr = trains[ti++ % trains.length]
    tr.born = now
    tr.done = 0
    tr.g.visible = true
    next = now + PERIOD
  }

  function update(t) {
    if (t >= next) spawn(t)
    const k = Math.min(1, Math.max(0, (t - (next - PERIOD) - 0.9) / 0.8))
    waiting.scale.setScalar(Math.max(0.001, easeOut(k)))
    waiting.position.y = HOVER.y + Math.sin(t * 1.7) * 0.09
    waiting.rotation.y = Math.sin(t * 0.7) * 0.55
    waiting.rotation.z = t * 0.5

    for (const tr of trains) {
      if (!tr.g.visible) continue
      const age = t - tr.born
      let alive = 0
      tr.balls.forEach((b, i) => {
        const tau = age - 0.55 - i * GAP
        const a = i < 3
        const branch = a ? brA : brB, table = a ? tA : tB
        let s = 1
        if (tau <= 0) {
          // падение из кольца в начало жёлоба
          const f = Math.min(1, Math.max(0, age / (0.55 + i * GAP)))
          const from = tmp.copy(hex[i]).add(HOVER)
          onTrack(main, 0, b.position)
          b.position.lerpVectors(from, b.position.clone(), f * f)
        } else if (tau < tMain.total) {
          onTrack(main, tMain.at(tau), b.position)
        } else {
          const tb = tau - tMain.total
          onTrack(branch, table.at(tb), b.position)
          s = Math.max(0, 1 - Math.max(0, tb - table.total + 0.25) / 0.25)
          if (s <= 0 && !(tr.done & (1 << i))) {
            tr.done |= 1 << i
            const bub = bubbles[bi++ % bubbles.length]
            bub.born = t + 0.5
            const f = fliers[fi++ % fliers.length]
            f.born = t + 0.35
          }
        }
        b.scale.setScalar(s)
        b.visible = s > 0.01
        if (b.visible) alive++
      })
      tr.links.forEach((l, i) => {
        const p = tr.balls[i], q = tr.balls[i + 1]
        tmp.subVectors(q.position, p.position)
        const d = tmp.length()
        l.visible = i !== 2 || age - 0.55 - 3 * GAP < tMain.total
        l.visible &&= p.visible && q.visible && d < 1.15
        if (!l.visible) return
        l.position.copy(p.position).addScaledVector(tmp, 0.5)
        l.quaternion.setFromUnitVectors(UP, tmp.divideScalar(d))
        l.scale.set(1, d, 1)
      })
      if (!alive) tr.g.visible = false
    }

    for (const b of bubbles) {
      const a = (t - b.born) / 3.4
      b.m.visible = a > 0 && a < 1
      if (!b.m.visible) continue
      b.m.position.set(pipe.x + Math.sin(a * 5 + b.phase) * 0.55 * a, 5.35 + a * 4.4, pipe.z + Math.cos(a * 4 + b.phase) * 0.4 * a)
      b.m.rotation.set(a * 2 + b.phase, a * 3, b.phase)
      b.m.scale.setScalar(Math.min(1, a * 7) * Math.min(1, (1 - a) * 3.5))
    }
    for (const f of fliers) {
      const a = (t - f.born) / 1.45
      f.m.visible = a > 0 && a < 1
      if (a >= 1 && f.born > 0) { pileCount = pileCount >= PILE ? 38 : pileCount + 1; pile.count = pileCount; f.born = -1e9 }
      if (!f.m.visible) continue
      if (a < 0.7) { chute.getPointAt(a / 0.7, f.m.position); f.m.position.y += 0.15; const tg = chute.getTangentAt(a / 0.7); f.m.rotation.set(0, Math.atan2(-tg.z, tg.x), 0) }
      else {
        const q = (a - 0.7) / 0.3
        const end = spots[Math.min(PILE - 1, pileCount)].p
        chute.getPointAt(1, f.m.position)
        f.m.position.lerp(end, q)
        f.m.position.y += Math.sin(q * Math.PI) * 0.5
        f.m.rotation.z = q * 6
      }
    }
    wheel.rotation.z = -t * 0.75
    heads.forEach((h, i) => { h.rotation.y = t * (3.4 + i * 0.5) })
    marks.forEach((m, i) => { m.scale.setScalar(1 + 0.22 * Math.max(0, Math.sin(t * 3 - i * 0.62)) ** 8) })
  }

  // чтобы при открытии машина уже работала
  function warm(from) {
    for (let t = -14; t <= from; t += 1 / 30) update(t)
  }

  return { root, update, warm, drop: (t) => spawn(t), watch: (t) => { const tr = trains[(ti - 1 + trains.length) % trains.length]; return tr.balls[0].position } }
}
