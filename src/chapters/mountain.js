// Главная гора: обложка, § 44 (костёр и ступени), § 42 (колесо Кребса, цепь), § 46 (опыты).
// Один большой зал: четыре террасы, бак-«плотина» с турбиной, озеро-хранилище монет АТФ.
import * as THREE from 'three'
import { gloss, matte, chrome, gold, glass, light, mesh, rbox, ball, drum, rod, curveOf, tube, plate, tweens, sparkPool, rng, ease, easeOut, smooth, V } from '../kit.js'
import { motes, plume, dress, lily, bob, birds } from '../fx.js'
import { K, TIME, pool, fall, coin, tire, vault, tree, cloud, hill, glucose, waterMat, streamMat } from '../world.js'

const PAL = { top: '#b4e1ee', bot: '#f6e7cc', glow: '#fffbf0', ao: [0.07, 0.19, 0.2], hemi: '#8fcfc8' }
const TT = [
  { x: -6.3, z: -4.4, top: 7.4, rx: 2.5, rz: 2.0, seed: 3 },
  { x: -3.6, z: -2.2, top: 5.8, rx: 2.7, rz: 2.1, seed: 5 },
  { x: -0.6, z: 0.0, top: 4.2, rx: 2.9, rz: 2.2, seed: 8 },
  { x: 3.6, z: 2.4, top: 2.6, rx: 3.8, rz: 2.4, seed: 11 },
]
const TANK = { x: 5.8, z: -0.3, base: 4.5, r: 1.55, h: 2.3 }
const BX = [4.9, 5.8, 6.7]
const BZ = 2.15
const GAUGE = 200

