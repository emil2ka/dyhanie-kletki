// §40. Мышца и запас АТФ: капсул хватает на 20–30 сокращений, дальше нужен непрерывный синтез.
import * as THREE from 'three'
import { C, gloss, chrome, gold, glass, light, mesh, ball, drum, rod, floorShadow, plinth, V, rng, ease, easeOut } from './kit.js'
import { cutBean, cristae } from './cover.js'

const Y = 3.3
const STOCK = 25
const L0 = 8.0, L1 = 6.0

export function buildMuscle() {
  const root = new THREE.Group()
  floorShadow(root, '#272c66', 0.22)
  const R = rng(33)
  mesh(drum(8.3, 0.34, 0.16, 128), plinth(), root, 0.3, 0, -0.4)

  // направляющие и стойки
  for (const z of [-0.75, 0.75]) rod(V(-5.9, 1.2, z), V(5.0, 1.2, z), 0.1, chrome(), root)
  for (const x of [-5.9, 5.0]) {
    mesh(drum(0.5, 3.45, 0.18), gloss(C.cobalt, 0.3), root, x, 0.3, 0)
    mesh(ball(0.36), gold(), root, x, 4.05, 0)
  }

  const plateGeo = drum(1.35, 0.46, 0.2, 80).translate(0, -0.23, 0).rotateZ(Math.PI / 2)
  const plates = [-1, 1].map((s) => {
    const g = new THREE.Group()
    root.add(g)
    mesh(plateGeo, gloss(C.cobalt, 0.26), g, 0, Y)
    for (const z of [-0.75, 0.75]) {
      mesh(new THREE.TorusGeometry(0.19, 0.09, 14, 32).rotateY(Math.PI / 2), chrome(), g, 0, 1.2, z)
      rod(V(0, 1.3, z), V(0, Y - 0.9, z * 0.9), 0.11, gloss(C.cobalt, 0.26), g)
    }
    return { g, s }
  })
  const tendons = plates.map(() => mesh(new THREE.CylinderGeometry(0.17, 0.17, 1, 24).rotateZ(Math.PI / 2), chrome(), root, 0, Y))

  // мышечные волокна
  const prof = Array.from({ length: 41 }, (_, i) => { const s = i / 40; return new THREE.Vector2(0.13 + 0.31 * Math.pow(Math.sin(Math.PI * s), 1.5), s - 0.5) })
  const fiberGeo = new THREE.LatheGeometry(prof, 40).rotateZ(-Math.PI / 2)
  const bandGeo = new THREE.TorusGeometry(1, 0.045, 8, 40).rotateY(Math.PI / 2)
  const fibers = [[0, 0], ...Array.from({ length: 6 }, (_, i) => { const a = i / 6 * Math.PI * 2 + 0.52; return [Math.cos(a) * 0.82, Math.sin(a) * 0.82] })].map(([y, z], i) => {
    const g = new THREE.Group()
    root.add(g)
    mesh(fiberGeo, gloss(i % 2 ? C.coral : C.red, 0.34), g)
    for (const k of [-0.2, 0, 0.2]) {
      const s = 0.13 + 0.31 * Math.pow(Math.sin(Math.PI * (k + 0.5)), 1.5)
      mesh(bandGeo, gloss(C.pink, 0.4), g, k).scale.set(1, s, s)
    }
    return { g, y, z, i }
  })

  // запас АТФ в стеклянной колбе
  const tube = V(6.75, 0, 0.9)
  mesh(drum(0.86, 0.5, 0.16), gloss(C.cobalt, 0.3), root, tube.x, 0.3, tube.z)
  const walls = mesh(new THREE.CylinderGeometry(0.62, 0.62, 6.1, 56, 1, true), glass('#ffffff', 0.04, 0.5), root, tube.x, 3.85, tube.z)
  walls.renderOrder = 3
  mesh(new THREE.TorusGeometry(0.62, 0.065, 12, 64).rotateX(Math.PI / 2), chrome(), root, tube.x, 6.9, tube.z)
  const capGeo = new THREE.CapsuleGeometry(0.108, 0.55, 8, 20).rotateZ(Math.PI / 2)
  const slot = (i) => V(tube.x, 0.96 + i * 0.232, tube.z)
  const caps = Array.from({ length: STOCK }, (_, i) => {
    const m = mesh(capGeo, gold(0.22), root)
    m.position.copy(slot(i))
    m.rotation.y = (R() - 0.5) * 1.1
    return m
  })

  // маленькая митохондрия, которая досыпает запас
  const factory = new THREE.Group()
  factory.position.set(4.35, 1.2, 3.4)
  factory.rotation.y = -0.35
  root.add(factory)
  const heart = gloss('#f2803f', 0.34)
  cristae(1.95, 0.45, heart, factory, -0.18, 0.28, 4).position.z = -0.18
  cutBean(factory, 2.9, 0.82, 0.18)
  mesh(drum(0.7, 0.2, 0.08), gloss(C.cobalt), factory, 0, -0.9)
  const glowRing = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.045, 10, 80).rotateX(Math.PI / 2), light('#ffb02e', 2.4))
  glowRing.position.y = -0.84
  factory.add(glowRing)

  // искры
  const N = 90
  const sparks = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 10, 8), light('#ffc04a', 3.2), N)
  sparks.frustumCulled = false
  root.add(sparks)
  const sp = Array.from({ length: N }, () => ({ p: V(0, 0, 0), v: V(0, 0, 0), life: 0 }))
  let si = 0
  const burst = (n) => {
    for (let i = 0; i < n; i++) {
      const s = sp[si++ % N]
      const a = R() * 6.283, x = (R() - 0.5) * 2.4
      s.p.set(x, Y + Math.sin(a) * 1.1, Math.cos(a) * 1.1)
      s.v.set(x * 1.2, Math.sin(a) * 2.6, Math.cos(a) * 2.6)
      s.life = 0.45 + R() * 0.4
    }
  }

  const fly = mesh(capGeo, gold(0.22), root)
  const feed = mesh(capGeo, gold(0.22), root)
  fly.visible = feed.visible = false

  let stock = STOCK, count = 0, synth = false, auto = false
  let flyT = -1, pull = -1, power = 0, shake = 0, refill = 0, feedT = -1, autoT = 0, dirty = true
  let onChange = () => {}

  function contract() {
    if (flyT >= 0 || (pull >= 0 && pull < 0.5)) return
    if (stock <= 0) { shake = 1; auto = false; onChange(); return }
    stock--
    const m = caps[stock]
    m.visible = false
    fly.position.copy(m.position)
    fly.userData.from = m.position.clone()
    fly.visible = true
    flyT = 0
    onChange()
  }

  const dummy = new THREE.Object3D()
  function update(t, dt) {
    if (auto) { autoT -= dt; if (autoT <= 0) { autoT = 0.72; contract() } }
    if (flyT >= 0) {
      flyT += dt / 0.3
      const k = Math.min(1, flyT)
      fly.position.lerpVectors(fly.userData.from, V(0, Y, 0.9), ease(k))
      fly.position.y += Math.sin(k * Math.PI) * 1.3
      fly.rotation.z = k * 7
      if (k >= 1) { fly.visible = false; flyT = -1; pull = 0; count++; burst(26); power = 1; onChange() }
    }
    if (pull >= 0) { pull += dt / 0.62; if (pull >= 1) pull = -1 }
    const squeeze = pull < 0 ? 0 : pull < 0.3 ? easeOut(pull / 0.3) : 1 - ease((pull - 0.3) / 0.7)
    shake = Math.max(0, shake - dt * 2.4)
    const jx = Math.sin(t * 62) * 0.09 * shake
    const L = L0 + (L1 - L0) * squeeze
    const cx = -0.45
    plates.forEach(({ g, s }, i) => {
      g.position.x = cx + s * L / 2 + jx
      const post = s < 0 ? -5.55 : 4.65
      const edge = g.position.x + s * 0.23
      tendons[i].position.x = (post + edge) / 2
      tendons[i].scale.x = Math.max(0.01, Math.abs(post - edge))
    })
    const inner = L - 0.4
    const fat = Math.sqrt((L0 - 0.4) / inner)
    for (const f of fibers) {
      const breathe = 1 + Math.sin(t * 2.1 + f.i) * 0.012
      const spread = 1 + squeeze * 0.2
      f.g.position.set(cx + jx, Y + f.y * spread, f.z * spread)
      f.g.scale.set(inner, fat * fat * 0.92 * breathe, fat * fat * 0.92 * breathe)
    }
    // синтез досыпает капсулы
    if (synth && stock < STOCK && feedT < 0) { refill -= dt; if (refill <= 0) { feedT = 0; refill = 0.12 } }
    if (feedT >= 0) {
      feedT += dt / 0.5
      const k = Math.min(1, feedT)
      const from = V(factory.position.x, factory.position.y + 0.7, factory.position.z)
      const to = slot(Math.min(stock, STOCK - 1))
      feed.visible = true
      feed.position.lerpVectors(from, to, ease(k))
      feed.position.y += Math.sin(k * Math.PI) * 1.8
      feed.rotation.z = k * 6
      if (k >= 1) { feed.visible = false; feedT = -1; if (stock < STOCK) { caps[stock].visible = true; stock++; onChange() } }
    }
    glowRing.visible = synth
    glowRing.scale.setScalar(1 + Math.sin(t * 6) * 0.05)
    factory.scale.setScalar(1 + (synth ? Math.sin(t * 7) * 0.015 : 0))
    power = Math.max(0, power - dt * 2)

    let i = 0
    for (const s of sp) {
      if (s.life > 0) { s.life -= dt; s.v.multiplyScalar(1 - dt * 3); s.p.addScaledVector(s.v, dt); dummy.position.copy(s.p); dummy.scale.setScalar(Math.max(0, s.life * 1.8)) }
      else dummy.scale.setScalar(0)
      dummy.updateMatrix()
      sparks.setMatrixAt(i++, dummy.matrix)
    }
    sparks.instanceMatrix.needsUpdate = true
    if (dirty) { dirty = false; onChange() }
  }

  return {
    root, update, contract,
    toggleAuto() { auto = !auto; autoT = 0; onChange() },
    toggleSynth() { synth = !synth; onChange() },
    reset() { stock = STOCK; count = 0; auto = synth = false; flyT = pull = feedT = -1; fly.visible = feed.visible = false; caps.forEach((c) => (c.visible = true)); onChange() },
    set onChange(f) { onChange = f },
    get info() { return { stock, count, synth, auto } },
    get flash() { return power * 0.45 },
    anchors: { stock: () => root.localToWorld(V(tube.x, 7.15, tube.z)), fiber: () => root.localToWorld(V(-0.45, Y + 1.55, 0.2)), factory: () => root.localToWorld(factory.position.clone().add(V(0, -1.2, 0.4))) },
  }
}
