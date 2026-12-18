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
  gilt,
  bright,
  bronze,
  porcelain,
  milk,
  cream,
  rug,
  textile,
  vertical,
  unshadow,
  emissive,
  pic,
  group,
  detail,
  noCast,
  moving,
  solid,
  use,
  light,
  box,
  block,
  panel,
  rounded,
  cyl,
  ring,
  ball,
  spindle,
  bar,
  fabric,
  rand,
  pick,
  type M,
} from './build'

export function carpet(
  x: number,
  z: number,
  w: number,
  d: number,
  color = '#fff6e9',
  yaw = 0,
  repeat = 1,
  map = 'rug',
) {
  group(x, 0.011, z, yaw, () => {
    box(coffee, 0, -0.006, 0, w - 0.012, 0.009, d - 0.012)
    detail(30, () =>
      panel(paint(rug, { color, map, scale: [w, d / repeat] }), 0, 0, 0, w, d, [-Q, 0, 0]),
    )
    for (const s of [-1, 1]) {
      box(textile('#b9a383'), 0, -0.006, s * (d / 2 + 0.013), w - 0.044, 0.006, 0.037)
      for (let j = 0; j < Math.round(w * 23); j++)
        box('#917b5c', -w / 2 + 0.049 + j * 0.043, -0.003, s * (d / 2 + 0.017), 0.006, 0.002, 0.034)
    }
  })
}
export function border(
  m: M,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  t = 0.04,
  d = 0.038,
) {
  for (const s of [1, -1]) {
    box(m, x, y + s * (h / 2 - t / 2), z, w, t, d)
    box(vertical(m), x + s * (w / 2 - t / 2), y, z, t, h - 2 * t, d)
  }
}
export function frame(
  x: number,
  y: number,
  z: number,
  yaw: number,
  w: number,
  h: number,
  img: number | string,
  decor: M = walnut,
  tilt = 0,
) {
  group(x, y, z, [tilt, yaw, 0], () => {
    const s = Math.min(w, h),
      t = Math.min(0.051, s * 0.067)
    box(coffee, 0, 0, 0.009, w, h, t * 0.47)
    border(decor, 0, 0, 0.012 + t * 0.52, w, h, t, t * 0.83)
    border(gilt, 0, 0, 0.012 + t * 0.74, w - t * 1.55, h - t * 1.55, t * 0.27, t * 0.53)
    border(decor, 0, 0, 0.012 + t * 0.61, w - t * 0.47, h - t * 0.47, t * 0.28, t * 0.85)
    const print = typeof img === 'string' ? img : 'p' + img,
      matboard = (typeof img === 'number' && img > 2) || typeof img === 'string'
    const q = t * (matboard ? 3.31 : 2.02)
    if (matboard) panel(cream, 0, 0, 0.012 + t * 0.37, w - 2 * t, h - 2 * t)
    if (s > 0.42) detail(21, () => panel(pic(print), 0, 0, 0.013 + t * 0.38, w - q, h - q))
    else panel(pic(print), 0, 0, 0.013 + t * 0.38, w - q, h - q)
  })
}
export function snapshot(x: number, y: number, z: number, img: number | string = 6, yaw = 0.08) {
  group(x, y, z, yaw, () => {
    box(coffee, 0, 0.069, -0.047, 0.051, 0.15, 0.018, [-0.41, 0, 0])
    frame(0, 0.119, 0, 0, 0.19, 0.237, img, bronze, -0.176)
  })
}
export function lamp(
  x: number,
  y: number,
  z: number,
  bulb?: string,
  scale = 1,
  strength = 1.46,
  base: M = gilt,
  shade = '#ffe5a2',
) {
  group(
    x,
    y,
    z,
    0,
    () => {
      cyl(coffee, 0, 0.014, 0, 0.123, 0.029, 0.116, 20)
      spindle(
        bronze,
        0,
        0,
        0,
        [
          [0.111, 0.026],
          [0.098, 0.044],
          [0.068, 0.054],
          [0.06, 0.071],
          [0.031, 0.09],
          [0.031, 0.138],
        ],
        16,
      )
      spindle(
        base,
        0,
        0,
        0,
        [
          [0.028, 0.077],
          [0.07, 0.103],
          [0.094, 0.156],
          [0.105, 0.202],
          [0.099, 0.232],
          [0.072, 0.269],
          [0.039, 0.318],
          [0.032, 0.339],
        ],
        16,
      )
      for (const k of [0.092, 0.32]) ring(bright, 0, k, 0, k > 0.3 ? 0.036 : 0.055, 0.006)
      cyl(bronze, 0, 0.383, 0, 0.019, 0.128)
      ball(emissive('#ffe2a1', 1.5), 0, 0.492, 0, 0.063, 0.081, 0.063)
      const shadeM = emissive(shade, 0.76)
      noCast(() => {
        const r = (u: number, v: number) => 0.228 - 0.103 * v + 0.0075 * Math.cos(u * TAU * 36)
        fabric(shadeM, 72, 5, (u, v) => [
          Math.sin(u * TAU) * r(u, v),
          0.435 + 0.25 * v,
          Math.cos(u * TAU) * r(u, v),
        ])
        for (const v of [0, 1])
          ring(
            emissive('#b27235', 0.49),
            0,
            0.435 + 0.25 * v,
            0,
            v ? 0.126 : 0.23,
            0.009,
            [-Q, 0, 0],
            36,
          )
        for (let j = 0; j < 3; j++) {
          const a = (j * TAU) / 3
          bar(bronze, [0, 0.643, 0], [Math.sin(a) * 0.12, 0.683, Math.cos(a) * 0.12], 0.004)
        }
        cyl(bronze, 0, 0.631, 0, 0.008, 0.156)
        ball(gilt, 0, 0.716, 0, 0.018, 0.028, 0.018)
      })
      light(0, 0.492, 0, strength * 0.74, 0.115, bulb)
      if (bulb) use(bulb, 0, 0.397, 0, 0.357, 0.611, 0.357, { kind: 'switch' })
    },
    [scale, scale, scale],
  )
}
export function flowers(
  x: number,
  y: number,
  z: number,
  scale = 1,
  color = '#b9866a',
  vase: M = porcelain,
) {
  group(
    x,
    y,
    z,
    0,
    () => {
      spindle(
        vase,
        0,
        0,
        0,
        [
          [0.054, 0],
          [0.067, 0.014],
          [0.079, 0.09],
          [0.074, 0.151],
          [0.037, 0.183],
          [0.04, 0.245],
          [0.047, 0.248],
          [0.046, 0.259],
          [0.04, 0.261],
        ],
        14,
      )
      for (let i = 0; i < 9; i++) {
        const a = i * 2.431,
          b = rand(-0.016, 0.014),
          r = (i + 1) * 0.017
        const dx = Math.cos(a) * r,
          dz = Math.sin(a) * r,
          h = 0.539 - r * 0.7 + b
        bar('#455226', [0, 0.21, 0], [dx, h, dz], 0.004, 0.002, 5)
        group(dx * 0.52, 0.317 + b, dz * 0.52, -a + Q, () => {
          fabric('#52632f', 3, 3, (u, v) => [
            (u - 0.5) * 0.049 * Math.sin(v * 3.12),
            v * 0.079 - 0.098 * v * v - 0.008 * u * (1 - u),
            v * 0.116,
          ])
        })
        for (let j = 0; j < 5; j++) {
          const ang = (j * TAU) / 5
          ball(
            i % 3 === 0 ? '#eddba8' : color,
            dx + 0.028 * Math.cos(ang),
            h + 0.007 * Math.sin(i * j),
            dz + 0.028 * Math.sin(ang),
            0.024,
            0.027,
            0.017,
            5,
            [0, -ang, 0.54],
          )
        }
        ball('#936126', dx, h + 0.014, dz, 0.021, 0.024, 0.022, 6)
      }
    },
    [scale, scale, scale],
  )
}
export function plant(x: number, z: number, scale = 1, y = 0, pot: M = '#8b482c') {
  group(
    x,
    y,
    z,
    0,
    () => {
      spindle(
        pot,
        0,
        0,
        0,
        [
          [0.126, 0.006],
          [0.146, 0.041],
          [0.197, 0.323],
          [0.22, 0.323],
          [0.22, 0.397],
          [0.184, 0.397],
        ],
        16,
      )
      cyl('#392b1e', 0, 0.355, 0, 0.194, 0.032)
      ring(coffee, 0, 0.012, 0, 0.153, 0.017)
      for (let i = 0; i < 21; i++) {
        const a = i * 2.4,
          h = rand(0.14, 0.97),
          r = rand(0.21, 0.54)
        group(0, 0.345, 0, a, () => {
          const c = pick(['#49572a', '#516c33', '#627443', '#5a6232', '#35462b'])
          const line = (t: number) => h * (1 - Math.pow(1 - t, 2)) - 0.324 * t ** 4
          bar('#31401c', [0, 0, 0], [0, line(0.45), r * 0.36], 0.008, 0.004, 5)
          fabric(c, 4, 8, (u, v) => [
            (u - 0.5) * Math.sin(v * 3.11) * 0.177,
            line(v) - Math.abs(u - 0.5) * 0.047 * Math.sin(v * PI),
            r * (0.79 * v + 0.26 * v * v),
          ])
        })
      }
    },
    [scale, scale, scale],
  )
  if (y < 0.1) solid(x, y + 0.25 * scale, z, 0.375 * scale, 0.49 * scale, 0.375 * scale)
}
export function pull(x: number, y: number, z: number, m: M = gilt) {
  box(bronze, x, y, z, 0.061, 0.043, 0.013)
  cyl(m, x, y, z + 0.017, 0.01, 0.047, 0.013, 8, [Q, 0, 0])
  ball(m, x, y, z + 0.046, 0.024, 0.024, 0.017)
}
export function drawer(
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  m: M,
  id?: string,
  inside?: () => void,
) {
  group(x, y, z, 0, () => {
    const face = () => {
      box(m, 0, 0, 0, w, h, 0.044)
      border(m, 0, 0, 0.023, w - 0.035, h - 0.035, 0.024, 0.02)
      if (w > 0.75) {
        for (const s of [-1, 1]) pull(s * w * 0.314, 0, 0.048)
      } else pull(0, 0, 0.046)
      if (id) {
        box(oak, 0, -h * 0.395, -d / 2, w - 0.04, 0.023, d)
        for (const s of [-1, 1]) box(oak, s * (w * 0.5 - 0.027), 0, -d / 2, 0.023, h * 0.82, d)
        box(oak, 0, 0, -d + 0.016, w - 0.053, h * 0.83, 0.03)
        use(id, 0, 0, 0.028, w, h, 0.11, { kind: 'drawer' })
        inside?.()
      }
    }
    if (id) moving(id, 0, 0, 0, 'slide', undefined, [0, 0, d * 0.803], face)
    else face()
  })
}
export function leg(x: number, y: number, z: number, h: number, m: M = walnut, thick = 1) {
  group(
    x,
    y,
    z,
    0,
    () => {
      spindle(
        m,
        0,
        0,
        0,
        [
          [0.037, 0],
          [0.043, 0.032],
          [0.029, 0.07],
          [0.021, 0.121],
          [0.033, 0.302],
          [0.042, 0.346],
          [0.032, 0.377],
          [0.044, 0.393],
          [0.049, 0.421],
          [0.049, 0.46],
          [0.04, 0.485],
          [0.039, 0.525],
          [0.052, 0.56],
          [0.052, 0.61],
        ],
        9,
      )
      box(vertical(m), 0, 0.648, 0, 0.107, 0.136, 0.107)
    },
    [thick, h / 0.716, thick],
  )
}
export function table(
  x: number,
  z: number,
  yaw: number,
  w: number,
  d: number,
  h = 0.793,
  m: M = walnut,
  id?: string,
  top?: () => void,
) {
  group(x, 0, z, yaw, () => {
    solid(0, h / 2, 0, w - 0.045, h, d - 0.031)
    for (const i of [-1, 1])
      for (const j of [-1, 1])
        leg(i * (w / 2 - 0.113), 0, j * (d / 2 - 0.108), h - 0.075, m, Math.min(d * 1.78, 1))
    box(m, 0, h - 0.09, -d / 2 + 0.102, w - 0.147, 0.138, 0.049)
    for (const i of [-1, 1]) box(m, i * (w / 2 - 0.104), h - 0.108, 0, 0.081, 0.136, d - 0.13)
    if (id) drawer(0, h - 0.148, d / 2 - 0.088, w - 0.332, 0.162, d - 0.138, m, id)
    else box(m, 0, h - 0.105, d / 2 - 0.102, w - 0.133, 0.126, 0.055)
    box(m, 0, h - 0.052, 0, w - 0.045, 0.038, d - 0.045)
    box(m, 0, h - 0.026, 0, w, 0.041, d)
    detail(42, () => panel(m, 0, h, 0, w, d, [-Q, 0, 0]))
    if (top) group(0, h, 0, 0, top)
  })
}
export function chest(
  x: number,
  z: number,
  yaw: number,
  w = 1.291,
  d = 0.576,
  h = 0.952,
  n = 4,
  m: M = wood,
  id?: string,
  top?: () => void,
  inside?: () => void,
) {
  group(x, 0, z, yaw, () => {
    solid(0, h / 2, 0, w, h, d)
    for (const s of [-1, 1]) {
      for (const t of [-1, 1])
        ball(m, s * (w / 2 - 0.088), 0.055, t * (d / 2 - 0.08), 0.065, 0.057, 0.065, 7)
      box(vertical(m), s * (w / 2 - 0.058), h / 2, 0, 0.065, h - 0.063, d - 0.031)
    }
    box(coffee, 0, h / 2, -d / 2 + 0.028, w - 0.076, h - 0.105, 0.047)
    box(m, 0, 0.127, 0, w, 0.103, d)
    box(m, 0, 0.193, 0, w - 0.036, 0.031, d - 0.011)
    const l = (h - 0.279) / n
    for (let j = 0; j < n; j++)
      drawer(
        0,
        h - 0.066 - l * (j + 0.5),
        d * 0.5 - 0.039,
        w - 0.2,
        l - 0.012,
        d - 0.078,
        m,
        j === 0 ? id : undefined,
        j === 0 ? inside : undefined,
      )
    box(m, 0, h - 0.064, 0, w - 0.013, 0.035, d - 0.018)
    box(m, 0, h - 0.026, 0, w + 0.039, 0.043, d + 0.032)
    detail(37, () => panel(m, 0, h, 0, w + 0.038, d + 0.029, [-Q, 0, 0]))
    if (top) group(0, h, 0, 0, top)
  })
}
export const books = [
  '#732f27',
  '#343e33',
  '#354251',
  '#626447',
  '#914a39',
  '#996e3a',
  '#8d7142',
  '#3f2721',
  '#434b32',
  '#9c9372',
]
export function book(
  x: number,
  y: number,
  z: number,
  yaw = 0,
  color = pick(books),
  w = 0.171,
  d = 0.242,
  h = 0.044,
) {
  group(x, y, z, yaw, () => {
    box(color, 0, 0.006, 0, w, 0.012, d)
    box('#ccb88d', 0, h / 2, 0, w - 0.014, h - 0.013, d - 0.012)
    box(color, 0, h - 0.006, 0, w, 0.012, d)
    box(color, -w * 0.5, h / 2, 0, 0.016, h, d)
    box(gilt, -w * 0.37, h + 0.0001, 0, 0.003, 0.001, d - 0.02)
    box(gilt, 0, h + 0.0002, -d * 0.15, w * 0.55, 0.001, 0.006)
  })
}
export function papers(x: number, y: number, z: number, yaw = 0, n = 3) {
  for (let i = 0; i < n; i++)
    group(
      x + rand(-0.031, 0.031),
      y + 0.003 * i + 0.002,
      z + rand(-0.023, 0.023),
      yaw + rand(-0.16, 0.16),
      () => {
        box(pick(['#d9c6a4', '#efddb6', '#d8d5c6']), 0, 0, 0, 0.21, 0.003, 0.268)
        if (i === n - 1) panel(pic('paper'), 0, 0.002, 0, 0.209, 0.266, [-Q, 0, 0])
      },
    )
}
export function note(
  id: string,
  x: number,
  y: number,
  z: number,
  yaw: number,
  cover = 'paper',
  w = 0.218,
  d = 0.279,
) {
  group(x, y + 0.006, z, yaw, () => {
    box(unshadow(cream), 0, 0, 0, w, 0.009, d)
    panel(unshadow(pic(cover)), 0, 0.006, 0, w - 0.007, d - 0.008, [-Q, 0, 0])
    use(id, 0, 0.029, 0, w + 0.085, 0.124, d + 0.062)
  })
}
export function shelf(
  x: number,
  z: number,
  yaw: number,
  w = 1.384,
  h = 2.128,
  n = 5,
  m: M = walnut,
  fill?: (i: number, w: number, d: number, H: number) => boolean | void,
  depth = 0.381,
) {
  group(x, 0, z, yaw, () => {
    const d = depth,
      H = (h - 0.175) / n
    block(vertical(m), 0, h / 2, -d / 2 + 0.023, w, h - 0.087, 0.042)
    solid(0, h / 2, 0, w, h, d)
    for (const s of [-1, 1]) box(vertical(m), s * (w / 2 - 0.029), h / 2, 0, 0.066, h - 0.05, d)
    box(m, 0, h - 0.048, 0, w + 0.1, 0.099, d + 0.048)
    box(m, 0, h - 0.121, 0, w + 0.03, 0.044, d + 0.026)
    box(m, 0, 0.081, 0, w + 0.025, 0.148, d + 0.028)
    for (let i = 0; i < n; i++) {
      const y = 0.116 + i * H
      box(m, 0, y, 0, w, 0.037, d)
      group(0, y + 0.021, 0, 0, () => {
        if (fill?.(i, w - 0.128, d, H)) return
        let x = -w / 2 + 0.082
        const style = rand(0, 1)
        while (x < w / 2 - 0.153) {
          const thick = rand(0.032, 0.077),
            height = H * rand(0.61, 0.862),
            c = pick(books)
          const z = rand(0.062, 0.12)
          if (rand() < 0.095 && x < w / 2 - 0.33) {
            x += 0.095
            continue
          }
          box(c, x + thick / 2, height / 2, z - 0.112, thick - 0.002, height, 0.224)
          box('#d3c5a9', x + thick / 2, height + 0.0001, z - 0.112, thick * 0.77, 0.001, 0.199)
          const col = style > 0.42 ? gilt : '#c6b485'
          box(col, x + thick / 2, height * 0.737, z + 0.001, thick * 0.79, 0.012, 0.003)
          box(col, x + thick / 2, height * 0.152, z + 0.001, thick * 0.91, 0.006, 0.003)
          if (rand() > 0.43)
            box(col, x + thick / 2, height * 0.643, z + 0.001, thick * 0.72, 0.004, 0.003)
          x += thick
        }
      })
    }
  })
}
export function crate(
  x: number,
  y: number,
  z: number,
  w = 0.496,
  h = 0.38,
  d = 0.393,
  yaw = 0,
  label = false,
) {
  group(x, y, z, yaw, () => {
    const c = mat(pick(['#bd996c', '#bc945f', '#aa855a', '#937450']), 'plaster', 1)
    box(c, 0, h / 2, 0, w, h, d)
    box('#967247', 0, h, 0, 0.067, 0.004, d + 0.002)
    box('#876340', 0, h - 0.041, d / 2 + 0.001, 0.065, 0.082, 0.004)
    if (label) {
      panel(pic('label'), -0.055, h * 0.452, d / 2 + 0.003, w * 0.413, 0.087)
    }
  })
}
export function mug(x: number, y: number, z: number, m: M = porcelain, yaw = 0, coffee = true) {
  group(x, y, z, yaw, () => {
    spindle(
      m,
      0,
      0,
      0,
      [
        [0.038, 0.002],
        [0.044, 0.009],
        [0.049, 0.103],
        [0.043, 0.103],
        [0.04, 0.032],
        [0, 0.031],
      ],
      14,
    )
    ring(m, 0.049, 0.056, 0, 0.029, 0.008, [0, 0, 0], 10)
    if (coffee) cyl('#341809', 0, 0.083, 0, 0.042, 0.002)
  })
}
export function chair(x: number, z: number, yaw = 0, m: M = wood, c = '#895d46') {
  group(x, 0, z, yaw, () => {
    solid(0, 0.36, 0, 0.427, 0.72, 0.431)
    for (const s of [-1, 1]) {
      leg(s * 0.198, 0, 0.192, 0.419, m, 0.42)
      bar(m, [s * 0.202, 0, -0.18], [s * 0.205, 1.014, -0.273], 0.024, 0.031)
      bar(m, [s * 0.2, 0.178, -0.18], [s * 0.2, 0.178, 0.184], 0.016)
    }
    box(m, 0, 0.403, 0, 0.466, 0.08, 0.462)
    rounded(textile(c), 0, 0.468, 0, 0.45, 0.082, 0.446, 0.033)
    for (let i = -2; i <= 2; i++)
      bar(m, [i * 0.063, 0.467, -0.195], [i * 0.073, 0.945, -0.247], 0.011, 0.016)
    box(m, 0, 0.937, -0.265, 0.471, 0.097, 0.082, [-0.07, 0, 0])
    box(m, 0, 0.56, -0.214, 0.428, 0.032, 0.043)
    box(m, 0, 0.994, -0.271, 0.496, 0.022, 0.092)
  })
}
export function rad(x: number, z: number, yaw: number, w: number) {
  group(x, 0, z, yaw, () => {
    solid(0, 0.311, 0, w, 0.622, 0.188)
    const n = Math.round(w / 0.083)
    for (let j = 0; j < n; j++) {
      box(milk, (j - (n - 1) / 2) * 0.083, 0.329, 0, 0.059, 0.542, 0.171)
      box('#c7b9a0', (j - (n - 1) / 2) * 0.083, 0.335, 0.075, 0.032, 0.37, 0.036)
    }
    for (const y of [0.131, 0.542]) bar(milk, [-w * 0.5 - 0.014, y, 0], [w * 0.5 + 0.031, y, 0], 0.033)
    for (const s of [-1, 1]) cyl(milk, s * (w * 0.5 - 0.052), 0.045, 0, 0.031, 0.097)
    cyl(bronze, w / 2 + 0.043, 0.338, 0, 0.019, 0.506)
    cyl(porcelain, w / 2 + 0.043, 0.607, 0, 0.044, 0.046)
  })
}
