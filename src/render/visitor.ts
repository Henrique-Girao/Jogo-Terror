import * as T from 'three'
import { getImage } from '../assets'
import type { Vec } from '../world/plan'
const { clamp } = T.MathUtils

type Ring = [number, number, number, number?, number?] // elevation, radii, offset, fold
const tau = Math.PI * 2
const primitive = new T.SphereGeometry(1, 13, 9)
const polar = (x: number, y: number, z: number) => new T.Vector3(x, y, z)
const mat = (color: string | number, extra: T.MeshStandardMaterialParameters = {}) =>
  new T.MeshStandardMaterial({ color, roughness: 0.92, ...extra })
function child(parent: T.Object3D, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  parent.add(g)
  g.position.set(x, y, z)
  return g
}
function add(parent: T.Object3D, geom: T.BufferGeometry, m: T.Material, x = 0, y = 0, z = 0) {
  const object = new T.Mesh(geom, m)
  parent.add(object)
  object.position.set(x, y, z)
  return object
}
function ball(parent: T.Object3D, m: T.Material, pos: Vec, a: number, b = a, c = a) {
  const mesh = add(parent, primitive, m, ...pos)
  mesh.scale.set(a, b, c)
  return mesh
}
function tube(parent: T.Object3D, m: T.Material, from: Vec, to: Vec, r1: number, r2 = r1, count = 8) {
  const a = new T.Vector3(...from),
    b = new T.Vector3(...to)
  const node = add(parent, new T.CylinderGeometry(r2, r1, a.distanceTo(b), count), m)
  node.position.lerpVectors(a, b, 0.5)
  node.quaternion.setFromUnitVectors(polar(0, 1, 0), b.sub(a).normalize())
  return node
}
function surface(p: number[], uv: number[], idx: number[]) {
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}
function fold(parent: T.Object3D, m: T.Material, rings: Ring[], n = 20) {
  const p: number[] = [],
    uv: number[] = [],
    idx: number[] = []
  for (let j = 0; j < rings.length; j++) {
    const [y, a, b, z = 0, pleat = 0] = rings[j]
    for (let i = 0; i < n; i++) {
      const angle = (i * tau) / n
      const dr = pleat * (0.5 + 0.5 * Math.sin(angle * 7 + j * 0.38))
      p.push((a + dr) * Math.sin(angle), y + dr * 0.79, z + (b + dr) * Math.cos(angle))
      uv.push(i / n, y)
      const here = j * n + i,
        next = j * n + ((i + 1) % n)
      if (j) idx.push(here - n, next - n, here, next - n, next, here)
    }
  }
  const base = (rings.length - 1) * n
  for (let i = 1; i < n - 1; i++) idx.push(0, i + 1, i, base, base + i, base + i + 1)
  return add(parent, surface(p, uv, idx), m)
}
function panel(parent: T.Group, m: T.Material, pts: Vec[]) {
  const p = pts.flat(),
    idx: number[] = []
  for (let i = 1; i < pts.length - 1; i++) idx.push(0, i, i + 1)
  return add(
    parent,
    surface(
      p,
      p.map(() => 0),
      idx,
    ),
    m,
  )
}

/** Profile in source-pixel heights; the face is sculpted in depth, with
 independent skull, jaw, recessed orbits, bridge, alae and ears. */
