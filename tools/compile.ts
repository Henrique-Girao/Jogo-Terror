import * as fs from 'node:fs'
import { execFileSync } from 'node:child_process'
import { Document, NodeIO } from '@gltf-transform/core'
import { EXTMeshoptCompression } from '@gltf-transform/extensions'
import { MeshoptEncoder } from 'meshoptimizer'
import { Vector3, Color, SRGBColorSpace } from 'three'
import sharp from 'sharp'
import { models, house, type Model } from '../src/world/build'
import { build } from '../src/world/house'

const fast = process.argv.includes('--quick'),
  noBake = process.argv.includes('--flat')
const out = 'public/house/'
fs.mkdirSync(out, { recursive: true })
fs.mkdirSync('.cache', { recursive: true })
if (!noBake) {
  const local = fs.existsSync('.cache/embree/usr/include')
  execFileSync('g++', [
    ...(local ? ['-I.cache/embree/usr/include'] : []),
    '-O3',
    '-ffast-math',
    '-std=c++17',
    '-fopenmp',
    'tools/light.cpp',
    '-l:libembree4.so.4',
    '-o',
    '.cache/light',
  ])
}
build()
const count = (m: Model) => m.g.getAttribute('position').count
const vertices = models.reduce((n, m) => n + count(m), 0)
console.log(
  'Set',
  models.length,
  'props',
  vertices,
  'vertices',
  house.focus.length,
  'interactions',
  house.blocks.length,
  'colliders',
)
const tris: number[] = []
type Face = {
  x: number
  y: number
  w: number
  h: number
  p: Vector3
  du: Vector3
  dv: Vector3
  n: Vector3
  id: number
  m: Model
  start: number
}
const faces: Face[] = []
const attrs = new Map<Model, { start: number; lightuv: Float32Array }>()
let samples = 0
const meshes = new Map<string, Model[]>()
const textures = ['white']
for (const m of models) {
  const { g, finish, part, room, chunk } = m
  const b = room + '_' + (part ?? chunk)
  if (!meshes.has(b)) meshes.set(b, [])
  meshes.get(b)!.push(m)
  if (finish.map && !textures.includes(finish.map)) textures.push(finish.map)
  const position = g.getAttribute('position'),
    normal = g.getAttribute('normal')
  if (!finish.noShadow && !part) {
    const index = g.index
    for (let i = 0; i < (index?.count ?? position.count); i++) {
      const j = index ? index.getX(i) : i
      tris.push(position.getX(j), position.getY(j), position.getZ(j))
    }
  }
  const u = new Float32Array(position.count * 2)
  attrs.set(m, { start: samples, lightuv: u })
  if (m.density > 0 && !part && (g.type === 'BoxGeometry' || g.type === 'PlaneGeometry')) {
    for (let i = 0; i < position.count; i += 4) {
      const p = new Vector3().fromBufferAttribute(position, i)
      const du = new Vector3().fromBufferAttribute(position, i + 1).sub(p)
      const dv = new Vector3().fromBufferAttribute(position, i + 2).sub(p)
      const n = new Vector3().fromBufferAttribute(normal, i)
      const d = m.density * (fast || noBake ? 0.42 : 1)
      const w = Math.ceil(d * du.length()) + 1,
        h = Math.ceil(d * dv.length()) + 1
      faces.push({ x: 0, y: 0, w, h, p, du, dv, n, id: i, m, start: 0 })
    }
  } else samples += position.count
}
const vertexSamples = samples
const width = fast || noBake ? 2048 : 4096
faces.sort((a, b) => b.h - a.h)
let ax = 0,
  ay = 0,
  max = 0
