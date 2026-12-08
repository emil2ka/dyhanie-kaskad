// § 41: лестница из десяти ступеней. Глюкоза спускается, делится пополам, клетка вкладывает 2 АТФ и получает 4.
import * as THREE from 'three'
import { gloss, matte, chrome, gold, mesh, rbox, ball, drum, plate, tweens, sparkPool, V } from '../kit.js'
import { motes, plume, drift } from '../fx.js'
import { K, TIME, coin, tire, vault, glucose, tree, cloud, waterMat } from '../world.js'

const PAL = { top: '#d6efe4', bot: '#f3e8cf', glow: '#fbfff4', ao: [0.08, 0.2, 0.17], hemi: '#93c9b3' }
const N = 10
const SX = (i) => -5.6 + i * 1.22
const SY = (i) => 4.9 - i * 0.5
const SZ = (i) => -1.2 + i * 0.2
const TOP = (i) => V(SX(i), SY(i) + 0.15, SZ(i))

// [название, что происходит]
const STEPS = [
  ['Фосфат № 1', 'Клетка вкладывает 1 АТФ: к сахару присоединяется фосфат. Минус одна монета.'],
  ['Перестройка', 'Фермент перестраивает молекулу. Энергия пока не меняется.'],
  ['Фосфат № 2', 'Ещё одна АТФ вложена, на другом конце сахара второй фосфат. Всего вложено 2 АТФ.'],
  ['Раскол', 'Шестиуглеродный сахар делится на два трёхуглеродных.'],
  ['Перестройка', 'Каждая половинка перестраивается.'],
  ['Водород на НАД', 'Переносчик НАД забирает водород у каждой половинки, добавляется фосфат.'],
  ['Первая выплата', 'Каждая половинка отдаёт фосфат АДФ: получено 2 АТФ.'],
  ['Перестройка', 'Фосфат переезжает внутри молекулы.'],
  ['Подготовка', 'Молекула теряет воду, связь становится макроэргической.'],
  ['Вторая выплата', 'Ещё 2 АТФ, и из каждой половинки получается пировиноградная кислота (ПВК).'],
]

