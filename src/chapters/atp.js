// § 40: молекула АТФ на каменном постаменте в бирюзовом пруду. Оторвать фосфат, зарядить обратно, мышца.
import * as THREE from 'three'
import { gloss, matte, chrome, gold, mesh, rbox, ball, drum, rod, curveOf, tube, link, plate, tweens, sparkPool, rng, smooth, V } from '../kit.js'
import { motes, plume } from '../fx.js'
import { K, TIME, coin, tire, waterMat } from '../world.js'

const PAL = { top: '#fde3c0', bot: '#f4b98d', glow: '#fff6e4', ao: [0.26, 0.11, 0.08], hemi: '#e9b58f' }

function spring(a, b, parent, coils = 5, r = 0.15) {
  const pts = []
  const n = coils * 12
  for (let i = 0; i <= n; i++) {
    const t = i / n, ang = t * coils * Math.PI * 2
    pts.push(V(a.x + (b.x - a.x) * t, a.y + Math.sin(ang) * r, a.z + Math.cos(ang) * r))
  }
  return tube(curveOf(pts), 0.038, gold(0.25), parent, n * 2)
}

export default function atp(ctx) {
  const { ui } = ctx
  const root = new THREE.Group()
  const tw = tweens()
  const sparks = sparkPool(root, '#ffc04a', 3.2, 200, 0.08)

  // пруд и постамент
  mesh(drum(7.9, 0.3, 0.12, 96), matte(K.stone, 0.88), root, 0, -0.28, 0)
  mesh(new THREE.CircleGeometry(7.25, 96).rotateX(-Math.PI / 2), waterMat('#1fa9a3', '#7fe3d6'), root, 0, 0.04, 0, false)
  mesh(drum(3.9, 0.8, 0.28, 96), matte(K.stone, 0.88), root, 0, 0.02, 0)
  mesh(new THREE.TorusGeometry(3.7, 0.05, 10, 96).rotateX(Math.PI / 2), gold(0.3), root, 0, 0.8, 0)

  motes(root, { min: [-9, 0.5, -5], max: [9, 9, 6], count: 100, size: 0.15, color: '#fff0b8', opacity: 0.95, glow: 1.5 })
  plume(root, { at: [0, 0.1, 0], count: 22, size: 0.6, rise: 1.2, spread: 12, life: 5, opacity: 0.22 })

  // ── молекула ──
  const mol = new THREE.Group()
  mol.position.set(0.3, 3.7, 0)
  root.add(mol)
  const ring6 = new THREE.CylinderGeometry(0.62, 0.62, 0.26, 6).rotateX(Math.PI / 2)
  const ring5 = new THREE.CylinderGeometry(0.5, 0.5, 0.26, 5).rotateX(Math.PI / 2)
  const adenine = new THREE.Group()
  mesh(ring6, gloss(K.violet, 0.25), adenine, -4.0, -0.25, 0)
  mesh(ring5, gloss('#a58be8', 0.25), adenine, -3.1, 0.5, 0)
  mol.add(adenine)
  const ribose = mesh(ring5, gloss(K.sage, 0.25), mol, -1.8, 0, 0)
  rod(V(-3.45, -0.15, 0), V(-2.3, 0, 0), 0.07, chrome(), mol)
  rod(V(-1.3, 0, 0), V(-0.55, 0, 0), 0.07, chrome(), mol)
  const PX = [-0.1, 1.8, 3.7]
  const Pg = PX.map((x, i) => {
    const g = new THREE.Group()
    g.position.set(x, 0, 0)
    mol.add(g)
    mesh(ball(0.5, 32), gloss(i === 2 ? '#ff7d5c' : K.coral, 0.2), g)
    const lab = plate('P', 0.6, 0.6, { color: '#ffffff' })
    lab.position.set(0, 0, 0.51)
    g.add(lab)
    return g
  })
  const springs = [null, spring(V(PX[0] + 0.5, 0, 0), V(PX[1] - 0.5, 0, 0), mol), spring(V(PX[1] + 0.5, 0, 0), V(PX[2] - 0.5, 0, 0), mol)]
  // молекула воды
  const water = new THREE.Group()
  water.visible = false
  mol.add(water)
  mesh(ball(0.16, 18), gloss('#3fc9c0', 0.15), water)
  mesh(ball(0.09, 12), gloss('#ffffff', 0.15), water, 0.16, 0.1, 0)
  mesh(ball(0.09, 12), gloss('#ffffff', 0.15), water, -0.16, 0.1, 0)

  let n = 3
  const NAME = ['', 'АМФ', 'АДФ', 'АТФ']
  function hydrolyze() {
    if (n <= 1 || tw.busy) return
    const i = n - 1
    const bond = V((PX[i - 1] + PX[i]) / 2, 0, 0)
    water.visible = true
    water.position.set(bond.x, 1.8, 0)
    tw.move(water, bond.clone().add(V(0, 0.35, 0)), 0.55, {
      done: () => {
        water.visible = false
        springs[i].visible = false
        sparks.burst(bond.clone().add(mol.position), 36, 3.2, 0.9, 0.6)
        const g = Pg[i]
        tw.move(g, V(PX[i] + 2.2, 2.6, 1.6), 1.1, { arc: 0.7 })
        tw.add(1.1, (e) => g.scale.setScalar(1 - e * 0.85))
        n--
        paint(true)
      },
    })
  }
  function recharge() {
    if (n >= 3 || tw.busy) return
    const i = n
    const g = Pg[i]
    g.scale.setScalar(1)
    g.position.set(PX[i] + 2.2, 2.6, 1.6)
    tw.move(g, V(PX[i], 0, 0), 0.9, {
      arc: 0.5,
      done: () => {
        springs[i].visible = true
        sparks.burst(V(PX[i] - 0.5, 0, 0).add(mol.position), 20, 1.6, 0.6)
        n++
        paint(true)
      },
    })
  }
  function paint(pop = false) {
    const eq = n === 3 ? 'АТФ — три фосфата, энергия запасена' : n === 2 ? 'АТФ + H₂O → АДФ + P + 30,6 кДж/моль' : 'АДФ + H₂O → АМФ + P + 30,6 кДж/моль'
    if (ctx.is('atp')) ui.readout(`${NAME[n]}`, eq, pop)
    ui.html('#aStep', n === 3
      ? '<small>заряжена</small><b>Между фосфатами спрятаны макроэргические связи: в них много энергии.</b>'
      : n === 2 ? '<small>АДФ</small><b>Крайний фосфат оторван, выделилось 30,6 кДж на моль. Можно оторвать ещё один.</b>'
        : '<small>АМФ</small><b>Остался один фосфат. Чтобы собрать АТФ обратно, нужно вернуть ту же энергию.</b>')
    ui.enable('#aHyd', n > 1)
    ui.enable('#aRec', n < 3)
  }

  // ── мышца ──
  const mus = new THREE.Group()
  mus.visible = false
  root.add(mus)
  const PIV = V(-4.3, 3.0, 0)
  mesh(drum(1.1, 3.0, 0.3), gloss(K.sage, 0.35), mus, PIV.x, 0.02, 0)
  const arm = new THREE.Group()
  arm.position.copy(PIV)
  mus.add(arm)
  mesh(rbox(4.4, 0.62, 0.9, 0.22), gloss('#f0d4b4', 0.4), arm, 2.2, 0, 0)
  mesh(ball(0.62, 32), gloss(K.violet, 0.25), arm, 4.7, 0, 0)
  mesh(ball(0.28, 20), chrome(), mus, PIV.x, PIV.y, 0.5)
  const anchor = V(PIV.x + 0.2, 5.9, 0)
  mesh(ball(0.3, 20), chrome(), mus, anchor.x, anchor.y, anchor.z)
  const bicep = link(mus, 0.42, gloss('#e0605a', 0.3))
  const rack = new THREE.Group()
  mus.add(rack)
  mesh(rbox(6.4, 2.5, 0.3, 0.12), matte(K.stone, 0.85), rack, 3.4, 3.4, -0.35)
  const slots = Array.from({ length: 30 }, (_, i) => V(0.9 + (i % 10) * 0.57, 2.6 + Math.floor(i / 10) * 0.75, 0.0))
  const stock = slots.map((p) => coin(rack, p.x, p.y, p.z, 0.72))
  const bin = V(0.5, 0.9, 2.4)
  mesh(drum(1.0, 0.5, 0.2), matte(K.stoneDk, 0.7), mus, bin.x, 0, bin.z)
  let left = 30, count = 0, auto = false, synth = false, ang = -0.55, angTo = -0.55, next = 0, back = 0
  const used = []
  function contract() {
    if (left <= 0 || tw.busy) return
    left--; count++
    const c = stock[left]
    const from = V(c.position.x, c.position.y, c.position.z)
    const to = PIV.clone().add(V(0.4, 0.9, 0.7))
    tw.add(0.5, (e) => c.position.lerpVectors(from, to, e), {
      done: () => {
        tire(c, true)
        angTo = 0.5
        tw.move(c, V(bin.x + (used.length % 3) * 0.3 - 0.3, 0.75 + Math.floor(used.length / 9) * 0.16, bin.z + ((used.length / 3) % 3 | 0) * 0.3 - 0.3), 0.6, { arc: 0.8 })
        used.push(c)
        ctx.later(0.45, () => (angTo = -0.55))
      },
    })
  }
  function resynth() {
    if (!used.length) return
    const c = used.pop()
    tire(c, false)
    const idx = left
    const p = slots[idx]
    tw.move(c, V(p.x, p.y, p.z), 0.5, { arc: 0.6, done: () => sparks.burst(c.position.clone(), 4, 1, 0.4) })
    left++
  }
  function musPaint() {
    ui.text('#mC', count)
    ui.text('#mL', left)
    ui.press('#mAuto', auto)
    ui.press('#mSyn', synth)
    const stuck = left === 0 && !synth
    ui.html('#mStep', stuck ? '<small>запас кончился</small><b>Мышца остановилась. Запаса АТФ хватает всего на 20–30 сокращений.</b>' : synth ? '<small>синтез включён</small><b>АДФ снова превращается в АТФ, и мышца работает дальше.</b>' : '<small>работаем</small><b>Каждое сокращение тратит одну АТФ: монета становится серой (АДФ).</b>')
    if (ctx.is('muscle')) ui.readout(`${left}<small>АТФ в запасе</small>`, synth ? 'синтез идёт' : '')
  }

  const st = {
    root, sun: V(-6, 17, 11), center: V(0, 2, 0), pal: PAL,
    update(t, dt) {
      TIME.value = t
      tw.update(dt); sparks.update(dt)
      mol.position.y = 3.7 + Math.sin(t * 0.8) * 0.1
      mol.rotation.y = Math.sin(t * 0.4) * 0.12
      for (const g of Pg) if (g.scale.x > 0.99) g.rotation.y += 0
      ang += (angTo - ang) * Math.min(1, dt * 7)
      arm.rotation.z = ang
      const b = PIV.clone().add(V(Math.cos(ang) * 1.6 - Math.sin(ang) * 0.35, Math.sin(ang) * 1.6 + Math.cos(ang) * 0.35, 0))
      bicep.set(anchor, b)
      bicep.m.scale.x = bicep.m.scale.z = 0.8 + (ang + 0.55) * 0.55
      if (ctx.is('muscle')) {
        if (auto && t > next && (left > 0)) { next = t + 0.65; contract() }
        if (synth && t > back) { back = t + 0.32; resynth() }
        musPaint()
      }
    },
  }
  const at = (x, y, z) => () => V(x, y, z).add(mol.position).add(root.position)
  const atM = (x, y, z) => () => V(x, y, z).add(root.position)

  const build = {
    id: 'atp', st, tab: 'Строение и энергия', alt: 0.08,
    cam: { t: V(0, 3.4, 0), dist: 31, az: 0.08, el: 0.2 },
    html: `
      <h2>АТФ — монета клетки</h2>
      <p>Аденозинтрифосфорная кислота — нуклеотид из аденина, рибозы и <b>трёх фосфатов</b>. В сырой массе клетки её около 0,04 %, в скелетных мышцах — 0,2–0,5 %.</p>
      <p class="step" id="aStep"></p>
      <div class="actions"><button class="btn primary" id="aHyd" data-act="hyd">Добавить воду</button><button class="btn" id="aRec" data-act="rec">Зарядить обратно</button><button class="btn" data-go="muscle">Мышца →</button></div>`,
    enter() { ui.zoom(false); n = 3; Pg.forEach((g, i) => { g.scale.setScalar(1); g.position.set(PX[i], 0, 0) }); springs.forEach((s) => s && (s.visible = true)); mus.visible = false; mol.visible = true; water.visible = false; tw.clear(); paint() },
    act(a) { if (a === 'hyd') hydrolyze(); if (a === 'rec') recharge() },
    space() { if (n > 1) hydrolyze(); else if (!tw.busy) ctx.go('muscle') },
    tags: () => [
      { id: 'a', cls: 'blue', html: 'Аденин<small>азотистое основание</small>', pts: [at(-3.6, 0.3, 0.2)], dx: -50, dy: -130, wide: true },
      { id: 'r', html: 'Рибоза<small>сахар</small>', pts: [at(-1.8, 0.45, 0.2)], dx: -10, dy: -130, wide: true },
      { id: 'p', cls: 'red', html: 'Три фосфата', pts: [at(PX[1], 0.55, 0.3)], dx: 20, dy: -135 },
      { id: 'b', cls: 'amber', html: 'Макроэргические связи<small>пружины с энергией</small>', pts: [at(PX[1] - 0.9, 0.1, 0.3), at(PX[2] - 0.9, 0.1, 0.3)], dx: 0, dy: 150, wide: true },
    ],
  }
  const muscle = {
    id: 'muscle', st, tab: 'Мышца', alt: 0.1,
    cam: { t: V(0.2, 3.2, 0.5), dist: 31, az: 0.05, el: 0.2 },
    html: `
      <h2>Запас на 20–30 сокращений</h2>
      <p>Чтобы мышца сократилась, клетка тратит АТФ. Запас маленький, поэтому АТФ приходится собирать заново.</p>
      <p class="step" id="mStep"></p>
      <div class="facts"><div><b id="mC">0</b><span>сокращений</span></div><div><b id="mL">30</b><span>АТФ в запасе</span></div></div>
      <div class="actions"><button class="btn primary" data-act="one">Сократить</button><button class="btn" id="mAuto" data-act="auto">Без остановки</button><button class="btn" id="mSyn" data-act="syn">Включить синтез</button></div>
      <div class="actions" style="margin-top:12px"><button class="btn" data-go="ladder">§ 41. Гликолиз →</button></div>`,
    enter() {
      ui.zoom(false); mol.visible = false; mus.visible = true
      tw.clear(); left = 30; count = 0; auto = false; synth = false; ang = angTo = -0.55
      used.length = 0
      stock.forEach((c, i) => { tire(c, false); c.position.set(slots[i].x, slots[i].y, slots[i].z) })
      musPaint()
    },
    leave() { auto = false; synth = false },
    act(a) { if (a === 'one') contract(); if (a === 'auto') { auto = !auto } if (a === 'syn') { synth = !synth } },
    space() { if (left > 0 && !synth) { auto = true } else if (!synth) synth = true; else ctx.go('ladder') },
    tags: () => [
      { id: 'm', cls: 'red', html: 'Мышца<small>сокращается за счёт АТФ</small>', pts: [atM(PIV.x + 1.2, 4.8, 0.3)], dx: -120, dy: -90, wide: true },
      { id: 's', cls: 'amber', html: 'Запас АТФ', pts: [atM(3.4, 4.9, 0)], dx: 20, dy: -60 },
      { id: 'u', html: 'АДФ<small>использованные</small>', pts: [atM(bin.x, 0.9, bin.z)], dx: 20, dy: 70, wide: true },
    ],
  }
  return { id: 'atp', nav: '§ 40', short: 'АТФ', num: '§ 40 · АТФ', title: 'АТФ', views: [build, muscle] }
}