function cranium(parent: T.Group, texture: T.Texture, skin: T.Material) {
  const matte = mat(0xf1efe5, { map: texture, roughness: 0.76 })
  const profile = [
    [5, 20, 12, 0.018],
    [24, 146, 55, 0.012],
    [58, 215, 81, 0.007],
    [116, 278, 100, 0.004],
    [192, 325, 112, 0],
    [275, 354, 116, 0],
    [380, 363, 115, 0],
    [440, 358, 111, 0],
    [500, 358, 104, 0],
    [565, 349, 105, 0.003],
    [640, 331, 102, 0.007],
    [718, 304, 96, 0.011],
    [798, 280, 86, 0.018],
    [858, 273, 80, 0.022],
    [930, 265, 73, 0.028],
    [998, 238, 64, 0.032],
    [1075, 194, 59, 0.037],
    [1131, 138, 50, 0.048],
    [1185, 109, 38, 0.061],
    [1214, 64, 24, 0.071],
    [1221, 17, 8, 0.082],
  ]
  function row(px: number, k: number) {
    const j = Math.max(
      1,
      profile.findIndex((r) => r[0] >= px),
    )
    const v = profile[j - 1],
      w = profile[j]
    return T.MathUtils.lerp(v[k], w[k], (px - v[0]) / (w[0] - v[0]))
  }
  function shape(x: number, h: number, c: number) {
    const X = Math.abs(x)
    const dome = (a: number, b: number, w: number, d: number) =>
      Math.exp(-(((X - a) / w) ** 2) - ((h - b) / d) ** 2)
    const mult = clamp(c * 3, 0, 1)
    return (
      mult *
      (0.011 * dome(152, 435, 85, 61) -
        0.0109 * dome(163, 520, 96, 51) +
        0.0093 * dome(217, 639, 103, 86) -
        0.0059 * dome(217, 789, 68, 99) +
        0.032 * dome(0, 748, 57, 77) +
        0.019 * dome(0, 632, 39, 164) +
        0.012 * dome(59, 756, 31, 34) -
        0.007 * dome(41, 775, 16, 22) +
        0.003 * dome(0, 845, 71, 77) +
        0.0056 * dome(52, 928, 89, 28) +
        0.0052 * dome(28, 959, 85, 35) -
        0.0049 * dome(4, 1016, 101, 35) +
        0.009 * dome(2, 1127, 103, 85))
    )
  }
  const p: number[] = [],
    uv: number[] = [],
    jaw: number[] = [],
    idx: number[] = []
  const n = 88,
    rows = [1221, 1216, 1206, 1195, ...Array.from({ length: 81 }, (_, i) => 1182 - i * 14.6), 5]
  const jawAt = rows.findIndex((v) => v < 944)
  rows.splice(jawAt, 0, 945, 940)
  for (let j = 0; j < rows.length; j++) {
    const h = rows[j],
      w = row(h, 1),
      r = row(h, 2) / 1000,
      off = row(h, 3)
    for (let i = 0; i < n; i++) {
      const a = (i * tau) / n,
        c = Math.cos(a),
        x = w * Math.sin(a)
      const mouth = Math.exp(-((x / 119) ** 4)) * Math.max(0, c)
      const y = (1022 - h) * 0.000213
      const z = r * c + off + shape(x, h, c)
      p.push(x * 0.000258, y, z)
      const u = 0.5 + (x * 0.982) / 1254
      const mix = Math.min(1, Math.max(0, -c * 3.6))
      uv.push(u + (Math.sign(x) * 0.168 + 0.5 - u) * mix, 1 - (h + (252 - h) * mix) / 1254)
      jaw.push(
        0,
        -0.014 * mouth * clamp((h - 940) / 5, 0, 1) * clamp((1221 - h) / 180, 0, 1),
        -0.002 * mouth,
      )
      const k = j * n + i,
        l = j * n + ((i + 1) % n)
      if (j) idx.push(k - n, l - n, k, l - n, l, k)
    }
  }
  const g = surface(p, uv, idx)
  g.morphTargetsRelative = true
  g.morphAttributes.position = [new T.Float32BufferAttribute(jaw, 3)]
  const mesh = add(parent, g, matte)
  for (const s of [-1, 1]) {
    const ear = ball(parent, skin, [s * 0.086, 0.078, -0.005], 0.014, 0.032, 0.021)
    ear.rotation.z = -s * 0.23
  }
  return mesh
}

