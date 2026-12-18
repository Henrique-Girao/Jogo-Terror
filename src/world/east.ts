import {
  PI,
  Q,
  TAU,
  mat,
  wood,
  walnut,
  coffee,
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
  setRoom,
  group,
  variant,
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
  wire,
} from './build'
import {
  room,
  hallStyle,
  bathStyle,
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
  carpet,
  border,
  frame,
  snapshot,
  lamp,
  flowers,
  plant,
  pull,
  drawer,
  table,
  chest,
  book,
  papers,
  note,
  shelf,
  crate,
  mug,
  chair,
  rad,
} from './furniture'
export function washstand(x: number, z: number, yaw: number, w: number) {
  group(x, 0, z, yaw, () => {
    block('#d6c4a4', 0, 0.432, -0.035, w - 0.073, 0.814, 0.446)
    box(milk, 0, 0.828, 0, w, 0.094, 0.558)
    for (const j of [-1, 1]) {
      raised(milk, j * w * 0.232, 0.419, 0.212, w * 0.428, 0.659, 0.023)
      pull(j * 0.069, 0.696, 0.253)
      cyl(steel, j * 0.127, 0.923, -0.167, 0.032, 0.108)
      ball(enamel, j * 0.127, 0.978, -0.164, 0.045, 0.026, 0.035)
    }
    ball(porcelain, 0, 0.855, 0.049, 0.318, 0.126, 0.204, 18)
    ball('#afaa97', 0, 0.91, 0.071, 0.253, 0.08, 0.161, 18)
    wire(
      steel,
      [
        [0, 0.89, -0.187],
        [0, 1.061, -0.19],
        [0, 1.097, -0.053],
        [0, 1.047, 0.04],
      ],
      0.019,
      14,
    )
    box(milk, 0, 1.648, -0.233, 0.683, 1.041, 0.089)
    border(steel, 0, 1.648, -0.185, 0.674, 1.026, 0.022, 0.032)
    panel(pic('mirror', '#81908c'), 0, 1.65, -0.181, 0.628, 0.978)
    box(milk, 0, 1.14, -0.187, 0.772, 0.042, 0.211)
    for (const j of [-1, 0, 1]) ball(emissive('#fff6e3', 1.2), j * 0.231, 2.244, -0.184, 0.065)
    light(0, 2.19, 0.014, 1.07, 0.103)
    cyl('#819186', -0.235, 1.227, -0.128, 0.037, 0.123)
    bar(enamel, [-0.236, 1.187, -0.125], [-0.189, 1.378, -0.133], 0.007, 0.011)
    box('#b8a577', w * 0.369, 0.898, 0, 0.133, 0.035, 0.087)
    ball('#e3debd', w * 0.369, 0.927, 0, 0.047, 0.022, 0.037)
  })
}
const enamel = porcelain
export function toilet(x: number, z: number, yaw: number) {
  group(x, 0, z, yaw, () => {
    solid(0, 0.356, 0.078, 0.474, 0.713, 0.695)
    rounded(porcelain, 0, 0.621, -0.15, 0.447, 0.462, 0.194, 0.039)
    rounded(milk, 0, 0.864, -0.148, 0.481, 0.043, 0.214, 0.015)
    cyl(steel, -0.156, 0.802, -0.032, 0.022, 0.076, 0.022, 9, [Q, 0, 0])
    ball(porcelain, 0, 0.286, 0.185, 0.211, 0.166, 0.276)
    cyl(porcelain, 0, 0.132, 0.159, 0.146, 0.235, 0.114)
    ball(enamel, 0, 0.427, 0.166, 0.213, 0.04, 0.27)
    ball('#f0e6d5', 0, 0.469, 0.178, 0.219, 0.041, 0.271)
  })
}
export function study() {
  const style = { ...hallStyle, face: mat('#85927c', 'plaster', 1.4), curtain: '#734134' }
  room('study', 1, [2.2, 0.3, 7.8, 6.4], style, {
    W: [passage(5.046, 1.17)],
    E: [win(2.11, 1.627), win(4.641, 1.651)],
    S: [win(4.551, 1.922)],
  })
  wallSwitch(2.2, 4.15, Q, 'swStudy')
  shelf(3.346, 0.612, 0, 1.683, 2.374, 6, walnut, (i) => {
    if (i === 3) {
      book(-0.456, 0.012, 0.064, 0.121)
      snapshot(-0.067, 0, 0.015, 4, 0.177)
      flowers(0.481, 0, -0.012, 0.679)
      return true
    }
  })
  shelf(5.101, 0.612, 0, 1.686, 2.374, 6, walnut, (i) => {
    if (i === 0 || i === 1) {
      for (let k = -1; k < 2; k++) crate(k * 0.471, 0, 0.061, 0.402, 0.27, 0.287, 0, true)
      return true
    }
  })
  plant(6.889, 1.092, 1.392)
  carpet(4.875, 3.367, 3.272, 4.036, '#c7c1a8', 0, 1, 'mat0')
  // Workbench stands clear of the wall for access from either side.
  group(5.043, 0, 3.485, -Q, () => {
    table(0, 0, 0, 2.12, 0.912, 0.811, walnut, 'deskDrawer', () => {
      box('#3f503b', 0, 0.006, 0.083, 0.921, 0.012, 0.552)
      borderOnTable(0, 0.014, 0.083, 0.878, 0.506)
      papers(-0.124, 0.015, -0.115, 0.064, 5)
      book(-0.831, 0.008, 0.117, 0.062, '#424736', 0.245, 0.301, 0.077)
      book(-0.79, 0.084, 0.096, -0.142, '#814e39', 0.231, 0.264, 0.066)
      group(0.331, 0.016, -0.249, 0.051, () => {
        box(wood, 0, 0.027, 0, 0.174, 0.051, 0.093)
        for (let i = 0; i < 4; i++)
          bar(
            i === 0 ? gilt : black,
            [-0.056 + 0.033 * i, 0.044, 0],
            [-0.082 + 0.048 * i, 0.231, -0.022],
            0.006,
          )
      })
      note('directory', 0.14, 0.025, 0.128, -0.102, 'label', 0.242, 0.303)
      group(0.784, 0, -0.166, 0, () => {
        spindle(gilt, 0, 0, 0, [
          [0, 0.005],
          [0.141, 0.005],
          [0.127, 0.024],
          [0.072, 0.052],
          [0.026, 0.079],
          [0.018, 0.311],
          [0.031, 0.346],
          [0.025, 0.381],
        ])
        wire(
          gilt,
          [
            [0, 0.31, 0],
            [-0.144, 0.342, 0],
            [-0.171, 0.472, 0],
            [0.173, 0.468, 0],
            [0.15, 0.347, 0],
            [0, 0.311, 0],
          ],
          0.012,
        )
        rounded('#245943', 0, 0.496, 0.024, 0.348, 0.143, 0.225, 0.059, [-0.066, 0, 0])
        rounded(emissive('#fff5da', 1.21), 0, 0.426, 0.021, 0.302, 0.033, 0.173, 0.014)
        light(0, 0.357, 0.056, 0.991, 0.09)
      })
      mug(0.727, 0, 0.188, '#dbcba8')
    })
    box(vertical(walnut), 0, 0.464, -0.347, 1.92, 0.626, 0.083)
    for (const s of [-1, 1]) {
      box(vertical(wood), s * 0.741, 0.393, 0, 0.453, 0.668, 0.681)
      for (let i = 0; i < 3; i++) drawer(s * 0.741, 0.188 + 0.173 * i, 0.346, 0.451, 0.161, 0.24, wood)
    }
    variant('filmCan', () => {
      cyl(black, -0.079, 0.726, 0.781, 0.047, 0.112)
      cyl(gilt, -0.079, 0.776, 0.781, 0.051, 0.023)
      use('negative', 0, 0.762, 0.768, 0.528, 0.131, 0.351)
    })
    chair(0.103, 1.081, PI + 0.209, coffee, '#4b3525')
  })
  // Low file cabinet and an old address card index.
  group(2.651, 0, 2.088, Q, () => {
    chest(0, 0, 0, 1.584, 0.561, 1.124, 4, wood, 'recordsDrawer', () => {
      for (let i = -1; i < 2; i++)
        if (i !== 0) crate(i * 0.52, 0.01, 0.016, 0.428, 0.212, 0.291, 0.04 * i, true)
      box(wood, 0, 0.103, 0.011, 0.32, 0.207, 0.284)
      for (let i = 0; i < 6; i++)
        box(i % 2 ? cream : milk, 0, 0.199, i * 0.036 - 0.092, 0.28, 0.128, 0.012, [0.1, 0, 0])
      box(gilt, 0, 0.126, 0.154, 0.154, 0.063, 0.007)
      use('index', 0, 0.179, 0, 0.492, 0.416, 0.418)
    })
  })
  frame(2.268, 1.97, 2.176, Q, 1.517, 0.91, 1)
  frame(6.508, 1.822, 6.329, PI, 0.845, 1.037, 0)
  fixture(4.481, 3.643, 0.34, 2.54)
  table(6.891, 5.745, PI, 1.157, 0.683, 0.829, wood, undefined, () => {
    variant('cameraBody', () => {
      camera(0, 0.005, 0.023, 0.238, 1.13)
      box(black, 0.015, 0.12, -0.087, 0.341, 0.226, 0.116, 0.238)
      box(steel, 0.003, 0.282, 0.028, 0.161, 0.087, 0.08, 0.238)
      box(porcelain, 0.014, 0.284, 0.065, 0.143, 0.064, 0.012, 0.238)
      use('oldCamera', 0.023, 0.156, 0, 0.422, 0.337, 0.444, { radius: 2.4 })
    })
    snapshot(-0.36, 0, -0.071, 5, 0.17)
    book(0.381, 0.006, 0.138)
  })
  rad(4.59, 6.153, PI, 1.795)
}
function borderOnTable(x: number, y: number, z: number, w: number, d: number) {
  group(x, y, z, [-Q, 0, 0], () => border(gilt, 0, 0, 0, w, d, 0.006, 0.003))
}
export function camera(x: number, y: number, z: number, yaw: number, s = 1) {
  group(
    x,
    y,
    z,
    yaw,
    () => {
      rounded(black, 0, 0.083, 0, 0.263, 0.166, 0.143, 0.018)
      box(steel, 0, 0.147, 0, 0.257, 0.041, 0.146)
      box(steel, 0, 0.02, 0, 0.259, 0.02, 0.141)
      box(black, 0, 0.181, -0.011, 0.091, 0.044, 0.128)
      cyl(black, 0.097, 0.184, 0, 0.026, 0.034)
      cyl(steel, -0.091, 0.173, 0, 0.023, 0.029)
      for (const [r, z, c] of [
        [0.064, 0.094, steel],
        [0.056, 0.112, black],
        [0.058, 0.136, steel],
        [0.059, 0.165, black],
      ] as const)
        cyl(c, 0, 0.083, z, r, 0.044, r, 14, [Q, 0, 0])
      ball('#264453', 0, 0.084, 0.188, 0.042, 0.042, 0.014)
    },
    [s, s, s],
  )
}
function setting() {
  spindle(
    porcelain,
    0,
    0,
    0,
    [
      [0, 0.006],
      [0.093, 0.006],
      [0.151, 0.021],
      [0.151, 0.031],
      [0.094, 0.018],
      [0, 0.018],
    ],
    21,
  )
  ring(gilt, 0, 0.031, 0, 0.143, 0.002)
  for (const s of [-1, 1]) {
    box(steel, s * 0.185, 0.012, 0.021, 0.017, 0.006, 0.174)
    ball(steel, s * 0.185, 0.013, -0.07, 0.018, 0.003, 0.041)
  }
}
export function dining() {
  setRoom('wc', 1, 2.2, -1.886, 4.344, 0.3)
  divider(2.2, -1.886, 4.344, -1.886, [door(3.236, 'wcDoor', 1.067, -1, -1)], bathStyle)
  group(4.344, 0, -0.794, -Q, () => divider(-1.094, 0, 1.094, 0, [], bathStyle))
  toilet(3.713, -0.082, PI)
  washstand(2.668, -0.516, Q, 0.842)
  fixture(3.327, -0.673, 0.176, 1.368)
  const style = { face: mat('#bf9169', 'plaster', 1.519), trim: walnut, panel: wood, curtain: '#a47645' }
  room('dining', 1, [2.2, -6.4, 7.8, 0.3], style, {
    W: [arch(-3.566, 2.061)],
    N: [win(5.34, 2.41)],
    E: [win(-4.161, 1.529), win(-1.436, 1.497)],
  })
  group(3.272, 0, -1.886, PI, () => divider(-1.072, 0, 1.072, 0, [passage(0.036, 1.067)], style))

  // The return wall faces east, toward the table.
  group(4.344, 0, -0.793, Q, () => divider(-1.093, 0, 1.093, 0, [], style))
  wallSwitch(2.2, -4.914, Q, 'swDining')
  carpet(5.335, -3.886, 3.436, 3.247, '#dfc29d')
  table(5.374, -3.751, 0, 2.227, 1.182, 0.794, wood, undefined, () => {
    box(textile('#cfaf80'), 0.0, 0.002, 0.0, 0.453, 0.012, 1.195)
    flowers(0, 0.013, 0.0, 1.075, '#ac6953', '#6e8071')
    for (const s of [-1, 1]) {
      group(0.533 * s, 0.006, -0.307, PI, setting)
      group(0.536 * s, 0.006, 0.307, 0, setting)
    }
    group(-0.847, 0.0, 0.148, 0.133, () => {
      box('#d5c7ad', 0, 0.017, 0, 0.286, 0.022, 0.42)
      panel(pic('newspaper'), 0, 0.031, 0, 0.286, 0.417, [-Q, 0, 0])
      use('news', 0, 0.069, 0, 0.306, 0.145, 0.469)
    })
    variant('dinner', () => {
      spindle(milk, -0.536, 0.021, 0.307, [
        [0, 0],
        [0.073, 0.009],
        [0.121, 0.097],
        [0.121, 0.105],
        [0.113, 0.104],
        [0.069, 0.023],
        [0, 0.023],
      ])
      cyl('#b34f29', -0.536, 0.114, 0.307, 0.108, 0.005)
    })
    use('meal', -0.374, 0.062, 0.214, 0.643, 0.215, 0.706)
  })
  for (const s of [-1, 1]) {
    chair(5.374 + 0.538 * s, -4.581, 0.012 * s)
    chair(5.374 + 0.538 * s, -2.899, PI + 0.065 * s)
  }
  frame(4.412, 1.618, -0.762, Q, 0.817, 0.917, 2)
  chest(5.915, -0.11, PI, 2.156, 0.558, 1.016, 4, walnut, 'dinnerDrawer', () => {
    lamp(-0.692, 0, -0.007, 'dinnerLamp', 1.029, 1.161, '#6c7350')
    snapshot(0.112, 0, 0.011, 3, -0.164)
    mug(0.681, 0, 0.094)
  })
  frame(5.948, 1.988, 0.227, PI, 1.624, 0.921, 1)
  plant(2.945, -5.621, 1.328)
  frame(7.727, 1.73, -2.809, -Q, 0.58, 0.641, 3)
  fixture(5.37, -3.767, 0.823, 2.691, 2.933, 'glass')
  group(5.37, 2.021, -3.767, 0, () => {
    for (let i = 0; i < 6; i++)
      group(0, 0, 0, (TAU * i) / 6, () => {
        wire(
          gilt,
          [
            [0, 0.076, 0],
            [0.176, -0.031, 0],
            [0.363, -0.082, 0],
            [0.424, 0.092, 0],
          ],
          0.015,
          9,
        )
        cyl(bronze, 0.424, 0.076, 0, 0.07, 0.029, 0.058)
        cyl(emissive('#ffe0a0', 0.92), 0.424, 0.176, 0, 0.121, 0.15, 0.071)
      })
  })
  rad(5.34, -6.113, 0, 1.73)
}
