// §40. Крупная АТФ: аденин, рибоза, три фосфата. Гидролиз рвёт «пружину», зарядка возвращает её.
import * as THREE from 'three'
import { C, gloss, matte, chrome, gold, light, mesh, ball, drum, rod, tube, curveOf, letterMat, canvasTex, floorShadow, plinth, V, rng, ease, easeOut, smooth } from './kit.js'

const Y = 3.9

function slab(points, depth, mat, parent) {
  const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)))
  const bevel = 0.14
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 8 })
  g.translate(0, 0, -depth / 2)
  return mesh(g, mat, parent)
}

function spring() {
  const pts = []
  const turns = 5, N = 220
  for (let i = 0; i <= N; i++) {
    const s = i / N
    const grow = smooth(0, 0.1, s) * smooth(1, 0.9, s)
    const a = s * turns * Math.PI * 2
    pts.push(V(s, Math.cos(a) * 0.25 * grow, Math.sin(a) * 0.25 * grow))
  }
  const mat = new THREE.MeshStandardMaterial({ color: '#ffb13d', metalness: 1, roughness: 0.22, emissive: '#ff6a00', emissiveIntensity: 0.3 })
  const m = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 320, 0.068, 12, false), mat, null)
  return { m, mat }
}

const oxygen = (parent, x, y, z, r = 0.27) => mesh(ball(r), gloss(C.red, 0.24), parent, x, y, z)
const hydrogen = (parent, x, y, z, r = 0.15) => mesh(ball(r, 24), gloss(C.white, 0.3), parent, x, y, z)

function phosphate(pMat, terminal) {
  const g = new THREE.Group()
  mesh(ball(0.66, 64), pMat, g)
  // =O сверху (двойная связь), OH снизу
  for (const dx of [-0.075, 0.075]) rod(V(dx, 0.5, 0), V(dx, 1.12, 0), 0.04, chrome(), g)
  oxygen(g, 0, 1.28, 0)
  rod(V(0, -0.5, 0), V(0, -1.1, 0), 0.055, chrome(), g)
  oxygen(g, 0, -1.2, 0, 0.25)
  hydrogen(g, 0.27, -1.4, 0.06)
  const end = new THREE.Group()
  rod(V(0.55, 0, 0), V(1.0, 0, 0), 0.055, chrome(), end)
  oxygen(end, 1.12, 0, 0, 0.25)
  hydrogen(end, 1.38, 0.2, 0.06)
  end.visible = terminal
  g.add(end)
  // OH, которую отщеплённый фосфат получает от воды
  const left = new THREE.Group()
  rod(V(-0.55, 0, 0), V(-1.0, 0, 0), 0.055, chrome(), left)
  oxygen(left, -1.12, 0, 0, 0.25)
  hydrogen(left, -1.38, 0.2, 0.06)
  left.visible = false
  g.add(left)
  return { g, end, left }
}

function water() {
  const g = new THREE.Group()
  const o = oxygen(g, 0, 0, 0, 0.3)
  const h1 = hydrogen(g, -0.33, 0.24, 0, 0.18)
  const h2 = hydrogen(g, 0.33, 0.24, 0, 0.18)
  return { g, o, h1, h2 }
}

function word(text) {
  const map = canvasTex(2048, 640, (g, w, h) => {
    g.fillStyle = '#ffffff'
    g.font = `800 ${h * 0.74}px 'Unbounded Variable', sans-serif`
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText(text, w / 2, h * 0.53)
  })
  const m = new THREE.Mesh(new THREE.PlaneGeometry(15.4, 4.82), new THREE.MeshBasicMaterial({ map, transparent: true, opacity: 0, depthWrite: false }))
  m.renderOrder = -1
  return m
}