function shadowMap() {
  const data = new Uint8Array(96 * 96 * 4)
  for (let y = 0; y < 96; y++)
    for (let x = 0; x < 96; x++) {
      const r = Math.hypot(x / 48 - 1, y / 48 - 1)
      data.set([255, 255, 255, Math.pow(Math.max(0, 1 - r * r), 2.3) * 250], (y * 96 + x) * 4)
    }
  const t = new T.DataTexture(data, 96, 96)
  t.magFilter = T.LinearFilter
  t.needsUpdate = true
  return t
}
export class Visitor {
  root = new T.Group()
  body = child(this.root, 0, 1.01)
  skull = child(this.body, 0, 0.908, 0.059)
  mouth!: T.Mesh
  focus = new T.Vector3()
  private arms: T.Group[] = []
  private elbows: T.Group[] = []
  private legs: T.Group[] = []
  private knees: T.Group[] = []
  private palms: T.Group[] = []
  private key = new T.DirectionalLight(0xffe9d2, 1)
  private edge = new T.DirectionalLight(0x98c4e4, 0.9)
  private ambient = new T.HemisphereLight(0xddd9c9, 0xc59c81, 0.26)
  private shade = mat(0x191b1a)
  private lapel = mat(0x292827, { roughness: 0.6, side: T.DoubleSide })
  private tunic = mat(0x111217, { side: T.DoubleSide })
  private collar = mat(0xbab49f, { side: T.DoubleSide })
  private skin = mat(0x8b7365)
  private brass = mat(0x847156, { metalness: 0.43, roughness: 0.47 })
  private tie = mat(0x332527, { side: T.DoubleSide, roughness: 0.58 })
  private time = 0
  constructor(scene: T.Scene) {
    scene.add(this.root, this.ambient, this.key, this.edge, this.key.target, this.edge.target)
    this.root.visible = false
    const shadow = new T.MeshBasicMaterial({
      transparent: true,
      opacity: 0.77,
      color: 0x090609,
      map: shadowMap(),
      depthWrite: false,
    })
    const s = add(this.root, new T.PlaneGeometry(1.34, 2.27), shadow, 0, 0.012, -0.34)
    s.rotation.x = -Math.PI / 2
    const black = mat(0x100e0d, { roughness: 0.44 })
    const { body, shade, skin, tunic, collar, lapel, brass } = this
    fold(body, skin, [
      [0.66, 0.071, 0.081],
      [0.77, 0.061, 0.069, 0.018],
      [0.897, 0.048, 0.055, 0.042],
      [0.977, 0.056, 0.07, 0.058],
    ])
    fold(
      body,
      shade,
      [
        [-0.378, 0.213, 0.152, -0.043, 0.023],
        [-0.351, 0.211, 0.149, -0.046, 0.022],
        [-0.092, 0.184, 0.138, -0.03, 0.012],
        [0.121, 0.172, 0.127, -0.007, 0.008],
        [0.264, 0.149, 0.121, 0, 0.01],
        [0.461, 0.165, 0.112, 0.014, 0.012],
        [0.626, 0.207, 0.127, 0.009, 0.006],
        [0.699, 0.221, 0.099, 0, 0.008],
        [0.745, 0.165, 0.095, -0.003],
        [0.779, 0.093, 0.088],
      ],
      32,
    )
    fold(
      body,
      collar,
      [
        [0.721, 0.088, 0.091, 0.018],
        [0.774, 0.083, 0.086, 0.02],
        [0.8, 0.066, 0.07, 0.019],
      ],
      19,
    )
    panel(body, collar, [
      [-0.086, 0.76, 0.14],
      [0, 0.42, 0.158],
      [0.086, 0.76, 0.14],
      [0, 0.792, 0.139],
    ])
    panel(body, this.tie, [
      [-0.014, 0.739, 0.157],
      [0.017, 0.739, 0.157],
      [0.029, 0.47, 0.169],
      [0, 0.389, 0.165],
      [-0.025, 0.47, 0.169],
    ])
    ball(body, this.tie, [0, 0.748, 0.152], 0.024, 0.024, 0.016)
    for (let i = 0; i < 4; i++)
      ball(body, brass, [0.033, 0.291 - i * 0.118, i === 0 ? 0.133 : 0.121], 0.011, 0.011, 0.006)
    for (const s of [-1, 1]) {
      panel(body, lapel, [
        [s * 0.075, 0.789, 0.107],
        [s * 0.167, 0.696, 0.104],
        [s * 0.112, 0.659, 0.159],
      ])
      panel(body, lapel, [
        [s * 0.076, 0.786, 0.139],
        [s * 0.147, 0.648, 0.156],
        [-s * 0.002, 0.303, 0.17],
      ])
      panel(body, collar, [
        [s * 0.053, 0.8, 0.105],
        [s * 0.067, 0.738, 0.156],
        [s * 0.034, 0.694, 0.16],
        [s * 0.015, 0.748, 0.154],
      ])
      tube(body, lapel, [s * 0.086, 0.032, 0.107], [s * 0.176, 0.117, 0.059], 0.011)
      const arm = child(body, s * 0.218, 0.659, 0.003)
      const elbow = child(arm, 0, -0.354, 0)
      this.arms.push(arm)
      this.elbows.push(elbow)
      fold(arm, shade, [
        [-0.388, 0.052, 0.057, -0.017],
        [-0.327, 0.063, 0.067, 0, 0.008],
        [-0.289, 0.059, 0.065, 0.004, 0.009],
        [-0.107, 0.075, 0.083, 0, 0.004],
        [0.009, 0.076, 0.086, 0, 0.006],
        [0.062, 0.049, 0.056],
        [0.078, 0.014, 0.016],
      ])
      fold(elbow, shade, [
        [-0.367, 0.053, 0.054],
        [-0.347, 0.054, 0.056],
        [-0.182, 0.059, 0.054, 0, 0.008],
        [-0.074, 0.064, 0.067, 0.003, 0.003],
        [-0.014, 0.066, 0.055],
        [0.041, 0.052, 0.052],
      ])
      tube(elbow, collar, [0, -0.358, 0], [0, -0.387, 0], 0.042, 0.043, 13)
      const hand = child(elbow, 0, -0.379, 0)
      this.palms.push(hand)
      fold(hand, skin, [
        [-0.129, 0.024, 0.046],
        [-0.087, 0.028, 0.055],
        [-0.036, 0.024, 0.038],
        [0.009, 0.023, 0.031],
      ])
      for (let i = 0; i < 4; i++) {
        const u = (i - 1.5) * 0.023,
          l = [0.098, 0.119, 0.139, 0.128][i]
        const p: Vec = [0, -0.113, u],
          q: Vec = [-0.004 * s, -0.119 - l * 0.51, u * 1.17],
          r: Vec = [-0.017 * s, -0.112 - l * 0.85, u * 1.27],
          e: Vec = [-0.028 * s, -0.112 - l, u * 1.23]
        tube(hand, skin, p, q, 0.012, 0.009)
        tube(hand, skin, q, r, 0.0097, 0.0083)
        tube(hand, skin, r, e, 0.0084, 0.006)
        ball(hand, skin, q, 0.0097)
      }
      tube(hand, skin, [0, -0.047, 0.03], [-s * 0.025, -0.099, 0.073], 0.018, 0.013)
      tube(hand, skin, [-s * 0.025, -0.099, 0.073], [-s * 0.034, -0.153, 0.068], 0.013, 0.009)
      const thigh = child(this.root, s * 0.104, 1.035),
        knee = child(thigh, 0, -0.511, 0)
      this.legs.push(thigh)
      this.knees.push(knee)
      fold(thigh, tunic, [
        [-0.562, 0.063, 0.076],
        [-0.448, 0.071, 0.084, 0.003, 0.007],
        [-0.264, 0.086, 0.095],
        [0, 0.095, 0.111],
      ])
      fold(knee, tunic, [
        [-0.462, 0.069, 0.082, 0, 0.008],
        [-0.406, 0.061, 0.076, 0.005, 0.01],
        [-0.35, 0.052, 0.074, 0, 0.008],
        [-0.162, 0.067, 0.073],
        [-0.038, 0.064, 0.073, 0.009, 0.011],
        [0.046, 0.061, 0.066],
      ])
      ball(knee, black, [0, -0.478, 0.068], 0.072, 0.046, 0.155).rotation.y = s * 0.117
      ball(knee, black, [0, -0.43, 0.017], 0.067, 0.089, 0.092)
    }
    // Silver moth pin on one lapel
    for (const s of [-1, 1]) {
      const wing = ball(body, brass, [-0.105 + s * 0.013, 0.626, 0.164], 0.015, 0.008, 0.003)
      wing.rotation.z = s * 0.44
      ball(body, brass, [-0.105 + s * 0.008, 0.617, 0.165], 0.009, 0.007, 0.003)
    }
  }
  async load() {
    const tex = new T.Texture(await getImage('art/visitante.webp'))
    tex.colorSpace = T.SRGBColorSpace
    tex.needsUpdate = true
    tex.anisotropy = 4
    this.mouth = cranium(this.skull, tex, this.skin)
  }
  hide() {
    this.root.visible = false
  }
  place(at: Vec, yaw: number) {
    this.root.visible = true
    this.root.position.fromArray(at)
    this.root.rotation.y = yaw
  }
  update(dt: number, voice: number, move: number, light: number, tilt: number, turn = 0) {
    if (!this.root.visible) return
    this.time += dt
    const t = this.time,
      w = t * 3.13,
      gait = Math.sin(w) * move
    const { x, y, z } = this.root.position,
      a = this.root.rotation.y
    this.ambient.intensity = light * 0.88
    this.key.intensity = light * 2.46
    this.edge.intensity = light * 2.35
    this.key.position.set(x + Math.sin(a - 0.723) * 1.4, y + 2.63, z + Math.cos(a - 0.723) * 1.4)
    this.edge.position.set(x + Math.sin(a + 2.389) * 1.3, y + 2.6, z + Math.cos(a + 2.389) * 1.3)
    this.key.target.position.set(x, y + 1.43, z)
    this.edge.target.position.copy(this.key.target.position)
    this.body.rotation.set(
      0.063 + 0.002 * Math.sin(t * 2),
      0.013 * Math.sin(t * 0.49) - 0.052 * gait,
      0.009 * Math.sin(t * 0.8),
    )
    this.body.position.y = 1.01 + Math.sin(t * 1.512) * 0.003 + Math.cos(w * 2) * 0.011 * move
    this.skull.rotation.set(
      0.116 + tilt * 0.267 + 0.013 * Math.sin(t * 0.512) - 0.011 * voice,
      turn + 0.043 * Math.sin(t * 0.498),
      -0.042 - tilt * 0.217,
    )
    if (this.mouth?.morphTargetInfluences) this.mouth.morphTargetInfluences[0] = voice * 0.895
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1
      this.arms[i].rotation.set(0.034 + s * gait * 0.241, 0, s * 0.108)
      this.elbows[i].rotation.set(-0.096 - 0.067 * move, 0, -0.068 * s)
      this.palms[i].rotation.y = s * (0.14 + 0.083 * Math.sin(0.869 * t + s))
      this.legs[i].rotation.x = -s * gait * 0.34
      this.knees[i].rotation.x = move * Math.max(0, s * Math.cos(w)) * 0.411
    }
  }
}
