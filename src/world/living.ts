import {
  PI,
  Q,
  mat,
  paint,
  wood,
  walnut,
  coffee,
  gilt,
  steel,
  bronze,
  black,
  porcelain,
  milk,
  dark,
  floral,
  textile,
  emissive,
  pic,
  group,
  variant,
  solid,
  use,
  box,
  panel,
  rounded,
  cyl,
  ring,
  ball,
  bar,
  wire,
  fabric,
  pick,
  type M,
} from './build'
import { room, common, win, arch, fixture, wallSwitch } from './architecture'
import {
  carpet,
  frame,
  snapshot,
  lamp,
  plant,
  leg,
  table,
  chest,
  book,
  note,
  mug,
  rad,
} from './furniture'

export function cushion(
  m: M,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  pitch = 0,
  roll = 0,
) {
  group(x, y, z, [pitch, 0, roll], () => {
    rounded(m, 0, 0, 0, w, h, d, Math.min(w, h, d) * 0.347, 0, 2)
    const a = w * 0.5 - 0.061,
      b = d * 0.5 - 0.039
    for (const s of [-1, 1]) {
      const yy = s * h * 0.27
      wire(
        paint(m, { spec: 0.02 }),
        [
          [-a, yy, b],
          [a, yy, b],
          [a + 0.048, yy, b - 0.086],
          [a + 0.048, yy, -b + 0.038],
          [a, yy, -b],
          [-a, yy, -b],
          [-a - 0.048, yy, -b + 0.038],
          [-a - 0.048, yy, b - 0.076],
          [-a, yy, b],
        ],
        0.008,
        26,
        4,
      )
    }
  })
}
function settee(x: number, z: number, yaw: number, n: number, base: string, accent: string) {
  const w = n * 0.642 + 0.423,
    m = textile(base, 0.53),
    pillow = textile(accent, 0.33)
  group(x, 0, z, yaw, () => {
    solid(0, 0.443, 0, w, 0.885, 0.926)
    for (const s of [-1, 1]) {
      for (const j of [-1, 1]) leg(s * (w * 0.5 - 0.114), 0, j * 0.318, 0.161, coffee, 0.766)
      rounded(m, s * (w * 0.5 - 0.105), 0.394, 0.024, 0.226, 0.566, 0.925, 0.096)
      cyl(m, s * (w * 0.5 - 0.115), 0.627, 0.017, 0.139, 1.036, 0.121, 14, [Q, 0, 0])
      ring(pillow, s * (w * 0.5 - 0.115), 0.627, 0.539, 0.096, 0.006, [0, 0, 0], 16)
      ball(m, s * (w * 0.5 - 0.115), 0.627, 0.535, 0.093, 0.093, 0.023)
    }
    rounded(m, 0, 0.211, 0, w - 0.143, 0.276, 0.944, 0.062)
    box(walnut, 0, 0.115, 0, w - 0.085, 0.038, 0.925)
    rounded(m, 0, 0.612, -0.367, w, 0.795, 0.317, 0.131, [-0.118, 0, 0])
    for (let i = 0; i < n; i++) {
      const a = (i - (n - 1) / 2) * 0.642
      cushion(m, a, 0.398, 0.122, 0.636, 0.193, 0.764, -0.035)
      rounded(m, a, 0.762, -0.236, 0.651, 0.578, 0.31, 0.125, [-0.162, 0, 0], 2)
      for (const b of [-1, 1]) ball(pillow, a + b * 0.112, 0.775, -0.079, 0.015, 0.015, 0.016, 6)
    }
    if (n > 1)
      for (const s of [-1, 1]) {
        group(s * (w * 0.5 - 0.427), 0.71, 0.087, -s * 0.368, () => {
          rounded(
            s < 0 ? floral : pillow,
            0,
            0,
            0,
            0.427,
            0.434,
            0.205,
            0.094,
            [-0.367, 0.076, s * 0.372],
            2,
          )
          ball(gilt, 0, 0.032, 0.111, 0.016, 0.016, 0.009, 7)
        })
      }
  })
}
function crt() {
  const m = mat('#3f3933', undefined, undefined, 0.28)
  solid(0, 0.836, 0, 1.235, 1.313, 0.61)
  for (const x of [-1, 1]) for (const z of [-1, 1]) cyl(black, 0.497 * x, 0.083, 0.237 * z, 0.041, 0.151)
  box(walnut, 0, 0.151, 0, 1.192, 0.084, 0.622)
  for (const s of [-1, 1]) box(walnut, s * 0.533, 0.361, 0, 0.071, 0.361, 0.579)
  box(coffee, 0, 0.361, -0.256, 1.132, 0.351, 0.037)
  box(wood, 0, 0.569, 0, 1.221, 0.095, 0.648)
  box(black, -0.077, 0.289, 0.03, 0.689, 0.178, 0.458)
  box(dark, -0.159, 0.293, 0.273, 0.322, 0.058, 0.021)
  for (let j = 0; j < 7; j++) box(steel, 0.057 + j * 0.027, 0.271, 0.269, 0.018, 0.012, 0.024)
  box(emissive('#9db78e', 0.6), 0.153, 0.326, 0.263, 0.061, 0.024, 0.008)
  for (let i = 0; i < 4; i++)
    box(pick(['#91654a', '#353933', '#242523']), 0.389, 0.217 + 0.048 * i, 0.082, 0.137, 0.045, 0.22)
  rounded(m, 0, 0.988, -0.012, 1.049, 0.747, 0.593, 0.041)
  rounded(black, -0.066, 0.992, 0.291, 0.879, 0.667, 0.04, 0.018)
  fabric(pic('screen', '#716d6a'), 18, 12, (u, v) => [
    (u - 0.5) * 0.802 - 0.066,
    0.998 + (v - 0.5) * 0.58,
    0.357 - 0.096 * ((u - 0.5) ** 2 + (v - 0.5) ** 2),
  ])
  for (let i = 0; i < 28; i++) box(black, 0.433, 0.857 + i * 0.015, 0.292, 0.092, 0.007, 0.015)
  for (let i = 0; i < 4; i++) box('#96928a', 0.436, 0.672 + i * 0.047, 0.294, 0.048, 0.028, 0.023)
  box(steel, -0.061, 0.631, 0.29, 0.087, 0.012, 0.013)
  for (const sign of [-1, 1]) bar(steel, [0, 1.35, -0.134], [sign * 0.389, 1.846, -0.147], 0.008, 0.004)
  ball(black, 0, 1.362, -0.134, 0.105, 0.038, 0.066)
  use('tv', 0, 0.978, 0.046, 1.137, 0.871, 0.747, { radius: 2.456 })
}
export function recorder(id: string, scale = 1) {
  const m = mat('#443d35', undefined, undefined, 0.47)
  group(
    0,
    0,
    0,
    0,
    () => {
      rounded(m, 0, 0.166, 0, 0.797, 0.334, 0.248, 0.018)
      for (const s of [-1, 1]) {
        cyl(black, s * 0.271, 0.147, 0.124, 0.103, 0.042, 0.103, 20, [Q, 0, 0])
        ring(steel, s * 0.271, 0.147, 0.143, 0.092, 0.006, [0, 0, 0], 20)
        ball('#58534d', s * 0.271, 0.147, 0.148, 0.039, 0.039, 0.008)
        for (let j = 0; j < 13; j++) {
          const w = Math.sqrt(0.099 ** 2 - ((j - 6) * 0.016) ** 2)
          box(m, s * 0.271, 0.147 + (j - 6) * 0.016, 0.155, w * 2, 0.005, 0.007)
        }
      }
      panel(pic('radio'), 0, 0.277, 0.129, 0.43, 0.064)
      box('#c14936', -0.069, 0.278, 0.134, 0.006, 0.064, 0.008)
      box(black, 0, 0.123, 0.126, 0.274, 0.184, 0.026)
      box('#636562', 0, 0.133, 0.143, 0.208, 0.109, 0.012)
      box(dark, 0, 0.139, 0.153, 0.174, 0.066, 0.014)
      for (const s of [-1, 1]) cyl(porcelain, 0.043 * s, 0.14, 0.162, 0.019, 0.009, 0.019, 8, [Q, 0, 0])
      for (let i = 0; i < 6; i++)
        box(
          i === 5 ? '#a1463e' : steel,
          (i - 2.5) * 0.039,
          0.349,
          0.053,
          0.034,
          0.036,
          0.087,
          [-0.09, 0, 0],
        )
      for (const s of [-1, 1]) {
        cyl(steel, s * 0.308, 0.346, 0.021, 0.045, 0.05, 0.045, 12)
        box(black, s * 0.25, 0.406, -0.037, 0.024, 0.163, 0.037)
      }
      box(black, 0, 0.481, -0.037, 0.524, 0.032, 0.048)
      bar(steel, [-0.33, 0.331, -0.077], [0.197, 0.761, -0.079], 0.007, 0.004)
    },
    [scale, scale, scale],
  )
  use(id, 0, 0.206 * scale, 0, 0.844 * scale, 0.451 * scale, 0.372 * scale)
}
function readingLamp(x: number, z: number) {
  group(x, 0, z, 0, () => {
    cyl(bronze, 0, 0.036, 0, 0.197, 0.069, 0.15)
    cyl(bronze, 0, 0.583, 0, 0.019, 1.127)
    lamp(0, 1.102, 0, undefined, 1.253, 1.36, bronze)
    solid(0, 0.62, 0, 0.318, 1.232, 0.318)
  })
}
export function living() {
  const style = { ...common, face: paint(floral, { color: '#e5dfc2' }), curtain: '#7d4434' }
  room('living', 1, [-7.8, 0.3, -2.2, 6.4], style, {
    E: [arch(4.379, 1.99)],
    N: [arch(-6.272, 1.349)],
    S: [win(-4.959, 2.379)],
    W: [win(2.07, 1.472), win(4.867, 1.477)],
  })
  wallSwitch(-2.2, 3.087, -Q, 'swLiving')
  group(-4.263, 0, 0.783, -0.134, crt)
  frame(-3.97, 2.155, 0.375, 0, 1.034, 0.681, 1)
  plant(-2.81, 0.924, 1.123, 0, '#b69064')
  settee(-4.947, 5.199, PI, 3, '#787643', '#af7648')
  settee(-6.805, 3.291, 1.961, 1, '#86452e', '#ac774d')
  carpet(-4.927, 3.449, 3.612, 3.721, '#e4ced1', 0, 1, 'mat1')
  table(-4.893, 3.373, 0, 1.64, 0.792, 0.443, wood, undefined, () => {
    book(-0.412, 0, -0.09, 0.046, '#32352c', 0.277, 0.363, 0.054)
    book(-0.373, 0.052, -0.061, -0.146, '#895238', 0.228, 0.302, 0.043)
    cyl(coffee, 0.457, 0.009, 0.159, 0.099, 0.016)
    mug(0.457, 0.018, 0.161, '#c8af87', -0.272)
    rounded(black, 0.036, 0.021, 0.017, 0.068, 0.04, 0.273, 0.015, -0.264)
    for (let i = 0; i < 7; i++)
      box(
        i === 0 ? '#a34139' : steel,
        0.036 - (i - 3) * 0.006,
        0.045,
        (i - 3) * 0.024 + 0.017,
        0.043,
        0.013,
        0.013,
        -0.26,
      )
    use('remote', 0.035, 0.047, 0.021, 0.213, 0.127, 0.371)
    variant('tapeCase', () => note('caseNote', 0.494, 0.021, -0.131, 0.051, 'tape', 0.211, 0.127))
  })
  table(-6.846, 5.444, 0, 0.611, 0.637, 0.693, walnut, undefined, () => {
    lamp(0.024, 0, -0.1, 'reading', 1.218, 1.51, '#748170')
    snapshot(0.14, 0, 0.126, 8, -0.299)
  })
  rad(-7.565, 2.039, Q, 1.224)
  readingLamp(-3.123, 5.672)
  group(-2.641, 0, 1.907, -Q, () => {
    chest(0, 0, 0, 1.621, 0.503, 0.86, 3, wood, 'musicDrawer', () => {
      recorder('stereo', 1)
      for (let i = 0; i < 5; i++) {
        box(i % 2 ? dark : '#756851', 0.578, 0.016 + i * 0.034, 0.008, 0.149, 0.029, 0.129)
        box(milk, 0.58, 0.016 + i * 0.034, 0.074, 0.117, 0.02, 0.006)
      }
      snapshot(-0.579, 0, 0.047, 7, 0.16)
    })
  })
  frame(-2.268, 1.928, 1.795, -Q, 1.372, 0.901, 0)
  frame(-7.732, 1.676, 3.433, Q, 0.786, 0.881, 2)
  plant(-7.14, 1.124, 0.834)
  fixture(-4.807, 2.967, 0.287, 1.435)
}
