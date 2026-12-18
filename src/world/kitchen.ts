import {
  PI,
  Q,
  mat,
  paint,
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
  stone,
  vertical,
  emissive,
  pic,
  setRoom,
  group,
  detail,
  moving,
  variant,
  solid,
  use,
  box,
  block,
  panel,
  rounded,
  cyl,
  ring,
  ball,
  spindle,
  bar,
  wire,
  rand,
  pick,
  type M,
} from './build'
import {
  room,
  kitchen,
  win,
  door,
  passage,
  arch,
  divider,
  raised,
  fixture,
  wallSwitch,
} from './architecture'
import {
  border,
  frame,
  flowers,
  pull,
  drawer,
  table,
  book,
  note,
  shelf,
  crate,
  mug,
  chair,
} from './furniture'
import { recorder } from './living'
const counterTop = paint(stone, { color: '#d2c8ae', spec: 0.38, scale: 0.64 }),
  enamel = mat('#e6e0cc', undefined, undefined, 0.47)
function counter(
  w: number,
  height = 0.91,
  doors = 2,
  drawerTop = true,
  top = true,
  m: M = oak,
  d = 0.652,
) {
  const hh = height - (drawerTop ? 0.294 : 0.141)
  block(vertical(m), 0, height / 2, -0.025, w, height - 0.086, d - 0.066)
  box(coffee, 0, 0.044, 0, w - 0.097, 0.089, d - 0.105)
  for (let j = 0; j < doors; j++) {
    const x = w * ((j + 0.5) / doors - 0.5),
      dx = w / doors
    raised(m, x, 0.088 + hh / 2, d / 2 - 0.04, dx - 0.016, hh - 0.019, 0.022)
    pull(x + (j % 2 === 0 ? 1 : -1) * (dx / 2 - 0.071), 0.088 + hh - 0.114, d / 2 + 0.005)
    if (drawerTop) drawer(x, height - 0.138, d / 2 - 0.027, dx - 0.008, 0.145, 0.33, m)
  }
  if (top) {
    box(counterTop, 0, height - 0.032, 0, w + 0.005, 0.061, d + 0.054)
    detail(46, () => panel(counterTop, 0, height, 0, w, d + 0.053, [-Q, 0, 0]))
  }
}
function overhead(x: number, z: number, yaw: number, w: number, n = 2) {
  group(x, 1.441, z, yaw, () => {
    box(oak, 0, 0.456, 0, w, 0.902, 0.329)
    box(wood, 0, 0.898, 0, w + 0.044, 0.108, 0.373)
    for (let j = 0; j < n; j++) {
      const u = w * ((j + 0.5) / n - 0.5)
      raised(oak, u, 0.436, 0.17, w / n - 0.013, 0.836, 0.031)
      pull(u + (j % 2 ? -1 : 1) * (w / n / 2 - 0.078), 0.146, 0.223)
    }
  })
}
function plate(x: number, y: number, z: number, r = 0.139, m: M = enamel) {
  group(x, y, z, 0, () => {
    spindle(
      m,
      0,
      0,
      0,
      [
        [0, 0],
        [0.69 * r, 0.004],
        [r, 0.027],
        [r, 0.034],
        [0.83 * r, 0.027],
        [0.65 * r, 0.015],
        [0, 0.014],
      ],
      17,
    )
    ring('#647b66', 0, 0.028, 0, r * 0.882, 0.003, [-Q, 0, 0], 20)
  })
}
function sink() {
  counter(1.372, 0.822, 2, false, false)
  for (const s of [-1, 1]) {
    box(counterTop, s * 0.447, 0.861, 0, 0.478, 0.094, 0.687)
    box(counterTop, 0, 0.861, s * 0.294, 0.42, 0.098, 0.098)
  }
  box(steel, 0, 0.806, 0, 0.441, 0.026, 0.503)
  for (const s of [-1, 1]) {
    box(steel, 0.206 * s, 0.869, 0, 0.019, 0.108, 0.488)
    box(steel, 0, 0.868, s * 0.239, 0.402, 0.105, 0.011)
  }
  wire(
    steel,
    [
      [0, 0.89, -0.297],
      [0, 1.207, -0.297],
      [0, 1.236, -0.083],
      [0, 1.162, -0.066],
    ],
    0.016,
    17,
    10,
  )
  for (const s of [-1, 1]) {
    cyl(steel, s * 0.121, 0.952, -0.288, 0.032, 0.092, 0.023)
    bar(steel, [s * 0.119, 0.999, -0.289], [s * 0.191, 1.009, -0.25], 0.016)
  }
  variant('dirty', () => {
    plate(0.024, 0.825, 0.018, 0.171)
    ball('#994630', 0.015, 0.845, 0.046, 0.077, 0.007, 0.04)
    plate(0.012, 0.843, -0.015, 0.151)
    mug(0.022, 0.875, 0.054, '#8f3a2c')
  })
  variant('clean', () => {
    for (let i = 0; i < 3; i++)
      group(-0.427, 0.934, i * 0.061 - 0.026, [-1.265, 0, 0], () => plate(0, 0.024, 0.069, 0.143))
    mug(-0.566, 0.91, 0.193, '#8f3a2c')
  })
  for (const s of [-1, 1]) bar(steel, [-0.531, 0.943, s * 0.185], [-0.311, 0.943, s * 0.185], 0.007)
  for (let i = 0; i < 6; i++) {
    const z = i * 0.071 - 0.167
    wire(
      steel,
      [
        [-0.543, 0.945, z],
        [-0.514, 0.973, z + 0.014],
        [-0.443, 0.944, z],
        [-0.369, 0.974, z + 0.017],
        [-0.31, 0.939, z],
      ],
      0.005,
      8,
      4,
    )
  }
  cyl('#659778', 0.368, 1.028, -0.176, 0.053, 0.237, 0.034)
  cyl(porcelain, 0.368, 1.157, -0.176, 0.027, 0.032)
  box('#caa944', 0.352, 0.933, -0.014, 0.11, 0.042, 0.078)
  use('sink', 0, 0.997, 0.011, 1.175, 0.362, 0.778)
}
function fridge() {
  const shell = mat('#dbd9be', undefined, undefined, 0.344)
  rounded(shell, 0, 0.927, -0.06, 0.897, 1.823, 0.756, 0.049)
  solid(0, 0.906, 0, 0.896, 1.821, 0.833)
  box(black, 0, 0.067, 0.304, 0.773, 0.124, 0.039)
  box('#51534a', 0, 0.962, 0.32, 0.824, 1.704, 0.026)
  for (let j = 0; j < 5; j++) {
    const y = 0.239 + j * 0.29
    box(milk, 0, y, 0.34, 0.834, 0.046, 0.05)
    for (let i = 0; i < 4; i++)
      cyl(
        pick(['#996341', '#b49a55', '#695c44']),
        -0.283 + 0.178 * i,
        y + 0.103,
        0.331,
        0.045,
        0.17,
        0.051,
        8,
      )
  }
  rounded(shell, 0, 1.594, 0.371, 0.913, 0.516, 0.163, 0.038)
  box(steel, 0.333, 1.554, 0.481, 0.053, 0.316, 0.074)
  moving('icebox', -0.448, 0.546, 0.387, 'hinge', -1.407, undefined, () => {
    rounded(shell, 0, 0.716, 0.368, 0.912, 1.186, 0.169, 0.032)
    box(steel, 0.329, 0.967, 0.481, 0.067, 0.517, 0.1)
    for (let i = 0; i < 3; i++)
      group(-0.188 + 0.146 * i, 1.095 - 0.123 * i, 0.468, [0, 0, 0.186 - 0.157 * i], () => {
        panel(pic('p' + (6 + i)), 0, 0, 0, 0.142, 0.13)
        cyl(i % 2 ? gilt : '#923f33', 0, 0.06, 0.009, 0.022, 0.02, 0.02, 9, [Q, 0, 0])
      })
  })
  panel(pic('calendar'), -0.157, 1.579, 0.458, 0.352, 0.379)
  use('fridge', 0, 0.977, 0.316, 1.022, 1.708, 0.539)
}
function cooker() {
  block(enamel, 0, 0.473, 0, 0.877, 0.87, 0.658)
  box(black, 0, 0.489, 0.341, 0.708, 0.472, 0.041)
  border(steel, 0, 0.48, 0.366, 0.68, 0.453, 0.042, 0.038)
  box('#393a36', 0, 0.467, 0.371, 0.563, 0.292, 0.012)
  bar(black, [-0.332, 0.716, 0.417], [0.332, 0.716, 0.417], 0.031)
  box(steel, 0, 0.897, 0, 0.891, 0.06, 0.671)
  box(enamel, 0, 1.01, -0.283, 0.887, 0.215, 0.102)
  for (const x of [-0.295, -0.172, 0.172, 0.295]) {
    cyl(black, x, 1.041, -0.207, 0.042, 0.051, 0.042, 12, [Q, 0, 0])
    box(steel, x, 1.04, -0.18, 0.019, 0.061, 0.01, [0, 0, rand(-1, 1)])
  }
  box(black, 0, 1.055, -0.224, 0.154, 0.058, 0.023)
  for (const s of [-1, 1])
    for (const j of [-1, 1]) {
      cyl(black, s * 0.208, 0.93, j * 0.127, 0.128, 0.017, 0.128, 16)
      for (const r of [0.058, 0.09, 0.114]) ring('#494c48', s * 0.208, 0.947, j * 0.127, r, 0.01)
    }
  const pot = mat('#923e29', undefined, undefined, 0.553)
  cyl(pot, 0.206, 1.04, 0.131, 0.144, 0.191, 0.161, 22)
  cyl('#aa5032', 0.206, 1.14, 0.131, 0.154, 0.006)
  ring(steel, 0.206, 1.144, 0.131, 0.159, 0.008, [-Q, 0, 0], 22)
  for (const s of [1, -1]) box(black, 0.206 + 0.174 * s, 1.088, 0.131, 0.091, 0.024, 0.053)
  variant('lid', () => {
    ball(pot, 0.206, 1.15, 0.131, 0.162, 0.045, 0.162, 16)
    cyl(black, 0.206, 1.204, 0.131, 0.038, 0.033)
  })
  variant('fire', () => ring(emissive('#fb491f', 1.993), 0.206, 0.952, 0.131, 0.151, 0.014))
  use('stove', 0, 0.823, 0.055, 1.016, 0.963, 0.767)
  box(milk, 0, 1.946, -0.114, 0.994, 0.153, 0.525)
  box(milk, 0, 2.247, -0.18, 0.566, 0.602, 0.219)
  box(steel, 0, 1.909, 0.16, 0.981, 0.032, 0.053)
}
function supplies(
  x: number,
  y: number,
  z: number,
  label: string,
  w: number,
  h: number,
  d: number,
  angle = 0,
) {
  group(x, y, z, angle, () => {
    box(label === 'milk' ? '#d1d9e0' : '#bd9a61', 0, h / 2, 0, w, h, d)
    panel(pic(label), 0, h / 2, d / 2 + 0.002, w, h)
    if (label === 'milk') box('#e5e7dd', 0, h + 0.013, 0, w * 0.75, 0.026, d * 0.6)
  })
}
function groceries() {
  for (const x of [-0.157, 0.162]) {
    const k = mat('#bc854f', 'plaster', 0.55)
    box('#684833', x, 0.024, 0, 0.271, 0.042, 0.239)
    for (const s of [-1, 1]) {
      box(k, x + 0.135 * s, 0.177, 0, 0.004, 0.354, 0.238)
      box(k, x, 0.177, s * 0.117, 0.269, 0.357, 0.005)
      wire(
        k,
        [
          [x - 0.074, 0.348, s * 0.081],
          [x - 0.059, 0.452, s * 0.081],
          [x + 0.054, 0.447, s * 0.081],
          [x + 0.072, 0.339, s * 0.081],
        ],
        0.009,
        9,
        6,
      )
    }
  }
  supplies(-0.153, 0.172, 0.014, 'milk', 0.124, 0.253, 0.123, 0.114)
  supplies(0.183, 0.104, -0.028, 'flour', 0.174, 0.334, 0.103, -0.05)
  cyl('#c8a36e', 0.178, 0.327, 0.063, 0.031, 0.353, 0.039, 9, [0.112, 0.03, -0.432])
  ball('#d0a56d', 0.255, 0.492, 0.079, 0.039, 0.061, 0.039, 9, [0.112, 0.03, -0.432])
  use('bags', 0, 0.228, 0.016, 0.745, 0.605, 0.439)
}
export function kitchenRooms() {
  setRoom('pantry', 1, -4.147, -6.4, -2.2, -4.416)
  divider(-4.147, -4.416, -2.2, -4.416, [door(-3.166, 'pantryDoor', 1.096, 1, 1)], kitchen)
  divider(-4.147, -6.4, -4.147, -4.416, [], kitchen)
  group(-3.174, 0, -4.416, PI, () => divider(-0.9735, 0, 0.9735, 0, [passage(-0.008, 1.096)], kitchen))
  group(-4.147, 0, -5.408, Q, () => divider(-0.992, 0, 0.992, 0, [], kitchen))
  shelf(-3.184, -6.074, 0, 1.572, 2.168, 5, oak, (i, w) => {
    if (i === 0) {
      crate(-0.253, 0, 0, 0.672, 0.317, 0.29)
      crate(0.392, 0, 0.014, 0.436, 0.28, 0.242, 0.084)
      return true
    }
    if (i === 2) {
      variant('stored', () => supplies(0.212, 0.001, 0.052, 'flour', 0.167, 0.283, 0.121))
      supplies(-0.514, 0.004, -0.021, 'soap', 0.194, 0.24, 0.155)
      return true
    }
    if (i === 3) {
      supplies(-0.502, 0, -0.02, 'label', 0.209, 0.261, 0.151, 0.077)
      variant('spareBulb', () => {
        const c = '#cd9b4b'
        box(c, 0.342, 0.101, 0.068, 0.134, 0.211, 0.133)
        ball(porcelain, 0.342, 0.226, 0.068, 0.055, 0.082, 0.055)
        box(milk, 0.342, 0.115, 0.138, 0.12, 0.106, 0.011)
        cyl(gilt, 0.342, 0.118, 0.147, 0.038, 0.01, 0.035, 10, [Q, 0, 0])
        use('bulb', 0.342, 0.142, 0.056, 0.395, 0.36, 0.339)
      })
      return true
    }
    for (let j = 0; j < 6; j++) {
      const x = -w * 0.405 + j * 0.227
      if (i === 1 || j % 2 === 0)
        supplies(
          x,
          0.004,
          0.044,
          pick(['coffee', 'flour', 'soup']),
          0.148,
          rand(0.148, 0.28),
          0.128,
          rand(-0.12, 0.12),
        )
      else {
        cyl('#805940', x, 0.086, 0.016, 0.075, 0.172, 0.075, 10)
        cyl(bronze, x, 0.188, 0.016, 0.077, 0.029, 0.077, 10)
      }
    }
    return true
  })
  use('pantry', -3.233, 1.035, -5.861, 1.109, 0.392, 0.415)
  fixture(-3.134, -5.134, 0.211, 1.465)
  room('kitchen', 1, [-7.8, -6.4, -2.2, 0.3], kitchen, {
    N: [win(-5.523, 1.791, undefined, 'blind', 1.098, 2.464)],
    E: [arch(-2.971, 1.701)],
    S: [arch(-6.272, 1.349)],
    W: [win(-4.259, 1.234, undefined, '#a88750', 1.061, 2.473)],
  })
  group(-7.103, 0, -5.836, 0, fridge)
  group(-5.504, 0, -5.95, 0, sink)
  group(-6.478, 0, -5.95, 0, () => counter(0.576, 0.91, 1))
  group(-4.531, 0, -5.95, 0, () => counter(0.566, 0.91, 1))
  group(-7.348, 0, -4.367, Q, () => {
    counter(1.632, 0.91, 3)
    supplies(0.501, 0.915, -0.131, 'coffee', 0.118, 0.201, 0.118)
    supplies(0.326, 0.915, -0.122, 'soup', 0.121, 0.159, 0.111)
    for (let i = 0; i < 4; i++) plate(-0.409, 0.916 + 0.025 * i, -0.091)
    mug(-0.109, 0.912, 0.146, enamel)
  })
  group(-7.35, 0, -3.107, Q, cooker)
  group(-7.348, 0, -1.465, Q, () => {
    counter(2.405, 0.91, 4)
    group(-0.451, 0.913, 0.018, 0, () => recorder('radio', 0.638))
    group(0.531, 0.91, -0.072, 0, () => {
      rounded('#bcbaa5', 0, 0.145, 0, 0.336, 0.291, 0.257, 0.042)
      for (const v of [-1, 1]) box(black, 0, 0.289, v * 0.053, 0.233, 0.016, 0.034)
      cyl(black, 0.04, 0.121, 0.131, 0.038, 0.033, 0.036, 9, [Q, 0, 0])
    })
    note('recipe', 0.088, 0.914, 0.139, 0.122, 'paper', 0.161, 0.213)
  })
  overhead(-7.486, -1.426, Q, 2.287, 4)
  wallSwitch(-2.2, -1.832, -Q, 'swKitchen')
  group(-4.898, 0, -2.343, 0, () => {
    counter(1.142, 0.908, 2, true, true, wood, 0.766)
    variant('bags', () => group(0.047, 0.916, 0.044, 0.027, groceries))
    box(pine, -0.361, 0.926, -0.034, 0.286, 0.036, 0.453, 0.061)
    for (let i = 0; i < 3; i++)
      ball(
        i === 0 ? '#9d3628' : '#788339',
        -0.373 + 0.068 * Math.sin(i * 4),
        0.996,
        -0.102 + 0.069 * i,
        0.06,
        0.056,
        0.061,
      )
  })
  table(-3.706, -0.312, PI, 1.977, 0.713, 0.786, oak, undefined, () => {
    flowers(0.676, 0, -0.099, 0.78, '#935039', '#798977')
    book(-0.601, 0.0, 0.059, 0.09, '#633c23')
    mug(-0.29, 0, 0.015, '#ac9761')
  })
  chair(-3.89, -1.12, -0.061)
  frame(-3.729, 1.771, 0.226, PI, 0.893, 0.691, 2)
  fixture(-4.97, -2.277, 0.633, 3.078, 2.938, 'pendant')
  fixture(-5.929, -4.744, 0.198, 2.59)
  frame(-2.265, 1.57, -0.856, -Q, 0.492, 0.577, 'calendar', wood)
}
