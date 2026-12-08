// § 43: обмен веществ. Катаболизм: молекула скатывается по желобу и платит монетами. Анаболизм: сборка за монеты. Гомеостаз: бак с «нормой».
import * as THREE from 'three'
import { gloss, matte, chrome, gold, glass, mesh, rbox, ball, drum, plate, tweens, sparkPool, rng, smooth, V } from '../kit.js'
import { motes, plume, drift } from '../fx.js'
import { K, TIME, coin, tire, vault, tree, cloud, waterMat } from '../world.js'

const PAL = { top: '#c9e4f6', bot: '#f2e9d2', glow: '#f7fcff', ao: [0.1, 0.17, 0.26], hemi: '#8fb9de' }

const SUBS = {
  protein: { name: 'Белок', cols: ['#7d6be0', '#e06a8a', '#3f9be0', '#f2a93a', '#7d6be0', '#e06a8a', '#3f9be0', '#f2a93a'], cat: 'лизосомах', ana: 'на рибосомах', text: 'Белок распадается на аминокислоты, а собирается из них на рибосомах.' },
  lipid: { name: 'Липид', cols: ['#f5a31f', '#f5a31f', '#f5a31f', '#ffd36a', '#f5a31f', '#f5a31f', '#f5a31f', '#ffd36a'], cat: 'лизосомах', ana: 'в эндоплазматической сети', text: 'Липиды строятся в эндоплазматической сети, а расщепляются в лизосомах.' },
  poly: { name: 'Полисахарид', cols: ['#6fae8c', '#6fae8c', '#6fae8c', '#6fae8c', '#6fae8c', '#6fae8c', '#6fae8c', '#6fae8c'], cat: 'лизосомах', ana: 'в комплексе Гольджи', text: 'Полисахариды собираются в комплексе Гольджи, а распадаются в лизосомах.' },
}
const NU = 8
const TOPP = (i) => V(-6.3 + (i % 4) * 0.5, 6.2 + Math.floor(i / 4) * 0.5, 0.2)
const BASIN = (i) => V(-1.9 + Math.cos(i * 0.785) * 0.95, 0.5, 0.4 + Math.sin(i * 0.785) * 0.7)
const ASM = (i) => V(3.6 + i * 0.52, 2.9 + Math.sin(i * 0.55) * 0.45, 0.2)
const VAULT_AT = V(1.1, 0.02, 3.3)

