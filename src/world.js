// Мир «Каскад»: белый известняк, бирюзовая вода, золотые монеты АТФ.
// Здесь общие детали для всех залов: бассейны-террасы, вода, водопады, монеты, деревья, облака.
import * as THREE from 'three'
import { mesh, ball, drum, gloss, matte, gold, chrome, rng, V } from './kit.js'

export const K = {
  stone: '#f6efe2', stoneDk: '#e3d6c0', aqua: '#25b3aa', aquaLt: '#86e0d2', deep: '#0e6b78',
  gold: '#f2b035', amber: '#f59a1f', coral: '#ee6a4c', ink: '#0e3b43', sky: '#bfe6ee',
  sand: '#f3e4cc', sage: '#6fae8c', rose: '#e98d86', blue: '#3d7fe0', violet: '#8a6fd6',
  white: '#fbf8f1',
}

// общее время для воды: каждый зал в update() пишет сюда t
export const TIME = { value: 0 }

const memo = new Map()
const once = (key, make) => memo.get(key) || memo.set(key, make()).get(key)

// ── вода ────────────────────────────────────────────────────────────────────
export function waterMat(a = '#1fa9a3', b = '#7fe3d6') {
  return once(`w${a}${b}`, () => new THREE.ShaderMaterial({
    uniforms: { uT: TIME, uA: { value: new THREE.Color(a) }, uB: { value: new THREE.Color(b) } },
    vertexShader: `varying vec3 vW; varying vec3 vN; varying vec3 vV;
      void main(){ vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vV = cameraPosition - w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform float uT; uniform vec3 uA, uB; varying vec3 vW; varying vec3 vN; varying vec3 vV;
      void main(){
        vec2 p = vW.xz;
        float w = sin(p.x*1.3 + uT*.8) + sin(p.y*1.7 - uT*.6) + sin((p.x+p.y)*2.3 + uT*1.1)*.6;
        float c = sin(p.x*3.1 + sin(p.y*2.3 + uT*.5)*1.6 + uT*.4) * sin(p.y*3.4 - uT*.45 + sin(p.x*2.1)*1.3);
        c = pow(max(c, 0.), 5.);
        vec3 col = mix(uA, uB, clamp(.5 + .22*w, 0., 1.));
        col += vec3(.55,.9,.8) * c * .42;
        float f = pow(1. - clamp(abs(dot(normalize(vN), normalize(vV))), 0., 1.), 4.);
        col = mix(col, vec3(.85,.98,.98), f * .5);
        gl_FragColor = vec4(col, 1.);
      }`,
  }))
}

export function fallMat() {
  return once('fall', () => new THREE.ShaderMaterial({
    uniforms: { uT: TIME }, side: THREE.DoubleSide,
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
    fragmentShader: `uniform float uT; varying vec2 vUv;
      void main(){
        float s = sin(vUv.x*38. + sin(vUv.y*5. - uT*4.)*1.4) * .5 + .5;
        float f = sin(vUv.x*13. + 1.7) * .5 + .5;
        float g = fract(vUv.y*3. + uT*1.8 + f);
        vec3 col = mix(vec3(.4,.84,.82), vec3(.97,1.,1.), smoothstep(.45,.95,s) * .8 + smoothstep(.7,1.,g) * .3);
        col = mix(col, vec3(1.), smoothstep(.86, 1., 1. - vUv.y) * .8);
        gl_FragColor = vec4(col, 1.);
      }`,
  }))
}

// Лист воды, который можно «разрушить» (течь): цвет и скорость берутся из uniform
export function streamMat(color = '#7fe3d6') {
  return new THREE.ShaderMaterial({
    uniforms: { uT: TIME, uC: { value: new THREE.Color(color) } }, side: THREE.DoubleSide,
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
    fragmentShader: `uniform float uT; uniform vec3 uC; varying vec2 vUv;
      void main(){
        float g = fract(vUv.y*4. + uT*2.2 + sin(vUv.x*20.)*.15);
        gl_FragColor = vec4(mix(uC, vec3(1.), smoothstep(.6, 1., g) * .65), 1.);
      }`,
  })
}

// ── очертания ───────────────────────────────────────────────────────────────
// Неровный овал (кромки известняка). Точки (x, y) → после rotateX(-π/2) это (x, -z).
export function blob(rx, rz, seed = 1, n = 72, wob = 0.07) {
  const R = rng(seed)
  const p1 = R() * 6.28, p2 = R() * 6.28, p3 = R() * 6.28
  const pts = []
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2
    const k = 1 + wob * Math.sin(3 * a + p1) + wob * 0.6 * Math.sin(5 * a + p2) + wob * 0.35 * Math.sin(8 * a + p3)
    pts.push(new THREE.Vector2(Math.cos(a) * rx * k, Math.sin(a) * rz * k))
  }
  return pts
}

