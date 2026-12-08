// Живость сцены: пылинки-светлячки, пар и брызги, дерновины, кувшинки, птицы.
// Частицы считает видеокарта: из JS только время (TIME) и пара чисел, поэтому почти ничего не стоят.
import * as THREE from 'three'
import { mesh, ball, matte, gloss, rng, V } from './kit.js'
import { TIME, blob, K } from './world.js'

// высота буфера в пикселях: движок обновляет при каждом resize
export const VIEW = { h: { value: 900 } }

const FRAG = `uniform vec3 uColor; uniform float uOpacity, uGlow; varying float vA;
  void main(){
    float r = length(gl_PointCoord - .5) * 2.;
    float a = smoothstep(1., .0, r); a *= a;
    gl_FragColor = vec4(uColor * uGlow, a * vA * uOpacity);
  }`

function points(count, seed) {
  const R = rng(seed)
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3))
  const s = new Float32Array(count * 4)
  for (let i = 0; i < s.length; i++) s[i] = R()
  g.setAttribute('aSeed', new THREE.BufferAttribute(s, 4))
  return g
}

const mat = (vertexShader, uniforms, additive) => new THREE.ShaderMaterial({
  uniforms: { uT: TIME, uH: VIEW.h, ...uniforms }, vertexShader, fragmentShader: FRAG,
  transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
})

// Пылинки, которые плывут по объёму и мерцают.
export function motes(parent, { min, max, count = 60, size = 0.16, color = '#fff2c4', opacity = 0.9, glow = 1.3, drift = [0.012, 0.03, 0.01], additive = false, seed = 5 } = {}) {
  const m = mat(`uniform float uT, uSize, uH; uniform vec3 uMin, uMax, uDrift; attribute vec4 aSeed; varying float vA;
    void main(){
      float k = .5 + aSeed.w;
      vec3 f = fract(aSeed.xyz + uT * uDrift * k);
      vec3 p = mix(uMin, uMax, f);
      p.x += sin(uT * .6 + aSeed.w * 20.) * .25; p.z += cos(uT * .5 + aSeed.w * 17.) * .25; p.y += sin(uT * .8 + aSeed.x * 30.) * .12;
      float e = smoothstep(0., .12, f.y) * smoothstep(1., .88, f.y) * smoothstep(0., .1, f.x) * smoothstep(1., .9, f.x) * smoothstep(0., .1, f.z) * smoothstep(1., .9, f.z);
      vA = e * (.5 + .5 * sin(uT * 1.7 + aSeed.w * 50.));
      vec4 mv = modelViewMatrix * vec4(p, 1.);
      gl_Position = projectionMatrix * mv;
      gl_PointSize = max(1., uSize * (.55 + aSeed.w * .9) * projectionMatrix[1][1] * uH * .5 / -mv.z);
    }`, {
    uSize: { value: size }, uMin: { value: new THREE.Vector3(...min) }, uMax: { value: new THREE.Vector3(...max) }, uDrift: { value: new THREE.Vector3(...drift) },
    uColor: { value: new THREE.Color(color) }, uOpacity: { value: opacity }, uGlow: { value: glow },
  }, additive)
  const p = new THREE.Points(points(count, seed), m)
  p.frustumCulled = false
  p.renderOrder = 6
  parent.add(p)
  return p
}

// Струя пара или брызг из точки: частицы растут, вверх и тают. arc = 1 даёт дугу «взлёт — падение».
export function plume(parent, { at = [0, 0, 0], count = 18, size = 0.5, rise = 1.5, spread = 0.8, sway = 0.2, life = 4, color = '#ffffff', opacity = 0.35, grow = 1.2, arc = 0, glow = 1, additive = false, seed = 7 } = {}) {
  const m = mat(`uniform float uT, uSize, uH, uRise, uSpread, uSway, uLife, uGrow, uArc; uniform vec3 uO; attribute vec4 aSeed; varying float vA;
    void main(){
      float ph = fract(aSeed.y + uT / uLife * (.7 + aSeed.w * .6));
      vec3 p = uO + vec3((aSeed.x - .5) * uSpread, 0., (aSeed.z - .5) * uSpread * .6);
      p.y += mix(ph, 4. * ph * (1. - ph), uArc) * uRise;
      p.x += sin(ph * 3. + aSeed.w * 30.) * uSway; p.z += cos(ph * 2.5 + aSeed.x * 20.) * uSway * .6;
      vA = sin(ph * 3.14159);
      vec4 mv = modelViewMatrix * vec4(p, 1.);
      gl_Position = projectionMatrix * mv;
      gl_PointSize = max(1., uSize * (1. + ph * uGrow) * (.7 + aSeed.w * .6) * projectionMatrix[1][1] * uH * .5 / -mv.z);
    }`, {
    uSize: { value: size }, uRise: { value: rise }, uSpread: { value: spread }, uSway: { value: sway }, uLife: { value: life }, uGrow: { value: grow }, uArc: { value: arc },
    uO: { value: new THREE.Vector3(...at) }, uColor: { value: new THREE.Color(color) }, uOpacity: { value: opacity }, uGlow: { value: glow },
  }, additive)
  const p = new THREE.Points(points(count, seed), m)
  p.frustumCulled = false
  p.renderOrder = 6
  parent.add(p)
  return p
}

