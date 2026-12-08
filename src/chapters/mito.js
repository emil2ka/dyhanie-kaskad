// § 45: митохондрия — стеклянная капсула в бирюзовом гроте. Детали, где их больше, откуда взялись.
import * as THREE from 'three'
import { gloss, matte, chrome, gold, glass, light, mesh, rbox, ball, drum, plate, tweens, sparkPool, rng, V } from '../kit.js'
import { motes, plume } from '../fx.js'
import { K, TIME, waterMat } from '../world.js'

const PAL = { top: '#12606b', bot: '#05242d', glow: '#2aa7a8', ao: [0.01, 0.05, 0.07], hemi: '#2b8b93', tone: 'dark' }
const C0 = V(0, 3.9, 0)

const PARTS = {
  outer: { name: 'Наружная мембрана', text: 'Гладкая мембрана с порами из белков-поринов: через них проходят мелкие молекулы.', cam: { t: V(0, 3.9, 2.0), dist: 13, az: 0.28, el: 0.12 } },
  inner: { name: 'Внутренняя мембрана', text: 'Без отверстий. На ней идёт дыхательная цепь и сидят АТФ-синтетазы.', cam: { t: V(0, 3.9, 0.6), dist: 11, az: -0.3, el: 0.2 } },
  cristae: { name: 'Кристы', text: 'Складки внутренней мембраны. Больше площадь — больше ферментов дыхательной цепи.', cam: { t: V(0.6, 3.5, 0.6), dist: 9, az: 0.25, el: 0.3 } },
  matrix: { name: 'Матрикс', text: 'Внутри лежат ферменты цикла Кребса, а ещё собственная кольцевая ДНК и рибосомы.', cam: { t: V(-1.2, 4.0, 0.4), dist: 9, az: 0.1, el: 0.25 } },
  synth: { name: 'АТФ-синтетазы', text: 'Грибовидные «турбины» на внутренней мембране: через них протоны возвращаются и делают АТФ.', cam: { t: V(0.2, 5.0, 0.8), dist: 5.5, az: 0.25, el: 0.1 } },
}

