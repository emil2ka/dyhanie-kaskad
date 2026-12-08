// Тест и задачи: за верные ответы монеты АТФ падают в стеклянный сосуд (всего 38), потом три задачи из учебника.
import * as THREE from 'three'
import { gloss, matte, chrome, gold, glass, mesh, drum, plate, tweens, sparkPool, rng, V } from '../kit.js'
import { motes, plume, drift } from '../fx.js'
import { K, TIME, coin, tree, cloud, waterMat } from '../world.js'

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

const TOTAL = Q.reduce((s, q) => s + q[3], 0)
const PAL = { top: '#fbe6bd', bot: '#efc487', glow: '#fff7e0', ao: [0.3, 0.17, 0.06], hemi: '#e8c08a' }

export default function quiz(ctx) {
  const { ui } = ctx
  const root = new THREE.Group()
  const tw = tweens()
  const R = rng(38)

  mesh(drum(13, 0.6, 0.28, 120), matte('#cfe3c6', 0.9), root, 0, -0.6, 0)
  mesh(new THREE.SphereGeometry(1, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), matte('#e8cfae', 0.9), root, -3, 0, -9).scale.set(11, 6, 4)
  const clouds = [cloud(root, -8, 10, -6, 1.4), cloud(root, 6, 11.5, -8, 1.7)]
  motes(root, { min: [-11, 0.6, -7], max: [11, 11, 9], count: 90, size: 0.15, color: '#fff0b8', opacity: 0.95, glow: 1.5 })
  for (const [x, z, s] of [[-8.6, 2.4, 1.4], [8.6, 2.8, 1.2], [9.8, 0.2, 1.5]]) tree(root, x, 0, z, s)
  // пруд, постамент, сосуд
  mesh(new THREE.CircleGeometry(7, 96).rotateX(-Math.PI / 2), waterMat('#1fa9a3', '#7fe3d6'), root, 0, 0.03, 0, false)
  mesh(drum(2.9, 0.7, 0.24, 80), matte(K.stone, 0.88), root, 0, 0.02, 0)
  mesh(drum(2.55, 0.14, 0.06, 80), matte(K.stoneDk, 0.7), root, 0, 0.72, 0)
  const jar = mesh(new THREE.CylinderGeometry(2.1, 2.1, 5.2, 80, 1, true), glass('#fff8ee', 0.04, 0.55), root, 0, 3.4, 0, false)
  jar.renderOrder = 5
  mesh(new THREE.TorusGeometry(2.1, 0.09, 14, 120).rotateX(Math.PI / 2), chrome(), root, 0, 6.0, 0)
  mesh(new THREE.TorusGeometry(2.12, 0.06, 12, 120).rotateX(Math.PI / 2), gold(0.3), root, 0, 0.9, 0)

  const slot = (i) => {
    const l = Math.floor(i / 7), j = i % 7
    const a = (j / 6) * 6.283 + l * 0.52
    return j < 6 ? V(Math.cos(a) * 1.35, 1.05 + l * 0.42, Math.sin(a) * 1.35) : V(0, 1.05 + l * 0.42, 0)
  }
  const caps = Array.from({ length: TOTAL }, (_, i) => {
    const p = slot(i)
    const c = coin(root, p.x, p.y, p.z, 1.15)
    c.rotation.set(-Math.PI / 2 + (R() - 0.5) * 0.35, 0, R() * 6.28)
    c.visible = false
    return c
  })
  const pops = sparkPool(root, '#ffd25a', 3, 140)

  let n = 0, score = 0, answered = false, marks = [], order = [], filled = 0

  function fill(points, animate) {
    for (let k = 0; k < points; k++) {
      const i = filled++
      if (i >= caps.length) break
      const p = slot(i), c = caps[i]
      if (!animate) { c.visible = true; continue }
      tw.add(0.8, (_, t) => {
        c.visible = true
        const fall = Math.min(1, t / 0.74)
        c.position.set(p.x * Math.min(1, fall * 1.15), 8.2 + (p.y - 8.2) * fall * fall + (t > 0.74 ? Math.sin(((t - 0.74) / 0.26) * Math.PI) * 0.2 : 0), p.z * Math.min(1, fall * 1.15))
      }, { delay: k * 0.12, done: () => { c.position.copy(p); pops.burst(p, 4, 1.4, 0.4) } })
    }
  }
  function readout(pop) {
    if (!ctx.is('quiz')) return
    ui.readout(`${score}<small>из ${TOTAL}</small>`, n < Q.length ? 'Верный ответ — монеты АТФ в сосуд' : score === TOTAL ? 'Всё верно: 38 АТФ!' : 'Можно пройти ещё раз', pop)
  }
  function render() {
    const box = ui.q('#qBox')
    if (!box) return
    const dots = `<div class="dots">${Q.map((_, i) => `<i class="${i < marks.length ? (marks[i] ? 'good' : 'bad') : i === n ? 'now' : ''}"></i>`).join('')}</div>`
    if (n >= Q.length) {
      box.innerHTML = `<h2>Собрано ${score} из ${TOTAL}</h2><p>Верных ответов: <b>${marks.filter(Boolean).length}</b> из ${Q.length}.</p>${dots}
        <div class="actions"><button class="btn primary" data-go="tasks">Задачи →</button><button class="btn" data-act="again">Ещё раз</button></div>`
      return
    }
    const [text, , , points, why] = Q[n]
    box.innerHTML = `<h2 style="font-size:clamp(20px,1.9vw,30px)">${text}</h2>
      <div class="opts">${order.map((o, i) => `<button data-act="opt" data-i="${i}"${answered ? ' disabled' : ''} class="${answered === false ? '' : o.ok ? 'good' : answered === i + 1 ? 'bad' : ''}">${o.t}</button>`).join('')}</div>
      <p class="note" style="margin-top:12px;min-height:2.9em">${answered ? why : `Вопрос ${n + 1} из ${Q.length} · монет за него: ${points}`}</p>${dots}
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
    else pops.burst(V(0, 6.4, 0), 100, 4.5, 1.3, 2)
    render()
    readout(n >= Q.length)
  }
  function empty() {
    tw.clear()
    filled = 0
    caps.forEach((c) => (c.visible = false))
    jar.position.x = 0
  }
  function restart() { empty(); n = 0; score = 0; answered = false; marks = []; shuffle(); render(); readout() }
  function resume() { empty(); fill(score, false); render(); readout() }
  shuffle()

  addEventListener('keydown', (e) => {
    if (!ctx.is('quiz') || e.metaKey || e.ctrlKey) return
    const i = ['1', '2', '3'].indexOf(e.key)
    if (i >= 0) answer(i)
  })

  const st = {
    root, sun: V(-5, 18, 11), center: V(0, 2, 0), pal: PAL,
    update(t, dt) {
      TIME.value = t
      tw.update(dt); pops.update(dt)
      drift(clouds, t)
    },
  }
  const test = {
    id: 'quiz', st, tab: 'Тест', alt: 1,
    cam: { t: V(0, 3.2, 0), dist: 31, az: 0.06, el: 0.2 },
    html: '<div id="qBox"></div>',
    enter() { ui.zoom(false); n >= Q.length || marks.length ? resume() : restart() },
    act(name, el) {
      if (name === 'opt') answer(+el.dataset.i)
      if (name === 'next') next()
      if (name === 'again') restart()
    },
    space: () => (n >= Q.length ? ctx.go('tasks') : next()),
  }
  function reveal(i) {
    const box = ui.q(`#sol${i}`)
    if (!box) return
    box.innerHTML = `<ol>${TASKS[i].a.map((s) => `<li>${s}</li>`).join('')}</ol>`
    const b = ui.q(`#solB${i}`)
    if (b) b.style.display = 'none'
    box.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' })
  }
  const tasks = {
    id: 'tasks', st, tab: 'Задачи', alt: 1,
    cam: { t: V(0, 3.2, 0), dist: 33, az: -0.14, el: 0.2 },
    html: `<h2>Реши вместе с классом</h2>${TASKS.map((t, i) => `<div class="task"><p>${t.q}</p><div id="sol${i}"></div><button class="btn" id="solB${i}" data-act="sol" data-i="${i}">Показать решение</button></div>`).join('')}`,
    enter() { ui.zoom(false); empty(); fill(TOTAL, true); ui.readout('', 'Сначала думаем, потом открываем решение') },
    act(name, el) { if (name === 'sol') reveal(+el.dataset.i) },
    space() { const i = TASKS.findIndex((_, k) => !ui.q(`#sol${k}`)?.innerHTML); if (i >= 0) reveal(i) },
  }
  return { id: 'quiz', nav: 'Тест', short: '', num: 'Проверь себя', title: 'Тест и задачи', views: [test, tasks] }
}