// ── пена у берега: белая кайма внутри края воды, дышит волнами ──
let foamM = null
export function foamMat() {
  return foamM ||= new THREE.ShaderMaterial({
    uniforms: { uT: TIME }, transparent: true, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: `attribute float aEdge; varying float vE; varying vec3 vW; void main(){ vE = aEdge; vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform float uT; varying float vE; varying vec3 vW;
      void main(){
        float n = .5 + .5 * sin(vW.x * 7. + uT * .7 + sin(vW.z * 3.) * 2.) * sin(vW.z * 6. - uT * .9 + sin(vW.x * 2.) * 2.);
        float breath = .75 + .25 * sin(uT * 1.1 + vW.x * 1.3 + vW.z);
        float a = pow(max(1. - vE, 0.), 1.6) * (.25 + .75 * n) * breath;
        gl_FragColor = vec4(vec3(.97, 1., 1.), a * .85);
      }`,
  })
}
// кайма по контуру воды бассейна: тот же контур, что у воды, с заходом внутрь
export function foam(parent, p, { rx, rz, seed, wob = 0.07, band = 0.5, width = 0.2 }) {
  const n = 72
  const out = blob(rx - band + 0.06, rz - band * 0.8 + 0.06, seed, n, wob)
  const inn = blob(rx - band + 0.06 - width, rz - band * 0.8 + 0.06 - width, seed, n, wob)
  const pos = [], edge = []
  const P = (v, e) => { pos.push(v.x, 0, -v.y); edge.push(e) }
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n
    P(out[i], 0); P(out[j], 0); P(inn[i], 1)
    P(inn[i], 1); P(out[j], 0); P(inn[j], 1)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('aEdge', new THREE.Float32BufferAttribute(edge, 1))
  const m = new THREE.Mesh(g, foamMat())
  m.position.set(0, p.y + 0.014, 0)
  m.renderOrder = 2
  p.g.add(m)
  return m
}

// ── дерновины и цветы на кромке террасы ──
const BLADE = new THREE.ConeGeometry(0.06, 0.34, 5).translate(0, 0.17, 0)
const FLOWER = new THREE.SphereGeometry(0.075, 10, 8)
export function tufts(p, { seed = 3, count = 26, wob = 0.07, band = 0.5, flowers = 8 } = {}) {
  const R = rng(seed * 13 + 5)
  const o = blob(p.rx, p.rz, seed, 72, wob)
  const blades = new THREE.InstancedMesh(BLADE, matte('#ffffff', 0.9), count * 3)
  const petals = new THREE.InstancedMesh(FLOWER, matte('#ffffff', 0.6), flowers)
  const greens = ['#6fae8c', '#86c29c', '#5da17f', '#9bcf9d'].map((c) => new THREE.Color(c))
  const blooms = ['#f2a3a0', '#ffd36a', '#ffffff', '#f7b97a'].map((c) => new THREE.Color(c))
  const d = new THREE.Object3D()
  const place = () => {
    const i = Math.floor(R() * o.length)
    const k = 1 - (band * (0.12 + R() * 0.3)) / Math.hypot(o[i].x, o[i].y)
    return [o[i].x * k, -o[i].y * k]
  }
  for (let t = 0; t < count; t++) {
    const [x, z] = place()
    const s = 0.7 + R() * 0.8
    for (let b = 0; b < 3; b++) {
      d.position.set(x + (R() - 0.5) * 0.14, p.top + 0.02, z + (R() - 0.5) * 0.14)
      d.rotation.set((R() - 0.5) * 0.7, R() * 6.28, (R() - 0.5) * 0.7)
      d.scale.set(1, s * (0.7 + R() * 0.6), 1)
      d.updateMatrix()
      blades.setMatrixAt(t * 3 + b, d.matrix)
      blades.setColorAt(t * 3 + b, greens[Math.floor(R() * greens.length)])
    }
  }
  for (let f = 0; f < flowers; f++) {
    const [x, z] = place()
    d.position.set(x, p.top + 0.16 + R() * 0.12, z)
    d.rotation.set(0, 0, 0)
    d.scale.setScalar(0.7 + R() * 0.6)
    d.updateMatrix()
    petals.setMatrixAt(f, d.matrix)
    petals.setColorAt(f, blooms[Math.floor(R() * blooms.length)])
  }
  for (const m of [blades, petals]) { m.castShadow = true; m.frustumCulled = false; p.g.add(m) }
  return [blades, petals]
}