export function buildATP() {
  const root = new THREE.Group()
  floorShadow(root, '#12382a', 0.24)
  const R = rng(21)

  mesh(drum(7.4, 0.34, 0.16, 128), plinth(), root, 0.35, 0, -0.8)
  mesh(new THREE.TorusGeometry(6.6, 0.035, 8, 200).rotateX(Math.PI / 2), gold(0.3), root, 0.35, 0.35, -0.8)
  mesh(ball(0.5), chrome(), root, -5.1, 0.82, 2.4)
  mesh(ball(0.24), gloss(C.butter), root, -4.15, 0.56, 3.35)

  mesh(new THREE.TorusGeometry(0.85, 0.2, 24, 80, Math.PI), gloss(C.coral, 0.4), root, 6.2, 0.34, -3.5)

  const words = ['АМФ', 'АДФ', 'АТФ'].map((t) => { const w = word(t); w.position.set(-0.4, 6.15, -6.5); root.add(w); return w })

  const mol = new THREE.Group()
  mol.position.set(0.15, Y, 0)
  root.add(mol)

  // аденин — два сросшихся кольца
  const adenine = new THREE.Group()
  adenine.position.set(-5.42, 0, 0)
  mol.add(adenine)
  slab([[0.273, 0.49], [-0.55, 0.97], [-1.39, 0.49], [-1.39, -0.49], [-0.55, -0.97], [0.273, -0.49], [1.2, -0.8], [1.77, 0], [1.2, 0.8]], 0.55, gloss(C.cobalt, 0.26), adenine)
  const nMat = letterMat('N', C.sky, '#14205e', 0.34)
  for (const [x, y] of [[-1.39, 0.49], [-0.55, -0.97], [1.2, 0.8], [1.2, -0.8]]) mesh(ball(0.27), nMat, adenine, x, y, 0.1)
  mesh(ball(0.2), nMat, adenine, 1.74, 0, 0.1)
  rod(V(-0.55, 0.9, 0), V(-0.55, 1.55, 0), 0.055, chrome(), adenine)
  mesh(ball(0.28), nMat, adenine, -0.55, 1.68, 0)
  hydrogen(adenine, -0.9, 1.9, 0)
  hydrogen(adenine, -0.2, 1.9, 0)
  // рибоза — пятиугольник
  const ribose = new THREE.Group()
  ribose.position.set(-2.42, -0.3, 0)
  mol.add(ribose)
  const pent = Array.from({ length: 5 }, (_, i) => { const a = Math.PI / 2 + i / 5 * Math.PI * 2; return [Math.cos(a) * 1.0, Math.sin(a) * 1.0] })
  slab(pent, 0.55, gloss(C.red, 0.28), ribose)
  mesh(ball(0.32), letterMat('O', '#f4ece4', '#a2271f', 0.34), ribose, 0, 0.98, 0.06)
  for (const [i, dir] of [[2, -1], [3, 1]]) {
    const [x, y] = pent[i]
    rod(V(x * 0.9, y * 0.9, 0), V(x + dir * 0.12, y - 0.62, 0), 0.05, chrome(), ribose)
    oxygen(ribose, x + dir * 0.12, y - 0.74, 0, 0.21)
    hydrogen(ribose, x + dir * 0.36, y - 0.9, 0.04, 0.13)
  }

  // фосфаты
  const pMat = letterMat('P', C.butter, '#5a3500', 0.4)
  const HOME = [0, 2.75, 5.45]
  const P = HOME.map((x, i) => { const p = phosphate(pMat, i === 2); p.g.position.x = x; mol.add(p.g); return p })
  rod(V(-3.7, 0, 0), V(-3.32, 0, 0), 0.075, chrome(), mol)
  rod(V(-1.5, 0, 0), V(-0.55, 0, 0), 0.075, chrome(), mol)
  oxygen(mol, -1.08, 0, 0)
  const bridgeB = new THREE.Group(); mol.add(bridgeB)
  rod(V(0.55, 0, 0), V(1.0, 0, 0), 0.075, chrome(), bridgeB)
  oxygen(bridgeB, 1.1, 0, 0)
  const bridgeC = new THREE.Group(); P[1].g.add(bridgeC)
  rod(V(0.55, 0, 0), V(1.0, 0, 0), 0.075, chrome(), bridgeC)
  oxygen(bridgeC, 1.1, 0, 0)
  const springs = [spring(), spring()]
  springs.forEach((s) => mol.add(s.m))

  // водород, который после разрыва остаётся на кислороде
  const caps = [new THREE.Group(), new THREE.Group()]
  hydrogen(caps[0], 1.36, 0.22, 0.06)
  hydrogen(caps[1], 1.36, 0.22, 0.06)
  mol.add(caps[0]); P[1].g.add(caps[1])

  // свободные куски: куда улетает фосфат (в координатах молекулы)
  const FREE = [null, { p: V(3.35, -2.05, 1.5), r: V(0.25, -0.35, -0.12) }, { p: V(5.75, 2.35, 0.2), r: V(-0.2, -0.45, 0.28) }]
  const waters = [null, water(), water()]
  waters.forEach((w) => { if (w) { w.g.visible = false; mol.add(w.g) } })

  // искры и кольцо разрыва
  const N = 220
  const sparks = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 10, 8), light('#ffc04a', 3.4), N)
  sparks.frustumCulled = false
  mol.add(sparks)
  const sp = Array.from({ length: N }, () => ({ p: V(0, 0, 0), v: V(0, 0, 0), life: 0, max: 1, to: null }))
  const dummy = new THREE.Object3D()
  let si = 0
  function burst(at, n, inward = false) {
    for (let i = 0; i < n; i++) {
      const s = sp[si++ % N]
      const a = R() * 6.283, z = R() * 2 - 1, q = Math.sqrt(1 - z * z)
      const dir = V(q * Math.cos(a), q * Math.sin(a), z * 0.6)
      s.max = s.life = 0.6 + R() * 0.9
      if (inward) { s.to = at.clone(); s.p.copy(at).addScaledVector(dir, 2 + R() * 1.8); s.v.copy(s.p) }
      else { s.to = null; s.p.copy(at); s.v.copy(dir).multiplyScalar(2 + R() * 5) }
    }
  }
  const rings = [0, 1].map(() => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.025, 8, 128), light('#ffd27a', 2.6).clone())
    m.material.transparent = true
    m.material.depthWrite = false
    m.visible = false
    mol.add(m)
    return { m, t: 1 }
  })
  let ri = 0
  const ringAt = (p) => { const r = rings[ri++ % 2]; r.m.position.copy(p); r.t = 0; r.m.visible = true }

  // состояние
  let state = 3
  let anim = null
  let flash = 0
  const off = [0, 0, 0] // 0 — на месте, 1 — отщеплён
  const stretch = [0, 0]
  const wordAlpha = [0, 0, 1]

  const breakPoint = (i) => V((i === 2 ? 4.35 : 1.62), 0, 0)

  function start(kind, onEvent) {
    if (anim) return false
    if (kind === 'break' && state === 1) return false
    if (kind === 'charge' && state === 3) return false
    const i = kind === 'break' ? state - 1 : state
    anim = { kind, i, t: 0, fired: false, onEvent }
    return true
  }

  function step(dt) {
    if (!anim) return
    anim.t += dt
    const { kind, i, t } = anim
    const w = waters[i]
    if (kind === 'break') {
      const bp = breakPoint(i)
      if (t < 0.95) {
        const k = easeOut(t / 0.95)
        w.g.visible = true
        w.g.position.set(bp.x + (1 - k) * 1.3, 0.38 + (1 - k) * 4.2, (1 - k) * 2.2)
        w.g.rotation.z = (1 - k) * 4
        w.o.visible = w.h1.visible = w.h2.visible = true
      } else if (t < 1.45) {
        stretch[i - 1] = smooth(0.95, 1.45, t)
        w.g.position.set(bp.x + Math.sin(t * 90) * 0.05, 0.38, 0)
      } else {
        if (!anim.fired) {
          anim.fired = true
          state = i
          burst(bp, 90); ringAt(bp); flash = 1
          w.g.visible = false
          caps[i - 1].visible = true
          P[i].left.visible = true
          anim.onEvent?.(state)
        }
        off[i] = ease(Math.min(1, (t - 1.45) / 1.25))
        stretch[i - 1] = 0
        if (t > 2.7) anim = null
      }
    } else {
      off[i] = 1 - ease(Math.min(1, t / 1.25))
      if (!anim.fired && t > 0.35) { anim.fired = true; burst(breakPoint(i), 70, true) }
      if (t > 1.3) {
        off[i] = 0
        state = i + 1
        caps[i - 1].visible = false
        P[i].left.visible = false
        // вода уходит обратно
        ringAt(breakPoint(i)); flash = 0.7
        anim.onEvent?.(state)
        anim = null
      }
    }
  }

  caps.forEach((c) => (c.visible = false))

  function update(t, dt) {
    step(dt)
    mol.position.y = Y + Math.sin(t * 0.9) * 0.07
    mol.rotation.y = Math.sin(t * 0.33) * 0.07
    mol.rotation.x = Math.sin(t * 0.47) * 0.025

    // фосфаты
    const gone = [false, off[1] > 0.001, off[2] > 0.001]
    // второй фосфат уносит с собой всё, что на нём висит; кислород-мостик к третьему остаётся только у АДФ
    for (const i of [1, 2]) {
      const k = off[i], f = FREE[i], g = P[i].g
      const hx = HOME[i] + (anim && anim.kind === 'break' && anim.i === i ? stretch[i - 1] * 0.32 : 0)
      const arc = Math.sin(k * Math.PI) * 0.8
      const bob = Math.sin(t * 1.3 + i * 2) * 0.12 * k
      g.position.set(hx + (f.p.x - hx) * k, f.p.y * k + bob + (i === 2 ? arc * 0.3 : -arc * 0.3), f.p.z * k + arc)
      g.rotation.set(f.r.x * k, f.r.y * k, f.r.z * k)
      g.visible = true
    }
    caps[1].visible = state <= 2

    springs.forEach((s, j) => {
      const i = j + 1
      const broken = off[i] > 0.001 || (j === 1 && gone[1])
      s.m.visible = !broken
      const from = j === 0 ? 1.27 : HOME[1] + 1.27
      const to = P[i].g.position.x - 0.62
      s.m.position.set(from, 0, 0)
      s.m.scale.set(Math.max(0.1, to - from), 1 - stretch[j] * 0.3, 1 - stretch[j] * 0.3)
      s.m.rotation.x = t * 0.7 + j
      s.mat.emissiveIntensity = 0.22 + 0.2 * (0.5 + 0.5 * Math.sin(t * 3.2 + j * 1.7)) + stretch[j] * 3.4
      if (stretch[j] > 0) s.m.position.y = Math.sin(t * 80) * 0.04 * stretch[j]
    })

    let i = 0
    for (const s of sp) {
      if (s.life > 0) {
        s.life -= dt
        const a = Math.max(0, s.life / s.max)
        if (s.to) { const k = 1 - a; s.p.lerpVectors(s.v, s.to, k * k) }
        else { s.v.multiplyScalar(1 - dt * 2.4); s.v.y -= dt * 1.4; s.p.addScaledVector(s.v, dt) }
        dummy.position.copy(s.p)
        dummy.scale.setScalar(s.to ? 0.3 + 0.8 * Math.sin(a * Math.PI) : a * 1.25)
      } else dummy.scale.setScalar(0)
      dummy.updateMatrix()
      sparks.setMatrixAt(i++, dummy.matrix)
    }
    sparks.instanceMatrix.needsUpdate = true
    for (const r of rings) {
      if (!r.m.visible) continue
      r.t += dt * 1.5
      r.m.scale.setScalar(0.3 + easeOut(Math.min(1, r.t)) * 2.6)
      r.m.material.opacity = Math.max(0, 1 - r.t)
      if (r.t >= 1) r.m.visible = false
    }
    flash = Math.max(0, flash - dt * 2.2)
    words.forEach((w, j) => {
      wordAlpha[j] += ((state === j + 1 ? 1 : 0) - wordAlpha[j]) * Math.min(1, dt * 6)
      w.material.opacity = wordAlpha[j] * 0.34
      w.visible = wordAlpha[j] > 0.01
      w.scale.setScalar(1 + (1 - wordAlpha[j]) * 0.08)
    })
  }

  const local = (g, x, y, z = 0) => () => g.localToWorld(V(x, y, z))
  const anchors = {
    adenine: local(adenine, -0.2, -0.75, 0.3),
    ribose: local(ribose, 0, 1.28, 0),
    phosphate: local(P[0].g, 0, 1.55, 0),
    bond1: local(mol, 1.7, -0.26, 0),
    bond2: local(mol, 4.42, -0.26, 0),
    freed: () => P[state === 2 ? 2 : 1].g.localToWorld(V(0, -1.6, 0)),
    water: () => waters[2].g.localToWorld(V(0, 0.55, 0)),
  }

  return {
    root, update, anchors,
    break: (cb) => start('break', cb),
    charge: (cb) => start('charge', cb),
    reset() { anim = null; state = 3; off.fill(0); stretch.fill(0); caps.forEach((c) => (c.visible = false)); waters.forEach((w) => w && (w.g.visible = false)); P.forEach((p) => (p.left.visible = false)) },
    get state() { return state },
    get busy() { return !!anim },
    get flash() { return flash },
  }
}