// Слои известняка на стенке террас: тёплые полосы персикового, лимонного и розового, наверху мох.
const strataMat = () => once('strata', () => new THREE.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, roughness: 0.88, envMapIntensity: 0.55 }))
function strata(geo, seed, top) {
  const p = geo.attributes.position
  const base = new THREE.Color(K.stone), peach = new THREE.Color('#f4cfae'), lemon = new THREE.Color('#f5e3a8'), rose = new THREE.Color('#efbfb4'), moss = new THREE.Color('#bcd9b2'), c = new THREE.Color()
  const col = new Float32Array(p.count * 3)
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), x = p.getX(i), z = p.getZ(i)
    const w = Math.sin(y * 4.2 + seed * 1.7 + Math.sin(x * 0.8 + z * 0.6) * 0.5) * 0.5 + 0.5
    const w2 = Math.sin(y * 9.5 + seed * 3.1 + Math.sin(z * 1.3) * 0.7) * 0.5 + 0.5
    c.copy(base)
    c.lerp(peach, smoothstep(0.55, 0.9, w) * 0.7)
    c.lerp(rose, smoothstep(0.78, 0.98, w2) * 0.4)
    c.lerp(lemon, smoothstep(0.62, 0.2, w) * 0.4 * smoothstep(0.4, 0.8, w2))
    c.lerp(moss, smoothstep(top - 0.9, top - 0.1, y) * 0.45)
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3))
}
const smoothstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }

// Бассейн-терраса: стенка из белого камня, бортик, вода чуть ниже края.
// top — высота кромки над землёй. Возвращает { g, y (уровень воды), top, at(dx, dz) }.
export function pool(parent, { x = 0, z = 0, top = 3, rx = 2.5, rz = 2, seed = 1, rim = 0.3, band = 0.5, water = ['#1fa9a3', '#7fe3d6'], ribs = 16, wob = 0.07 } = {}) {
  const g = new THREE.Group()
  g.position.set(x, 0, z)
  parent.add(g)
  const bt = 0.09
  const stone = matte(K.stone, 0.88)
  const outer = blob(rx, rz, seed, 72, wob)

  const bodyGeo = new THREE.ExtrudeGeometry(new THREE.Shape(outer), {
    depth: Math.max(0.1, top - rim - 2 * bt), bevelEnabled: true, bevelSize: 0.1, bevelThickness: bt, bevelSegments: 3, curveSegments: 1,
  })
  bodyGeo.rotateX(-Math.PI / 2)
  bodyGeo.translate(0, bt, 0)
  strata(bodyGeo, seed, top)
  mesh(bodyGeo, strataMat(), g)

  const ring = new THREE.Shape(outer)
  ring.holes.push(new THREE.Path(blob(rx - band, rz - band * 0.8, seed, 72, wob)))
  const ringGeo = new THREE.ExtrudeGeometry(ring, { depth: rim - 2 * 0.06, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.06, bevelSegments: 3, curveSegments: 1 })
  ringGeo.rotateX(-Math.PI / 2)
  ringGeo.translate(0, top - rim + 0.06, 0)
  mesh(ringGeo, stone, g)

  const wy = top - rim + 0.17
  const wGeo = new THREE.ShapeGeometry(new THREE.Shape(blob(rx - band + 0.06, rz - band * 0.8 + 0.06, seed, 72, wob)))
  wGeo.rotateX(-Math.PI / 2)
  const wmesh = mesh(wGeo, waterMat(...water), g, 0, wy, 0, false)
  wmesh.receiveShadow = false

  // известняковые «складки» на лицевой стенке
  const R = rng(seed * 7 + 1)
  const rib = new THREE.CapsuleGeometry(0.075, 1, 4, 8)
  for (let i = 0; i < ribs; i++) {
    const a = Math.PI * (0.08 + 0.84 * ((i + R() * 0.7) / ribs))
    const len = 0.7 + R() * (top - rim - 0.8)
    const m = mesh(rib, stone, g, Math.cos(a) * (rx + 0.04), top - rim - len / 2 - 0.1, Math.sin(a) * (rz + 0.04))
    m.scale.y = len
    m.rotation.y = -a
  }
  return { g, y: wy, top, x, z, rx, rz, seed, wob, band, water: wmesh, at: (dx = 0, dz = 0, dy = 0) => V(x + dx, wy + dy, z + dz) }
}

// Водопад-лист между уступами. (x, z) — верхняя кромка, ang — куда смотрит (0 = на зрителя).
export function fall(parent, x, z, yTop, yBot, width = 1.6, ang = 0) {
  const h = yTop - yBot
  const geo = new THREE.PlaneGeometry(width, h, 8, 10)
  const p = geo.attributes.position
  for (let i = 0; i < p.count; i++) {
    const t = Math.min(1, Math.max(0, (p.getY(i) + h / 2) / h))
    p.setZ(i, 0.3 * (1 - t) ** 0.85)
  }
  const m = new THREE.Mesh(geo, fallMat())
  m.position.set(x, yBot + h / 2, z)
  m.rotation.y = ang
  parent.add(m)
  return m
}