export default function glyco(ctx) {
  const { ui } = ctx
  const root = new THREE.Group()
  const tw = tweens()
  const sparks = sparkPool(root, '#ffc04a', 3.2, 200, 0.08)
  let runId = 0
  const lat = (d, f) => { const id = runId; ctx.later(d, () => { if (id === runId) f() }) }

  // земля, холмы, деревья
  mesh(drum(13, 0.6, 0.28, 120), matte('#cfe3c6', 0.9), root, 0, -0.6, 0)
  mesh(new THREE.SphereGeometry(1, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), matte('#e2d7b7', 0.9), root, -2, 0, -8).scale.set(11, 5.5, 4)
  mesh(new THREE.SphereGeometry(1, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), matte('#d3c7a3', 0.9), root, 9, 0, -6).scale.set(5, 3.8, 3)
  const clouds = [cloud(root, -8, 9.5, -6, 1.3), cloud(root, 6, 10.5, -8, 1.6)]
  motes(root, { min: [-11, 0.6, -7], max: [11, 11, 9], count: 90, size: 0.15, color: '#fff0b8', opacity: 0.95, glow: 1.5 })
  for (const [x, z, s] of [[-7.8, 3, 1.4], [8.2, 3.2, 1.2], [9.2, 0.4, 1.5], [-6.3, 5.4, 0.9]]) tree(root, x, 0, z, s)

  // лестница: 10 каменных ступеней, под каждой стойка до земли
  const stone = matte(K.stone, 0.86)
  const steps = []
  for (let i = 0; i < N; i++) {
    const h = SY(i) + 0.15
    mesh(rbox(1.5, h, 2.0, 0.1), matte(new THREE.Color('#f9e0b4').lerp(new THREE.Color('#c9eee5'), i / (N - 1)).getStyle(), 0.86), root, SX(i), h / 2, SZ(i))
    const lab = plate(String(i + 1), 0.6, 0.4, { color: '#0e3b43' })
    lab.position.set(SX(i), SY(i) - 0.05, SZ(i) + 1.02)
    root.add(lab)
    steps.push(lab)
  }
  // ручей рядом со ступенями
  mesh(new THREE.CircleGeometry(2.4, 48).rotateX(-Math.PI / 2).scale(1.7, 1, 1), waterMat('#1fa9a3', '#7fe3d6'), root, 5.6, 0.04, 3.4, false)

  plume(root, { at: [5.6, 0.1, 3.4], count: 14, size: 0.5, rise: 1.0, spread: 3.6, life: 4, opacity: 0.3 })
  // банк вложений (слева вверху) и банк выплат (справа внизу)
  const spend = [coin(root, -6.7, 6.2, 0.4, 0.8), coin(root, -6.7, 6.7, 0.4, 0.8)]
  mesh(rbox(1.3, 0.35, 1.3, 0.1), matte(K.stoneDk, 0.7), root, -6.7, 5.85, 0.4)
  const bank = vault(root, 6.0, 0.02, 4.4, 8, 0.9)
  const bowl = V(-4.6, 0.55, 3.2)
  mesh(drum(0.9, 0.5, 0.2), matte(K.stoneDk, 0.7), root, bowl.x, 0, bowl.z)

  // сахар
  const gem = glucose(root, 1.0)
  const { atoms, hub, ring } = gem.userData
  const GA = new THREE.Group(), GB = new THREE.Group()
  gem.add(GA, GB)
  atoms.forEach((a, i) => (i < 3 ? GA : GB).add(a))
  const phos = [0, 1].map(() => { const m = mesh(ball(0.17, 16), gloss(K.coral, 0.2), gem, 0, 0, 0); m.visible = false; return m })
  const nad = [0, 1].map(() => { const m = mesh(ball(0.16, 16), gloss(K.blue, 0.2), root, 0, -30, 0, false); return m })
  const pearls = [0, 1].map(() => { const m = mesh(ball(0.27, 24), gloss('#fffaf0', 0.1), root, 0, -30, 0); return m })

  let k = 0, net = 0, spent = 0, gained = 0, split = false
  const at = () => TOP(Math.max(0, Math.min(N - 1, k - 1)))
  function placeGem(i, animate) {
    const to = TOP(i).add(V(0, 0.62, 0))
    if (!animate) gem.position.copy(to)
    else tw.move(gem, to, 0.8, { arc: 0.9 })
  }
  function reset() {
    runId++
    tw.clear()
    k = 0; net = 0; spent = 0; gained = 0; split = false
    gem.visible = true; gem.scale.setScalar(1)
    hub.visible = ring.visible = true
    GA.position.set(0, 0, 0); GB.position.set(0, 0, 0)
    phos.forEach((p) => (p.visible = false))
    nad.concat(pearls).forEach((m) => (m.position.y = -30))
    spend.forEach((c) => { c.visible = true; c.position.set(-6.7, c === spend[0] ? 6.2 : 6.7, 0.4); tire(c, false) })
    bank.set(0)
    placeGem(0, false)
    paint()
  }
  function payCoin(c, to) {
    tw.move(c, to, 0.7, { arc: 1.0, done: () => { tire(c, true); tw.move(c, bowl.clone().add(V(0, 0.2, 0)), 0.7, { arc: 0.5 }) } })
  }
  function earn(count) {
    for (let q = 0; q < count; q++) {
      const slot = gained++
      const c = coin(root, gem.position.x, gem.position.y + 0.6, gem.position.z, 0.9)
      const to = bank.pos(slot)
      tw.add(0.9, (e, kk) => { c.position.lerpVectors(V(gem.position.x, gem.position.y + 0.6, gem.position.z), to, e); c.position.y += Math.sin(kk * Math.PI) * 1.5; c.rotation.y = kk * 8 }, {
        delay: q * 0.2, done: () => { root.remove(c); bank.show(slot); net++; sparks.burst(to, 4, 1.2, 0.4) },
      })
    }
  }
  function step() {
    if (k >= N || tw.busy) return
    const i = k
    k++
    if (i > 0) placeGem(i, true)
    const delay = i > 0 ? 0.85 : 0.05
    lat(delay, () => {
      if (i === 0) { payCoin(spend[0], gem.position.clone().add(V(0, 0.4, 0.3))); spent++; net--; phos[0].visible = true; phos[0].position.set(0.6, 0.45, 0) }
      if (i === 2) { payCoin(spend[1], gem.position.clone().add(V(0, 0.4, 0.3))); spent++; net--; phos[1].visible = true; phos[1].position.set(-0.6, -0.45, 0) }
      if (i === 3) {
        hub.visible = ring.visible = false
        split = true
        tw.add(0.8, (e) => { GA.position.x = -0.52 * e; GB.position.x = 0.52 * e })
        phos[0].parent.remove(phos[0]); GA.add(phos[0]); phos[0].position.set(-0.3, 0.5, 0)
        phos[1].parent.remove(phos[1]); GB.add(phos[1]); phos[1].position.set(0.3, -0.5, 0)
        sparks.burst(gem.position.clone(), 18, 2, 0.7)
      }
      if (i === 5) {
        nad.forEach((m, q) => { m.position.copy(gem.position).add(V(q ? 0.9 : -0.9, 1.2, 0.2)); tw.move(m, gem.position.clone().add(V(q ? 0.55 : -0.55, 0.3, 0.2)), 0.7, { arc: 0.4 }) })
      }
      if (i === 6) earn(2)
      if (i === 9) {
        earn(2)
        lat(0.9, () => {
          hub.visible = ring.visible = false
          GA.scale.setScalar(0.01); GB.scale.setScalar(0.01)
          pearls.forEach((m, q) => { m.position.copy(gem.position).add(V(q ? 0.55 : -0.55, 0, 0)); m.scale.setScalar(0.1); tw.add(0.7, (e) => m.scale.setScalar(0.1 + 0.9 * e)) })
          sparks.burst(gem.position.clone(), 24, 2, 0.9, 0.5)
        })
      }
    })
    paint(i)
  }
  function paint(i = k - 1) {
    const s = i >= 0 ? STEPS[i] : null
    ui.html('#gStep', s ? `<small>ступень ${i + 1} из 10 · ${s[0]}</small><b>${s[1]}</b>` : '<small>старт</small><b>Нажми «Шаг»: сахар спускается по лестнице из десяти реакций.</b>')
  }
  function all() {
    if (k >= N) reset()
    let q = 0
    const run = () => { if (k < N) { step(); lat(1.55, run) } }
    run()
  }

  const st = {
    root, sun: V(-8, 17, 11), center: V(0, 3, 0), pal: PAL,
    update(t, dt) {
      TIME.value = t
      tw.update(dt); sparks.update(dt)
      drift(clouds, t)
      if (gem.visible && !tw.busy) gem.position.y += Math.sin(t * 2) * 0.002
      // пары: фосфаты на сахаре вращаются медленно
      pearls.forEach((m, q) => { if (m.position.y > -20 && k >= N) m.position.y += Math.sin(t * 2 + q) * 0.002 })
      nad.forEach((m) => { if (m.position.y > -20 && !tw.busy) m.rotation.y += dt })
    },
  }

  const world = (x, y, z) => () => V(x, y, z).add(root.position)
  const ladder = {
    id: 'ladder', st, tab: 'Лестница', alt: 0.3,
    cam: { t: V(-0.4, 3.2, 0.4), dist: 30, az: 0.12, el: 0.3 },
    html: `
      <h2>Лестница из десяти реакций</h2>
      <p>Гликолиз идёт в <b>цитоплазме</b> и не требует кислорода. Сначала клетка вкладывает 2 АТФ, потом сахар делится пополам и выплачивает 4 АТФ.</p>
      <p class="step" id="gStep"></p>
      <div class="facts three"><div><b>−2</b><span>АТФ вложено</span></div><div><b>+4</b><span>АТФ получено</span></div><div><b>2</b><span>АТФ чистыми</span></div></div>
      <div class="actions"><button class="btn primary" data-act="step">Шаг</button><button class="btn" data-act="all">Все подряд</button><button class="btn" data-go="fork">Без кислорода →</button></div>`,
    enter() { ui.zoom(false); reset() },
    leave() { runId++ },
    act(n) { if (n === 'step') step(); if (n === 'all') all() },
    space() { if (k < N) step(); else ctx.go('fork') },
    tick() { ui.readout(`${net > 0 ? '+' : ''}${net}<small>АТФ чистыми</small>`, k >= N ? '6C → 2 × 3C (ПВК), чистыми 2 АТФ' : spent ? `вложено ${spent}, получено ${gained}` : '') },
    tags: () => [
      { id: 'bk', cls: 'amber', html: 'Вклад<small>2 АТФ</small>', pts: [world(-6.7, 6.2, 0.4)], dx: -10, dy: -60, wide: true },
      { id: 'pay', cls: 'blue', html: 'Выплата<small>4 АТФ</small>', pts: [world(6.0, 1.1, 4.4)], dx: 0, dy: -90 },
    ],
  }

  // ── без кислорода: куда девается ПВК ──
  const FORK = {
    muscle: ['В мышце', 'Молочная кислота', 'ПВК забирает водород обратно, и получается молочная кислота. Так бывает у нас в мышцах при нехватке кислорода.', K.coral],
    milk: ['В молоке', 'Молочная кислота', 'У молочнокислых бактерий то же самое: так делают кефир и простоквашу.', '#f4efe2'],
    yeast: ['У дрожжей', 'Спирт и CO₂', 'Дрожжи делают этиловый спирт и углекислый газ. Так бродит квас и поднимается тесто.', K.amber],
  }
  let forkKey = null
  const out = [0, 1].map(() => { const m = mesh(ball(0.3, 24), gloss('#fffaf0', 0.1), root, 0, -30, 0); return m })
  const bubs = Array.from({ length: 6 }, () => mesh(ball(0.15, 14), gloss('#7fe3d6', 0.1), root, 0, -30, 0, false))
  function pickFork(key) {
    forkKey = key
    const f = FORK[key]
    ui.html('#fkStep', `<small>${f[0]} · ${f[1]}</small><b>${f[2]}</b>`)
    ;['muscle', 'milk', 'yeast'].forEach((q) => ui.press(`[data-k="${q}"]`, q === key))
    const base = TOP(N - 1).add(V(1.4, 0.9, 0.4))
    out.forEach((m, q) => {
      m.position.copy(base).add(V(q * 0.8, 0, 0))
      m.material = gloss(f[3], 0.15)
      m.scale.setScalar(0.2)
      tw.add(0.6, (e) => m.scale.setScalar(0.2 + 0.8 * e))
      if (key === 'yeast') { m.scale.set(0.6, 1.1, 0.6) }
    })
    sparks.burst(base, 16, 1.8, 0.6, 0.4)
    bubs.forEach((b, q) => { b.visible = key === 'yeast' })
    bubT = 0
  }
  let bubT = 0
  const fork = {
    id: 'fork', st, tab: 'Без кислорода', alt: 0.32,
    cam: { t: V(3.4, 1.6, 1.2), dist: 20, az: 0.08, el: 0.28 },
    html: `
      <h2>А если кислорода нет?</h2>
      <p>Тогда ПВК не уходит в митохондрию, а «забирает водород обратно». Выгоды мало: освобождается около 5 % энергии глюкозы, но клетка выживает.</p>
      <div class="chips"><button data-act="fk" data-k="muscle">В мышце</button><button data-act="fk" data-k="milk">В молоке</button><button data-act="fk" data-k="yeast">У дрожжей</button></div>
      <p class="step" id="fkStep"></p>
      <div class="facts"><div><b>40,8 %</b><span>КПД гликолиза: 2 · 30,6 = 61,2 из 150 кДж/моль</span></div><div><b>5 %</b><span>энергии глюкозы освобождается, остальное «заперто»</span></div></div>
      <div class="actions"><button class="btn primary" data-go="mito">§ 45. Митохондрия →</button></div>`,
    enter() {
      ui.zoom(true); forkKey = null
      k = N; net = 2
      gem.visible = true; hub.visible = ring.visible = false
      GA.scale.setScalar(0.01); GB.scale.setScalar(0.01)
      placeGem(N - 1, false)
      pearls.forEach((m, q) => { m.position.copy(TOP(N - 1)).add(V(q ? 0.5 : -0.5, 0.62, 0)); m.scale.setScalar(1) })
      out.forEach((m) => (m.position.y = -30))
      bubs.forEach((b) => (b.visible = false))
      bank.set(4)
      ui.html('#fkStep', '<small>выбери</small><b>Нажми, где ты видишь бескислородное «брожение».</b>')
    },
    leave() { out.forEach((m) => (m.position.y = -30)); bubs.forEach((b) => (b.visible = false)) },
    act(a, el) { if (a === 'fk') pickFork(el.dataset.k) },
    space() { const o = ['muscle', 'milk', 'yeast']; const i = o.indexOf(forkKey) + 1; if (i < o.length) pickFork(o[i]); else ctx.go('mito') },
    tick() {
      ui.readout('2<small>АТФ чистыми</small>', 'ПВК: либо в митохондрию, либо брожение')
      if (forkKey === 'yeast') {
        bubT += 0.016
        bubs.forEach((b, q) => { const u = (bubT * 0.6 + q / 6) % 1; b.position.set(TOP(N - 1).x + 1.6 + Math.sin(u * 9 + q) * 0.3, TOP(N - 1).y + 1.2 + u * 2.6, TOP(N - 1).z + 0.4); b.scale.setScalar(1 - u * 0.6) })
      }
    },
    tags: () => forkKey ? [] : [{ id: 'pv', cls: 'amber', html: 'ПВК<small>пировиноградная кислота</small>', pts: [world(TOP(N - 1).x, TOP(N - 1).y + 0.9, TOP(N - 1).z)], dx: 0, dy: -100 }],
  }
  return { id: 'glyco', nav: '§ 41', short: 'гликолиз', num: '§ 41 · бескислородный этап', title: 'Бескислородный этап', views: [ladder, fork] }
}