export default function mito(ctx) {
  const { ui } = ctx
  const root = new THREE.Group()
  const tw = tweens()
  const sparks = sparkPool(root, '#9ff2e4', 3, 160, 0.07)
  const R = rng(14)

  // грот: каменное основание с водой
  mesh(drum(8.5, 0.5, 0.2, 96), matte('#13505a', 0.85), root, 0, -0.5, 0)
  mesh(new THREE.CircleGeometry(7.9, 96).rotateX(-Math.PI / 2), waterMat('#0e8a95', '#4fd3d0'), root, 0, 0.02, 0, false)
  mesh(drum(3.0, 0.8, 0.28, 64), matte('#e6ddc8', 0.85), root, 0, 0.02, 0)

  // светящаяся взвесь и пузырьки, всплывающие со дна грота
  motes(root, { min: [-9, 0.3, -6], max: [9, 9, 6], count: 110, size: 0.13, color: '#9ff2e4', opacity: 1, glow: 1.9, additive: true, drift: [0.008, 0.025, 0.008] })
  plume(root, { at: [0, 0.1, 0], count: 46, size: 0.1, rise: 9, spread: 14, sway: 0.3, life: 9, color: '#c9fff4', opacity: 0.8, grow: 0.1, glow: 1.5, additive: true, seed: 3 })

  // ── митохондрия ──
  const mt = new THREE.Group()
  mt.position.copy(C0)
  root.add(mt)
  const outer = mesh(new THREE.CapsuleGeometry(2.3, 5.4, 16, 64).rotateZ(Math.PI / 2), glass('#bff6ee', 0.05, 0.75), mt, 0, 0, 0, false)
  outer.renderOrder = 6
  const inner = mesh(new THREE.CapsuleGeometry(1.92, 5.0, 16, 64).rotateZ(Math.PI / 2), glass('#ffd9a0', 0.07, 0.6), mt, 0, 0, 0, false)
  inner.renderOrder = 5
  // кристы: плиты от стенки внутрь, через одну сверху и снизу
  const cr = []
  for (let i = 0; i < 6; i++) {
    const x = -2.4 + i * 0.96
    const up = i % 2 === 0
    const h = 2.5 + (i % 3) * 0.2
    const m = mesh(rbox(0.17, h, 2.9, 0.07), matte('#f3e7cf', 0.8), mt, x, up ? -1.9 + h / 2 : 1.9 - h / 2, 0)
    cr.push(m)
  }
  // АТФ-синтетазы на кристах (грибы)
  const stems = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.025, 0.025, 0.16, 8), chrome(), 70)
  const caps = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 12, 10), gold(0.25), 70)
  const d = new THREE.Object3D()
  let c = 0
  cr.forEach((m, i) => {
    const up = i % 2 === 0
    const edgeY = up ? m.position.y + (2.5 + (i % 3) * 0.2) / 2 : m.position.y - (2.5 + (i % 3) * 0.2) / 2
    for (let q = 0; q < 6 && c < 70; q++) {
      const z = -1.1 + q * 0.44
      for (const side of [-1, 1]) {
        if (c >= 70) break
        const x = m.position.x + side * 0.15
        d.position.set(x, edgeY - (up ? 0.1 : -0.1) - 0.0, z)
        d.rotation.set(0, 0, side * Math.PI / 2 * 0)
        d.updateMatrix()
        stems.setMatrixAt(c, d.matrix)
        d.position.x = x + side * 0.1
        d.updateMatrix()
        caps.setMatrixAt(c, d.matrix)
        c++
      }
    }
  })
  stems.count = caps.count = c
  mt.add(stems, caps)
  // рибосомы и кольцевая ДНК в матриксе
  const ribo = new THREE.InstancedMesh(new THREE.SphereGeometry(0.1, 12, 10), gloss('#f08fb0', 0.3), 34)
  for (let i = 0; i < 34; i++) {
    d.position.set((R() - 0.5) * 5.4, (R() - 0.5) * 2.2, (R() - 0.5) * 2.4)
    d.rotation.set(0, 0, 0)
    d.updateMatrix()
    ribo.setMatrixAt(i, d.matrix)
  }
  mt.add(ribo)
  const dna = mesh(new THREE.TorusKnotGeometry(0.42, 0.035, 160, 10, 2, 3), gloss('#ff6a4d', 0.25), mt, -0.5, 0.2, 0.2)
  // поры на наружной мембране
  const pores = new THREE.InstancedMesh(new THREE.TorusGeometry(0.13, 0.035, 8, 18), gold(0.25), 14)
  for (let i = 0; i < 14; i++) {
    const x = -2.6 + (i % 7) * 0.9, th = (i < 7 ? 0.5 : 1.2) + (i % 3) * 0.05
    d.position.set(x, Math.sin(th) * 2.34 * 0.4 * 2, Math.cos(th) * 2.34)
    d.position.y = Math.sin(th - 0.5) * 1.6
    d.position.z = Math.sqrt(2.34 * 2.34 - d.position.y * d.position.y)
    d.lookAt(d.position.x, d.position.y * 2, d.position.z * 2)
    d.updateMatrix()
    pores.setMatrixAt(i, d.matrix)
  }
  mt.add(pores)
  const drops = Array.from({ length: 6 }, () => mesh(ball(0.09, 12), gloss('#8fe6da', 0.15), mt, 0, -30, 0, false))

  // ── где митохондрий больше: три башни ──
  const where = new THREE.Group()
  where.visible = false
  root.add(where)
  const TW = [['Сердце', 35.8, '#e0605a'], ['Печень', 18.4, '#f0a64a'], ['Поджелудочная', 7.9, '#7fd0c0']]
  const towers = TW.map(([name, v, col], i) => {
    const h = 0.05
    const g = new THREE.Group()
    g.position.set(-3.6 + i * 3.6, 0.8, 0)
    where.add(g)
    const bar = mesh(new THREE.CylinderGeometry(0.95, 0.95, 1, 40), gloss(col, 0.25), g)
    const top = mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.1, 40), chrome(), g)
    const lab = plate(`${String(v).replace('.', ',')} %`, 2.0, 0.6, { color: '#ffffff' })
    g.add(lab)
    return { g, bar, top, lab, v }
  })
  let grow = 0

  // ── происхождение: клетка-хозяин и бактерия ──
  const origin = new THREE.Group()
  origin.visible = false
  root.add(origin)
  const host = mesh(new THREE.SphereGeometry(3.1, 48, 32), glass('#ffe7d4', 0.05, 0.6), origin, -1.8, 3.9, 0, false)
  host.renderOrder = 6
  mesh(ball(0.9, 28), gloss(K.violet, 0.25), origin, -2.7, 4.4, -0.6)
  const bact = new THREE.Group()
  origin.add(bact)
  mesh(new THREE.CapsuleGeometry(0.4, 0.9, 10, 24).rotateZ(Math.PI / 2), gloss('#2cc6b8', 0.25), bact)
  const shell = mesh(new THREE.CapsuleGeometry(0.52, 1.1, 10, 24).rotateZ(Math.PI / 2), glass('#d8fff6', 0.05, 0.8), bact, 0, 0, 0, false)
  shell.renderOrder = 7
  shell.visible = false
  let oStage = 0

  function showParts() { mt.visible = true; where.visible = false; origin.visible = false }
  const st = {
    root, sun: V(-5, 16, 11), center: V(0, 3, 0), pal: PAL,
    update(t, dt) {
      TIME.value = t
      tw.update(dt); sparks.update(dt)
      mt.rotation.y = Math.sin(t * 0.3) * 0.08
      dna.rotation.y += dt * 0.5
      if (where.visible) {
        grow = Math.min(1, grow + dt * 0.6)
        towers.forEach((o, i) => {
          const k = Math.min(1, Math.max(0, grow * 1.4 - i * 0.15))
          const h = 0.1 + (o.v / 35.8) * 4.2 * k
          o.bar.scale.y = h; o.bar.position.y = h / 2
          o.top.position.y = h
          o.lab.position.set(0, h + 0.9, 0.2)
        })
      }
      if (origin.visible) {
        bact.rotation.z = Math.sin(t * 1.4) * 0.15
        if (oStage === 0) bact.position.set(5.2 + Math.sin(t * 1.2) * 0.15, 3.6, 0.2)
      }
      // протоны ходят у мембраны (просто для жизни)
      drops.forEach((m, i) => { const u = ((t * 0.35) + i / 6) % 1; m.position.set(-2.4 + u * 4.8, 1.5 - (i % 2) * 3.0 + Math.sin(u * 12) * 0.12, 0.3) })
    },
  }
  const at = (x, y, z) => () => V(x, y, z).add(C0).add(root.position)
  const atW = (x, y, z) => () => V(x, y, z).add(root.position)

  let focus = null
  const HOME = { t: V(0, 3.9, 0), dist: 25, az: 0.08, el: 0.16 }
  function paint() {
    ui.zoom(Boolean(focus))
    for (const k of Object.keys(PARTS)) ui.press(`[data-k="${k}"]`, k === focus)
    ui.html('#pText', focus ? `<small>${PARTS[focus].name}</small><b>${PARTS[focus].text}</b>` : '<small>подсказка</small><b>Нажми на деталь: камера подлетит ближе.</b>')
    ui.readout('', focus ? '' : 'длина митохондрии: от 1,5 до 10 мкм')
  }
  function show(k) {
    focus = focus === k ? null : k
    ctx.reframe(focus ? PARTS[focus].cam : HOME)
    paint()
    if (focus === 'synth') sparks.burst(V(0.2, 5.0, 0.8).add(root.position).sub(root.position), 10, 1, 0.6)
  }
  const parts = {
    id: 'mito', st, tab: 'Строение', alt: 0.5, cam: HOME,
    html: `
      <h2>Силовая станция клетки</h2>
      <p>Снаружи у митохондрии одна гладкая мембрана, а внутренняя сложена в <b>кристы</b>. Внутри — матрикс, в нём собственная ДНК и рибосомы.</p>
      <div class="chips">${Object.entries(PARTS).map(([k, p]) => `<button data-act="part" data-k="${k}">${p.name}</button>`).join('')}</div>
      <p class="step" id="pText"></p>
      <div class="actions"><button class="btn primary" data-go="where">Где их больше →</button></div>`,
    enter() { showParts(); focus = null; paint() },
    leave() { focus = null },
    act(a, el) { if (a === 'part') show(el.dataset.k) },
    space() { const keys = Object.keys(PARTS); const i = keys.indexOf(focus) + 1; if (i < keys.length) show(keys[i]); else ctx.go('where') },
    tags: () => focus ? [] : [
      { id: 'o', cls: 'blue', html: 'Наружная мембрана<small>с порами</small>', pts: [at(-1.2, 2.0, 1.1)], dx: -60, dy: -110, wide: true },
      { id: 'i', cls: 'amber', html: 'Внутренняя мембрана', pts: [at(-2.6, -0.1, 1.5)], dx: -90, dy: 110, wide: true },
      { id: 'c', html: 'Кристы<small>складки</small>', pts: [at(0.5, 1.0, 1.45)], dx: 60, dy: -130, wide: true },
      { id: 'm', cls: 'red', html: 'Матрикс<small>ДНК и рибосомы</small>', pts: [at(-0.5, 0.2, 0.2)], dx: 180, dy: 120, wide: true },
    ],
  }
  const where_ = {
    id: 'where', st, tab: 'Где их больше', alt: 0.5,
    cam: { t: V(0, 3.0, 0), dist: 22, az: 0.05, el: 0.15 },
    html: `
      <h2>Чем больше работы, тем больше митохондрий</h2>
      <p>Доля объёма клетки, которую занимают митохондрии (у крысы): в сердце они занимают больше трети, потому что сердце не отдыхает.</p>
      <div class="facts three"><div><b>35,8 %</b><span>клетки сердца</span></div><div><b>18,4 %</b><span>клетки печени</span></div><div><b>7,9 %</b><span>поджелудочная железа</span></div></div>
      <div class="actions"><button class="btn primary" data-go="origin">Откуда они взялись →</button></div>`,
    enter() { ui.zoom(true); mt.visible = false; origin.visible = false; where.visible = true; grow = 0; ui.readout('', '') },
    leave() { where.visible = false },
    space() { ctx.go('origin') },
    tags: () => [
      { id: 'h', cls: 'red', html: 'Сердце<small>работает всегда</small>', pts: [atW(-3.6, 3.0, 0)], dx: -40, dy: -60, wide: true },
    ],
  }
  function bring() {
    if (oStage !== 0) { oStage = 0; shell.visible = false; bact.scale.setScalar(1); bact.position.set(5.2, 3.6, 0.2); paintO(); return }
    oStage = 1
    const to = V(-1.2, 3.6, 0.5)
    tw.move(bact, to, 2.4, { arc: 0.3, done: () => { shell.visible = true; sparks.burst(bact.position.clone(), 30, 2, 1.0, 0.5); oStage = 2; paintO() } })
    paintO()
  }
  function paintO() {
    ui.html('#oStep', oStage === 0 ? '<small>два живых существа</small><b>Крупная клетка-хозяин и маленькая бактерия, которая умеет дышать.</b>'
      : oStage === 1 ? '<small>проглатывание</small><b>Клетка приняла бактерию внутрь, и они стали жить вместе.</b>'
        : '<small>симбиоз</small><b>Гостья осталась внутри. Следы прошлого: своя кольцевая ДНК, свои рибосомы и две мембраны.</b>')
    ui.text('#oBtn', oStage === 0 ? 'Впустить бактерию' : 'Сначала')
  }
  const origin_ = {
    id: 'origin', st, tab: 'Происхождение', alt: 0.5,
    cam: { t: V(0.4, 3.8, 0), dist: 19, az: 0.05, el: 0.14 },
    html: `
      <h2>Бывшая бактерия</h2>
      <p>По гипотезе симбиоза предки митохондрий были самостоятельными бактериями. Часть их генов потом переехала в ядро клетки.</p>
      <p class="step" id="oStep"></p>
      <div class="actions"><button class="btn primary" id="oBtn" data-act="bring">Впустить бактерию</button><button class="btn" data-go="krebs">§ 42. Колесо Кребса →</button></div>`,
    enter() { ui.zoom(true); mt.visible = false; where.visible = false; origin.visible = true; oStage = 0; tw.clear(); shell.visible = false; bact.position.set(5.2, 3.6, 0.2); paintO(); ui.readout('', '') },
    leave() { tw.clear() },
    act(a) { if (a === 'bring') bring() },
    space() { if (oStage === 0) bring(); else if (oStage === 2) ctx.go('krebs') },
    tags: () => [
      { id: 'hs', html: 'Клетка-хозяин', pts: [atW(-3.8, 3.9, 1.8)], dx: 140, dy: -60, wide: true },
      { id: 'bc', cls: 'blue', html: 'Бактерия', pts: [atW(5.0, 3.9, 0.2)], dx: 10, dy: -90 },
    ],
  }
  return { id: 'mito', nav: '§ 45', short: 'митохондрия', num: '§ 45 · митохондрия', title: 'Митохондрия', views: [parts, where_, origin_] }
}
