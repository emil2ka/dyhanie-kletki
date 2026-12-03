// Финал: тест, в котором за верные ответы клетка «получает» АТФ (всего 38), и задачи из учебника.
import * as THREE from 'three'
import { C, gloss, matte, chrome, gold, glass, mesh, rbox, ball, drum, floorShadow, word, tweens, sparkPool, plinth, CAP_GEO, V, rng, ease } from './kit.js'

// [вопрос, верный ответ, неверные, АТФ, пояснение]
const Q = [
  ['Из чего состоит АТФ?', 'Аденин, рибоза и три остатка фосфорной кислоты', ['Аденин, дезоксирибоза и два фосфата', 'Гуанин, глюкоза и три фосфата'], 4, 'АТФ — нуклеотид из трёх частей.'],
  ['Сколько энергии даёт отщепление одного фосфата?', '30,6 кДж/моль', ['3,06 кДж/моль', '306 кДж/моль'], 3, 'Это гидролиз макроэргической связи.'],
  ['Где идёт гликолиз?', 'В цитоплазме', ['В матриксе митохондрии', 'В ядре'], 4, 'Ему не нужны ни митохондрия, ни кислород.'],
  ['Какой чистый выход гликолиза?', '2 АТФ', ['4 АТФ', '36 АТФ'], 3, 'Получено 4, но 2 были вложены.'],
  ['Что получают дрожжи при брожении?', 'Этиловый спирт и CO₂', ['Только молочную кислоту', 'Кислород и глюкозу'], 4, 'Так бродит квас и поднимается тесто.'],
  ['Где крутится цикл Кребса?', 'В матриксе митохондрии', ['На наружной мембране', 'В лизосоме'], 3, 'Там лежат его ферменты.'],
  ['При каком напряжении протоны идут через АТФ-синтетазу?', 'Около 200 мВ', ['Около 20 мВ', 'Около 2000 мВ'], 4, 'Пока меньше — плотина копит.'],
  ['Что из этого — катаболизм?', 'Расщепление белка в лизосоме', ['Синтез белка на рибосоме', 'Сборка полисахарида в комплексе Гольджи'], 3, 'Катаболизм разрушает и даёт энергию.'],
  ['Сколько АТФ даёт кислородный этап?', '36', ['2', '38'], 4, '38 — это вместе с гликолизом.'],
  ['Что увеличивает площадь внутренней мембраны?', 'Кристы', ['Порины', 'Фосфатные гранулы'], 3, 'Больше площадь — больше дыхательных цепей.'],
  ['Мембрану митохондрии прокололи. Что будет?', 'Протоны утекут, энергия уйдёт в тепло', ['АТФ станет больше', 'Ничего не изменится'], 3, 'Турбине нужна целая плотина.'],
]

const TASKS = [
  {
    q: 'Распалось <b>7 моль глюкозы</b>, из них полностью окислились только <b>2 моль</b>. Сколько получилось молочной кислоты, CO₂, АТФ и сколько ушло O₂?',
    a: ['2 моль целиком: 12 CO₂, 12 O₂, 2 · 38 = 76 АТФ', '5 моль только гликолиз: 10 молочной кислоты и 10 АТФ', 'Ответ: к-ты 10, CO₂ 12, АТФ 86, O₂ 12 моль'],
  },
  {
    q: 'Образовалось <b>684 молекулы АТФ</b>. Сколько молекул глюкозы окислилось полностью?',
    a: ['Одна глюкоза даёт 38 АТФ', '684 : 38 = 18', 'Ответ: 18 молекул глюкозы'],
  },
  {
    q: 'Сколько литров O₂ нужно и сколько CO₂ выйдет при полном окислении <b>250 г глюкозы</b> (н. у.)?',
    a: ['n = 250 : 180 ≈ 1,39 моль', 'O₂ и CO₂ — по 6 моль на 1 моль глюкозы: ≈ 8,33 моль', 'V = 8,33 · 22,4 ≈ 187 л O₂ и столько же CO₂'],
  },
]

