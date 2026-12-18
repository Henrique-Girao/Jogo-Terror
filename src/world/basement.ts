import {
  PI,
  Q,
  mat,
  wood,
  coffee,
  pine,
  oak,
  gilt,
  steel,
  bronze,
  black,
  porcelain,
  milk,
  cream,
  textile,
  vertical,
  emissive,
  pic,
  group,
  variant,
  solid,
  use,
  look,
  light,
  box,
  block,
  panel,
  rounded,
  cyl,
  ring,
  ball,
  bar,
  wire,
  fabric,
  rand,
} from './build'
import {
  room,
  basement,
  win,
  door,
  passage,
  arch,
  fixture,
  wallSwitch,
  stairsHole,
  buildStairs,
} from './architecture'
import { carpet, frame, table, book, papers, note, crate } from './furniture'
import { camera } from './east'
const pipe = mat('#7b7664', undefined, undefined, 0.652),
  bottleBrown = mat('#653b23', undefined, undefined, 0.6)
function equipment() {
  cyl(bottleBrown, 0, 0.122, 0, 0.064, 0.239, 0.064, 12)
  cyl(bottleBrown, 0, 0.254, 0, 0.064, 0.036, 0.026, 12)
  cyl(black, 0, 0.292, 0, 0.026, 0.057, 0.026, 10)
  cyl(milk, 0, 0.144, 0, 0.066, 0.116, 0.066, 14)
  box('#643a32', 0, 0.144, 0.066, 0.055, 0.027, 0.007)
}
function utilityShelf(x: number, z: number, yaw: number, w = 2.016, lab = false) {
  group(x, 0, z, yaw, () => {
    solid(0, 1.096, 0, w, 2.149, 0.601)
    for (const s of [-1, 1])
      for (const t of [-1, 1]) box(pipe, s * (w / 2 - 0.031), 1.062, t * 0.271, 0.054, 2.133, 0.055)
    for (let i = 0; i < 5; i++) {
      box(pipe, 0, 0.126 + i * 0.467, 0, w, 0.035, 0.598)
      group(0, 0.146 + i * 0.467, 0, 0, () => {
        if ((lab && i >= 2) || i === 3) {
          const n = Math.floor(w / 0.286)
          for (let j = 0; j < n; j++)
            group(
              w * 0.76 * (j / (n - 1) - 0.5),
              0,
              0.066 + rand(-0.12, 0.12),
              rand(-0.49, 0.31),
              equipment,
            )
        } else
          for (let j = 0; j < 3; j++) {
            crate(
              w * 0.316 * (j - 1),
              0,
              0.031,
              w * rand(0.241, 0.294),
              rand(0.249, 0.384),
              rand(0.323, 0.429),
              rand(-0.098, 0.08),
              i === 1,
            )
          }
      })
    }
  })
}
function pipes(x1: number, x2: number, z: number) {
  for (let i = 0; i < 3; i++) {
    const c = i === 1 ? bronze : pipe,
      r = i === 1 ? 0.04 : 0.057,
      y = 2.428 + i * 0.054
    bar(c, [x1, y, z + i * 0.178], [x2, y, z + i * 0.178], r)
    for (let t = x1 + 0.721; t < x2; t += 1.686) {
      bar(black, [t - 0.061, y, z + i * 0.178], [t + 0.061, y, z + i * 0.178], r + 0.014)
      cyl(steel, t, (2.695 + y) / 2, z + i * 0.178, 0.011, 2.695 - y, 0.011, 6)
    }
  }
}
function cellar() {
  room(
    'cellar',
    0,
    [-2.2, -6.4, 3, 6.4],
    basement,
    {
      W: [door(-2.512, 'labDoor', 1.18, 1, 1), arch(3.876, 2.321)],
      E: [arch(-2.235, 2.345), arch(4.427, 2.634)],
      S: [win(-0.397, 1.427, undefined, 'none', 1.997, 2.508)],
    },
    [],
    [stairsHole(0)],
  )
  buildStairs(0)
  box(vertical(oak), 1.318, 1.344, -1, 1.453, 2.69, 0.136)
  solid(1.318, 1.344, -1, 1.453, 2.69, 0.136)
  fixture(1.238, 5.034, 0.207, 3.133, 2.69, 'bare')
  fixture(-0.801, 0.122, 0.211, 2.437, 2.69, 'bare')
  fixture(0.13, -3.289, 0.217, 2.289, 2.69, 'bare')
  pipes(-2.16, 2.89, 5.539)
  pipes(-2.16, 2.89, -4.227)
  wallSwitch(-2.2, 2.2, Q, 'swCellar')
  utilityShelf(-0.789, -5.947, 0)
  group(-1.421, 0, 0.638, Q, () => {
    crate(0.032, 0, -0.091, 0.717, 0.611, 0.812, 0.121)
    crate(0.018, 0.612, -0.043, 0.571, 0.495, 0.546, -0.227, true)
    crate(0.655, 0, -0.052, 0.477, 0.438, 0.623, -0.011, true)
    solid(0.288, 0.417, 0, 1.224, 0.836, 0.785)
  })
  // Beam over laundry passage. A lamp can be seen from the stair.
  box(vertical(oak), -1.181, 2.562, -0.323, 0.151, 0.218, 12.14)
  for (const s of [-1, 1]) block(vertical(oak), -1.181, 1.279, 0.646 + s * 2.139, 0.179, 2.556, 0.181)
  group(1.628, 0, -5.763, 0, () => {
    for (let i = 0; i < 5; i++)
      box(
        vertical(i % 2 ? pine : wood),
        0.12 * i,
        1.127,
        0.107 * i,
        0.187,
        2.198,
        0.053,
        [-0.121, 0.16, 0.069],
      )
    solid(0.196, 0.919, 0.201, 0.742, 1.831, 0.639)
  })
}
function washer(x: number, z: number, active = false) {
  group(x, 0, z, Q, () => {
    const enamel = mat(active ? '#dedfd6' : '#b6b9ac', undefined, undefined, 0.36)
    solid(0, 0.591, 0, 0.992, 1.172, 0.892)
    rounded(enamel, 0, 0.546, 0, 0.977, 1.061, 0.89, 0.041)
    box(black, 0, 0.062, 0, 0.918, 0.105, 0.845)
    box(enamel, 0, 1.086, -0.354, 0.977, 0.308, 0.183)
    box(steel, 0, 1.169, -0.236, 0.934, 0.157, 0.091, [0.236, 0, 0])
    for (let i = 0; i < 6; i++)
      box(i % 2 === 1 ? milk : black, -0.362 + 0.072 * i, 1.135, -0.171, 0.05, 0.062, 0.051)
    cyl(black, 0.241, 1.161, -0.181, 0.072, 0.097, 0.072, 14, [Q, 0, 0])
    box(milk, 0.241, 1.161, -0.127, 0.013, 0.071, 0.017)
    for (let j = 0; j < 4; j++) box(bronze, 0, 0.155 + j * 0.022, 0.451, 0.686, 0.011, 0.013)
    if (active) {
      box(steel, 0, 1.078, 0.103, 0.712, 0.028, 0.537)
      box(enamel, 0, 1.098, 0.103, 0.673, 0.015, 0.505)
      box(black, 0, 1.107, 0.302, 0.192, 0.014, 0.063)
      use('washer', 0, 0.853, 0, 1.019, 0.986, 0.971)
    } else {
      cyl(black, 0, 0.566, 0.447, 0.324, 0.048, 0.317, 20, [Q, 0, 0])
      ring(steel, 0, 0.567, 0.469, 0.276, 0.049, [0, 0, 0], 24)
      ball('#464849', 0, 0.564, 0.48, 0.249, 0.074, 0.241, 18, [Q, 0, 0])
      box(porcelain, 0.264, 0.551, 0.503, 0.039, 0.134, 0.038)
      look(
        'dryer',
        'Secadora',
        'O aquecimento queimou no verão. Desde então, estendo a roupa aqui embaixo.',
        0,
        0.643,
        0.251,
        1,
        0.944,
        0.474,
      )
    }
    for (const h of [0.071, 0.267])
      wire(
        pipe,
        [
          [h, 1.212, -0.403],
          [h, 1.42, -0.441],
          [h, 1.512, -0.61],
        ],
        0.022,
      )
  })
}
function laundry() {
  room('laundry', 0, [-7.8, 0.14, -2.2, 6.4], basement, {
    E: [arch(3.876, 2.321)],
    W: [win(3.179, 1.97, undefined, 'none', 1.917, 2.417)],
    S: [win(-4.591, 1.909, undefined, 'none', 1.971, 2.494)],
  })
  washer(-7.113, 3.71, true)
  washer(-7.113, 2.698)
  group(-7.115, 0, 4.899, Q, () => {
    block(milk, 0, 0.786, 0, 0.994, 0.383, 0.811)
    box('#a2a593', 0, 0.976, 0, 0.831, 0.032, 0.672)
    for (const s of [-1, 1])
      for (const k of [-1, 1]) cyl(pipe, 0.412 * s, 0.316, k * 0.347, 0.027, 0.625)
    cyl(pipe, 0, 0.367, 0, 0.047, 0.73)
    wire(
      steel,
      [
        [0, 0.927, -0.321],
        [0, 1.257, -0.321],
        [0, 1.317, -0.073],
        [0, 1.279, 0.016],
      ],
      0.027,
    )
  })
  group(-7.423, 1.574, 3.297, Q, () => {
    box(pine, 0, 0, 0, 2.483, 0.063, 0.332)
    for (let j = 0; j < 3; j++) {
      const x = -0.826 + j * 0.273
      box('#436d78', x, 0.259, 0.036, 0.252, 0.422, 0.185)
      panel(pic('soap'), x, 0.261, 0.132, 0.248, 0.422)
    }
    for (let j = 0; j < 3; j++)
      rounded(
        textile(j === 0 ? '#719886' : '#c9b896'),
        0.536,
        0.097 + j * 0.095,
        0,
        0.592,
        0.102,
        0.317,
        0.046,
      )
  })
  utilityShelf(-3.615, 0.611, 0, 1.985)
  table(-5.962, 0.765, 0, 2.081, 0.982, 0.876, oak, undefined, () => {
    for (let i = 0; i < 5; i++)
      rounded(
        textile(i % 2 ? '#d3c2ae' : '#92886b'),
        0.458,
        0.065 + i * 0.099,
        0,
        0.734,
        0.11,
        0.48,
        0.051,
        -0.065 * i,
      )
    note('washNote', -0.308, 0.006, 0.136, -0.114)
    box('#568493', -0.778, 0.203, -0.105, 0.233, 0.393, 0.19)
    panel(pic('soap'), -0.778, 0.204, -0.006, 0.228, 0.391)
  })
  carpet(-5.985, 3.491, 1.075, 2.639, '#c3c6b4', Q, 1, 'mat2')
  for (const x of [-6.279, -3.24]) cyl(pipe, x, 1.151, 5.691, 0.034, 2.285)
  wire(
    '#b9b296',
    [
      [-6.29, 2.136, 5.699],
      [-4.716, 2.017, 5.699],
      [-3.211, 2.133, 5.699],
    ],
    0.01,
  )
  for (let i = 0; i < 3; i++) {
    const x = -5.824 + i * 0.991
    variant(i === 0 ? 'washDry' : 'linens', () => {
      fabric(textile(i === 1 ? '#dacdc2' : '#a4b5ab'), 12, 9, (u, v) => [
        x + u * 0.872 - 0.45,
        0.652 + v * 1.412,
        0.052 * Math.cos(u * 22) * Math.pow(1 - v, 0.47) + 5.711,
      ])
      for (const s of [-1, 1]) box(oak, x + s * 0.364, 2.076, 5.692, 0.033, 0.141, 0.057)
    })
  }
  use('line', -4.961, 1.577, 5.678, 2.494, 1.24, 0.297)
  pipes(-7.674, -2.267, 1.269)
  fixture(-5.613, 3.308, 0.14, 3.868, 2.69, 'glass')
  fixture(-3.561, 1.556, 0.163, 1.863, 2.69, 'bare')
  wallSwitch(-2.2, 2.397, -Q, 'swLaundry')
}
function darkroom() {
  const s = { ...basement, face: mat('#8a7863', 'brick', 1.695) }
  room('darkroom', 0, [-7.8, -6.4, -2.2, 0.14], s, { E: [passage(-2.512)] })
  wallSwitch(-2.2, -3.422, -Q, 'swLab')
  group(-5.579, 0, -5.747, 0, () => {
    table(0, 0, 0, 3.654, 1.14, 0.934, coffee, undefined, () => {
      for (let i = 0; i < 3; i++) {
        const x = 0.039 + i * 0.622
        box('#f0e4cc', x, 0.056, 0.122, 0.561, 0.121, 0.655)
        box(i === 0 ? '#b49f79' : i === 1 ? '#8e9791' : '#796d5a', x, 0.119, 0.122, 0.525, 0.009, 0.609)
        box(black, x, 0.065, 0.452, 0.18, 0.063, 0.008)
        for (let j = 0; j <= i; j++)
          box(milk, x + (j - i / 2) * 0.033, 0.068, 0.459, 0.011, 0.043, 0.006)
        group(x, 0.016, -0.359, 0, equipment)
      }
      group(-0.965, 0, 0.021, 0, () => {
        box(black, 0, 0.028, 0, 0.811, 0.051, 0.818)
        box(milk, 0, 0.068, 0.094, 0.504, 0.028, 0.505)
        box(steel, 0, 0.661, -0.333, 0.063, 1.297, 0.058)
        box(black, 0, 0.914, -0.114, 0.212, 0.073, 0.471)
        cyl(black, 0, 1.087, 0.076, 0.156, 0.332, 0.146)
        cyl(steel, 0, 0.883, 0.076, 0.164, 0.087, 0.148)
        for (let i = 0; i < 5; i++)
          cyl(black, 0, 0.714 + i * 0.027, 0.076, 0.089 + i * 0.007, 0.022, 0.086 + i * 0.008)
        cyl(steel, 0, 0.682, 0.076, 0.098, 0.036)
        cyl(black, 0, 0.627, 0.076, 0.066, 0.086)
        for (let j = 0; j < 3; j++)
          cyl(gilt, 0.119, 0.976 + j * 0.074, -0.275, 0.058, 0.068, 0.058, 12, [0, 0, Q])
        ring(steel, 0, 1.096, 0.076, 0.158, 0.014)
      })
      variant('print', () => panel(pic('proof'), 0.031, 0.135, 0.128, 0.472, 0.34, [-Q, 0.098, 0]))
      use('develop', -0.051, 0.351, 0.086, 3.442, 0.822, 1.18, { radius: 2.408 })
    })
  })
  utilityShelf(-2.742, -4.948, -Q, 1.876, true)
  utilityShelf(-7.321, -1.541, Q, 2.218, true)
  table(-5.364, -0.466, PI, 2.036, 0.914, 0.872, wood, undefined, () => {
    papers(0.426, 0.003, 0.166, 0.168, 6)
    note('chemistry', 0.211, 0.025, 0.142, -0.143)
    camera(-0.621, 0.008, -0.168, 0.095)
    for (let j = 0; j < 3; j++) cyl(black, -0.354 - j * 0.158, 0.093, 0.179, 0.062, 0.178)
  })
  wire(
    '#6b6550',
    [
      [-7.612, 2.2, -4.239],
      [-5.181, 2.129, -4.239],
      [-2.414, 2.207, -4.239],
    ],
    0.012,
  )
  for (let i = 0; i < 8; i++) {
    const x = -7.31 + i * 0.549
    group(
      x,
      1.961 + Math.abs(x + 5.1) * 0.026,
      -4.237,
      [0.07, rand(-0.187, 0.136), rand(-0.08, 0.08)],
      () => {
        box(milk, 0, 0, 0, 0.332, 0.298, 0.012)
        panel(pic('p' + (i % 8)), 0, 0, 0.009, 0.307, 0.276)
        box(oak, 0.032, 0.159, 0.028, 0.031, 0.121, 0.043)
      },
    )
  }
  frame(-7.73, 1.691, -3.893, Q, 0.481, 0.492, 5)
  fixture(-5.094, -2.688, 0.236, 2.643, 2.69, 'pendant')
  light(-5.596, 1.84, -5.613, 1.301, 0.156)
  box(emissive('#ff6542', 0.607), -5.647, 2.077, -6.242, 0.476, 0.298, 0.143)
  pipes(-7.621, -2.302, -1.113)
}
export function stool() {
  for (const s of [-1, 1]) {
    for (const k of [-1, 1]) {
      bar(oak, [s * 0.249, 0.021, 0.379 * k], [s * 0.202, 0.842, 0.037 * k], 0.032, 0.032, 6)
      box(black, s * 0.245, 0.032, 0.381 * k, 0.066, 0.049, 0.072)
    }
    bar(steel, [s * 0.238, 0.412, -0.217], [s * 0.238, 0.412, 0.217], 0.014)
  }
  for (let j = 0; j < 3; j++) box(pine, 0, 0.231 + j * 0.219, 0.288 - 0.09 * j, 0.439, 0.045, 0.127)
  box(oak, 0, 0.855, 0, 0.521, 0.049, 0.272)
}
function shop() {
  room('shop', 0, [3, 0.14, 7.8, 6.4], basement, {
    W: [arch(4.427, 2.634)],
    E: [win(2.726, 1.851, undefined, 'none', 1.973, 2.516)],
  })
  table(7.028, 3.425, -Q, 3.561, 1.084, 0.948, oak, 'toolsDrawer', () => {
    box(pipe, 0.717, 0.144, 0.258, 0.762, 0.252, 0.393)
    box('#7d3830', 0.717, 0.28, 0.258, 0.776, 0.084, 0.407)
    for (const s of [-1, 1]) box(gilt, 0.717 + s * 0.261, 0.234, 0.468, 0.05, 0.083, 0.03)
    for (let j = 0; j < 4; j++) cyl(pipe, -1.194 + j * 0.249, 0.141, -0.139, 0.104, 0.26, 0.104, 10)
    book(-0.578, 0, 0.183, 0.314)
    papers(-0.242, 0.013, 0.124, 0.135, 3)
    for (let j = 0; j < 4; j++) ring(black, 0.062, 0.015 + j * 0.027, -0.089, 0.156, 0.016)
    look(
      'bench',
      'Bancada',
      'Deixei metade de um rádio em algum lugar aqui embaixo. A outra metade está funcionando na cozinha.',
      0.342,
      0.141,
      0,
      1.259,
      0.485,
      0.724,
    )
  })
  utilityShelf(5.148, 0.582, 0, 2.965)
  utilityShelf(5.485, 5.937, PI, 2.297)
  variant('steps', () => {
    group(4.126, 0, 1.727, 0.273, stool)
    use('steps', 4.126, 0.437, 1.727, 0.771, 0.914, 0.927)
  })
  fixture(5.663, 3.367, 0.217, 3.617, 2.69, 'pendant')
  wallSwitch(3, 2.742, Q, 'swShop')
  pipes(3.26, 7.641, 1.448)
}
function boiler() {
  room('boiler', 0, [3, -6.4, 7.8, 0.14], basement, {
    W: [arch(-2.235, 2.345)],
    N: [win(5.264, 1.723, undefined, 'none', 1.926, 2.487)],
  })
  group(6.787, 0, -5.194, 0, () => {
    cyl(pipe, 0, 0.962, 0, 0.599, 1.883, 0.599, 19)
    for (const y of [0.086, 0.534, 1.514, 1.898]) cyl(black, 0, y, 0, 0.61, 0.05, 0.612, 20)
    ball(pipe, 0, 1.876, 0, 0.621, 0.173, 0.621, 19)
    panel(pic('paper'), 0, 1.424, 0.615, 0.322, 0.47)
    for (const s of [-1, 1]) cyl(bronze, s * 0.211, 2.311, 0, 0.058, 0.756)
    solid(0, 1, 0, 1.195, 2, 1.195)
  })
  group(4.258, 0, -5.411, 0, () => {
    block('#707069', 0, 0.791, 0.0, 1.236, 1.581, 1.26)
    box(black, 0, 0.477, 0.632, 0.956, 0.642, 0.096)
    for (let j = 0; j < 9; j++) box(pipe, 0, 0.281 + j * 0.052, 0.698, 0.831, 0.023, 0.028)
    cyl(steel, 0, 1.118, 0.711, 0.139, 0.123, 0.136, 16, [Q, 0, 0])
    cyl(cream, 0, 1.118, 0.777, 0.121, 0.026, 0.12, 16, [Q, 0, 0])
    box(black, 0.01, 1.132, 0.804, 0.015, 0.134, 0.011, [0, 0, -0.332])
    cyl(pipe, 0, 2.071, 0, 0.21, 1.29)
  })
  group(7.666, 1.406, -2.267, -Q, () => {
    box(pipe, 0, 0, 0, 0.798, 0.998, 0.176)
    box(black, 0, 0.044, 0.101, 0.612, 0.697, 0.074)
    for (let j = 0; j < 4; j++)
      for (const s of [-1, 1]) {
        box('#ac9d83', s * 0.216, 0.281 - j * 0.157, 0.141, 0.131, 0.117, 0.022)
        box(steel, s * 0.071, 0.281 - j * 0.157, 0.168, 0.099, 0.069, 0.061, [-0.18, 0, 0])
      }
    box('#b99c39', 0, -0.373, 0.095, 0.364, 0.084, 0.029)
    for (const x of [-0.26, -0.13, 0.13, 0.26]) cyl(pipe, x, 0.886, -0.013, 0.028, 0.811, 0.028, 9)
    use('breaker', 0, 0, 0.095, 0.945, 1.111, 0.39)
  })
  fixture(5.567, -2.177, 0.169, 2.734, 2.69, 'bare')
  pipes(3.119, 7.69, -4.236)
  wallSwitch(3, -0.745, Q, 'swBoiler')
}
export function lower() {
  cellar()
  laundry()
  shop()
  darkroom()
  boiler()
}
