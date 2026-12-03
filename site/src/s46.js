// §46. Клеточное дыхание в мембране: комплексы цепи и опыты. Тот же зал, что в § 42, но в темноте. Очкур и др., с. 190–192.
import { V } from './kit.js'

const NIGHT = { top: '#2b3473', bot: '#0c0f2b', glow: '#4d5ab0', ao: [0.01, 0.01, 0.05], hemi: '#3b448c', tone: 'dark' }

const SAY = {
  ok: ['всё цело', 'Цепь качает H⁺ наружу, турбина возвращает их и делает АТФ.'],
  noO2: ['нет кислорода', 'Электронам некуда уйти: цепь встала, напряжение падает, АТФ кончается.'],
  leaky: ['мембрана дырявая', 'Протоны утекают мимо турбины — энергия уходит в тепло. Так греет бурый жир медведя.'],
  noHeads: ['головки сняты', 'Дыхание идёт, а АТФ не образуется. Верни головки — синтез восстановится.'],
  flat: ['мембрана гладкая', 'Без крист цепей помещается меньше: ток слабее и АТФ меньше.'],
}

export default function s46(ctx, M) {
  const { ui } = ctx
  const P = M.at

  const etc = {
    id: 'etc', st: M.station, tab: 'Комплексы', pal: NIGHT,
    cam: { t: V(0, 3.55, 0), dist: 33, az: -0.1, el: 0.13, range: 4.4 },
    html: `
      <h2>Дыхательная цепь крупным планом</h2>
      <p>Белки цепи собраны в <b>комплексы</b>. Электрон спускается по ним, и <b>в трёх местах</b> порции энергии хватает на АТФ — по 30,6 кДж/моль.</p>
      <div class="facts"><div><b>15 000</b><span>дыхательных ансамблей в митохондрии печени</span></div><div><b>100 000</b><span>в митохондрии летательной мышцы насекомого</span></div></div>
      <p class="note">Ансамбли стоят не дальше 20 нм друг от друга и дают 30–40 % белка мембраны. Группу <b>b – c₁</b> учебник на рис. 105 называет комплексом II, сейчас это III.</p>
      <div class="actions"><button class="btn primary" id="eAuto" data-act="auto" aria-pressed="true">Поток электронов</button><button class="btn" data-go="lab">Опыты →</button></div>`,
    enter() { M.reset(); M.showMini(false); M.auto = true; ui.readout('', 'НАД·H₂ → FMN → FeS → b → c₁ → c → a·a₃ → O₂') },
    leave(to) { if (to.st !== M.station) M.auto = false },
    act(n) { if (n === 'auto') M.auto = !M.auto },
    space: () => ctx.go('lab'),
    tick() { ui.press('#eAuto', M.auto) },
    tags: () => [
      { id: 'k1', cls: 'amber', html: 'Комплекс I<small>FMN, FeS</small>', pts: [P.c1], dx: -4, dy: -70 },
      { id: 'k3', cls: 'red', html: 'Комплекс III<small>цитохромы b, c₁ и FeS</small>', pts: [P.c3], dx: -22, dy: -118 },
      { id: 'k4', html: 'Комплекс IV<small>цитохромы a · a₃, медь</small>', pts: [P.c4], dx: 10, dy: -86 },
      { id: 'k5', cls: 'blue', html: 'Комплекс V<small>АТФ-синтетаза</small>', pts: [P.c5], dx: 40, dy: 100 },
    ],
  }

  const active = () => ['noO2', 'leaky', 'noHeads', 'flat'].filter((k) => M.flags[k])
  let last = 'ok'
  function render() {
    const on = active()
    const key = M.flags[last] ? last : on[0] || 'ok'
    ui.html('#lStep', `<small>${SAY[key][0]}</small><b>${SAY[key][1]}</b>`)
    ui.text('#lMV', M.mv)
    ui.text('#lRate', M.rate)
    ui.text('#lHeat', `${M.heat} %`)
    for (const k of ['noO2', 'leaky', 'noHeads', 'flat']) ui.press(`[data-k="${k}"]`, M.flags[k])
  }
  function toggle(k) {
    if (M.toggle(k)) last = k
    render()
  }
  function fix() {
    M.reset(); M.showMini(true); M.auto = true; last = 'ok'
    render()
  }

  const lab = {
    id: 'lab', st: M.station, tab: 'Опыты', pal: NIGHT,
    cam: { t: V(0, 3.9, 0), dist: 34, az: 0.09, el: 0.13, range: 4.8 },
    html: `
      <h2>Сломай митохондрию</h2>
      <p class="step" id="lStep"></p>
      <div class="facts three"><div><b id="lMV">0</b><span>мВ на мембране</span></div><div><b id="lRate">0</b><span>АТФ в минуту (модель)</span></div><div><b id="lHeat">0 %</b><span>протонов мимо турбины: в тепло</span></div></div>
      <div class="actions">
        <button class="btn" data-act="try" data-k="noO2">Перекрыть O₂</button>
        <button class="btn" data-act="try" data-k="leaky">Продырявить</button>
        <button class="btn" data-act="try" data-k="noHeads">Снять головки</button>
        <button class="btn" data-act="try" data-k="flat">Разгладить кристы</button>
        <button class="btn primary" data-act="fix">Починить всё</button>
      </div>
      <p class="note" style="margin-top:16px">Наружная мембрана пропускает воду, соли и сахарозу. Внутренняя не пускает H⁺, Na⁺, K⁺, Cl⁻, Mg²⁺ — потому напряжение и держится.</p>`,
    enter() { fix() },
    leave(to) { if (to.st !== M.station) M.auto = false },
    act(n, el) { if (n === 'try') toggle(el.dataset.k); if (n === 'fix') fix() },
    space() {
      const order = ['noO2', 'leaky', 'noHeads', 'flat']
      const on = active()
      if (!on.length) { const i = order.indexOf(last) + 1; i < order.length ? toggle(order[i]) : ctx.go('quiz') }
      else { const k = on[0]; M.toggle(k); last = k; render() }
    },
    tick: render,
    tags() {
      const f = M.flags
      return [
        { id: 'cr', html: f.flat ? 'Гладкая мембрана' : 'Кристы', pts: [P.mini], dx: -150, dy: -8, wide: true },
        ...(f.noO2 ? [{ id: 'no', cls: 'red', html: 'Кислорода нет', pts: [P.o2], dx: -150, dy: 56 }] : [{ id: 'ox', cls: 'red', html: 'O₂', pts: [P.o2], dx: -80, dy: 50 }]),
        ...(f.leaky ? [{ id: 'ho', cls: 'amber', html: 'Прокол: тепло', pts: [P.hole], dx: -10, dy: 150 }] : []),
        ...(f.noHeads ? [{ id: 'hd', cls: 'blue', html: 'Канал открыт', pts: [P.channel], dx: 30, dy: -130 }] : []),
        { id: 'tr', cls: 'amber', html: 'Готовые АТФ', pts: [P.tray], dx: -40, dy: 76 },
      ]
    },
  }

  return { id: 'p46', nav: '46', short: 'дыхание', num: '§ 46 · клеточное дыхание', title: '§ 46. Клеточное дыхание', views: [etc, lab] }
}
