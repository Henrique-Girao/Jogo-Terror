import {
  PI,
  Q,
  TAU,
  mat,
  wood,
  walnut,
  coffee,
  gilt,
  bright,
  steel,
  bronze,
  black,
  porcelain,
  dark,
  cream,
  textile,
  pic,
  section,
  group,
  moving,
  variant,
  solid,
  use,
  look,
  box,
  panel,
  rounded,
  cyl,
  ring,
  ball,
  spindle,
  bar,
  wire,
  fabric,
} from './build'
import { type Vec } from './plan'
import {
  room,
  hallStyle,
  win,
  door,
  arch,
  exitDoor,
  fixture,
  wallSwitch,
  stairsHole,
  buildStairs,
} from './architecture'
import {
  carpet,
  frame,
  snapshot,
  lamp,
  flowers,
  plant,
  table,
  papers,
  note,
  chair,
  rad,
} from './furniture'

function telephone() {
  const ebony = mat('#201c19', undefined, undefined, 0.8)
  rounded(ebony, 0, 0.044, 0, 0.303, 0.077, 0.253, 0.016)
  rounded(ebony, 0, 0.094, -0.077, 0.251, 0.126, 0.111, 0.019)
  group(0, 0.094, 0.031, [-0, 0, 0], () => {
    rounded(ebony, 0, 0, 0, 0.269, 0.073, 0.176, 0.02, [0.425, 0, 0])
    group(0, 0.036, -0.003, 0.0, () => {
      group(0, 0.0, 0, [0.419, 0, 0], () => {
        box(steel, 0, 0, 0, 0.124, 0.011, 0.138)
        for (let j = 0; j < 4; j++)
          for (let k = -1; k <= 1; k++) {
            box(porcelain, k * 0.035, 0.011, (j - 1.5) * 0.03, 0.026, 0.024, 0.022)
            box(ebony, k * 0.035, 0.024, (j - 1.5) * 0.03, 0.006, 0.001, 0.009)
          }
      })
    })
  })
  for (const s of [-1, 1]) rounded(ebony, s * 0.081, 0.164, -0.079, 0.023, 0.071, 0.106, 0.008)
  moving('receiver', 0, 0.188, -0.077, 'slide', undefined, [0, 0.097, 0.091], () => {
    wire(
      ebony,
      [
        [-0.157, 0.176, -0.069],
        [-0.094, 0.217, -0.069],
        [0, 0.222, -0.069],
        [0.094, 0.217, -0.069],
        [0.157, 0.176, -0.069],
      ],
      0.026,
      13,
      10,
    )
    for (const s of [-1, 1]) {
      rounded(ebony, s * 0.151, 0.184, -0.073, 0.073, 0.064, 0.088, 0.02, [0, 0, -s * 0.4])
      cyl(ebony, s * 0.144, 0.159, -0.073, 0.047, 0.034, 0.044, 12, [0, 0, -s * 0.4])
    }
  })
  const curve: Vec[] = []
  for (let i = 0; i <= 74; i++) {
    const t = i / 74
    curve.push([
      -0.175 - 0.064 * Math.sin(t * PI) + 0.011 * Math.sin(t * PI * 32),
      0.174 - 0.133 * t - 0.046 * Math.sin(t * PI) + 0.01 * Math.cos(t * PI * 32),
      -0.071 + t * 0.12,
    ])
  }
  wire(black, curve, 0.004, 80, 5)
  wire(
    ebony,
    [
      [-0.175, 0.042, 0.052],
      [-0.159, 0.04, 0.072],
      [-0.128, 0.063, 0.066],
    ],
    0.006,
    8,
  )
  use('phone', 0, 0.121, 0, 0.389, 0.313, 0.34)
}
export function regulator(x: number, y: number, z: number, yaw: number, id = 'clock') {
  group(x, y, z, yaw, () => {
    box(coffee, 0, -0.274, 0.119, 0.399, 0.626, 0.149)
    box(walnut, 0, -0.552, 0.129, 0.445, 0.068, 0.169)
    box(walnut, 0, -0.612, 0.124, 0.368, 0.067, 0.166)
    box(dark, 0, -0.371, 0.195, 0.216, 0.295, 0.022)
    moving(id + 'Pend', 0, -0.091, 0.227, 'clock', undefined, undefined, () => {
      cyl(gilt, 0, -0.246, 0.22, 0.008, 0.353)
      cyl(gilt, 0, -0.414, 0.22, 0.067, 0.023, 0.069, 16, [Q, 0, 0])
      ball(bright, 0, -0.414, 0.232, 0.05, 0.05, 0.018)
    })
    for (const s of [-1, 1])
      spindle(
        wood,
        s * 0.157,
        -0.534,
        0.216,
        [
          [0.034, 0],
          [0.034, 0.038],
          [0.024, 0.081],
          [0.019, 0.228],
          [0.031, 0.256],
          [0.031, 0.356],
        ],
        10,
      )
    box(wood, 0, -0.538, 0.182, 0.469, 0.043, 0.168)
    cyl(wood, 0, 0, 0.156, 0.32, 0.174, 0.315, 8, [Q, 0, 0])
    ring(walnut, 0, 0, 0.265, 0.253, 0.026, [0, 0, 0], 24)
    ring(bright, 0, 0, 0.262, 0.219, 0.011, [0, 0, 0], 32)
    cyl(cream, 0, 0, 0.25, 0.213, 0.024, 0.213, 32, [Q, 0, 0])
    panel(pic('clock'), 0, 0, 0.264, 0.36, 0.36)
    for (let k = 0; k < 60; k++)
      group(0, 0, 0, [0, 0, (k * PI) / 30], () => {
        box(k % 5 ? bronze : black, 0, 0.198, 0.266, k % 5 ? 0.003 : 0.006, k % 5 ? 0.009 : 0.02, 0.006)
      })
    moving(id + 'Hour', 0, 0, 0.279, 'clock', undefined, undefined, () =>
      box(black, 0, 0.046, 0.276, 0.016, 0.141, 0.008),
    )
    moving(id + 'Min', 0, 0, 0.285, 'clock', undefined, undefined, () =>
      box(dark, 0, 0.072, 0.286, 0.01, 0.201, 0.009),
    )
    ball(gilt, 0, 0, 0.299, 0.017)
    use(id, 0, -0.149, 0.188, 0.616, 0.921, 0.256, { radius: 2.5 })
  })
}
function rack() {
  cyl(coffee, 0, 0.035, 0, 0.224, 0.065, 0.18, 12)
  spindle(wood, 0, 0, 0, [
    [0.152, 0.056],
    [0.114, 0.099],
    [0.073, 0.115],
    [0.055, 0.172],
    [0.071, 0.215],
    [0.047, 0.288],
    [0.032, 1.294],
    [0.051, 1.4],
    [0.031, 1.49],
    [0.033, 1.741],
    [0.057, 1.79],
    [0.047, 1.847],
    [0.011, 1.879],
  ])
  for (let i = 0; i < 6; i++)
    group(0, 0, 0, (i * TAU) / 6, () => {
      wire(
        wood,
        [
          [0, 1.387, 0],
          [0, 1.49, 0.151],
          [0, 1.688, 0.229],
          [0, 1.722, 0.272],
          [0, 1.68, 0.294],
        ],
        0.018,
        11,
      )
      ball(gilt, 0, 1.675, 0.294, 0.024)
    })
  for (const i of [1, 3])
    group(0, 0, 0, (i * TAU) / 6, () => {
      const c = textile(i === 1 ? '#574e39' : '#614433')
      fabric(c, 19, 12, (u, v) => [
        0.168 * (1.111 - v * 0.638) * Math.sin(u * TAU),
        0.474 + v * 1.2 + 0.044 * Math.sin(u * TAU * 3),
        0.238 + (0.141 - 0.101 * v) * Math.cos(u * TAU) + 0.021 * Math.sin(u * TAU * 6),
      ])
      for (const s of [-1, 1]) bar(c, [s * 0.086, 1.493, 0.238], [s * 0.174, 0.77, 0.298], 0.104, 0.066)
    })
  solid(0, 0.917, 0, 0.449, 1.82, 0.462)
}
function mail() {
  variant('post', () => {
    for (let j = 0; j < 3; j++)
      group(-0.04 + j * 0.09, 0.019 + 0.003 * j, 5.954 - 0.072 * j, j * 0.45 - 0.21, () => {
        box(cream, 0, 0, 0, 0.268, 0.004, 0.151)
        panel(pic('mail'), 0, 0.004, 0, 0.263, 0.149, [-Q, 0, 0])
      })
    use('mail', 0.059, 0.054, 5.794, 0.636, 0.151, 0.513, { radius: 2.46 })
  })
}
export function entrance() {
  room(
    'hall',
    1,
    [-2.2, -6.4, 2.2, 6.4],
    hallStyle,
    {
      N: [win(0, 2.15, undefined, '#c3ab86', 0.767, 2.582)],
      W: [arch(4.379, 1.99), arch(-2.971, 1.701)],
      S: [
        exitDoor(0, 'front'),
        win(-1.201, 0.558, undefined, 'none', 0.768, 2.113),
        win(1.201, 0.558, undefined, 'none', 0.768, 2.113),
      ],
      E: [door(5.046, 'officeDoor', 1.17, -1, 1), arch(-3.566, 2.061)],
    },
    [stairsHole(0)],
    [stairsHole(1)],
  )
  section('stairs', () => buildStairs(1))
  table(-1.774, 1.681, Q, 1.947, 0.51, 0.872, walnut, 'hallDrawer', () => {
    group(-0.579, 0, 0.038, 0.157, telephone)
    lamp(0.014, 0, -0.052, 'hallLamp', 1.066, 1.93)
    snapshot(0.444, 0, -0.052, 4, -0.199)
    flowers(0.736, 0, -0.023, 0.931, '#b36d58', '#829378')
    papers(0.325, 0.003, 0.096, 0.207, 2)
    variant('foreign', () => note('photo', -0.312, 0.009, 0.117, -0.159, 'face', 0.132, 0.175))
  })
  // Salon hang, the telephone and the lamp are recognizable from the menu.
  group(-2.133, 0, 1.643, Q, () => {
    frame(-0.897, 1.563, 0, 0, 0.461, 0.603, 3)
    frame(-0.866, 2.102, 0.006, 0, 0.306, 0.321, 4)
    frame(-0.232, 2.042, 0, 0, 0.811, 0.649, 5, wood)
    frame(0.543, 1.767, 0, 0, 0.572, 0.671, 6)
    frame(0.648, 2.394, 0, 0, 0.374, 0.298, 8)
    frame(1.079, 1.659, 0, 0, 0.319, 0.423, 7, bronze)
    look(
      'family',
      'Retratos',
      'A foto da casa foi tirada antes de o carvalho cair. Ainda dá pra ver o balanço.',
      0.534,
      1.757,
      0.046,
      0.48,
      0.63,
      0.118,
    )
  })
  for (let i = 0; i < 5; i++) {
    frame(
      i >= 3 ? 2.049 : 2.133,
      [1.47, 1.99, 2.491, 3.619, 4.488][i],
      3.109 - 0.82 * i,
      -Q,
      0.558,
      i === 3 ? 0.535 : 0.618,
      [6, 4, 7, 3, 5][i],
      i % 2 ? wood : walnut,
    )
    if (i === 1) frame(2.133, 2.569, 3.097 - 0.82 * i, -Q, 0.368, 0.363, [0, 8, 0, 6][i], wood)
  }
  wallSwitch(-2.2, 2.985, Q, 'swHall')
  carpet(-0.714, 1.574, 1.494, 6.1, '#e4c7a1', 0, 2)
  carpet(-0.164, 5.692, 2.08, 0.954, '#d7ad85', 0, 1, 'mat2')
  group(1.747, 0, 5.876, -Q, rack)
  group(-1.839, 0, 5.895, Q, () => {
    cyl(bronze, 0, 0.261, 0, 0.136, 0.512, 0.172, 12)
    for (let i = 0; i < 3; i++) {
      const r = i * 0.238 - 0.313
      group((i - 1) * 0.033, 0.0, 0.026, [i * 0.102, 0, r], () => {
        cyl(i === 1 ? '#3a3c31' : black, 0, 0.438, 0, 0.022, 0.666, 0.067, 8)
        wire(
          wood,
          [
            [0, 0.759, 0],
            [0, 0.863, 0],
            [0.036, 0.922, 0],
            [0.086, 0.892, 0],
            [0.085, 0.859, 0],
          ],
          0.013,
          10,
        )
      })
    }
    solid(0, 0.314, 0, 0.337, 0.633, 0.337)
  })
  mail()
  regulator(-2.2, 1.942, -0.094, Q)
  frame(-2.133, 1.762, -1.354, Q, 0.914, 0.624, 0, coffee)
  fixture(-0.562, 4.486, 0.243, 2.26)
  fixture(-0.589, -1.623, 0.226, 2.389)
  fixture(-0.229, -5.287, 0.291, 1.337)
  rad(0.039, -6.057, 0, 1.411)
  plant(1.525, -5.705, 1.165)
  chair(-1.537, -5.793, 0.242, wood, '#795039')
  frame(2.129, 1.712, -5.418, -Q, 0.833, 0.997, 2)
  carpet(-0.012, -3.954, 2.95, 2.168, '#e4e7c8', 0, 1, 'mat0')
  // Closed riser at the stairs to the basement leaves a clear run from the back hall.
}