export default function mountain(ctx) {
  const { ui } = ctx
  const root = new THREE.Group()
  const tw = tweens()
  const sparks = sparkPool(root, '#ffc04a', 3.2, 240, 0.08)
  const heat = sparkPool(root, '#ff6a3d', 3.4, 200, 0.1)
  const R = rng(9)

  // ── земля, холмы, небо ──
  mesh(drum(13, 0.6, 0.28, 120), matte('#cfe3c6', 0.9), root, 0, -0.6, 0)
  hill(root, -4.5, -9, 12, 9.4, 4.6, '#ecd3b2')
  hill(root, 7.5, -8, 6.5, 6.2, 3.6, '#dcc09c')
  hill(root, -12, -6, 4.2, 4.2, 3, '#dfc5a3')
  const clouds = [cloud(root, -9, 11.5, -7, 1.5), cloud(root, 3, 13, -10, 1.9), cloud(root, 11, 9.5, -3, 1.1)]
  clouds.forEach((c) => (c.userData.x0 = c.position.x))
  for (const [x, z, s] of [[-4.9, 5.4, 1.1], [-3.4, 6.6, 0.9], [-8.2, -0.6, 1.5], [8.6, -2.6, 1.2], [9.8, 0.6, 1.5], [9.2, 3.4, 1.0]]) tree(root, x, 0, z, s, R() > 0.5 ? K.sage : '#7bb99a')

  // ── террасы и водопады ──
  const P = TT.map((t) => pool(root, t))
  const lake = pool(root, { x: 6.0, z: 5.9, top: 0.9, rx: 2.5, rz: 1.5, seed: 16, ribs: 8 })
  const lip = (p, dx) => p.z + p.rz * Math.sqrt(1 - (dx / p.rx) ** 2) * 0.96
  fall(root, P[0].x + 1.2, lip(P[0], 1.2) + 0.02, P[0].y, P[1].y, 1.5)
  fall(root, P[1].x + 1.2, lip(P[1], 1.2) + 0.02, P[1].y, P[2].y, 1.6)
  fall(root, P[2].x + 1.4, lip(P[2], 1.4) + 0.02, P[2].y, P[3].y, 1.7)
  fall(root, 6.1, lip(P[3], 2.5) - 0.05, P[3].y, lake.y, 1.5)
  const y4 = P[3].y
  // одежда мира: пена, дерновины, кувшинки, пар у водопадов, пылинки, птицы
  P.forEach((p, i) => dress(p, { count: 18 + i * 4, flowers: 6 }))
  dress(lake, { count: 14, flowers: 5 })
  const lilies = [[-7.5, -4.3, P[0]], [-5.2, -5.0, P[0]], [-4.9, -1.9, P[1]], [-2.3, -2.6, P[1]], [4.5, 5.2, lake], [7.7, 6.3, lake], [4.7, 6.8, lake], [7.4, 5.0, lake]].map(([x, z, p], i) => lily(root, x, p.y + 0.01, z, 0.8 + (i % 3) * 0.15, i % 2 === 0))
  for (const [x, z, y] of [[P[0].x + 1.2, lip(P[0], 1.2) + 0.25, P[1].y], [P[1].x + 1.2, lip(P[1], 1.2) + 0.25, P[2].y], [P[2].x + 1.4, lip(P[2], 1.4) + 0.25, P[3].y], [6.1, lip(P[3], 2.5) + 0.2, lake.y]]) {
    plume(root, { at: [x, y + 0.1, z], count: 16, size: 0.55, rise: 0.9, spread: 1.2, sway: 0.12, life: 3.2, opacity: 0.4, grow: 1.4 })
    plume(root, { at: [x, y + 0.05, z], count: 10, size: 0.16, rise: 0.7, spread: 1.1, life: 1.3, opacity: 0.95, grow: 0.2, arc: 1, glow: 1.15 })
  }
  motes(root, { min: [-12, 0.6, -9], max: [12, 12, 10], count: 110, size: 0.16, color: '#fff0b8', opacity: 0.95, glow: 1.5 })
  motes(root, { min: [-8, 0.2, -6], max: [9, 3, 8], count: 40, size: 0.1, color: '#c9fff4', opacity: 0.9, glow: 1.6, seed: 9, drift: [0.02, 0.05, 0.01] })
  const flock = birds(root, { n: 5, center: [-1, 9.6, -6], r: 16 })

  // ── хранилище монет ──
  const vlt = vault(root, lake.x, lake.y, lake.z + 0.1, 40, 1.15)
  let booked = 0, atp = 0
  const live = new Set()
  const spot = (p, dx = 0, dz = 0, dy = 0.5) => V(p.x + dx, p.y + dy, p.z + dz)

  // ── гора: колонна-основание бака и сам бак (протоны копятся «за плотиной») ──
  mesh(drum(1.9, TANK.base, 0.3, 64), matte(K.stone, 0.88), root, TANK.x, 0, TANK.z)
  mesh(new THREE.TorusGeometry(1.62, 0.07, 12, 72).rotateX(Math.PI / 2), gold(0.3), root, TANK.x, TANK.base + 0.03, TANK.z)
  const tankGlass = mesh(new THREE.CylinderGeometry(TANK.r, TANK.r, TANK.h, 64, 1, true), glass('#effffc', 0.035, 0.6), root, TANK.x, TANK.base + TANK.h / 2, TANK.z)
  tankGlass.renderOrder = 5
  mesh(new THREE.TorusGeometry(TANK.r, 0.05, 12, 72).rotateX(Math.PI / 2), chrome(), root, TANK.x, TANK.base + TANK.h, TANK.z)
  mesh(new THREE.TorusGeometry(TANK.r + 0.01, 0.025, 8, 72).rotateX(Math.PI / 2), gold(0.3), root, TANK.x, TANK.base + 0.14 + 0.97 * (TANK.h - 0.3), TANK.z)
  const mk = plate('200 мВ', 1.1, 0.34, { color: '#9a6200', bg: 'rgba(255,255,255,.85)' })
  mk.position.set(TANK.x + 0.55, TANK.base + 0.14 + 0.97 * (TANK.h - 0.3) + 0.22, TANK.z + TANK.r + 0.03)
  root.add(mk)
  const tankWater = mesh(new THREE.CylinderGeometry(TANK.r - 0.07, TANK.r - 0.07, 1, 48), gloss('#28bdb3', 0.2), root, TANK.x, TANK.base, TANK.z, false)
  const tankTop = mesh(new THREE.CircleGeometry(TANK.r - 0.07, 48).rotateX(-Math.PI / 2), waterMat('#35c7bc', '#9ee9dd'), root, TANK.x, TANK.base, TANK.z, false)
  const holeMesh = mesh(new THREE.CircleGeometry(0.24, 24), new THREE.MeshBasicMaterial({ color: '#2a1410' }), root, TANK.x + 0.55, TANK.base + 0.45, TANK.z + Math.sqrt(TANK.r ** 2 - 0.55 ** 2) + 0.01, false)
  holeMesh.visible = false
  const leakStream = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 1, 1, 1), streamMat('#ffa36b'))
  leakStream.visible = false
  root.add(leakStream)

  // ── блоки дыхательной цепи: ступени разной высоты, насосы, трубы к баку ──
  const HB = [1.0, 0.88, 0.76]
  const NAMES = ['I', 'III', 'IV']
  const blocks = BX.map((x, i) => {
    const g = new THREE.Group()
    g.position.set(x, y4, BZ)
    root.add(g)
    mesh(rbox(0.66, HB[i], 0.7, 0.13), gloss(['#2cb3a9', '#3f86e0', '#8d70d8'][i], 0.28), g, 0, HB[i] / 2, 0)
    mesh(new THREE.TorusGeometry(0.33, 0.035, 8, 24), chrome(), g, 0, HB[i] + 0.01, 0.0).rotation.x = Math.PI / 2
    const lab = plate(NAMES[i], 0.5, 0.36, { color: '#ffffff' })
    lab.position.set(0, HB[i] * 0.5, 0.362)
    g.add(lab)
    const rot = new THREE.Group()
    rot.position.set(0, HB[i] + 0.2, 0.0)
    g.add(rot)
    for (let k = 0; k < 3; k++) {
      const b = mesh(rbox(0.46, 0.06, 0.1, 0.03), gold(0.25), rot)
      b.rotation.y = (k / 3) * Math.PI
    }
    mesh(ball(0.07, 12), chrome(), rot)
    const path = curveOf([V(x, y4 + HB[i], BZ - 0.05), V(x, y4 + HB[i] + 0.35, BZ - 0.3), V(x, 3.85, 1.78), V(x, 4.55, 1.62), V(x, 4.85, 1.1)])
    tube(path, 0.12, glass('#dffcf8', 0.05, 0.7), root, 60).renderOrder = 4
    return { g, rot, path, top: V(x, y4 + HB[i] + 0.22, BZ), spin: 0 }
  })
  const O2 = mesh(ball(0.3, 28), gloss(K.coral, 0.2), root, 7.55, y4 + 0.3, BZ - 0.1)
  const o2Lab = plate('O₂', 0.62, 0.34, { color: '#ffffff' })
  o2Lab.position.set(0, 0, 0.31)
  O2.add(o2Lab)
  const drops = Array.from({ length: 14 }, () => { const m = mesh(ball(0.09, 12), gloss('#40d0c6', 0.15), root, 0, -30, 0, false); return { m, t: 1, k: 0 } })

  // ── турбина (АТФ-синтетаза) под сливом бака ──
  const TURB = V(3.95, 3.45, 1.0)
  mesh(rbox(0.42, 1.2, 0.5, 0.1), matte(K.stoneDk, 0.7), root, TURB.x - 0.55, TURB.y - 0.55, TURB.z - 0.15)
  mesh(rbox(0.42, 1.2, 0.5, 0.1), matte(K.stoneDk, 0.7), root, TURB.x + 0.55, TURB.y - 0.55, TURB.z - 0.15)
  const turb = new THREE.Group()
  turb.position.copy(TURB)
  root.add(turb)
  mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.3, 16).rotateX(Math.PI / 2), chrome(), turb)
  const heads = new THREE.Group()
  turb.add(heads)
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2
    const v = mesh(rbox(0.22, 0.46, 0.34, 0.07), gold(0.2), heads, Math.cos(a) * 0.55, Math.sin(a) * 0.55, 0)
    v.rotation.z = a
  }
  mesh(new THREE.TorusGeometry(0.46, 0.04, 8, 36), chrome(), heads)
  const spout = tube(curveOf([V(4.45, 4.9, 0.35), V(4.2, 4.86, 0.6), V(4.0, 4.78, 0.85)]), 0.11, chrome(), root, 24)
  const stream = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 1, 1, 1), streamMat('#8fe6da'))
  root.add(stream)
  stream.visible = false

  // ── колесо Кребса на террасе 3 ──
  const WC = V(-0.2, P[2].y + 0.95, 0.35)
  const wheel = new THREE.Group()
  wheel.position.copy(WC)
  root.add(wheel)
  const wr = 1.3
  mesh(new THREE.TorusGeometry(wr, 0.09, 14, 80), gold(0.25), wheel)
  mesh(new THREE.TorusGeometry(wr * 0.5, 0.05, 10, 60), chrome(), wheel)
  mesh(ball(0.2, 20), chrome(), wheel)
  const buckets = []
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2
    const sp = rod(V(0, 0, 0), V(Math.cos(a) * wr, Math.sin(a) * wr, 0), 0.04, chrome(), wheel)
    const b = new THREE.Group()
    b.position.set(Math.cos(a) * wr, Math.sin(a) * wr, 0)
    b.rotation.z = a + Math.PI / 2
    wheel.add(b)
    mesh(rbox(0.5, 0.18, 0.5, 0.06), matte(K.stone, 0.7), b, 0, -0.05, 0)
    buckets.push(b)
  }
  const axleL = rod(V(WC.x - 0.9, P[2].y, WC.z), V(WC.x - 0.05, WC.y, WC.z - 0.05), 0.07, chrome(), root)
  const axleR = rod(V(WC.x + 0.9, P[2].y, WC.z), V(WC.x + 0.05, WC.y, WC.z - 0.05), 0.07, chrome(), root)
  // топливо и «груз» колеса: ацетил, переносчики
  const acetyl = new THREE.Group()
  acetyl.visible = false
  root.add(acetyl)
  mesh(ball(0.17, 18), gloss(K.amber, 0.2), acetyl, -0.14, 0, 0)
  mesh(ball(0.17, 18), gloss(K.amber, 0.2), acetyl, 0.14, 0, 0)
  const bubbles = Array.from({ length: 8 }, () => { const m = mesh(ball(0.15, 16), gloss(K.coral, 0.2), root, 0, -30, 0, false); return { m, t: 1, from: V(0, 0, 0) } })
  const carriers = Array.from({ length: 8 }, () => { const m = new THREE.Group(); root.add(m); m.visible = false; mesh(ball(0.14, 16), gloss(K.blue, 0.2), m); mesh(ball(0.07, 12), gloss('#ffffff', 0.2), m, 0.14, 0.08, 0); return { m } })

  // ── глюкоза (две половинки для гликолиза) ──
  const gem = glucose(root, 1.1)
  const { atoms, hub, ring } = gem.userData
  const GA = new THREE.Group(), GB = new THREE.Group()
  gem.add(GA, GB)
  atoms.forEach((a, i) => (i < 3 ? GA : GB).add(a))

  // ── костёр и вторая глюкоза над ним ──
  const FIRE = V(-6.4, 0, 3.0)
  const fire = new THREE.Group()
  fire.position.copy(FIRE)
  root.add(fire)
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2
    const s = mesh(ball(0.2 + R() * 0.07, 14), matte(i % 2 ? '#b6aa97' : '#cfc3ae', 0.85), fire, Math.cos(a) * 0.82, 0.12, Math.sin(a) * 0.82)
    s.scale.set(1.2, 0.8, 1)
  }
  mesh(new THREE.CircleGeometry(0.7, 24).rotateX(-Math.PI / 2), matte('#3b312b', 0.95), fire, 0, 0.02, 0, false)
  for (let i = 0; i < 4; i++) {
    const l = mesh(new THREE.CylinderGeometry(0.075, 0.075, 1.2, 10).rotateZ(Math.PI / 2), matte('#7a5636', 0.8), fire, 0, 0.2 + (i % 2) * 0.16, 0)
    l.rotation.y = (i / 4) * Math.PI
  }
  const flames = [[0.38, 1.0, '#ff6a2d', 0], [0.28, 0.8, '#ffa63a', 0.18], [0.18, 0.55, '#ffe28a', -0.14]].map(([r, h, c, ox], i) => {
    const m = mesh(new THREE.ConeGeometry(r, h, 18, 1, true), light(c, 2.4 - i * 0.2), fire, ox, 0.4 + h / 2, ox * 0.6, false)
    m.material.side = THREE.DoubleSide
    m.userData.h = h
    return m
  })
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2
    rod(V(FIRE.x + Math.cos(a) * 1.15, 0, FIRE.z + Math.sin(a) * 1.15), V(FIRE.x, 3.1, FIRE.z), 0.04, chrome(), root)
  }
  const gem2 = glucose(root, 1.0)
  gem2.position.set(FIRE.x, 2.35, FIRE.z)
  gem2.rotation.x = -0.4
  let fireK = 0, fireTarget = 0, burnt = false

  // ── состояние спуска ──
  let wheelAngle = 0, wheelTo = 0, step = 0, turns = 0, co2n = 0, carriersN = 0, wheelAuto = false, wheelNext = 0
  const chain = { L: 0, auto: false, o2: true, leak: false, heads: true, made: 0, nextFeed: 0, coinGap: 0, temp: 0, stuck: 0, turbSpeed: 0 }
  let runId = 0
  const lat = (d, f) => { const id = runId; ctx.later(d, () => { if (id === runId) f() }) }
  let pending = []

  const gemSpot = (i) => [spot(P[0], 0, 0.5, 0.55), spot(P[1], 0, 0.5, 0.55), spot(P[2], -0.9, 1.0, 0.55), spot(P[3], -1.0, 0.3, 0.55)][i]

  function resetGem() {
    gem.visible = true
    gem.position.copy(gemSpot(0))
    gem.scale.setScalar(1.1)
    GA.position.set(0, 0, 0)
    GB.position.set(0, 0, 0)
    GA.scale.setScalar(1); GB.scale.setScalar(1)
    hub.visible = ring.visible = true
  }
  function clearFlow() {
    runId++
    tw.clear()
    for (const c of live) root.remove(c)
    live.clear()
    pending.length = 0
    booked = 0; atp = 0; vlt.set(0)
  }

  function earn(n, from, { delay = 0, gap = 0.08, then } = {}) {
    for (let k = 0; k < n; k++) {
      const slot = booked++
      const c = coin(root, from.x, from.y, from.z, 0.9)
      c.visible = false
      live.add(c)
      const to = vlt.pos(slot)
      tw.add(0.9, (e, kk) => {
        c.visible = true
        c.position.lerpVectors(from, to, e)
        c.position.y += Math.sin(kk * Math.PI) * 1.6
        c.rotation.y = kk * 8
      }, { delay: delay + k * gap, done: () => { live.delete(c); root.remove(c); vlt.show(slot); atp++; sparks.burst(to, 4, 1.2, 0.4); then?.(atp) } })
    }
  }
  const total = () => atp

  // ── спуск глюкозы по террасам ──
  function toStage(i, speed = 1) {
    const dur = 1.2 / speed
    if (i === 0) { resetGem(); return }
    gem.userData.stage = i
    tw.move(gem, gemSpot(i), dur, { arc: 1.4 })
    lat(dur + 0.05, () => arrive(i, speed))
  }
  function arrive(i, speed) {
    if (i === 1) {
      hub.visible = ring.visible = false
      tw.add(0.7, (e) => { GA.position.x = -0.55 * e; GB.position.x = 0.55 * e })
      earn(2, gem.position.clone().add(V(0, 0.4, 0)), { delay: 0.5 / speed, gap: 0.25 / speed })
      heat.burst(gem.position, 12, 1.4, 0.7, 1)
    } else if (i === 2) {
      for (let k = 0; k < 6; k++) lat(0.1 + k * 0.2 / speed, () => bubble(gem.position.clone().add(V((k % 2 ? 0.4 : -0.4), 0.2, 0))))
      tw.add(0.6, (e) => { GA.scale.setScalar(1 - 0.35 * e); GB.scale.setScalar(1 - 0.35 * e) })
      spinWheel(2, speed)
      earn(2, WC.clone().add(V(0, 1.7, 0)), { delay: 1.2 / speed, gap: 0.35 / speed })
    } else if (i === 3) {
      tw.add(1.0, (e) => { gem.scale.setScalar(1.1 * (1 - e)) }, { done: () => { gem.visible = false } })
      chain.auto = true
      chain.made = 34
      chain.demo = 4.6 / speed
      const from = TURB.clone().add(V(0, 0.9, 0.2))
      earn(34, from, { delay: 0.8 / speed, gap: 0.095 / speed })
      for (let k = 0; k < 6; k++) lat(1 + k * 0.5 / speed, () => sparks.burst(spot(P[3], 1.2 + k * 0.3, 1.0, 0.1), 5, 1.5, 0.5))
    }
  }
  function runAll(speed = 1, done) {
    clearFlow(); resetGem(); resetChain(); resetWheel()
    lat(0.6 / speed, () => toStage(1, speed))
    lat(4.2 / speed, () => toStage(2, speed))
    lat(8.4 / speed, () => toStage(3, speed))
    lat(14.8 / speed, () => done?.())
  }

  function bubble(from) {
    const b = bubbles.find((x) => x.t >= 1) || bubbles[0]
    b.t = 0
    b.from.copy(from)
    co2n++
  }

  // ── колесо ──
  function resetWheel() {
    wheelAngle = wheelTo = 0; step = 0; turns = 0; co2n = 0; carriersN = 0; wheelAuto = false
    wheel.rotation.z = 0
    acetyl.visible = false
    carriers.forEach((c) => (c.m.visible = false))
  }
  function spinWheel(n, speed = 1) { wheelTo -= n * Math.PI * 2; wheelAuto = false; wheelSpeed = 1.6 * speed }
  let wheelSpeed = 1.3
  const bucketPos = (i) => V(0, 0, 0).setFromMatrixPosition(buckets[i].matrixWorld)
  const KSTEPS = [
    ['Ацетил-КоА входит', 'К колесу подходит ацетил: два углерода.'],
    ['Первый CO₂', 'Один углерод уходит углекислым газом, водород садится на НАД.'],
    ['Второй CO₂', 'Ещё один углерод вылетает, ещё один НАД забирает водород.'],
    ['Рождается АТФ', 'Оборот отдаёт одну молекулу АТФ.'],
    ['ФАД берёт водород', 'Переносчик ФАД забирает пару атомов водорода.'],
    ['Ещё НАД', 'Последний переносчик загружен.'],
    ['Колесо готово', 'Исходная кислота восстановилась, можно начинать заново.'],
    ['Оборот завершён', 'За оборот: 2 CO₂, 3 НАД, 1 ФАД и 1 АТФ. На одну глюкозу два оборота.'],
  ]
  function wheelStep() {
    if (turns >= 2) { resetWheel() }
    const s = step % 8
    wheelTo -= Math.PI / 4
    wheelSpeed = 1.8
    const top = WC.clone().add(V(0, wr, 0))
    lat(0.45, () => {
      if (s === 0) { acetyl.visible = true; acetyl.position.copy(top).add(V(0, 1.3, 0)); tw.move(acetyl, top.clone().add(V(0, 0.1, 0)), 0.5, { arc: 0.3, done: () => (acetyl.visible = false) }) }
      if (s === 1 || s === 2) { bubble(top.clone().add(V(0, 0.2, 0))); load(true) }
      if (s === 3) earn(1, top.clone().add(V(0, 0.4, 0)), { gap: 0 })
      if (s === 4) load(false)
      if (s === 5) load(true)
    })
    step++
    if (step % 8 === 0) turns++
  }
  function load(nad) {
    carriersN++
    const c = carriers.find((x) => !x.m.visible)
    if (!c) return
    c.m.visible = true
    c.m.children[0].material = gloss(nad ? K.blue : '#f08a2c', 0.2)
    const from = WC.clone().add(V(-0.1, wr * 0.9, 0.3))
    const to = V(BX[0] - 0.15, blocks[0].top.y + 0.55, BZ)
    c.m.position.copy(from)
    tw.add(1.4, (e, k) => {
      c.m.position.lerpVectors(from, to, e)
      c.m.position.y += Math.sin(k * Math.PI) * 1.6
    }, { done: () => { c.m.visible = false; if (ctx.is('krebs') || ctx.is('chain') || ctx.is('lab')) feed() } })
  }

  // ── цепь: электрон прыгает по ступеням, насосы поднимают протоны в бак ──
  const stuckE = []
  let elecBusy = 0
  function feed() {
    if (elecBusy > 2) return
    elecBusy++
    const hops = [V(BX[0], blocks[0].top.y + 0.35, BZ), V(BX[1], blocks[1].top.y + 0.35, BZ), V(BX[2], blocks[2].top.y + 0.35, BZ), V(7.2, blocks[2].top.y + 0.2, BZ)]
    let t0 = 0
    const e = mesh(ball(0.13, 16), light('#fff0a0', 2.6), root, hops[0].x - 0.5, hops[0].y + 0.8, hops[0].z, false)
    live.add(e)
    hops.forEach((h, i) => {
      const from = i ? hops[i - 1] : V(h.x - 0.5, h.y + 0.8, h.z)
      const to = i === 3 && !chain.o2 ? hops[2].clone().add(V(0.0, 0, 0)) : h
      tw.add(0.5, (k, kk) => { e.position.lerpVectors(from, to, k); e.position.y += Math.sin(kk * Math.PI) * 0.55 }, {
        delay: t0,
        done: () => {
          if (i < 3) pump(i)
          if (i === 3) {
            if (chain.o2) { elecBusy--; live.delete(e); root.remove(e); H2O() } else { chain.stuck++; stuckE.push(e); e.material = light('#ff5a3c', 2.4); heat.burst(e.position, 6, 1, 0.5) }
          }
        },
      })
      t0 += 0.55
    })
  }
  function H2O() {
    sparks.burst(O2.position.clone().add(V(0, 0.3, 0)), 8, 1.6, 0.6, 1)
    O2.scale.setScalar(1.25)
    tw.add(0.5, (k) => O2.scale.setScalar(1.25 - 0.25 * k))
  }
  function pump(i) {
    blocks[i].spin = 1
    const d = drops.find((x) => x.t >= 1)
    if (!d) return
    d.t = 0; d.k = i
  }
  const dL = [0.016, 0.016, 0.012]
  function resetChain() {
    Object.assign(chain, { L: 0, auto: false, o2: true, leak: false, heads: true, made: 0, nextFeed: 0, coinGap: 0, temp: 0, stuck: 0, demo: 0 })
    elecBusy = 0
    stuckE.length = 0
    heads.visible = true
    holeMesh.visible = false
    leakStream.visible = false
    O2.material = gloss(K.coral, 0.2)
  }
  const mV = () => Math.round(chain.L * GAUGE)

  function chainUpdate(dt) {
    const c = chain
    // автоподача электронов
    if (c.demo > 0) { c.demo -= dt; if (c.demo <= 0) c.auto = false }
    if (c.auto && (c.nextFeed -= dt) <= 0) { c.nextFeed = c.demo > 0 ? 0.42 : 0.95; if (c.o2 || c.stuck < 3) feed() }
    // капли-протоны в трубах
    for (const d of drops) {
      if (d.t >= 1) { d.m.position.y = -30; continue }
      d.t += dt / 1.1
      if (d.t >= 1) { c.L = Math.min(1.02, c.L + dL[d.k]); continue }
      blocks[d.k].path.getPointAt(smooth(0, 1, d.t), d.m.position)
    }
    for (const b of blocks) { b.spin = Math.max(0, b.spin - dt * 0.9); b.rot.rotation.y += dt * (0.6 + b.spin * 14) }
    // утечка
    if (c.leak) {
      c.L = Math.max(0, c.L - dt * 0.07 * (0.3 + c.L))
      c.temp = Math.min(1, c.temp + dt * 0.08 * c.L)
      if (c.L > 0.04 && (Math.random() < dt * 14)) heat.burst(V(TANK.x + 0.6, TANK.base + 0.5, TANK.z + TANK.r + 0.2), 2, 1.2, 0.7, 1.2)
    } else c.temp = Math.max(0, c.temp - dt * 0.2)
    // турбина: открывается при ~200 мВ
    const open = c.L >= 0.95 || (c.turbSpeed > 0.1 && c.L > 0.7)
    let want = 0
    if (open && !c.leak) {
      want = 1
      c.L = Math.max(0.7, c.L - dt * 0.05)
      if (c.heads && c.made < 34 && (c.coinGap -= dt) <= 0) {
        c.coinGap = 0.5
        c.made++
        earn(1, TURB.clone().add(V(0, 0.9, 0.2)), { gap: 0, then: () => {} })
      }
    }
    c.turbSpeed += (want - c.turbSpeed) * Math.min(1, dt * 2)
    heads.rotation.z -= dt * (c.heads ? c.turbSpeed * 5 : 0)
    stream.visible = c.turbSpeed > 0.05 || c.L > 0.9
    // слив
    if (c.demo > 0) c.L += (1 - c.L) * Math.min(1, dt * 1.2)
    // бак
    const h = 0.14 + Math.min(1, c.L) * (TANK.h - 0.3)
    tankWater.scale.y = h
    tankWater.position.y = TANK.base + h / 2
    tankTop.position.y = TANK.base + h
    stream.visible = c.turbSpeed > 0.15
    if (stream.visible) {
      const yTop = 4.8, yBot = y4 + 0.05
      stream.scale.set(1, yTop - yBot, 1)
      stream.position.set(4.0, (yTop + yBot) / 2, 0.88)
    }
    if (c.leak && c.L > 0.04) {
      leakStream.visible = true
      const yT = TANK.base + 0.45, yB = y4 + 0.05
      leakStream.scale.set(1, yT - yB, 1)
      leakStream.position.set(TANK.x + 0.55, (yT + yB) / 2, TANK.z + Math.sqrt(TANK.r ** 2 - 0.55 ** 2) + 0.2)
    } else leakStream.visible = false
  }

  function setBroken(kind) {
    const c = chain
    if (kind === 'fix') { c.o2 = true; c.leak = false; c.heads = true; heads.visible = true; holeMesh.visible = false; O2.material = gloss(K.coral, 0.2); c.stuck = 0; stuckE.forEach((e) => { live.delete(e); root.remove(e) }); stuckE.length = 0; elecBusy = 0; return }
    if (kind === 'o2') { c.o2 = false; O2.material = matte('#6a6460', 0.9) }
    if (kind === 'leak') { c.leak = true; holeMesh.visible = true }
    if (kind === 'heads') { c.heads = false; heads.visible = false; sparks.burst(TURB.clone().add(V(0, 0.2, 0.3)), 16, 2.2, 0.8, 1) }
  }

  // ── кадр ──
  const st = {
    root, sun: V(-9, 17, 11), center: V(0, 3, 0), pal: PAL,
    update(t, dt) {
      TIME.value = t
      tw.update(dt); sparks.update(dt); heat.update(dt)
      clouds.forEach((c, i) => { c.position.y = c.userData.base + Math.sin(t * 0.25 + i * 2) * 0.18; c.position.x = c.userData.x0 + Math.sin(t * 0.04 + i * 2.2) * 2.2 })
      lilies.forEach((l) => bob(l, t))
      flock.update(t)
      // гем покачивается, пока ждёт
      if (gem.visible) { gem.rotation.y = Math.sin(t * 0.7) * 0.25; gem.position.y += Math.sin(t * 1.7) * 0.0025 }
      gem2.rotation.y += dt * 0.6
      // колесо
      if (wheelAuto && t > wheelNext && ctx.is('krebs')) { wheelNext = t + 1.6; wheelStep() }
      wheelAngle += (wheelTo - wheelAngle) * Math.min(1, dt * wheelSpeed * 2.2)
      wheel.rotation.z = wheelAngle
      for (const b of buckets) b.rotation.z = -wheelAngle // ковши остаются горизонтальными
      // пузырьки CO₂
      for (const b of bubbles) {
        if (b.t >= 1) { b.m.position.y = -30; continue }
        b.t += dt / 1.8
        b.m.position.set(b.from.x + Math.sin(b.t * 6 + b.from.x) * 0.15, b.from.y + b.t * 2.4, b.from.z + 0.1)
        b.m.scale.setScalar(1 - smooth(0.7, 1, b.t))
      }
      // костёр
      fireK += (fireTarget - fireK) * Math.min(1, dt * 3)
      flames.forEach((f, i) => {
        const fl = 0.85 + Math.sin(t * (9 + i * 3) + i) * 0.12 + Math.sin(t * 17 + i * 2) * 0.05
        f.visible = fireK > 0.03
        f.scale.set(fireK * (1 + i * 0.1), fireK * fl * 1.35, fireK * (1 + i * 0.1))
        f.position.y = 0.4 + (f.userData.h * f.scale.y) / 2
      })
      if (fireK > 0.5 && Math.random() < dt * 24) heat.burst(V(FIRE.x, 1.2, FIRE.z), 1, 1.4, 1.2, 2.2)
      chainUpdate(dt)
    },
  }

  // ── общие помощники для видов ──
  const at = (x, y, z) => () => V(x, y, z).add(root.position)
  const readAtp = (note) => ui.readout(`${atp}<small>АТФ</small>`, note ?? '')
  const HOME = { t: V(-0.2, 3.7, -0.2), dist: 40, az: 0.14, el: 0.46 }

  // ───────────── обложка ─────────────
  let busy = false
  function start() {
    if (busy) return
    busy = true
    runAll(0.8, () => { busy = false; if (ctx.is('cover')) ctx.next() })
  }
  const cover = {
    id: 'start', nav: 'Старт', short: '', num: '', title: 'Начало', alt: 0,
    views: [{
      id: 'cover', st, cam: HOME, alt: 0,
      enter() { busy = false; clearFlow(); resetGem(); resetChain(); resetWheel() },
      space: start, act: (n) => n === 'start' && start(),
      tick() { if (busy) readAtp('Каждая монета — одна молекула АТФ') },
    }],
  }

  // ───────────── § 44 ─────────────
  let fireMode = null
  function burn() {
    if (fireMode) return
    fireMode = 'fire'
    clearFlow(); resetGem(); gem.visible = true
    fireTarget = 1
    gem2.visible = true
    gem2.scale.setScalar(1)
    lat(1.1, () => {
      tw.add(0.9, (e) => gem2.scale.setScalar(1 - e), { done: () => (gem2.visible = false) })
      heat.burst(V(FIRE.x, 2.3, FIRE.z), 90, 3.4, 1.4, 2.5)
      sparks.burst(V(FIRE.x, 2.3, FIRE.z), 24, 3, 1.1, 1.5)
    })
    lat(3.6, () => { fireTarget = 0.2 })
    paintFire()
  }
  function cell() {
    if (fireMode === 'cell') return
    fireMode = 'cell'
    fireTarget = 0
    runAll(1.15, () => { paintFire() })
    paintFire()
  }
  function paintFire() {
    const t = fireMode === 'fire' ? '<small>костёр</small><b>Вся энергия вылетела сразу — светом и теплом. АТФ: ноль.</b>'
      : fireMode === 'cell' ? '<small>клетка</small><b>Электрон спускается по ступеням, и на каждой часть энергии запасается в АТФ.</b>'
        : '<small>выбери</small><b>Брось глюкозу в костёр или пусти её по ступеням клетки.</b>'
    ui.html('#fStep', t)
  }
  const fireView = {
    id: 'fire', st, tab: 'Костёр и клетка', alt: 0,
    cam: { t: V(-2.4, 3.2, 0.8), dist: 31, az: 0.3, el: 0.34 },
    html: `
      <h2>Костёр или ступени?</h2>
      <p>Энергетический обмен — это <b>окисление</b>: электроны переходят от доноров к акцепторам. В костре вся энергия вылетает сразу — светом и теплом.</p>
      <p class="step" id="fStep"></p>
      <div class="actions"><button class="btn primary" data-act="burn">Поджечь костёр</button><button class="btn" data-act="cell">Окислить в клетке</button></div>
      <div class="actions" style="margin-top:12px"><button class="btn" data-go="stages">Три этапа →</button></div>`,
    enter() { ui.zoom(true); fireMode = null; fireTarget = 0; burnt = false; clearFlow(); resetGem(); resetChain(); resetWheel(); gem2.visible = true; gem2.scale.setScalar(1); paintFire(); readAtp('') },
    leave() { fireTarget = 0 },
    act(n) { if (n === 'burn') burn(); if (n === 'cell') cell() },
    space() { if (!fireMode) burn(); else if (fireMode === 'fire') cell(); else ctx.go('stages') },
    tick() { if (fireMode === 'fire') ui.readout('0<small>АТФ</small>', 'всё ушло в тепло и свет'); else if (fireMode === 'cell') readAtp(atp >= 38 ? 'в АТФ ушла заметная часть энергии' : 'монета за монетой'); else ui.readout('', '') },
    tags: () => fireMode ? [] : [
      { id: 'fire', cls: 'red', html: 'Костёр<small>всё сразу</small>', pts: [at(FIRE.x, 1.0, FIRE.z)], dx: -40, dy: -110 },
      { id: 'cell', cls: 'blue', html: 'Клетка<small>по ступеням</small>', pts: [at(-3.6, P[1].y + 0.3, -1.4)], dx: 170, dy: -90, wide: true },
    ],
  }

  let stage = -1
  const STG = [
    { k: 'Подготовительный', t: 'В пищеварительном тракте белки, жиры и полисахариды распадаются на мелкие части. Энергия уходит в тепло, АТФ нет.', cam: { t: V(-6.3, 6.4, -4.2), dist: 19, az: 0.2, el: 0.4 } },
    { k: 'Бескислородный', t: 'Гликолиз в цитоплазме. Глюкоза делится пополам, и клетка получает 2 АТФ. Кислород не нужен.', cam: { t: V(-3.6, 5.0, -2.0), dist: 19, az: 0.2, el: 0.4 } },
    { k: 'Кислородный', t: 'Всё остальное идёт в митохондрии. Клетка получает 36 АТФ. Вместе с гликолизом — 38.', cam: { t: V(2.3, 3.6, 1.2), dist: 26, az: 0.05, el: 0.4 } },
  ]
  function pickStage(i) {
    stage = i
    ctx.reframe(STG[i].cam)
    ui.html('#sStep', `<small>${i + 1} этап · ${STG[i].k}</small><b>${STG[i].t}</b>`)
    for (let k = 0; k < 3; k++) ui.press(`[data-k="${k}"]`, k === i)
  }
  const stagesView = {
    id: 'stages', st, tab: 'Три этапа', alt: 0.15,
    cam: HOME,
    html: `
      <h2>Три террасы</h2>
      <p>Каждая терраса горы — этап энергетического обмена. Выбери ступень или запусти глюкозу сверху вниз.</p>
      <div class="chips"><button data-act="stage" data-k="0">1 · подготовка</button><button data-act="stage" data-k="1">2 · без O₂</button><button data-act="stage" data-k="2">3 · с O₂</button></div>
      <p class="step" id="sStep"></p>
      <div class="facts three"><div><b>0</b><span>АТФ на 1 этапе</span></div><div><b>2</b><span>АТФ на 2 этапе</span></div><div><b>36</b><span>АТФ на 3 этапе</span></div></div>
      <div class="actions"><button class="btn primary" data-act="run">Запустить конвейер</button><button class="btn" data-go="atp">§ 40. АТФ →</button></div>`,
    enter() { ui.zoom(true); stage = -1; clearFlow(); resetGem(); resetChain(); resetWheel(); ui.html('#sStep', '<small>подсказка</small><b>Нажми на этап: камера подлетит к террасе.</b>'); readAtp('') },
    leave() { stage = -1 },
    act(n, el) {
      if (n === 'stage') pickStage(+el.dataset.k)
      if (n === 'run') { ctx.reframe(HOME); ui.html('#sStep', '<small>конвейер</small><b>Глюкоза спускается по террасам, монеты падают в озеро.</b>'); runAll(0.9) }
    },
    space() { if (stage < 2) pickStage(stage + 1); else ctx.go('atp') },
    tick() { readAtp(atp ? 'монет в озере' : '') },
    tags: () => stage >= 0 ? [] : [
      { id: 's1', cls: 'red', html: '1 · подготовка<small>тепло, 0 АТФ</small>', pts: [at(-6.3, P[0].y + 0.2, -4.4)], dx: -150, dy: -30, wide: true },
      { id: 's2', cls: 'amber', html: '2 · без O₂<small>цитоплазма, 2 АТФ</small>', pts: [at(-3.6, P[1].y + 0.2, -2.2)], dx: 120, dy: -80, wide: true },
      { id: 's3', cls: 'blue', html: '3 · с O₂<small>митохондрия, 36 АТФ</small>', pts: [at(-0.6, P[2].y + 0.2, 0.4)], dx: -30, dy: 120, wide: true },
    ],
  }

  // ───────────── § 42: колесо и цепь ─────────────
  function paintK() {
    const s = Math.max(0, step - 1) % 8
    const msg = step === 0 ? ['Колесо стоит', 'Нажми «Шаг»: колесо поворачивается на одну восьмую.'] : KSTEPS[s]
    const turn = step === 0 ? '' : `оборот ${Math.min(2, Math.floor((step - 1) / 8) + 1)} из 2 · `
    ui.html('#kStep', `<small>${turn}${msg[0]}</small><b>${msg[1]}</b>`)
  }
  const krebs = {
    id: 'krebs', st, tab: 'Колесо Кребса', alt: 0.5,
    cam: { t: V(-0.2, 5.0, 0.3), dist: 15, az: 0.12, el: 0.3 },
    html: `
      <h2>Колесо Кребса</h2>
      <p>В матриксе митохондрии ПВК теряет CO₂ и входит в цикл. Каждый оборот выпускает углекислый газ, загружает переносчики НАД и ФАД и даёт <b>одну АТФ</b>. На одну глюкозу колесо делает два оборота.</p>
      <p class="step" id="kStep"></p>
      <div class="facts three"><div><b id="kC">0</b><span>CO₂ вышло</span></div><div><b id="kN">0</b><span>переносчиков</span></div><div><b id="kA">0</b><span>АТФ</span></div></div>
      <div class="actions"><button class="btn primary" data-act="kstep">Шаг</button><button class="btn" id="kAuto" data-act="kauto">Крутить сам</button><button class="btn" data-go="chain">Цепь →</button></div>`,
    enter() { ui.zoom(true); clearFlow(); resetGem(); gem.visible = false; resetChain(); resetWheel(); paintK(); readAtp('') },
    leave() { wheelAuto = false },
    act(n) { if (n === 'kstep') { wheelAuto = false; wheelStep(); paintK() } if (n === 'kauto') { wheelAuto = !wheelAuto; wheelNext = 0 } },
    space() { if (turns >= 2) ctx.go('chain'); else { wheelAuto = false; wheelStep(); paintK() } },
    tick() {
      ui.text('#kC', co2n); ui.text('#kN', carriersN); ui.text('#kA', atp)
      ui.press('#kAuto', wheelAuto); if (step) paintK()
      readAtp(wheelAuto ? 'колесо крутится само' : '')
    },
    tags: () => [
      { id: 'w', cls: 'amber', html: 'Колесо Кребса<small>матрикс митохондрии</small>', pts: [at(WC.x - 0.9, WC.y + 0.9, WC.z)], dx: -190, dy: -70, wide: true },
      { id: 'c', cls: 'red', html: 'CO₂<small>уходит вверх</small>', pts: [at(WC.x + 0.8, WC.y + 1.5, WC.z)], dx: 160, dy: -50, wide: true },
    ],
  }

  function paintC() {
    const c = chain
    const t = !c.o2 ? ['нет O₂', 'Электроны упираются в последнюю ступень: цепь встала.']
      : c.leak ? ['дыра в мембране', 'Протоны утекают мимо турбины, вся энергия уходит в тепло.']
        : !c.heads ? ['нет головок', 'Напряжение есть, но турбина без головок не крутится: АТФ нет.']
          : c.L >= 0.95 ? ['200 мВ', 'Протоны идут обратно через АТФ-синтетазу. Турбина крутится, монеты падают в озеро.']
            : c.L > 0.02 ? ['копится напряжение', 'Электроны прыгают по ступеням и качают протоны в бак.'] : ['цепь выключена', 'Пошли электрон: он прыгнет по ступеням.']
    ui.html('#cStep', `<small>${t[0]}</small><b>${t[1]}</b>`)
  }
  function chainView(id, tab, extra) {
    return {
      id, st, tab, alt: 0.8,
      cam: { t: V(6.1, 4.7, 1.4), dist: 16.5, az: -0.12, el: 0.28 },
      ...extra,
    }
  }
  const chainV = chainView('chain', 'Дыхательная цепь', {
    html: `
      <h2>Плотина и турбина</h2>
      <p>Электроны прыгают по ступеням цепи и на каждой выталкивают протоны в бак, как воду за плотину. Дошло до <b>200 мВ</b> — протоны идут обратно через АТФ-синтетазу.</p>
      <p class="step" id="cStep"></p>
      <div class="facts"><div><b id="cV">0</b><span>мВ из 200</span></div><div><b id="cA">0</b><span>АТФ от цепи из 34</span></div></div>
      <div class="actions"><button class="btn primary" data-act="feed">Послать электрон</button><button class="btn" id="cAuto" data-act="cauto">Поток без остановки</button><button class="btn" data-go="lab">Опыты →</button></div>
      <p class="note" style="margin-top:12px">Комплексов в митохондрии печени до 15 тысяч, а в летательной мышце насекомого — до 100 тысяч.</p>`,
    enter() { ui.zoom(true); clearFlow(); resetGem(); gem.visible = false; resetChain(); resetWheel(); paintC(); readAtp('') },
    leave() { chain.auto = false },
    act(n) { if (n === 'feed') feed(); if (n === 'cauto') { chain.auto = !chain.auto; chain.nextFeed = 0 } },
    space() { if (!chain.auto) { chain.auto = true; chain.nextFeed = 0 } else if (chain.made >= 34) ctx.go('lab'); else feed() },
    tick() { paintC(); ui.text('#cV', mV()); ui.text('#cA', chain.made); ui.press('#cAuto', chain.auto); readAtp(chain.made >= 34 ? 'со всей цепью: 34 + 2 + 2 = 38' : '') },
    tags: () => [
      { id: 'b', cls: 'blue', html: 'Комплексы I · III · IV<small>ступени цепи</small>', pts: [at(BX[1], y4 + 1.1, BZ)], dx: 110, dy: -120, wide: true },
      { id: 't', cls: 'amber', html: 'АТФ-синтетаза<small>турбина</small>', pts: [at(TURB.x, TURB.y + 0.4, TURB.z)], dx: -170, dy: -60, wide: true },
      { id: 'k', html: 'Бак протонов<small>мембранное пространство</small>', pts: [at(TANK.x + 0.3, TANK.base + 1.4, TANK.z + TANK.r)], dx: 200, dy: -40, wide: true },
    ],
  })

  const oks = { id: 'ox', nav: '§ 42', short: 'кислородный этап', num: '§ 42 · кислородный этап', title: 'Кислородный этап', views: [krebs, chainV] }

  // ───────────── § 46: опыты ─────────────
  let broken = null
  function setLab(kind) {
    broken = kind === 'fix' ? null : kind
    setBroken(kind)
    if (kind === 'fix') { chain.L = 0; chain.made = Math.min(chain.made, 33) }
    ;['o2', 'leak', 'heads'].forEach((k) => ui.press(`[data-k="${k}"]`, broken === k))
    chain.auto = true; chain.nextFeed = 0
    paintC()
  }
  const lab = {
    id: 'lab', st, tab: 'Опыты', alt: 0.85,
    cam: { t: V(6.1, 4.4, 1.4), dist: 17, az: -0.12, el: 0.28 },
    html: `
      <h2>Сломай митохондрию</h2>
      <p>Работа митохондрии зависит от её строения. Выбери поломку и следи за напряжением и АТФ.</p>
      <div class="chips"><button data-act="o2" data-k="o2">Перекрыть O₂</button><button data-act="leak" data-k="leak">Продырявить мембрану</button><button data-act="heads" data-k="heads">Снять головки</button><button data-act="fix" data-k="fix">Починить всё</button></div>
      <p class="step" id="cStep"></p>
      <div class="facts three"><div><b id="lV">0</b><span>мВ</span></div><div><b id="lA">0</b><span>АТФ от цепи</span></div><div><b id="lT">0</b><span>тепло, %</span></div></div>
      <div class="actions"><button class="btn primary" data-go="metab">§ 43. Обмен веществ →</button></div>`,
    enter() { ui.zoom(true); clearFlow(); resetGem(); gem.visible = false; resetChain(); resetWheel(); broken = null; lab.i = -1; chain.auto = true; chain.nextFeed = 0; chain.L = 0.2; paintC(); readAtp('') },
    leave() { chain.auto = false },
    act(n) { if (['o2', 'leak', 'heads', 'fix'].includes(n)) setLab(n) },
    space() { const order = ['o2', 'fix', 'leak', 'fix', 'heads', 'fix']; const i = lab.i = ((lab.i ?? -1) + 1); if (i < order.length) setLab(order[i]); else ctx.go('metab') },
    tick() { paintC(); ui.text('#lV', mV()); ui.text('#lA', chain.made); ui.text('#lT', Math.round(chain.temp * 100)); readAtp(broken ? 'работа митохондрии нарушена' : '') },
    tags: () => [
      { id: 'o2', cls: 'red', html: 'Кислород<small>последний акцептор</small>', pts: [at(7.55, y4 + 0.8, BZ)], dx: 120, dy: -80, wide: true },
      { id: 'hd', cls: 'amber', html: 'Головки синтетазы', pts: [at(TURB.x, TURB.y + 0.5, TURB.z)], dx: -160, dy: -70, wide: true },
    ],
  }
  const labCh = { id: 'lab', nav: '§ 46', short: 'опыты', num: '§ 46 · клеточное дыхание', title: 'Опыты с митохондрией', views: [lab] }

  const gora = { id: 'gora', nav: '§ 44', short: 'энергетический обмен', num: '§ 44 · энергетический обмен', title: 'Энергетический обмен', views: [fireView, stagesView] }
  return { cover, gora, oks, lab: labCh, total }
}
