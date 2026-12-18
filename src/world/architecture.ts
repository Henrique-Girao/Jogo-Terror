import {
  PI,
  Q,
  TAU,
  mat,
  paint,
  wood,
  walnut,
  coffee,
  oak,
  plank,
  gilt,
  bright,
  steel,
  bronze,
  black,
  porcelain,
  milk,
  cream,
  green,
  floral,
  brick,
  linoleum,
  stone,
  ceiling,
  rug,
  textile,
  vertical,
  emissive,
  setRoom,
  section,
  group,
  detail,
  moving,
  solid,
  use,
  light,
  day,
  box,
  block,
  panel,
  cyl,
  ring,
  ball,
  spindle,
  bar,
  wire,
  fabric,
  type M,
  type Finish,
} from './build'
import { stairs, type Room, type Vec } from './plan'
export type Edge = 'N' | 'W' | 'E' | 'S'
export type Cut = {
  at: number
  w: number
  kind: 'window' | 'gap' | 'pass' | 'portal' | 'door' | 'exit' | 'back'
  id?: string
  bottom?: number
  top?: number
  hinge?: number
  shade?: string
  into?: number
}
export interface Style {
  face: M
  trim?: M
  panel?: M
  floor?: M
  curtain?: string
  ceiling?: M
  plain?: boolean
}
export const win = (
  at: number,
  w = 1.56,
  id?: string,
  shade?: string,
  bottom = 0.77,
  top = 2.53,
): Cut => ({ at, w, id, shade, kind: 'window', bottom, top })
export const arch = (at: number, w = 1.2): Cut => ({ at, w, kind: 'portal', top: 2.37 })
export const passage = (at: number, w = 1.18): Cut => ({ at, w, kind: 'pass' })
export const gap = (at: number, w: number): Cut => ({ at, w, kind: 'gap' })
export const door = (at: number, id: string, w = 1.18, hinge = -1, into = 1): Cut => ({
  at,
  w,
  id,
  kind: 'door',
  hinge,
  into,
})
export const exitDoor = (at: number, id: string, w = 1.27): Cut => ({ at, w, id, kind: 'exit' })
export const hallStyle: Style = { face: green, trim: walnut, panel: wood }
export const common: Style = { face: cream, trim: wood }
export const kitchen: Style = {
  face: mat('#b2b596', 'plaster', 1.25),
  panel: milk,
  trim: milk,
  floor: linoleum,
}
export const basement: Style = {
  face: brick,
  trim: oak,
  floor: stone,
  ceiling: paint(plank, { color: '#907763' }),
  plain: true,
}
export const upstairs: Style = { face: floral, trim: milk, floor: paint(plank, { color: '#bf947a' }) }
export const bathStyle: Style = {
  face: mat('#bdd0c2', 'plaster', 1.7),
  trim: milk,
  panel: mat('#b2d2c6', 'lino', 1.1, 0.42),
  floor: mat('#e1f2f5', 'lino', 1.2, 0.4),
}
// All wall helpers face into the room, from a common centreline.
function wallPatch(x: number, y: number, w: number, h: number, style: Style, base = true) {
  if (w < 0.001 || h < 0.001) return
  const m = style.trim ?? walnut
  const top = y + h * 0.5,
    bot = y - h * 0.5,
    c = style.panel && bot < 0.82 ? 0.82 : 0
  solid(x, y, 0, w, h, 0.126)
  // The .06 m gap between opposing faces accommodates the door stop.
  detail(21, () => panel(paint(style.face, { offset: [x * 0.407, bot * 0.473] }), x, y, 0.06, w, h))
  if (base && !style.plain) {
    if (c > 0 && top > 0.85) {
      detail(19, () => panel(style.panel!, x, 0.439, 0.071, w, 0.878))
      if ((style.panel as Finish).map !== 'lino') {
        const n = Math.max(1, Math.round(w / 0.62))
        for (let i = 1; i < n; i++)
          box(vertical(m), x - w / 2 + (i * w) / n, 0.465, 0.093, 0.052, 0.77, 0.037)
        box(m, x, 0.23, 0.095, w, 0.052, 0.035)
      }
      box(m, x, 0.89, 0.091, w, 0.079, 0.057)
      box(m, x, 0.94, 0.106, w, 0.026, 0.071)
      box(m, x, 0.835, 0.096, w, 0.024, 0.048)
    }
    box(m, x, 0.078, 0.095, w, 0.156, 0.066)
    box(m, x, 0.168, 0.102, w, 0.025, 0.053)
    box(m, x, 0.019, 0.123, w, 0.036, 0.041)
  }
}
function trimTop(w: number, h: number, style: Style) {
  if (style.plain) return
  const m = style.trim ?? walnut
  box(m, 0, h - 0.05, 0.089, w, 0.1, 0.054)
  box(m, 0, h - 0.013, 0.105, w, 0.035, 0.099)
  box(m, 0, h - 0.108, 0.093, w, 0.027, 0.075)
}
function casing(w: number, b: number, t: number, m: M, window = false) {
  for (const s of [-1, 1]) {
    box(vertical(m), s * (w / 2 + 0.043), (b + t) / 2, 0.083, 0.088, t - b, 0.058)
    box(vertical(m), s * (w / 2 + 0.086), (b + t) / 2, 0.101, 0.022, t - b, 0.046)
    box(vertical(m), s * (w / 2 + 0.012), (b + t) / 2, 0.097, 0.018, t - b, 0.046)
    if (!window) box(vertical(m), s * (w / 2 + 0.046), 0.113, 0.108, 0.104, 0.226, 0.063)
    box(vertical(m), s * (w / 2 + 0.027), (b + t) / 2, 0.0, 0.056, t - b, 0.136)
  }
  box(m, 0, t + 0.05, 0.069, w + 0.192, 0.105, 0.102)
  box(m, 0, t + 0.105, 0.096, w + 0.245, 0.036, 0.1)
  box(m, 0, t + 0.016, 0.086, w + 0.196, 0.028, 0.076)
  if (window) {
    box(m, 0, b - 0.04, 0.063, w + 0.14, 0.1, 0.106)
    box(m, 0, b, 0.095, w + 0.261, 0.044, 0.261)
  }
}
function sash(w: number, h: number, style: Style, id?: string, shade?: string) {
  const m = milk
  // Close the reveals right up to the outside pane, including the shallow
  // basement windows. The trim alone leaves a slit when seen at an angle.
  for (const side of [-1, 1]) {
    box(vertical(m), side * (w / 2 + 0.018), h * 0.5, -0.038, 0.039, h + 0.006, 0.168)
    box(m, 0, side < 0 ? -0.018 : h + 0.018, -0.038, w + 0.065, 0.039, 0.168)
  }
  // Outside imagery uses world-space view rays in the material shader.
  panel(
    { color: '#ffffff', map: 'yard', unlit: true, noShadow: true },
    0,
    h / 2,
    -0.109,
    w + 0.02,
    h + 0.02,
  )
  day(0, h * 0.5, 0.09, w * 0.87, h * 0.87, w * 1.75)
  if (h < 1) {
    for (const x of [-0.42, -0.21, 0, 0.21, 0.42]) box(m, w * x, h / 2, 0.018, 0.025, h, 0.048)
    box(m, 0, h / 2, 0, w, 0.025, 0.053)
    return
  }
  function frame(y: number, z: number) {
    const l = h / 2
    for (const s of [-1, 1]) {
      box(m, s * (w / 2 - 0.036), y, z, 0.073, l, 0.058)
      box(m, 0, y + s * (l / 2 - 0.029), z, w, 0.058, 0.064)
    }
    for (let i = 1; i < 3; i++) box(m, w * (i / 3 - 0.5), y, z, 0.027, l, 0.036)
    box(m, 0, y, z, w, 0.028, 0.041)
  }
  frame(0.75 * h, -0.035)
  function lower() {
    frame(h * 0.25, 0.029)
    box(gilt, 0, h * 0.5, 0.078, 0.12, 0.024, 0.053)
    cyl(bronze, 0, h * 0.5 + 0.025, 0.081, 0.026, 0.024)
    box(bright, 0.017, h * 0.5 + 0.036, 0.084, 0.073, 0.017, 0.025)
    if (id) use(id, 0, 0.25 * h, 0.072, w, 0.54 * h, 0.16, { kind: 'window', radius: 2.25 })
  }
  if (id) moving(id, 0, 0, 0, 'slide', undefined, [0, 0.53, 0], lower)
  else lower()
  if (shade === 'blind') {
    box(m, 0, h - 0.014, 0.144, w + 0.145, 0.095, 0.112)
    for (let i = 0; i < 12; i++)
      box(m, 0, h - 0.05 - i * 0.049, 0.152, w + 0.022, 0.016, 0.076, [0.38, 0, 0])
    for (const s of [-1, 1]) cyl(cream, s * w * 0.39, h - 0.33, 0.18, 0.004, 0.66, 0.004, 6)
    return
  }
  if (shade === 'none') return
  const c = shade ?? style.curtain ?? '#d7bf92'
  bar(bronze, [-w / 2 - 0.29, h + 0.198, 0.211], [w / 2 + 0.29, h + 0.198, 0.211], 0.021)
  for (const s of [-1, 1]) {
    const sx = s * (w / 2 + 0.17)
    ball(gilt, s * (w / 2 + 0.32), h + 0.198, 0.211, 0.057)
    bar(bronze, [sx, h + 0.18, 0.076], [sx, h + 0.198, 0.211], 0.021)
    for (let i = 0; i < 6; i++)
      ring(gilt, sx - s * i * 0.084, h + 0.178, 0.211, 0.033, 0.007, [0, Q, 0], 8)
    const len = h + 0.24
    const fn = (u: number, v: number): Vec => {
      const tie = Math.exp(-((v - 0.365) ** 2) * 29)
      const x = s * (w / 2 + 0.197 - u * (0.575 - 0.267 * tie - 0.13 * v) + 0.028 * Math.sin(v * 6))
      const z =
        0.24 + (0.056 - 0.032 * tie) * Math.sin(u * TAU * 6 + 0.28 * Math.cos(v * 8)) + 0.09 * (1 - v)
      return [x, h + 0.166 - (1 - v) * len + 0.024 * Math.cos(u * TAU * 3) * (1 - v), z]
    }
    fabric(textile(c), 30, 10, fn)
    wire(
      gilt,
      [0, 0.25, 0.5, 0.8, 1].map((u) => {
        const [x, y, z] = fn(u, 0.365)
        return [x, y - 0.037 * Math.sin(u * PI), z + 0.045]
      }),
      0.018,
      10,
    )
  }
}
export function raised(m: M, x: number, y: number, z: number, w: number, h: number, b = 0.032) {
  const inner = paint(m, { color: typeof m === 'string' ? m : '#cdad91' })
  box(paint(m, { color: '#948474' }), x, y, z, w, h, b)
  box(inner, x, y, z + b * 0.57, w - b * 1.7, h - b * 1.7, b * 0.49)
  box(paint(m, { color: '#ebd3ba' }), x, y, z + b * 1.21, w - b * 3.35, h - b * 2.7, b * 0.5)
}
function leaf(spec: Cut, t: number, trim: M) {
  const w = spec.w - 0.03,
    front = spec.kind === 'exit',
    m = front ? walnut : trim
  const s = spec.hinge ?? -1
  function shape() {
    detail(0, () => box(vertical(m), 0, t / 2, 0.0, w, t - 0.024, 0.059))
    for (const side of [1, -1]) {
      if (front && side < 0) continue
      group(0, 0, 0, side < 0 ? PI : 0, () => {
        for (const x of [-1, 1]) {
          for (const [y, h] of [
            [0.48, 0.641],
            [1.335, 0.681],
            [1.874, 0.239],
          ])
            raised(vertical(m), x * w * 0.21, y, 0.033, w * 0.342, h, 0.022)
        }
        const hx = -s * side * (w * 0.5 - 0.126)
        box(bronze, hx, 0.966, 0.047, 0.07, 0.26, 0.019)
        cyl(gilt, hx, 1.012, 0.066, 0.047, 0.032, 0.047, 12, [Q, 0, 0])
        ball(bright, hx, 1.012, 0.109, 0.047, 0.044, 0.042)
        cyl(black, hx, 0.892, 0.061, 0.011, 0.024, 0.011, 8, [Q, 0, 0])
        for (const y of [0.27, 1.08, 1.92]) cyl(bronze, s * side * w * 0.5, y, 0.039, 0.015, 0.145)
      })
    }
    if (front) {
      box(bronze, 0, 0.765, 0.081, 0.376, 0.091, 0.05)
      box(gilt, 0, 0.774, 0.113, 0.34, 0.057, 0.016)
      cyl(gilt, 0, 1.578, 0.077, 0.021, 0.058, 0.021, 10, [Q, 0, 0])
    }
    solid(0, t / 2, 0, w, t - 0.013, 0.073)
    use(spec.id!, 0, t / 2, 0, w, t, 0.156, { kind: front ? 'story' : 'door', radius: 2.2 })
  }
  if (front) {
    // Exterior stop behind the latch and hinge clearances.
    box(coffee, 0, t / 2, -0.087, w + 0.122, t + 0.074, 0.041)
    shape()
  } else moving(spec.id!, s * w * 0.5, 0, 0, 'hinge', -s * (spec.into ?? 1) * 1.627, undefined, shape)
}
function wall(width: number, h: number, cuts: Cut[], style: Style) {
  let edge = -width / 2
  for (const cut of cuts.sort((a, b) => a.at - b.at)) {
    const { at, w, kind, id } = cut,
      b = cut.bottom ?? 0,
      t = cut.top ?? 2.1
    if (at - w / 2 < edge - 0.01 || at + w / 2 > width / 2 + 0.01)
      throw Error('Opening outside wall ' + JSON.stringify(cut) + ' ' + width)
    wallPatch((edge + at - w / 2) / 2, h / 2, at - w / 2 - edge, h, style)
    group(at, 0, 0, 0, () => {
      if (kind === 'gap') return
      wallPatch(0, t + (h - t) / 2, w, h - t, style, false)
      if (b) wallPatch(0, b / 2, w, b, style)
      const m = style.trim ?? walnut
      casing(w, b, t, kind === 'window' ? milk : m, kind === 'window')
      if (kind === 'window') {
        solid(0, (t + b) / 2, 0, w, t - b, 0.12)
        group(0, b, 0, 0, () => sash(w, t - b, style, id, cut.shade))
      } else {
        box(m, 0, 0.009, 0, w, 0.022, 0.225)
        if (kind === 'door' || kind === 'exit') leaf(cut, t, m)
      }
    })
    edge = at + w / 2
  }
  wallPatch((edge + width / 2) / 2, h / 2, width / 2 - edge, h, style)
  trimTop(width, h, style)
}
export function divider(
  x1: number,
  z1: number,
  x2: number,
  z2: number,
  cuts: Cut[],
  style: Style,
  h = 2.94,
) {
  const w = Math.hypot(x2 - x1, z2 - z1)
  const angle = Math.atan2(z1 - z2, x2 - x1)
  const transform = (v: Cut): Cut => ({ ...v, at: v.at - (x1 === x2 ? (z1 + z2) / 2 : (x1 + x2) / 2) })
  group((x1 + x2) / 2, 0, (z1 + z2) / 2, angle, () => wall(w, h, cuts.map(transform), style))
}
type Hole = { x: number; z: number; w: number; d: number }
export const stairsHole = (i: number): Hole => ({ x: stairs[i].x, z: 1.4, w: 1.55, d: 4.8 })
export function surface(
  x1: number,
  z1: number,
  x2: number,
  z2: number,
  y: number,
  up: boolean,
  m: M,
  holes: Hole[] = [],
  d = 30,
) {
  const parts = [[x1, z1, x2, z2]]
  for (const { x, z, w, d } of holes) {
    const i = parts.findIndex(
      ([a, b, c, e]) =>
        a <= x - w / 2 + 0.001 &&
        b <= z - d / 2 + 0.001 &&
        c >= x + w / 2 - 0.001 &&
        e >= z + d / 2 - 0.001,
    )
    if (i < 0) throw Error('Overlapping stairwells')
    const [a, b, c, e] = parts.splice(i, 1)[0]
    parts.push(
      [a, b, x - w / 2, e],
      [x + w / 2, b, c, e],
      [x - w / 2, b, x + w / 2, z - d / 2],
      [x - w / 2, z + d / 2, x + w / 2, e],
    )
  }
  for (const [a, b, c, e] of parts) {
    if (c - a < 0.01 || e - b < 0.01) continue
    const size = (m as Finish).scale,
      span = typeof size === 'number' ? size : 1
    detail(d, () =>
      panel(paint(m, { offset: [a / span, b / span] }), (c + a) / 2, y, (e + b) / 2, c - a, e - b, [
        up ? -Q : Q,
        0,
        0,
      ]),
    )
  }
}
export function room(
  name: Room,
  f: number,
  bounds: [number, number, number, number],
  style: Style,
  edges: Partial<Record<Edge, Cut[] | false>>,
  low: Hole[] = [],
  high: Hole[] = [],
  highY?: number,
) {
  const [x1, z1, x2, z2] = bounds,
    w = x2 - x1,
    d = z2 - z1,
    x = (x2 + x1) / 2,
    z = (z2 + z1) / 2,
    h = highY ?? (f === 0 ? 2.69 : 2.94)
  setRoom(name, f, ...bounds)
  surface(x1, z1, x2, z2, 0, true, style.floor ?? plank, low, f === 0 ? 20 : 30)
  if (f !== 3) surface(x1, z1, x2, z2, h, false, style.ceiling ?? ceiling, high, 15)
  for (const dir of ['N', 'S', 'E', 'W'] as const) {
    const array = edges[dir]
    if (array === false) continue
    const along = dir === 'N' || dir === 'S',
      sign = dir === 'N' || dir === 'E' ? 1 : -1
    const cuts = (array ?? []).map((c) => ({ ...c, at: sign * (c.at - (along ? x : z)) }))
    section(dir, () =>
      group(
        along ? x : dir === 'W' ? x1 : x2,
        0,
        along ? (dir === 'N' ? z1 : z2) : z,
        { N: 0, E: -Q, W: Q, S: PI }[dir],
        () => wall(along ? w : d, h, cuts, style),
      ),
    )
  }
}
export function newel(x: number, y: number, z: number, m: M = walnut) {
  box(vertical(m), x, y + 0.461, z, 0.132, 0.922, 0.132)
  for (const a of [0.122, 0.792, 0.948]) {
    box(m, x, y + a, z, 0.181, 0.079, 0.181)
    box(m, x, y + a + 0.054, z, 0.162, 0.03, 0.162)
  }
  box(m, x, y + 0.991, z, 0.209, 0.034, 0.209)
  spindle(m, x, y + 1.006, z, [
    [0.071, 0],
    [0.047, 0.047],
    [0.077, 0.083],
    [0.08, 0.118],
    [0.056, 0.154],
    [0, 0.172],
  ])
}
function baluster(x: number, y: number, z: number, h: number) {
  spindle(
    wood,
    x,
    y,
    z,
    [
      [0.032, 0],
      [0.032, 0.114],
      [0.022, 0.133],
      [0.029, 0.158],
      [0.022, 0.216],
      [0.015, 0.275],
      [0.018, 0.35],
      [0.031, 0.424],
      [0.03, 0.453],
      [0.021, 0.49],
      [0.026, 0.507],
      [0.018, 0.525],
      [0.021, h - 0.088],
      [0.032, h - 0.055],
      [0.032, h],
    ],
    8,
  )
}
function rail(x: number, z: number, z2: number, y: number, y2: number, h = 0.914) {
  const d = Math.hypot(z - z2, y - y2),
    r = -Math.atan2(y - y2, z - z2)
  for (const [alt, w, t] of [
    [0, 0.102, 0.068],
    [0.039, 0.075, 0.026],
    [-0.037, 0.079, 0.037],
  ]) {
    box(vertical(walnut), x, (y + y2) / 2 + h + alt, (z + z2) / 2, w, t, d, [r, 0, 0])
  }
}
export function buildStairs(i: number) {
  const { x, base, top, near, far, width } = stairs[i],
    h = top - base,
    span = near - far
  const n = i === 0 ? 16 : 18,
    dy = h / n,
    dz = span / n,
    sgn = i === 2 ? -1 : 1
  const bx = x - sgn * (width / 2 - 0.08),
    r = Math.atan2(h, span)
  box(wood, x + sgn * (width / 2 - 0.009), h - 0.078, 1.4, 0.102, 0.192, 4.823)
  const m = i === 0 ? oak : walnut
  for (let j = 0; j < n; j++) {
    const z = near - j * dz,
      l = dy * (j + 1)
    box(m, x, l - dy / 2 - 0.034, z - 0.015, width, dy, 0.033)
    detail(17, () => panel(m, x, l - dy / 2 - 0.014, z + 0.002, width, dy - 0.023))
    detail(22, () => panel(wood, x, l, z - dz / 2, width, dz + 0.013, [-Q, 0, 0]))
    box(m, x, l - 0.025, z - 0.5 * dz, width, 0.045, dz + 0.054)
    box(m, x, l - 0.027, z + 0.022, width + 0.009, 0.035, 0.018)
    if (i === 1) {
      const carpet = paint(rug, { scale: [1, 1.87], offset: [0, j * 0.22] })
      detail(24, () => {
        panel(carpet, x, l + 0.003, z - dz / 2 + 0.015, 1, dz + 0.03, [-Q, 0, 0])
        panel(paint(carpet, { offset: [0, j * 0.22 + 0.14] }), x, l - dy / 2, z + 0.034, 1, dy + 0.005)
      })
      bar(gilt, [x - 0.527, l - dy + 0.022, z + 0.048], [x + 0.527, l - dy + 0.022, z + 0.048], 0.012)
      for (const side of [-1, 1]) ball(bright, x + side * 0.523, l - dy + 0.022, z + 0.048, 0.021)
    }
    if (j > 0) baluster(bx, l, z - dz * 0.4, 0.86)
  }
  const len = Math.hypot(h, span)
  box(vertical(m), x, h * 0.5 - 0.097, 1.4, width, 0.108, len, [r, 0, 0])
  for (const s of [-1, 1])
    box(vertical(m), x + s * (width / 2 - 0.042), h * 0.5 - 0.026, 1.4, 0.092, 0.212, len, [r, 0, 0])
  newel(bx, 0, near + 0.025)
  newel(bx, h, far)
  rail(bx, near, far, 0.04, h + 0.04)
  // Upper guard and skirt around the stairwell.
  if (i !== 0) {
    rail(bx, near, far, h, h)
    newel(bx, h, near)
    for (let j = 1; j < 21; j++) baluster(bx, h, near - (span * j) / 21, 0.9)
    group(x, h, near, Q, () => {
      rail(0, width / 2, -width / 2, 0, 0)
      for (let j = 1; j < 7; j++) baluster(0, 0, width * (0.5 - j / 7), 0.9)
    })
  }
  if (i !== 0) {
    box(vertical(m), bx, h / 2 - 0.036, 1.4, 0.117, 0.124, len, [r, 0, 0])
    if (i >= 1) {
      for (let j = 0; j < 18; j++) {
        const val = (h * (j + 0.55)) / 18
        box(vertical(walnut), bx, val * 0.5, near - ((j + 0.5) * span) / 18, 0.126, val, dz)
      }
    }
  }
  if (i === 0) {
    box(vertical(wood), bx, h / 2, 1.4, 0.09, h, span)
    block(vertical(oak), x + width / 2 - 0.027, h / 2, 1.409, 0.091, h, span)
  }
  box(m, bx, h - 0.058, 1.4, 0.19, 0.156, span)
  box(m, x, h - 0.08, near, width + 0.04, 0.18, 0.092)
  box(m, x, h - 0.076, far, width + 0.04, 0.18, 0.078)
  // The finish flooring is 16 cm above the ceiling surface downstairs.
  box(vertical(m), x + sgn * (width / 2 + 0.006), h - 0.079, 1.4, 0.052, 0.164, span + 0.028)
  solid(bx, h * 0.5 + 0.49, 1.4, 0.122, h + 1.12, span + 0.122)
  if (i !== 0) solid(x, h + 0.464, near, width, 0.978, 0.115)
  if (i === 2) solid(x, 0.67, far, width, 1.34, 0.103)
}
export function fixture(
  x: number,
  z: number,
  drop = 0.32,
  l = 3,
  y = 2.94,
  style: 'glass' | 'pendant' | 'bare' = 'glass',
  id?: string,
) {
  group(x, y, z, 0, () => {
    cyl(black, 0, -0.036, 0, 0.117, 0.066, 0.113)
    cyl(bronze, 0, -0.058, 0, 0.123, 0.021)
    cyl(bronze, 0, -drop * 0.5, 0, 0.013, drop)
    cyl(gilt, 0, -drop + 0.045, 0, 0.06, 0.098, 0.034)
    if (style === 'glass') {
      spindle(
        bronze,
        0,
        -drop,
        0,
        [
          [0.058, 0.06],
          [0.126, 0.02],
          [0.203, -0.01],
          [0.234, -0.057],
          [0.233, -0.079],
          [0.215, -0.09],
        ],
        18,
      )
      ball(emissive('#fff1c7', 1.26), 0, -drop - 0.097, 0, 0.217, 0.124, 0.217, 18)
      cyl(gilt, 0, -drop - 0.228, 0, 0.02, 0.043, 0.056)
    } else if (style === 'pendant') {
      spindle(
        paint('#657e68', { two: true }),
        0,
        -drop,
        0,
        [
          [0.307, -0.15],
          [0.31, -0.134],
          [0.28, -0.118],
          [0.123, -0.01],
          [0.089, 0.043],
          [0, 0.054],
        ],
        20,
      )
      ring(gilt, 0, -drop - 0.151, 0, 0.3, 0.013, [-Q, 0, 0], 24)
      ball(emissive('#fff1c6', 1.39), 0, -drop - 0.135, 0, 0.096, 0.107, 0.096)
    } else {
      ball(
        id ? emissive('#dfd7b7', 0.02) : emissive('#fff1cc', 1.5),
        0,
        -drop - 0.092,
        0,
        0.071,
        0.094,
        0.071,
      )
    }
    if (l > 0) light(0, -drop - 0.24, 0, l, 0.18, id)
    if (id) use(id, 0, -drop - 0.048, 0, 0.45, 0.6, 0.45, { radius: 4.3 })
  })
}
export function wallSwitch(x: number, z: number, yaw: number, id: string) {
  group(x, 1.251, z, yaw, () => {
    box(porcelain, 0, 0, 0.084, 0.087, 0.133, 0.026)
    for (const y of [-0.05, 0.05]) cyl(steel, 0, y, 0.102, 0.004, 0.008, 0.004, 6, [Q, 0, 0])
    box(bronze, 0, 0, 0.101, 0.026, 0.047, 0.017)
    moving(id, 0, 0, 0.115, 'special', [-0.72, 0, 0], undefined, () => {
      box(milk, 0, 0.006, 0.123, 0.013, 0.018, 0.04, [-0.28, 0, 0])
    })
    use(id, 0, 0, 0.105, 0.205, 0.259, 0.106, { kind: 'switch' })
  })
}