// ── монеты АТФ ──────────────────────────────────────────────────────────────
const COIN = drum(0.34, 0.1, 0.04, 36).rotateX(Math.PI / 2).translate(0, 0, -0.05)
const COIN_RING = new THREE.TorusGeometry(0.22, 0.02, 8, 36)
const goldDk = () => once('goldDk', () => new THREE.MeshStandardMaterial({ color: '#d98a12', metalness: 1, roughness: 0.3, envMapIntensity: 1.1 }))
const grayDisc = () => once('grayCoin', () => new THREE.MeshStandardMaterial({ color: '#b9b1a3', metalness: 0.6, roughness: 0.55 }))
export function coin(parent, x = 0, y = 0, z = 0, s = 1) {
  const g = new THREE.Group()
  g.position.set(x, y, z)
  g.scale.setScalar(s)
  const disc = mesh(COIN, gold(0.2), g)
  const front = mesh(COIN_RING, goldDk(), g, 0, 0, 0.052, false)
  const back = mesh(COIN_RING, goldDk(), g, 0, 0, -0.052, false)
  g.userData = { disc, front, back }
  parent?.add(g)
  return g
}
// усталая монета (АДФ): серая
export function tire(c, on) {
  c.userData.disc.material = on ? grayDisc() : gold(0.2)
  c.userData.front.visible = c.userData.back.visible = !on
}

// Хранилище: каменная чаша с золотым ободом, в которой копятся монеты.
export function vault(parent, x, y, z, max = 40, spread = 1.15) {
  const g = new THREE.Group()
  g.position.set(x, y, z)
  parent.add(g)
  mesh(drum(spread + 0.35, 0.32, 0.14), matte(K.stoneDk, 0.7), g)
  mesh(new THREE.TorusGeometry(spread + 0.22, 0.06, 10, 64).rotateX(Math.PI / 2), gold(0.28), g, 0, 0.32, 0)
  const R = rng(77)
  const slots = Array.from({ length: max }, (_, i) => {
    const a = i * 2.39996, r = Math.sqrt((i + 0.6) / max) * spread * 0.92
    const h = 0.4 + (1 - r / spread) * 0.55 + (i % 3) * 0.04
    return V(Math.cos(a) * r, h, Math.sin(a) * r)
  })
  const coins = slots.map((p, i) => {
    const c = coin(g, p.x, p.y, p.z, 0.62)
    c.rotation.set(-Math.PI / 2 + (R() - 0.5) * 0.5, 0, R() * 6.28)
    c.visible = false
    return c
  })
  let n = 0
  return {
    g, coins, slots,
    get count() { return n },
    set(k) { n = Math.max(0, Math.min(max, k)); coins.forEach((c, i) => (c.visible = i < n)) },
    pos: (i) => slots[Math.min(max - 1, i)].clone().add(g.position),
    show(i) { if (coins[i]) coins[i].visible = true; n = Math.max(n, i + 1) },
  }
}

// ── обстановка ──────────────────────────────────────────────────────────────
export function tree(parent, x, y, z, s = 1, color = K.sage) {
  const g = new THREE.Group()
  g.position.set(x, y, z)
  g.scale.setScalar(s)
  parent.add(g)
  mesh(new THREE.CylinderGeometry(0.06, 0.1, 0.5, 8), matte('#8c6c4c'), g, 0, 0.25, 0)
  const c = mesh(ball(0.42, 20), matte(color, 0.8), g, 0, 1.05, 0)
  c.scale.set(1, 2.3, 1)
  return g
}

export function cloud(parent, x, y, z, s = 1) {
  const g = new THREE.Group()
  g.position.set(x, y, z)
  g.scale.setScalar(s)
  parent.add(g)
  const m = matte('#ffffff', 0.95)
  for (const [dx, dy, r] of [[0, 0, 1.0], [1.1, -0.15, 0.8], [-1.1, -0.2, 0.75], [0.5, 0.45, 0.7], [-0.5, 0.35, 0.6], [2.0, -0.35, 0.5]]) mesh(ball(r, 20), m, g, dx, dy, 0, false)
  g.userData.base = y
  return g
}

export function hill(parent, x, z, sx, sy, sz, color = K.stone) {
  const m = mesh(new THREE.SphereGeometry(1, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), matte(color, 0.9), parent, x, 0, z)
  m.scale.set(sx, sy, sz)
  return m
}

// шарики «глюкозы»: кольцо из шести янтарных атомов
export function glucose(parent, s = 1) {
  const g = new THREE.Group()
  g.scale.setScalar(s)
  parent?.add(g)
  const amber = gloss(K.amber, 0.2), coral = gloss(K.coral, 0.25)
  const atoms = []
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2
    atoms.push(mesh(ball(0.2, 24), i === 5 ? coral : amber, g, Math.cos(a) * 0.46, Math.sin(a) * 0.46, 0))
  }
  const hub = mesh(ball(0.3, 24), gloss('#ffd36a', 0.15), g, 0, 0, 0)
  const ring = mesh(new THREE.TorusGeometry(0.46, 0.05, 10, 48), chrome(), g)
  g.userData = { atoms, hub, ring }
  return g
}