export default function metab(ctx) {
  const { ui } = ctx
  const root = new THREE.Group()
  const tw = tweens()
  const sparks = sparkPool(root, '#ffc04a', 3.2, 200, 0.08)
  const R = rng(5)
  let runId = 0
  const lat = (d, f) => { const id = runId; ctx.later(d, () => { if (id === runId) f() }) }

  mesh(drum(13, 0.6, 0.28, 120), matte('#cfe3c6', 0.9), root, 0, -0.6, 0)
  mesh(new THREE.SphereGeometry(1, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), matte('#dcc8a6', 0.9), root, -3, 0, -9).scale.set(11, 7, 4)
  const clouds = [cloud(root, -8, 11, -6, 1.4), cloud(root, 6, 12, -8, 1.8)]
  motes(root, { min: [-11, 0.6, -7], max: [11, 11, 9], count: 90, size: 0.15, color: '#fff0b8', opacity: 0.95, glow: 1.5 })
  for (const [x, z, s] of [[-8.4, 3, 1.4], [9, 3, 1.2], [9.8, 0.4, 1.5], [-6.8, 5.6, 0.9]]) tree(root, x, 0, z, s)

  // желоб катаболизма: наклонная плита, колонна и площадка наверху
  mesh(drum(1.2, 5.3, 0.3), matte(K.stone, 0.88), root, -6.0, 0, 0.2)
  const chute = mesh(rbox(6.4, 0.36, 2.2, 0.12), matte(K.stone, 0.88), root, -4.3, 3.2, 0.3)
  chute.rotation.z = -0.62
  mesh(rbox(5.9, 0.12, 1.2, 0.05), waterMat('#1fa9a3', '#7fe3d6'), root, -4.3, 3.35, 0.3, false).rotation.z = -0.62
  mesh(drum(1.5, 0.35, 0.15, 48), gloss(K.sage, 0.4), root, -1.9, 0.02, 0.4)
  mesh(drum(1.25, 0.2, 0.1, 48), matte(K.aquaLt, 0.5), root, -1.9, 0.3, 0.4)
  // сборочный стенд анаболизма
  mesh(drum(0.9, 1.9, 0.25), matte(K.stone, 0.88), root, 5.1, 0, 0.2)
  mesh(new THREE.TorusGeometry(1.45, 0.07, 12, 64).rotateX(Math.PI / 2), gold(0.3), root, 5.1, 1.92, 0.2)
  mesh(new THREE.TorusGeometry(0.62, 0.05, 10, 48), chrome(), root, 3.4, 3.1, 0.2).rotation.y = 1.0

  const vlt = vault(root, VAULT_AT.x, VAULT_AT.y, VAULT_AT.z, 24, 1.05)
  vlt.set(4)
  let balance = 4

  const units = Array.from({ length: NU }, (_, i) => mesh(ball(0.23, 24), gloss('#7d6be0', 0.2), root, 0, 0, 0))
  let where = 'top'
  let sub = 'protein'
  function paintUnits(key) {
    sub = key
    units.forEach((u, i) => (u.material = gloss(SUBS[key].cols[i], 0.2)))
  }
  function layout(w) {
    where = w
    units.forEach((u, i) => u.position.copy(w === 'top' ? TOPP(i) : w === 'basin' ? BASIN(i) : ASM(i)))
  }
  function pay(from, n, up = true) {
    for (let k = 0; k < n; k++) {
      const c = coin(root, from.x, from.y, from.z, 0.8)
      const slot = up ? vlt.count : vlt.count - 1
      const to = up ? vlt.pos(Math.max(0, vlt.count)) : vlt.pos(Math.max(0, vlt.count - 1))
      if (up) {
        tw.add(0.8, (e, kk) => { c.position.lerpVectors(from, to, e); c.position.y += Math.sin(kk * Math.PI) * 1.4 }, { delay: k * 0.1, done: () => { root.remove(c); balance++; vlt.set(balance); sparks.burst(to, 3, 1, 0.4) } })
      } else {
        // монета уходит из хранилища к растущей молекуле
        const src = vlt.pos(Math.max(0, balance - 1))
        c.position.copy(src)
        balance--
        vlt.set(balance)
        tw.add(0.7, (e, kk) => { c.position.lerpVectors(src, from, e); c.position.y += Math.sin(kk * Math.PI) * 1.4 }, { done: () => { tire(c, true); tw.add(0.4, (e) => c.scale.setScalar(0.8 * (1 - e)), { done: () => root.remove(c) }) } })
      }
    }
  }
  function split() {
    if (tw.busy || where === 'basin') return
    const from = where
    units.forEach((u, i) => {
      const s = from === 'top' ? TOPP(i) : ASM(i), to = BASIN(i)
      tw.add(0.95, (e, k) => { u.position.lerpVectors(s, to, e); u.position.y += Math.sin(k * Math.PI) * 0.9 }, {
        delay: i * 0.22, done: () => { sparks.burst(to, 5, 1, 0.4); pay(to.clone().add(V(0, 0.3, 0)), 1, true) },
      })
    })
    where = 'basin'
    lat(NU * 0.22 + 1.2, paint)
    paint(true)
  }
  function build() {
    if (tw.busy) return
    if (where !== 'basin') { hint('Сначала расщепи молекулу: строить пока не из чего.'); return }
    if (balance < NU) { hint('Не хватает АТФ: анаболизм тратит АТФ. Расщепи ещё молекулу.'); return }
    units.forEach((u, i) => {
      const s = BASIN(i), to = ASM(i)
      tw.add(0.95, (e, k) => { u.position.lerpVectors(s, to, e); u.position.y += Math.sin(k * Math.PI) * 1.5 }, {
        delay: i * 0.25, done: () => { sparks.burst(to, 5, 1, 0.4); pay(to, 1, false) },
      })
    })
    where = 'asm'
    lat(NU * 0.25 + 1.2, paint)
    paint(true)
  }
  let note = ''
  function hint(t) { note = t; ui.html('#mbStep', `<small>подсказка</small><b>${t}</b>`) }
  function paint() {
    const s = SUBS[sub]
    const t = where === 'top' ? `<small>${s.name} · целая молекула</small><b>Нажми «Расщепить»: катаболизм идёт в ${s.cat} и даёт энергию.</b>`
      : where === 'basin' ? `<small>катаболизм</small><b>Молекула распалась на мелкие части, клетка получила АТФ. Теперь можно собирать заново ${s.ana}.</b>`
        : `<small>анаболизм</small><b>${s.name} собран ${s.ana}. На сборку потрачены АТФ.</b>`
    ui.html('#mbStep', t)
    ui.readout(`${balance}<small>АТФ в запасе</small>`, '')
  }

  // ── гомеостаз ──
  const hm = new THREE.Group()
  hm.visible = false
  root.add(hm)
  mesh(drum(1.95, 0.8, 0.28, 64), matte(K.stone, 0.88), hm, 0, 0.02, 0)
  const T = { r: 1.55, h: 4.0, base: 0.82 }
  const tg = mesh(new THREE.CylinderGeometry(T.r, T.r, T.h, 64, 1, true), glass('#effffc', 0.035, 0.6), hm, 0, T.base + T.h / 2, 0, false)
  tg.renderOrder = 5
  mesh(new THREE.TorusGeometry(T.r, 0.05, 12, 72).rotateX(Math.PI / 2), chrome(), hm, 0, T.base + T.h, 0)
  for (const f of [0.42, 0.58]) mesh(new THREE.TorusGeometry(T.r + 0.01, 0.03, 8, 72).rotateX(Math.PI / 2), gold(0.3), hm, 0, T.base + 0.2 + f * (T.h - 0.4), 0)
  const normLab = plate('норма', 1.0, 0.34, { color: '#9a6200', bg: 'rgba(255,255,255,.85)' })
  normLab.position.set(1.0, T.base + 0.2 + 0.5 * (T.h - 0.4), T.r + 0.03)
  hm.add(normLab)
  const hw = mesh(new THREE.CylinderGeometry(T.r - 0.07, T.r - 0.07, 1, 48), gloss('#28bdb3', 0.2), hm, 0, T.base, 0, false)
  const hwTop = mesh(new THREE.CircleGeometry(T.r - 0.07, 48).rotateX(-Math.PI / 2), waterMat('#35c7bc', '#9ee9dd'), hm, 0, T.base, 0, false)
  // трубы: слева вход, справа выход
  mesh(new THREE.CylinderGeometry(0.22, 0.22, 3.4, 20).rotateZ(Math.PI / 2), chrome(), hm, -3.5, 3.6, 0)
  mesh(new THREE.CylinderGeometry(0.22, 0.22, 3.4, 20).rotateZ(Math.PI / 2), chrome(), hm, 3.5, 2.5, 0)
  const flowers = Array.from({ length: 14 }, () => mesh(ball(0.2, 16), gloss('#fff', 0.2), hm, 0, -30, 0, false))
  const INS = [['O₂', '#ee6a4c'], ['пища', '#f5a31f'], ['соли', '#7d6be0'], ['вода', '#3f9be0']]
  const OUTS = [['CO₂', '#8a8f98'], ['вода', '#3f9be0'], ['соли', '#7d6be0'], ['мочевина', '#d6c44a']]
  let L = 0.5, regulate = false, hk = 0, nextReg = 0
  function ball_(mode) {
    const f = flowers.find((x) => x.position.y < -20) || flowers[0]
    const list = mode === 'in' ? INS : OUTS
    const [, col] = list[hk++ % 4]
    f.material = gloss(col, 0.2)
    if (mode === 'in') {
      f.position.set(-5.2, 3.6, 0)
      tw.move(f, V(-1.0, T.base + 0.2 + L * (T.h - 0.4) + 0.2, 0), 0.9, { arc: 0.6, done: () => (f.position.y = -30) })
    } else {
      f.position.set(1.0, 2.5, 0)
      tw.move(f, V(5.0, 2.4, 0), 0.9, { arc: 0.3, done: () => (f.position.y = -30) })
    }
  }
  const band = () => L > 0.42 && L < 0.58
  function give(d) {
    if (d > 0) { L = Math.min(1, L + 0.13); ball_('in'); ball_('in') } else { L = Math.max(0, L - 0.13); ball_('out'); ball_('out') }
    paintH()
  }
  function paintH() {
    ui.html('#hStep', regulate ? '<small>регуляция включена</small><b>Организм сам гасит отклонение: лишнее выводит, недостающее берёт. Внутренняя среда постоянна.</b>'
      : band() ? '<small>норма</small><b>Уровень в пределах нормы. Нажми «Получить» или «Отдать», чтобы его сдвинуть.</b>'
        : L > 0.58 ? '<small>выше нормы</small><b>Организм получил больше, чем отдал. Включи регуляцию.</b>' : '<small>ниже нормы</small><b>Организм отдал больше, чем получил. Включи регуляцию.</b>')
    ui.press('#hReg', regulate)
  }

  const st = {
    root, sun: V(-8, 17, 11), center: V(0, 3, 0), pal: PAL,
    update(t, dt) {
      TIME.value = t
      tw.update(dt); sparks.update(dt)
      drift(clouds, t)
      if (!tw.busy) units.forEach((u, i) => { if (where === 'top') u.position.y = TOPP(i).y + Math.sin(t * 1.5 + i) * 0.04 })
      if (hm.visible) {
        if (regulate && t > nextReg) {
          nextReg = t + 0.7
          if (L > 0.53) { L = Math.max(0.5, L - 0.07); ball_('out') } else if (L < 0.47) { L = Math.min(0.5, L + 0.07); ball_('in') }
        }
        const h = 0.1 + L * (T.h - 0.4)
        hw.scale.y = h; hw.position.y = T.base + h / 2; hwTop.position.y = T.base + h
        ui.readout(`${Math.round(L * 100)}<small>% уровня</small>`, band() ? 'в норме' : L > 0.58 ? 'выше нормы' : 'ниже нормы')
        paintH()
      }
    },
  }
  const at = (x, y, z) => () => V(x, y, z).add(root.position)

  const main = {
    id: 'metab', st, tab: 'Распад и сборка', alt: 0.95,
    cam: { t: V(-0.4, 3.2, 0.8), dist: 32, az: 0.08, el: 0.24 },
    html: `
      <h2>Две стороны обмена</h2>
      <p>Метаболизм — обмен веществ и энергии. <b>Катаболизм</b> расщепляет крупные молекулы и даёт энергию. <b>Анаболизм</b> строит новые и тратит АТФ. Без распада не на что строить.</p>
      <div class="chips"><button data-act="sub" data-k="protein">Белок</button><button data-act="sub" data-k="lipid">Липид</button><button data-act="sub" data-k="poly">Полисахарид</button></div>
      <p class="step" id="mbStep"></p>
      <div class="actions"><button class="btn primary" data-act="split">Расщепить</button><button class="btn" data-act="build">Собрать</button><button class="btn" data-go="homeo">Гомеостаз →</button></div>`,
    enter() { ui.zoom(true); runId++; tw.clear(); hm.visible = false; units.forEach((u) => (u.visible = true)); balance = 4; vlt.set(4); paintUnits('protein'); layout('top'); ['protein', 'lipid', 'poly'].forEach((k) => ui.press(`[data-k="${k}"]`, k === 'protein')); paint() },
    leave() { runId++ },
    act(a, el) {
      if (a === 'sub') { if (where === 'top') { paintUnits(el.dataset.k); ;['protein', 'lipid', 'poly'].forEach((k) => ui.press(`[data-k="${k}"]`, k === el.dataset.k)) } else hint('Сначала верни молекулу: смени вещество можно, пока она целая.'); paint() }
      if (a === 'split') split()
      if (a === 'build') build()
    },
    space() { if (where === 'top') split(); else if (where === 'basin') build(); else ctx.go('homeo') },
    tags: () => [
      { id: 'k', cls: 'red', html: 'Катаболизм<small>распад, энергия выходит</small>', pts: [at(-4.3, 3.6, 0.3)], dx: -30, dy: -110, wide: true },
      { id: 'a', cls: 'blue', html: 'Анаболизм<small>сборка за АТФ</small>', pts: [at(5.1, 3.4, 0.2)], dx: 10, dy: -100, wide: true },
      { id: 'v', cls: 'amber', html: 'Запас АТФ', pts: [at(VAULT_AT.x, 1.0, VAULT_AT.z)], dx: 90, dy: 40, wide: true },
    ],
  }
  const homeo = {
    id: 'homeo', st, tab: 'Гомеостаз', alt: 0.97,
    cam: { t: V(-1.0, 3.0, 0), dist: 25, az: 0.05, el: 0.16 },
    html: `
      <h2>Постоянство внутри</h2>
      <p>Организм берёт из среды кислород, пищу, соли и воду, а отдаёт углекислый газ, лишнюю воду, соли и мочевину. Но внутренняя среда остаётся постоянной — это <b>гомеостаз</b>.</p>
      <p class="step" id="hStep"></p>
      <div class="facts"><div><b>450 млрд</b><span>эритроцитов обновляется за сутки</span></div><div><b>3 раза</b><span>полностью меняется кровь за год</span></div></div>
      <div class="actions"><button class="btn primary" data-act="get">Получить</button><button class="btn" data-act="out">Отдать</button><button class="btn" id="hReg" data-act="reg">Регулировать</button><button class="btn" data-go="quiz">Тест →</button></div>`,
    enter() { ui.zoom(true); runId++; tw.clear(); hm.visible = true; units.forEach((u) => (u.visible = false)); vlt.g.visible = false; L = 0.5; regulate = false; paintH() },
    leave() { hm.visible = false; units.forEach((u) => (u.visible = true)); vlt.g.visible = true },
    act(a) { if (a === 'get') give(1); if (a === 'out') give(-1); if (a === 'reg') { regulate = !regulate; nextReg = 0; paintH() } },
    space() { if (band()) give(1); else if (!regulate) { regulate = true; paintH() } else ctx.go('quiz') },
    tags: () => [
      { id: 'i', cls: 'blue', html: 'Получаем<small>O₂, пища, соли, вода</small>', pts: [at(-4.6, 3.6, 0)], dx: 10, dy: -100, wide: true },
      { id: 'o', cls: 'red', html: 'Отдаём<small>CO₂, вода, соли, мочевина</small>', pts: [at(4.4, 2.5, 0)], dx: -90, dy: -100, wide: true },
    ],
  }
  return { id: 'metab', nav: '§ 43', short: 'обмен веществ', num: '§ 43 · метаболизм', title: 'Метаболизм', views: [main, homeo] }
}
