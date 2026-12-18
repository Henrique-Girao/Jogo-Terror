/** Offline set building. Kept out of the client bundle. */
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { levels, type Vec, type Focus, type Room, type Move, type House, type Bounds } from './plan'
export const PI = Math.PI,
  Q = PI / 2,
  TAU = 2 * PI
export type Finish = {
  color: string
  map?: string
  scale?: number | [number, number]
  turn?: boolean
  spec?: number
  glow?: number
  two?: boolean
  noShadow?: boolean
  unlit?: boolean
  flat?: boolean
  offset?: [number, number]
}
export type M = string | Finish
export function mat(color: string, map?: string, scale?: Finish['scale'], spec = 0.12): Finish {
  return { color, map, scale, spec }
}
export function paint(m: M, extras: Partial<Finish>) {
  return { ...(typeof m === 'string' ? { color: m } : m), ...extras }
}
export const wood = mat('#f9e2c1', 'wood', 1.05, 0.48),
  pine = mat('#ddac81', 'raw', 1.2, 0.32),
  oak = mat('#c09674', 'raw', 1.5, 0.33),
  walnut = paint(wood, { color: '#cbab91' }),
  coffee = paint(wood, { color: '#977b69' }),
  plank = mat('#d2b194', 'plank', 1.9, 0.38),
  gilt = mat('#b18543', undefined, undefined, 0.89),
  bright = mat('#ddb665', undefined, undefined, 0.87),
  steel = mat('#939997', undefined, undefined, 0.87),
  bronze = mat('#715233', undefined, undefined, 0.7),
  black = mat('#282525', undefined, undefined, 0.44),
  porcelain = mat('#ebe5d6', undefined, undefined, 0.52),
  milk = mat('#eadcc1', 'plaster', 1.4, 0.25),
  dark = '#1a1512',
  cream = mat('#e7cda6', 'plaster', 1.7),
  green = mat('#d1dfcf', 'damask', 1.35),
  floral = mat('#f5ebcd', 'rose', 1.45),
  brick = mat('#d4cfbf', 'brick', 1.8),
  linoleum = mat('#f6efdb', 'lino', 1.9, 0.27),
  stone = mat('#aaa399', 'plaster', 1.5),
  ceiling = mat('#f5e9d4', 'plaster', 2),
  rug = mat('#ffffff', 'rug', undefined, 0.04)
export function textile(color: string, s = 0.28) {
  return mat(color, 'cloth', s, 0.028)
}
export function vertical(m: M) {
  return paint(m, { turn: true })
}
export const unshadow = (m: M) => paint(m, { noShadow: true })
export const emissive = (m: M, glow = 1) => paint(m, { noShadow: true, glow })
export const pic = (key: string, color = '#ffffff') => mat(color, key, undefined, 0.15)
export interface Model {
  g: T.BufferGeometry
  finish: Finish
  room: Room
  floor: number
  part?: string
  density: number
  size?: Vec
  chunk: string
}
export const models: Model[] = []
export const house: House = { blocks: [], focus: [], parts: [], lights: [], rooms: [] }
let transform = new T.Matrix4(),
  room: Room = 'hall',
  floor = 1,
  part: string | undefined,
  density = 0,
  chunk = '',
  seed = 18709,
  casts = true