// ── кувшинка: лист с вырезом и цветок, качается на воде ──
const PAD = new THREE.CylinderGeometry(0.34, 0.34, 0.025, 20, 1, false, 0.4, 5.5)
const PETAL = new THREE.SphereGeometry(0.1, 10, 8)
export function lily(parent, x, y, z, s = 1, flower = true) {
  const g = new THREE.Group()
  g.position.set(x, y, z)
  g.scale.setScalar(s)
  g.rotation.y = x * 7.3 + z * 3.1
  mesh(PAD, matte('#6fae8c', 0.8), g, 0, 0.012, 0, false)
  if (flower) {
    const pink = matte('#f6a6a2', 0.6)
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2
      const m = mesh(PETAL, pink, g, Math.cos(a) * 0.1, 0.1, Math.sin(a) * 0.1, false)
      m.scale.set(0.8, 1.7, 0.5)
      m.rotation.set(Math.sin(a) * 0.7, -a, -Math.cos(a) * 0.7)
    }
    mesh(ball(0.06, 10), gloss('#ffd36a', 0.3), g, 0, 0.12, 0, false)
  }
  g.userData.base = y
  g.userData.ph = x * 1.7 + z
  parent.add(g)
  return g
}
export const bob = (l, t) => { l.position.y = l.userData.base + Math.sin(t * 1.3 + l.userData.ph) * 0.012; l.rotation.z = Math.sin(t * 0.9 + l.userData.ph) * 0.025 }

// ── птицы: далёкие галочки, плавно кружат на фоне неба ──
const WING = new THREE.CapsuleGeometry(0.045, 0.5, 4, 8).rotateZ(Math.PI / 2)
export function birds(parent, { n = 5, center = [0, 13, -8], r = 15, color = '#3d7f8d' } = {}) {
  const flock = []
  const M = matte(color, 0.7)
  for (let i = 0; i < n; i++) {
    const g = new THREE.Group()
    g.scale.setScalar(1.7)
    const l = new THREE.Group(), rr = new THREE.Group()
    mesh(WING, M, l, -0.25, 0, 0, false); mesh(WING, M, rr, 0.25, 0, 0, false)
    mesh(ball(0.07, 10), M, g, 0, 0, 0.02, false)
    g.add(l, rr)
    parent.add(g)
    flock.push({ g, l, r: rr, ph: i * 1.9, a: i * 0.55 - 1.2, dy: (i % 3) * 0.9, k: 0.55 + (i % 3) * 0.1 })
  }
  return {
    update(t) {
      for (const b of flock) {
        const a = b.a + t * 0.06 * b.k
        b.g.position.set(center[0] + Math.sin(a) * r, center[1] + b.dy + Math.sin(t * 0.5 + b.ph) * 0.4, center[2] + Math.cos(a) * r * 0.35 - r * 0.25)
        b.g.rotation.y = 0.35 * Math.cos(a)
        b.g.rotation.z = Math.sin(t * 0.5 + b.ph) * 0.1
        const f = Math.sin(t * 5.5 + b.ph)
        b.l.rotation.z = -(0.25 + f * 0.55); b.r.rotation.z = 0.25 + f * 0.55
      }
    },
  }
}

// Одеть бассейн: пена у берега, дерновины и цветы на кромке.
export function dress(p, { flowers = 8, count = 26, pads = true } = {}) {
  foam(null, p, p)
  tufts(p, { seed: p.seed, wob: p.wob, band: p.band, count, flowers })
}

// облака медленно плывут и покачиваются
export const drift = (clouds, t, amp = 2) => clouds.forEach((c, i) => {
  c.userData.x0 ??= c.position.x
  c.position.y = c.userData.base + Math.sin(t * 0.25 + i * 2) * 0.16
  c.position.x = c.userData.x0 + Math.sin(t * 0.04 + i * 2.2) * amp
})
