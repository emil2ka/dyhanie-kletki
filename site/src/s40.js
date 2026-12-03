// §40. АТФ: строение, гидролиз и мышца. Факты — Очкур и др., с. 170–172.
import { buildATP } from './atp.js'
import { buildMuscle } from './muscle.js'
import { V } from './kit.js'

const NAMES = { 3: 'АТФ', 2: 'АДФ', 1: 'АМФ' }

export default function s40(ctx) {
  const { ui } = ctx
  const a = buildATP()
  const m = buildMuscle()
  const A = a.anchors, M = m.anchors

  const atpSt = {
    root: a.root, sun: V(-4, 19, 6.5), center: V(0, 2, 0),
    pal: { top: '#bcdccd', bot: '#79a691', glow: '#e4f4eb', ao: [0.08, 0.2, 0.15], hemi: '#8fb5a1' },
    update: (t, dt) => a.update(t, dt), flash: () => a.flash,
  }
  const musSt = {
    root: m.root, sun: V(-6, 18, 9), center: V(0, 2, 0),
    pal: { top: '#c9d0f6', bot: '#8f98dc', glow: '#eceeff', ao: [0.13, 0.13, 0.34], hemi: '#9ea5e0' },
    update: (t, dt) => m.update(t, dt), flash: () => m.flash,
  }

  function molecule(state, kind) {
    if (ctx.is('atp')) ui.readout('', 'Аденин + рибоза + 3 фосфата = АТФ')
    if (!ctx.is('energy')) return
    if (kind === 'break') ui.readout('+30,6<small>кДж/моль</small>', `${NAMES[state + 1]} + H₂O → ${NAMES[state]} + H₃PO₄`, true)
    else if (kind === 'charge') ui.readout('−30,6<small>кДж/моль запасено</small>', `${NAMES[state - 1]} + H₃PO₄ → ${NAMES[state]} + H₂O`, true)
    else ui.readout('', state === 3 ? 'АТФ + H₂O → АДФ + H₃PO₄' : state === 2 ? 'АДФ + H₂O → АМФ + H₃PO₄' : 'АМФ: обе макроэргические связи разорваны')
  }
  const react = (kind) => a[kind]((state) => molecule(state, kind))

  function muscle() {
    if (!ctx.is('muscle')) return
    const { stock, count, synth, auto } = m.info
    ui.text('#mCount', count)
    ui.text('#mStock', stock)
    ui.text('#mStockT', stock === 0 ? 'запас кончился — мышца встала' : 'капсул АТФ в запасе')
    ui.press('#bAuto', auto)
    ui.press('#bSynth', synth)
    ui.text('#bSynth', synth ? 'Синтез идёт' : 'Включить синтез')
    ui.readout('', stock === 0 && !synth ? 'Без нового АТФ мышца не может сократиться' : synth ? 'Расход и синтез идут одновременно: АТФ ⇄ АДФ + Ф' : 'Одна капсула — одно сокращение (модель: 25)')
  }
  m.onChange = muscle

  const atp = {
    id: 'atp', st: atpSt, tab: 'Строение',
    cam: { t: V(0.05, 3.25, 0), dist: 32, az: 0.07, el: 0.17 },
    html: `
      <h2>АТФ — карманная батарейка клетки</h2>
      <p>Аденозинтрифосфорная кислота — нуклеотид из трёх частей: <b class="blue">аденина</b>, сахара <b class="red">рибозы</b> и&nbsp;<b class="amber">трёх остатков фосфорной кислоты</b>.</p>
      <p class="note">Между фосфатами спрятаны <b>макроэргические связи</b> (~): в них запасено много энергии. Термин ввёл Ф.&nbsp;Липман.</p>
      <div class="facts"><div><b>0,04 %</b><span>сырой массы клетки — АТФ в среднем</span></div><div><b>0,2–0,5 %</b><span>в скелетных мышцах, здесь её больше всего</span></div></div>
      <div class="actions"><button class="btn primary" data-go="energy">Разорвать связь →</button></div>`,
    enter() { a.reset(); molecule(3) },
    space: () => ctx.go('energy'),
    tags: () => [
      { id: 'ade', cls: 'blue', html: 'Аденин<small>азотистое основание</small>', pts: [A.adenine], dx: -10, dy: 96 },
      { id: 'rib', cls: 'red', html: 'Рибоза<small>пятиуглеродный сахар</small>', pts: [A.ribose], dx: -8, dy: -92 },
      { id: 'pho', cls: 'amber', html: 'Фосфат<small>их три</small>', pts: [A.phosphate], dx: 6, dy: -74 },
      { id: 'bnd', html: '~ макроэргические связи<small>здесь запасена энергия</small>', pts: [A.bond1, A.bond2], dy: 150 },
    ],
  }

  const energy = {
    id: 'energy', st: atpSt, tab: 'Энергия',
    cam: { t: V(0.75, 3.25, 0), dist: 31.5, az: -0.07, el: 0.155 },
    html: `
      <h2>Рвём связь — получаем энергию</h2>
      <p>Фермент присоединяет молекулу воды, и концевой фосфат отщепляется. Это <b>гидролиз</b>.</p>
      <p class="note">Собрать АТФ обратно — значит вернуть те же <b style="white-space:nowrap">30,6 кДж/моль</b>. Поэтому она и&nbsp;аккумулятор: заряжается и&nbsp;разряжается по кругу.</p>
      <div class="actions">
        <button class="btn primary" id="bBreak" data-act="break">Добавить воду</button>
        <button class="btn" id="bCharge" data-act="charge">Зарядить обратно</button>
      </div>
      <div class="actions"><button class="btn" data-go="muscle">Куда уходит энергия →</button></div>`,
    enter() { molecule(a.state) },
    act: (n) => (n === 'break' || n === 'charge') && react(n),
    space: () => react(a.state === 1 ? 'charge' : 'break'),
    tick() {
      ui.enable('#bBreak', !a.busy && a.state > 1)
      ui.enable('#bCharge', !a.busy && a.state < 3)
      ui.text('#bBreak', a.state === 2 ? 'Ещё раз: добавить воду' : 'Добавить воду')
    },
    tags() {
      if (a.busy) return []
      if (a.state === 3) return [{ id: 'bnd', html: '~ связь, которую рвём первой', pts: [A.bond2], dx: -20, dy: 150 }]
      return [{ id: 'free', cls: 'amber', html: 'H₃PO₄<small>фосфорная кислота</small>', pts: [A.freed], dx: a.state === 2 ? 20 : 158, dy: a.state === 2 ? 74 : -8 }]
    },
  }

  const mus = {
    id: 'muscle', st: musSt, tab: 'Мышца',
    cam: { t: V(0.45, 3.15, 0), dist: 32, az: 0.2, el: 0.2 },
    html: `
      <h2>Запаса хватает на секунды</h2>
      <p>В мышце АТФ хватает всего на <b>20–30 сокращений</b>. А работает она часами — потому что АТФ всё время синтезируется заново.</p>
      <p class="note">Та же энергия двигает клетки, строит вещества, переносит их через мембрану, греет тело и&nbsp;создаёт нервные импульсы.</p>
      <div class="facts"><div><b id="mCount">0</b><span>сокращений сделано</span></div><div><b id="mStock">25</b><span id="mStockT">капсул АТФ в запасе</span></div></div>
      <div class="actions">
        <button class="btn primary" data-act="contract">Сократить</button>
        <button class="btn" id="bAuto" data-act="auto" aria-pressed="false">Без остановки</button>
        <button class="btn" id="bSynth" data-act="synth" aria-pressed="false">Включить синтез</button>
      </div>`,
    enter() { m.reset(); muscle() },
    leave() { m.reset() },
    act(n) { if (n === 'contract') m.contract(); else if (n === 'auto') m.toggleAuto(); else if (n === 'synth') m.toggleSynth() },
    space: () => m.contract(),
    tags() {
      const out = [
        { id: 'stk', cls: 'amber', html: 'Запас АТФ', pts: [M.stock], dx: -96, dy: -34 },
        { id: 'fib', cls: 'red', html: 'Мышечные волокна', pts: [M.fiber], dx: -30, dy: -84 },
      ]
      if (m.info.synth) out.push({ id: 'fac', html: 'Синтез АТФ<small>в митохондрии</small>', pts: [M.factory], dx: -170, dy: 6 })
      return out
    },
  }

  return { id: 'p40', nav: '40', short: 'АТФ', num: '§ 40 · АТФ', title: '§ 40. АТФ', views: [atp, energy, mus] }
}