export function rand(low = 0, high = 1) {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return low + (high - low) * (seed / 4294967296)
}
export function pick<T>(set: T[]) {
  return set[Math.floor(rand() * set.length)]
}
export function setRoom(name: Room, level: number, x0: number, z0: number, x1: number, z1: number) {
  room = name
  floor = level
  chunk = ''
  transform.makeTranslation(0, levels[level], 0)
  if (!house.rooms.find((r) => r.room === name))
    house.rooms.push({ room, floor, x: (x0 + x1) / 2, z: (z0 + z1) / 2, w: x1 - x0, d: z1 - z0 })
}
export function section(name: string, doit: () => void) {
  const old = chunk
  chunk = name
  doit()
  chunk = old
}
export function orient(yaw = 0) {
  const a = transform.elements
  return Math.atan2(a[8], a[10]) + yaw
}
export function world(x: number, y: number, z: number): Vec {
  return new T.Vector3(x, y, z).applyMatrix4(transform).toArray()
}
export function delta([x, y, z]: Vec): Vec {
  const a = new T.Matrix3().setFromMatrix4(transform)
  return new T.Vector3(x, y, z).applyMatrix3(a).toArray()
}
function place(x: number, y: number, z: number, rotation: number | Vec) {
  const e = typeof rotation === 'number' ? new T.Euler(0, rotation, 0) : new T.Euler(...rotation, 'YXZ')
  return new T.Matrix4().makeRotationFromEuler(e).setPosition(x, y, z)
}
/** +Z is the front of a prop. Positive yaw turns its front toward +X. */
export function group(
  x: number,
  y: number,
  z: number,
  rotation: number | Vec,
  doit: () => void,
  scale?: Vec,
) {
  const prev = transform
  transform = prev.clone().multiply(place(x, y, z, rotation))
  if (scale) transform.scale(new T.Vector3(...scale))
  doit()
  transform = prev
}
export function detail(d: number, doit: () => void) {
  const prev = density
  density = d
  doit()
  density = prev
}
export function noCast(doit: () => void) {
  const old = casts
  casts = false
  doit()
  casts = old
}
export function moving(
  id: string,
  x: number,
  y: number,
  z: number,
  kind: Move['type'],
  rot: number | Vec | undefined,
  shift: Vec | undefined,
  doit: () => void,
) {
  const prev = part
  part = id
  if (!house.parts.some((p) => p.id === id))
    house.parts.push({
      id,
      at: world(x, y, z),
      room,
      type: kind,
      rotate: rot === undefined ? undefined : typeof rot === 'number' ? [0, rot, 0] : delta(rot),
      shift: shift ? delta(shift) : undefined,
    })
  doit()
  part = prev
}
export function variant(id: string, doit: () => void) {
  moving(id, 0, 0, 0, 'show', undefined, undefined, doit)
}
export function solid(
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  angle = 0,
): Bounds {
  const value = { at: world(x, y, z), size: [w, h, d] as Vec, yaw: orient(angle), part }
  house.blocks.push(value)
  return value
}
type FocusOpt = Partial<Pick<Focus, 'radius' | 'text' | 'kind' | 'hint'>>
export function use(
  id: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  options: FocusOpt = {},
) {
  const at = world(x, y, z)
  const f: Focus = {
    id,
    at,
    size: [w, h, d],
    room,
    part,
    yaw: orient(),
    radius: 2.05,
    kind: 'story',
    ...options,
  }
  house.focus.push(f)
  return f
}
export function look(
  id: string,
  label: string,
  hint: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
) {
  return use(id, x, y, z, w, h, d, { text: label, hint, kind: 'look' })
}
export function light(x: number, y: number, z: number, strength = 1, radius = 0.13, bulb?: string) {
  house.lights.push({ at: world(x, y, z), strength, radius, room, bulb })
}
export function day(x: number, y: number, z: number, w: number, h: number, strength = 1) {
  house.lights.push({ at: world(x, y, z), strength, radius: w * 0.5, room, sky: delta([0, 0, h * 0.5]) })
}
function add(
  g: T.BufferGeometry,
  m: M,
  x: number,
  y: number,
  z: number,
  r: number | Vec = 0,
  size?: Vec,
) {
  const finish = paint(m, !casts ? { noShadow: true } : {})
  const mx = transform.clone().multiply(place(x, y, z, r))
  if (finish.map) {
    const u = g.getAttribute('uv'),
      n = g.getAttribute('normal')
    const uv = finish.scale
      ? Array.isArray(finish.scale)
        ? finish.scale
        : [finish.scale, finish.scale]
      : [0, 0]
    for (let i = 0; i < u.count; i++) {
      let a = u.getX(i),
        b = u.getY(i)
      if (size && finish.scale) {
        const nx = Math.abs(n.getX(i)),
          ny = Math.abs(n.getY(i)),
          nz = Math.abs(n.getZ(i))
        const w = nx > ny && nx > nz ? size[2] : size[0],
          h = ny > nx && ny > nz ? size[2] : size[1]
        if (finish.turn) {
          a *= w / uv[1]
          b *= h / uv[0]
        } else {
          a *= w / uv[0]
          b *= h / uv[1]
        }
      }
      const [du, dv] = finish.offset ?? [0, 0]
      if (finish.turn) u.setXY(i, b + du, a + dv)
      else u.setXY(i, a + du, 1 - b + dv)
    }
  }
  g.applyMatrix4(mx)
  models.push({ g, finish, room, floor, part, density, size, chunk })
}
export function box(
  m: M,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  rot: number | Vec = 0,
) {
  const div = (a: number) => (density > 0 ? 1 : Math.max(1, Math.ceil(a / 0.36)))
  const g = new T.BoxGeometry(w, h, d, div(w), div(h), div(d))
  add(g, m, x, y, z, rot, [w, h, d])
}
export function block(m: M, x: number, y: number, z: number, w: number, h: number, d: number, rot = 0) {
  box(m, x, y, z, w, h, d, rot)
  solid(x, y, z, w, h, d, rot)
}
export function panel(m: M, x: number, y: number, z: number, w: number, h: number, r: number | Vec = 0) {
  const g = new T.PlaneGeometry(
    w,
    h,
    density ? 1 : Math.ceil(w / 0.45),
    density ? 1 : Math.ceil(h / 0.45),
  )
  add(g, m, x, y, z, r, [w, h, 0])
}
export function rounded(
  m: M,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  b = 0.03,
  r: number | Vec = 0,
  n = 1,
) {
  add(new RoundedBoxGeometry(w, h, d, n, b), m, x, y, z, r, [w, h, d])
}
export function cyl(
  m: M,
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
  top = r,
  n = 14,
  rot: number | Vec = 0,
  open = false,
) {
  add(new T.CylinderGeometry(top, r, h, n, Math.max(1, Math.floor(h / 0.33)), open), m, x, y, z, rot)
}
export function ball(
  m: M,
  x: number,
  y: number,
  z: number,
  rx: number,
  ry = rx,
  rz = rx,
  n = 10,
  r: number | Vec = 0,
) {
  add(new T.SphereGeometry(1, n, Math.max(5, Math.ceil(n * 0.57))).scale(rx, ry, rz), m, x, y, z, r)
}
export function ring(
  m: M,
  x: number,
  y: number,
  z: number,
  r: number,
  t: number,
  rot: number | Vec = [-Q, 0, 0],
  n = 16,
) {
  add(new T.TorusGeometry(r, t, 6, n), m, x, y, z, rot)
}
export function spindle(
  m: M,
  x: number,
  y: number,
  z: number,
  profile: number[][],
  n = 12,
  r: number | Vec = 0,
) {
  add(
    new T.LatheGeometry(
      profile.map(([a, b]) => new T.Vector2(a, b)),
      n,
    ),
    m,
    x,
    y,
    z,
    r,
  )
}
export function bar(m: M, a: Vec, b: Vec, r: number, r2 = r, n = 8) {
  const start = new T.Vector3(...a),
    end = new T.Vector3(...b)
  const v = end.clone().sub(start),
    mid = start.add(end).multiplyScalar(0.5)
  const g = new T.CylinderGeometry(r2, r, v.length(), n, Math.ceil(v.length() / 0.35))
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize()))
  add(g, m, mid.x, mid.y, mid.z)
}
export function wire(m: M, p: Vec[], radius: number, n = 16, sides = 6) {
  add(
    new T.TubeGeometry(
      new T.CatmullRomCurve3(p.map(([x, y, z]) => new T.Vector3(x, y, z))),
      n,
      radius,
      sides,
    ),
    m,
    0,
    0,
    0,
  )
}
export function fabric(m: M, w: number, h: number, fn: (u: number, v: number) => Vec) {
  const g = new T.PlaneGeometry(1, 1, w, h),
    pos = g.getAttribute('position'),
    uv = g.getAttribute('uv')
  for (let i = 0; i < pos.count; i++) {
    const [x, y, z] = fn(uv.getX(i), uv.getY(i))
    pos.setXYZ(i, x, y, z)
  }
  g.computeVertexNormals()
  add(g, paint(m, { two: true }), 0, 0, 0)
}
export function custom(m: M, g: T.BufferGeometry) {
  add(g, m, 0, 0, 0)
}