export default function quiz(ctx) {
  const { ui } = ctx
  const root = new THREE.Group()
  floorShadow(root, '#5e1c26', 0.25)
  const tw = tweens()

  mesh(drum(2.75, 0.5, 0.22), matte(C.cream, 0.55), root, 0, 0, 0)
  mesh(drum(2.35, 0.5, 0.2), gloss(C.cobalt, 0.3), root, 0, 0.45, 0)
  mesh(drum(2.12, 0.14, 0.06), plinth(), root, 0, 0.93, 0)
  const jar = mesh(new THREE.CylinderGeometry(2.08, 2.08, 5.0, 80, 1, true), glass('#fff8f4', 0.04, 0.55), root, 0, 3.55, 0)
  jar.renderOrder = 5
  mesh(new THREE.TorusGeometry(2.08, 0.09, 14, 120).rotateX(Math.PI / 2), chrome(), root, 0, 6.05, 0)
  mesh(new THREE.TorusGeometry(2.1, 0.07, 12, 120).rotateX(Math.PI / 2), gold(0.3), root, 0, 1.08, 0)

  const rn = rng(38)
  const slot = (i) => {
    const l = Math.floor(i / 7), j = i % 7
    const a = (j / 6) * 6.283 + l * 0.52
    return j < 6 ? { p: V(Math.cos(a) * 1.38, 1.38 + l * 0.6, Math.sin(a) * 1.38), y: -a + 1.5708 } : { p: V(0, 1.42 + l * 0.6, 0), y: l * 1.1 }
  }
  const caps = Array.from({ length: 38 }, (_, i) => {
    const s = slot(i)
    const m = mesh(CAP_GEO, gold(0.22), root, s.p.x, s.p.y, s.p.z)
    m.scale.setScalar(2.35)
    m.rotation.set(0, s.y, (rn() - 0.5) * 0.16)
    m.visible = false
    return m
  })
  const wd = word('38 АТФ', 14.5, 0.3)
  wd.position.set(0, 7.9, -5)
  root.add(wd)
  const pops = sparkPool(root, '#ffd25a', 3, 140)
  // молекулы-зрители по бокам
  const deco = [[-6.1, 4.6, -1.5], [-4.7, 1.9, 0.8], [5.6, 5.0, -1.2], [5.0, 1.7, 1.2], [-6.6, 2.7, -2.5], [6.9, 3.0, -2.2]].map(([x, y, z], i) => {
    const g = new THREE.Group()
    mesh(CAP_GEO, gold(0.22), g).scale.setScalar(2.1)
    g.position.set(x, y, z)
    g.rotation.set(i, i * 2, i * 0.7)
    root.add(g)
    return { g, y, i }
  })

  let n = 0, score = 0, answered = false, marks = [], order = [], filled = 0

  function fill(count, animate) {
    for (let k = 0; k < count; k++) {
      const i = filled++
      if (i >= 38) break
      const s = slot(i), m = caps[i]
      if (!animate) { m.visible = true; m.position.copy(s.p); continue }
      tw.add(0.75, (_, t) => {
        m.visible = true
        const fall = Math.min(1, t / 0.72)
        const bounce = t > 0.72 ? Math.sin(((t - 0.72) / 0.28) * Math.PI) * 0.22 : 0
        m.position.set(s.p.x * Math.min(1, fall * 1.15), 8.2 + (s.p.y - 8.2) * fall * fall + bounce, s.p.z * Math.min(1, fall * 1.15))
      }, { delay: k * 0.17, done: () => pops.burst(s.p, 7, 1.5, 0.4) })
    }
  }

  function readout(pop) {
    if (!ctx.is('quiz')) return
    if (n < Q.length) ui.readout(`${score}<small>из 38 АТФ</small>`, 'Верный ответ наполняет банку', pop)
    else ui.readout(`${score}<small>из 38 АТФ</small>`, score >= 34 ? 'Отлично: митохондрия бы гордилась' : score >= 22 ? 'Хорошо, пару мест стоит повторить' : 'Загляни в главы ещё раз и попробуй снова', pop)
  }

  function render() {
    const box = ui.q('#qBox')
    if (!box) return
    const dots = `<div class="dots">${Q.map((_, i) => `<i class="${i < marks.length ? (marks[i] ? 'good' : 'bad') : i === n ? 'now' : ''}"></i>`).join('')}</div>`
    if (n >= Q.length) {
      box.innerHTML = `<h2>${score === 38 ? 'Все 38!' : `Собрано ${score} из 38`}</h2><p>Верных ответов: <b>${marks.filter(Boolean).length}</b> из ${Q.length}.</p>${dots}
        <div class="actions"><button class="btn primary" data-go="tasks">Задачи из учебника →</button><button class="btn" data-act="again">Ещё раз</button></div>`
      return
    }
    const [text, , , atp, why] = Q[n]
    box.innerHTML = `<h2 style="font-size:clamp(20px,1.9vw,30px)">${text}</h2>
      <div class="opts">${order.map((o, i) => `<button data-act="opt" data-i="${i}"${answered ? ' disabled' : ''} class="${answered === false ? '' : o.ok ? 'good' : answered === i + 1 ? 'bad' : ''}">${o.t}</button>`).join('')}</div>
      <p class="note" style="margin-top:12px;min-height:2.9em">${answered ? why : `Вопрос ${n + 1} из ${Q.length} · за него ${atp} АТФ`}</p>${dots}
      <div class="actions"><button class="btn primary" data-act="next"${answered ? '' : ' disabled'}>${n === Q.length - 1 ? 'Итог →' : 'Дальше →'}</button></div>`
  }

  function shuffle() {
    const [, good, bad] = Q[n]
    order = [{ t: good, ok: true }, ...bad.map((t) => ({ t, ok: false }))].map((o) => ({ o, k: Math.random() })).sort((a, b) => a.k - b.k).map((x) => x.o)
  }
  function answer(i) {
    if (answered || n >= Q.length || !order[i]) return
    answered = i + 1
    const ok = order[i].ok
    marks.push(ok)
    if (ok) { score += Q[n][3]; fill(Q[n][3], true) }
    else tw.add(0.5, (t) => (jar.position.x = Math.sin(t * 22) * 0.12 * (1 - t)))
    render()
    readout(ok)
  }
  function next() {
    if (!answered) return
    n++
    answered = false
    if (n < Q.length) shuffle()
    else { pops.burst(V(0, 6.4, 0), 100, 4.5, 1.3, 2) }
    render()
    readout(n >= Q.length)
  }
  function empty() {
    tw.clear()
    filled = 0
    caps.forEach((c) => (c.visible = false))
    jar.position.x = 0
  }
  function restart() {
    empty()
    n = 0; score = 0; answered = false; marks = []
    shuffle()
    render()
    readout()
  }
  function resume() {
    empty()
    fill(score, false)
    render()
    readout()
  }
  shuffle()

  addEventListener('keydown', (e) => {
    if (!ctx.is('quiz') || e.metaKey || e.ctrlKey) return
    const i = ['1', '2', '3'].indexOf(e.key)
    if (i >= 0) answer(i)
  })

  const st = {
    root, sun: V(-5, 18, 11), center: V(0, 2, 0),
    pal: { top: '#f8d9d0', bot: '#d4867f', glow: '#fff0eb', ao: [0.28, 0.07, 0.07], hemi: '#c98480' },
    update(t, dt) {
      tw.update(dt)
      deco.forEach((d) => { d.g.position.y = d.y + Math.sin(t * 0.8 + d.i * 1.7) * 0.22; d.g.rotation.x += dt * 0.12; d.g.rotation.z += dt * 0.09 })
      pops.update(dt)
    },
  }

  const test = {
    id: 'quiz', st, tab: 'Тест',
    cam: { t: V(0, 3.2, 0), dist: 31.5, az: 0.06, el: 0.19 },
    html: '<div id="qBox"></div>',
    enter() { n >= Q.length || marks.length ? resume() : restart() },
    act(name, el) {
      if (name === 'opt') answer(+el.dataset.i)
      if (name === 'next') next()
      if (name === 'again') restart()
    },
    space: () => (n >= Q.length ? ctx.go('tasks') : next()),
  }

  const tasks = {
    id: 'tasks', st, tab: 'Задачи',
    cam: { t: V(0, 3.2, 0), dist: 34, az: -0.16, el: 0.18 },
    html: `<h2>Реши как на уроке</h2>${TASKS.map((t, i) => `<div class="task"><p>${t.q}</p><div id="sol${i}"></div><button class="btn" id="solB${i}" data-act="sol" data-i="${i}">Показать решение</button></div>`).join('')}`,
    enter() { empty(); fill(38, true); ui.readout('', 'Главное число для всех задач: 38 АТФ на глюкозу') },
    act(name, el) { if (name === 'sol') reveal(+el.dataset.i) },
    space() { const i = TASKS.findIndex((_, k) => !ui.q(`#sol${k}`)?.innerHTML); if (i >= 0) reveal(i) },
  }
  function reveal(i) {
    const box = ui.q(`#sol${i}`)
    if (!box) return
    box.innerHTML = `<ol>${TASKS[i].a.map((s) => `<li>${s}</li>`).join('')}</ol>`
    const b = ui.q(`#solB${i}`)
    if (b) b.style.display = 'none'
    box.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' })
  }

  return { id: 'quiz', nav: 'Тест', short: '', num: 'Проверь себя', title: 'Тест и задачи', views: [test, tasks] }
}