for (const f of faces) {
  if (ax + f.w + 2 > width) {
    ay += max
    max = 0
    ax = 0
  }
  max = Math.max(max, f.h + 2)
  f.x = ax + 1
  f.y = ay + 1
  ax += f.w + 2
  f.start = samples
  samples += f.w * f.h
}
const height = Math.max(4, Math.ceil((ay + max) / 4) * 4)
console.log('Light atlas', width, height, faces.length, 'faces,', samples, 'points')
if (height > 8192) throw new Error('Light atlas overflow')
// A sample stores the two switchable lamps belonging to its room.
// Light IDs are 1-based. Keep both the direct and indirect fractions.
const named = house.lights.filter((l) => l.bulb)
if (named.length > 15) throw new Error('Too many switched lamps in the light bake')
const channels = new Map(
  house.rooms.map(({ room }) => {
    const ids = named.filter((l) => l.room === room).map((l) => named.indexOf(l) + 1)
    if (ids.length > 2) throw new Error('More than two lamps in ' + room)
    return [room, [ids[0] ?? 0, ids[1] ?? 0]]
  }),
)
const points = new Float32Array(8 * samples)
for (const m of models) {
  const { start, lightuv } = attrs.get(m)!
  if (m.density > 0 && !m.part && (m.g.type === 'BoxGeometry' || m.g.type === 'PlaneGeometry')) continue
  const pos = m.g.getAttribute('position'),
    normal = m.g.getAttribute('normal')
  const [first, second] = channels.get(m.room)!
  for (let i = 0; i < count(m); i++) {
    const k = (start + i) * 8
    points[k + 6] = first
    points[k + 7] = second
    points[k] = pos.getX(i)
    points[k + 1] = pos.getY(i)
    points[k + 2] = pos.getZ(i)
    points[k + 3] = normal.getX(i)
    points[k + 4] = normal.getY(i)
    points[k + 5] = normal.getZ(i)
    lightuv[i * 2] = -1
  }
}
for (const f of faces) {
  const { x, y, w, h, du, dv, p, n, id, m, start } = f
  const [first, second] = channels.get(m.room)!
  const uv = attrs.get(m)!.lightuv
  for (let i = 0; i < 4; i++) {
    uv[(id + i) * 2] = (x + 0.5 + (i % 2) * (w - 1)) / width
    uv[(id + i) * 2 + 1] = (y + 0.5 + Math.floor(i / 2) * (h - 1)) / height
  }
  const insetU = Math.min(0.24, 0.012 / du.length()),
    insetV = Math.min(0.24, 0.012 / dv.length())
  for (let v = 0; v < h; v++)
    for (let u = 0; u < w; u++) {
      const i = (start + v * w + u) * 8
      points[i + 6] = first
      points[i + 7] = second
      const a = Math.min(1 - insetU, Math.max(insetU, u / (w - 1))),
        b = Math.min(1 - insetV, Math.max(insetV, v / (h - 1)))
      points[i] = p.x + a * du.x + b * dv.x
      points[i + 1] = p.y + a * du.y + b * dv.y
      points[i + 2] = p.z + a * du.z + b * dv.z
      points[i + 3] = n.x
      points[i + 4] = n.y
      points[i + 5] = n.z
    }
}
fs.writeFileSync('.cache/tris.bin', new Float32Array(tris))
tris.length = 0
fs.writeFileSync('.cache/points.bin', points)
fs.writeFileSync(
  '.cache/lights.bin',
  new Float32Array(
    house.lights.flatMap((l) => [
      ...l.at,
      l.strength,
      l.radius,
      ...(l.sky ?? [0, 0, 0]),
      named.indexOf(l) + 1,
    ]),
  ),
)
if (!noBake)
  execFileSync('.cache/light', [process.env.RAYS ?? (fast ? '2' : '64')], { stdio: 'inherit' })
const colors = noBake ? Buffer.alloc(samples * 5, 120) : fs.readFileSync('.cache/colors.bin')
if (colors.length !== samples * 5) throw new Error('Incompatible light bake')
const atlas = Buffer.alloc(width * height * 3)
const lampMask = Buffer.alloc(width * height * 3)
for (const f of faces) {
  const { x, y, w, h, start } = f
  for (let v = -1; v <= h; v++)
    for (let u = -1; u <= w; u++) {
      const a = (y + v) * width + (x + u),
        b = start + Math.max(0, Math.min(h - 1, v)) * w + Math.max(0, Math.min(w - 1, u))
      for (let c = 0; c < 5; c++) {
        const j = b * 5 + c
        let val = colors[j]
        if (v > 0 && u > 0 && v < h - 1 && u < w - 1) {
          let total = val * 3,
            weight = 3
          for (const off of [-w, w, -1, 1, -w - 1, -w + 1, w - 1, w + 1]) {
            const s = colors[j + off * 5],
              k = Math.abs(s - val) < (c === 2 ? 75 : 30) ? 1 : 0.04
            total += s * k
            weight += k
          }
          val = total / weight
        }
        if (c < 3) atlas[3 * a + c] = Math.round(val)
        else lampMask[3 * a + c - 3] = Math.round(val)
      }
    }
}
await sharp(lampMask, { raw: { width, height, channels: 3 } })
  .webp({ lossless: true, effort: 3 })
  .toFile(out + 'abajures.webp')
await sharp(atlas, { raw: { width, height, channels: 3 } })
  .webp({ lossless: true, effort: 3 })
  .toFile(out + 'luz.webp')
const doc = new Document(),
  buf = doc.createBuffer(),
  scene = doc.createScene()
const byte = (x: number) => Math.min(255, Math.max(0, Math.round(x)))
for (const [name, list] of meshes) {
  const { room, part, floor } = list[0]
  const len = list.reduce((n, m) => n + count(m), 0),
    indexLen = list.reduce((n, m) => n + (m.g.index?.count ?? count(m)), 0)
  const position = new Float32Array(len * 3),
    normal = new Float32Array(len * 3),
    uv = new Float32Array(len * 2),
    uv1 = new Float32Array(len * 2)
  const diffuse = new Uint8Array(len * 4),
    light = new Uint8Array(len * 4),
    props = new Uint8Array(len * 4),
    indices = len > 65535 ? new Uint32Array(indexLen) : new Uint16Array(indexLen)
  let k = 0,
    j = 0
  for (const m of list) {
    const n = count(m),
      { g, finish: s } = m
    const a = attrs.get(m)!,
      idx = g.index
    const c = new Color(s.color).getRGB(new Color(), SRGBColorSpace)
    const tx = s.map ? textures.indexOf(s.map) : 0
    position.set(g.getAttribute('position').array, k * 3)
    normal.set(g.getAttribute('normal').array, k * 3)
    uv.set(g.getAttribute('uv').array, k * 2)
    uv1.set(a.lightuv, k * 2)
    for (let i = 0; i < (idx?.count ?? n); i++) indices[j++] = k + (idx ? idx.getX(i) : i)
    for (let i = 0; i < n; i++) {
      const ix = k + i
      diffuse.set([byte(c.r * 255), byte(c.g * 255), byte(c.b * 255), tx], ix * 4)
      let second = 0
      if (a.lightuv[i * 2] < 0) {
        const o = 5 * (a.start + i)
        if (a.start + i >= vertexSamples) throw Error('Invalid vertex bake')
        light.set([colors[o], colors[o + 1], colors[o + 2], colors[o + 3]], ix * 4)
        second = colors[o + 4]
      }
      props.set(
        [byte((s.spec ?? 0.08) * 255), byte((s.glow ?? 0) * 100), second, s.two ? 255 : 0],
        ix * 4,
      )
    }
    k += n
    g.dispose()
  }
  for (let k = 0; k < position.length; k++) {
    if (!Number.isFinite(position[k] + normal[k])) throw Error('Non-finite value in ' + name)
    position[k] = Math.round(position[k] * 4096) / 4096
    normal[k] = Math.round(normal[k] * 512) / 512
  }
  for (let k = 0; k < uv.length; k++) {
    uv[k] = Math.round(uv[k] * 4096) / 4096
    uv1[k] = Math.round(uv1[k] * 65536) / 65536
  }
  const prim = doc.createPrimitive()
  const acc = (
    arr:
      | Float32Array<ArrayBuffer>
      | Uint8Array<ArrayBuffer>
      | Uint16Array<ArrayBuffer>
      | Uint32Array<ArrayBuffer>,
    t: 'SCALAR' | 'VEC2' | 'VEC3' | 'VEC4',
  ) => doc.createAccessor().setType(t).setArray(arr).setBuffer(buf)
  prim
    .setAttribute('POSITION', acc(position, 'VEC3'))
    .setAttribute('NORMAL', acc(normal, 'VEC3'))
    .setAttribute('TEXCOORD_0', acc(uv, 'VEC2'))
    .setAttribute('TEXCOORD_1', acc(uv1, 'VEC2'))
    .setAttribute('_TINT', acc(diffuse, 'VEC4'))
    .setAttribute('_BAKE', acc(light, 'VEC4'))
    .setAttribute('_FINISH', acc(props, 'VEC4'))
    .setIndices(acc(indices, 'SCALAR'))
  scene.addChild(
    doc
      .createNode(name)
      .setMesh(doc.createMesh(name).addPrimitive(prim))
      .setExtras({ room, part, floor }),
  )
}
await MeshoptEncoder.ready
doc.createExtension(EXTMeshoptCompression).setRequired(true)
const io = new NodeIO()
  .registerExtensions([EXTMeshoptCompression])
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder })
await io.write(out + 'casa.glb', doc)
fs.writeFileSync(
  out + 'planta.json',
  JSON.stringify({ ...house, textures }, (_, v) => (typeof v === 'number' ? +v.toFixed(5) : v)),
)
console.log(
  'Chunks',
  meshes.size,
  'Textures',
  textures.join(' '),
  'GLB',
  (fs.statSync(out + 'casa.glb').size / 1048576).toFixed(2) + ' MB',
)
