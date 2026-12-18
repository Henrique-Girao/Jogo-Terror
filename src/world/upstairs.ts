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
  steel,
  bronze,
  black,
  porcelain,
  milk,
  cream,
  green,
  floral,
  textile,
  vertical,
  emissive,
  pic,
  section,
  group,
  moving,
  variant,
  solid,
  use,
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
  rand,
  pick,
  type M,
} from './build'
import {
  room,
  hallStyle,
  upstairs,
  bathStyle,
  win,
  door,
  passage,
  raised,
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
  pull,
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
import { cushion } from './living'
import { washstand, toilet, camera } from './east'
import { stool } from './basement'
function wardrobe(x: number, z: number, yaw: number, id: string, coat = false) {
  group(x, 0, z, yaw, () => {
    solid(0, 1.126, 0, 1.771, 2.231, 0.694)
    for (const s of [-1, 1]) {
      for (const k of [-1, 1]) ball(coffee, s * 0.772, 0.073, k * 0.223, 0.068, 0.08, 0.077)
      box(vertical(wood), s * 0.83, 1.173, 0, 0.113, 2.078, 0.712)
      spindle(walnut, s * 0.852, 0.208, 0.349, [
        [0.055, 0],
        [0.054, 0.084],
        [0.043, 0.12],
        [0.04, 0.22],
        [0.034, 1.64],
        [0.056, 1.689],
        [0.053, 1.882],
      ])
    }
    box(vertical(coffee), 0, 1.17, -0.33, 1.692, 2.075, 0.082)
    box(walnut, 0, 2.21, 0, 1.823, 0.146, 0.787)
    box(wood, 0, 2.294, 0, 1.888, 0.039, 0.804)
    box(wood, 0, 0.175, 0, 1.827, 0.17, 0.747)
    box(wood, 0, 1.923, 0, 1.619, 0.036, 0.683)
    bar(gilt, [-0.809, 1.746, 0], [0.809, 1.746, 0], 0.023)
    const suit = (x: number, m: M, tie: boolean) => {
      group(x, 0, 0, 0, () => {
        wire(
          steel,
          [
            [0, 1.678, 0],
            [0, 1.745, -0.036],
            [0, 1.783, -0.005],
            [0, 1.743, 0.043],
            [0, 1.626, 0.018],
          ],
          0.006,
        )
        bar(wood, [0, 1.621, 0], [0, 1.487, 0.251], 0.018)
        bar(wood, [0, 1.621, 0], [0, 1.487, -0.251], 0.018)
        rounded(m, 0, 1.013, 0, 0.152, 1.035, 0.399, 0.072)
        bar(m, [0, 1.431, -0.204], [0.043, 0.707, -0.239], 0.082, 0.058)
        bar(m, [0.004, 1.437, 0.196], [0.058, 0.727, 0.241], 0.087, 0.061)
        box(m, 0.081, 1.287, 0.064, 0.031, 0.531, 0.105, [0.357, 0, 0.021])
        if (tie) {
          fabric('#83372e', 3, 5, (u, v) => [0.106, 1.477 - 0.516 * v, (u - 0.47) * 0.079])
          box(cream, 0.058, 1.19, 0.289, 0.079, 0.105, 0.011, [0, 0.23, -0.068])
        }
      })
    }
    for (let i = 0; i < 4; i++)
      suit(-0.656 + i * 0.181, textile(['#886544', '#7c6553', '#4c5352', '#59673e'][i]), false)
    if (coat)
      variant('jacket', () => {
        suit(0.316, textile('#544737'), true)
        use('coat', 0.341, 1.214, 0.217, 0.445, 0.876, 0.288)
      })
    for (const s of [-1, 1]) {
      const leaf = s < 0 ? id : id + 'R'
      moving(leaf, 0.778 * s, 1, 0.341, 'hinge', 1.705 * s, undefined, () => {
        box(vertical(walnut), 0.387 * s, 1.188, 0.352, 0.769, 1.855, 0.067)
        raised(vertical(wood), 0.387 * s, 1.454, 0.398, 0.579, 1.119, 0.021)
        raised(wood, 0.387 * s, 0.564, 0.398, 0.578, 0.407, 0.017)
        pull(0.088 * s, 1.109, 0.405)
        use(leaf, 0.387 * s, 1.19, 0.389, 0.761, 1.867, 0.127, { kind: 'door', radius: 2.13 })
      })
    }
    if (coat) use('hide', 0.17, 0.82, 0.285, 0.976, 0.945, 0.236, { radius: 2.45 })
  })
}
function bed(x: number, z: number, yaw: number, double: boolean, pattern: M, cl: M = walnut) {
  group(x, 0, z, yaw, () => {
    const w = double ? 1.976 : 1.347
    solid(0, 0.408, 0, w + 0.091, 0.821, 2.213)
    for (const s of [-1, 1]) {
      box(cl, s * (w / 2 - 0.044), 0.296, 0, 0.082, 0.248, 2.146)
      for (const j of [-1, 1]) {
        const h = j < 0 ? 1.181 : 0.686
        box(vertical(cl), s * (w / 2 - 0.038), h * 0.5, j * 1.063, 0.118, h, 0.117)
        box(cl, s * (w / 2 - 0.038), h, j * 1.063, 0.145, 0.043, 0.144)
        ball(cl, s * (w / 2 - 0.038), h + 0.079, j * 1.063, 0.068, 0.08, 0.067)
      }
    }
    box(wood, 0, 0.743, -1.068, w - 0.129, 0.826, 0.084)
    box(walnut, 0, 1.137, -1.038, w - 0.146, 0.096, 0.091)
    for (const s of [-1, 1]) raised(wood, w * 0.222 * s, 0.872, -0.998, w * 0.407, 0.382, 0.041)
    box(wood, 0, 0.445, 1.065, w - 0.115, 0.377, 0.087)
    box(cl, 0, 0.631, 1.064, w - 0.144, 0.071, 0.098)
    rounded(textile('#d5c5ae'), 0, 0.459, 0, w - 0.024, 0.278, 2.022, 0.098)
    // Quilted counterpane drapes over the sides and bunches toward the foot.
    fabric(pattern, 32, 25, (u, v) => {
      u = 1 - u
      const t = (u - 0.5) * 2,
        a = Math.abs(t),
        r = Math.min(1.02, a * 1.22)
      const h =
        0.635 - 0.41 * Math.pow(Math.max(0, a - 0.75) * 4, 2.1) - 0.296 * Math.max(0, v - 0.884) * 7.25
      return [
        Math.sign(t) * w * 0.5 * r + 0.011 * Math.cos(v * 16),
        h + 0.008 * Math.cos(u * 61 + v * 23) + 0.024 * Math.sin(v * PI * 6 + u * 7),
        -0.568 + Math.min(v, 0.894) * 1.754 + 0.022 * Math.sin(u * 11),
      ]
    })
    cushion(textile('#ebdfc5', 0.319), 0, 0.643, -0.476, w - 0.022, 0.098, 0.289, -0.171)
    for (const s of double ? [-1, 1] : [0]) {
      rounded(
        textile('#eae1d2'),
        s * 0.435,
        0.714,
        -0.786,
        double ? 0.779 : 0.936,
        0.225,
        0.479,
        0.1,
        [0.387, 0.031, -0.06 + s * 0.031],
        2,
      )
    }
    cushion(textile(double ? '#514f39' : '#ae7f54'), 0, 0.663, 0.757, w - 0.144, 0.104, 0.352, 0.018)
  })
}
function bedside(x: number, z: number, yaw: number, lightId: string, bookId?: string) {
  chest(x, z, yaw, 0.632, 0.542, 0.721, 2, wood, undefined, () => {
    lamp(0.119, 0, -0.048, lightId, 0.808, 0.925, '#73725a')
    if (bookId) note(bookId, -0.143, 0.004, 0.083, 0.112, 'paper', 0.14, 0.194)
    else {
      book(-0.139, 0.0, 0.087, 0.127)
      mug(-0.118, 0.042, 0.055, '#638281')
    }
  })
}
export function laundryBasket(x: number, y: number, z: number, rot = 0) {
  group(x, y, z, rot, () => {
    cyl(textile('#ac815a'), 0, 0.21, 0, 0.224, 0.414, 0.284, 14)
    for (let i = 0; i < 8; i++) ring('#825a38', 0, 0.031 + i * 0.055, 0, 0.228 + i * 0.008, 0.009)
    ring(oak, 0, 0.421, 0, 0.286, 0.021)
    for (let i = 0; i < 11; i++)
      bar(
        oak,
        [0.218 * Math.sin((TAU * i) / 11), 0, 0.218 * Math.cos((TAU * i) / 11)],
        [0.29 * Math.sin((TAU * i) / 11), 0.431, 0.29 * Math.cos((TAU * i) / 11)],
        0.012,
      )
    for (let j = 0; j < 5; j++)
      rounded(
        textile(pick(['#747f84', '#ddd6c9', '#acb6a5', '#ad9a7e'])),
        rand(-0.072, 0.073),
        0.402 + j * 0.019,
        rand(-0.072, 0.073),
        0.353,
        0.122,
        0.211,
        0.05,
        [rand(-0.25, 0.29), j * 1.39, 0.18],
      )
    fabric(textile('#c5b78a'), 8, 10, (u, v) => [
      (u - 0.5) * 0.23,
      0.561 - 0.369 * Math.pow(v, 2) + 0.034 * Math.sin(u * TAU * 2),
      0.307 - 0.247 * (1 - Math.sin(v * Q)) ** 2,
    ])
  })
}
function master() {
  room(
    'master',
    2,
    [-7.8, 0.3, -2.2, 6.4],
    {
      face: mat('#92a49a', 'plaster', 1.1),
      trim: wood,
      floor: textile('#b6a68d', 0.627),
      curtain: '#455b56',
    },
    {
      E: [passage(4.988)],
      W: [win(1.344, 1.334), win(5.091, 1.491)],
      S: [win(-4.945, 1.997)],
    },
  )
  wallSwitch(-2.2, 4.031, -Q, 'swMaster')
  wardrobe(-5.972, 0.843, 0, 'myCloset')
  carpet(-5.43, 3.288, 3.097, 3.456, '#cdd5d0', 0, 1, 'mat1')
  bed(-6.452, 3.097, Q, true, paint(floral, { color: '#d1bba5' }))
  bedside(-7.271, 4.551, Q, 'bedside', 'joNote')
  bedside(-7.271, 1.664, Q, 'bedsideB')
  frame(-7.723, 1.904, 3.167, Q, 1.485, 0.836, 1)
  chest(-2.672, 2.401, -Q, 1.694, 0.578, 1.138, 4, walnut, 'myDrawer', () => {
    snapshot(0.191, 0, -0.09, 7, 0.123)
    book(-0.32, 0.012, 0.092, 0.09)
    flowers(0.573, 0.005, 0.052, 0.946, '#c1907c', steel)
    box(black, -0.612, 0.072, 0.041, 0.262, 0.144, 0.156)
    panel(pic('radio'), -0.612, 0.071, 0.124, 0.223, 0.082)
  })
  frame(-2.269, 1.951, 2.387, -Q, 0.777, 0.981, 'mirror', bronze)
  rad(-4.946, 6.17, PI, 1.861)
  chair(-3.994, 1.074, -0.172, wood, '#4a7154')
  variant('clothes', () => {
    laundryBasket(-3.583, 0.008, 1.894)
    use('hamper', -3.583, 0.318, 1.894, 0.681, 0.724, 0.769, { radius: 2.399 })
  })
  plant(-6.906, 5.599, 0.917)
  fixture(-4.434, 3.265, 0.301, 2.348)
}
function guest() {
  room(
    'guest',
    2,
    [2.2, 0.3, 7.8, 6.4],
    { ...upstairs, curtain: '#7b654a' },
    {
      W: [passage(4.988)],
      S: [win(4.905, 1.977, 'sash', '#986249')],
      E: [win(1.948, 1.598, undefined, 'blind')],
    },
  )
  wallSwitch(2.2, 4.114, Q, 'swGuest')
  carpet(5.196, 3.715, 2.791, 3.047, '#d0ccb0', 0, 1, 'mat3')
  bed(6.33, 4.267, -Q, false, textile('#717c6f'))
  bedside(7.241, 3.122, -Q, 'guestLamp')
  wardrobe(4.787, 0.831, 0, 'wardrobe', true)
  frame(7.73, 1.793, 4.413, -Q, 0.763, 0.926, 2)
  chest(2.678, 2.295, Q, 1.591, 0.519, 1.18, 4, wood, 'guestDrawer', () => {
    book(0.422, 0, 0.062, 0.011, '#674a35', 0.234, 0.342, 0.063)
    papers(0.196, 0, 0.074, -0.178)
    lamp(-0.476, 0.0, -0.024, 'guestTable', 0.821, 0.908)
  })
  frame(2.27, 1.998, 2.272, Q, 0.937, 0.655, 6)
  chair(6.429, 1.181, -0.651, oak)
  plant(6.932, 5.562, 0.937)
  rad(5.001, 6.137, PI, 1.379)
  fixture(4.969, 3.023, 0.283, 1.757)
  variant('wet', () => {
    for (let j = 0; j < 6; j++) {
      const z = 5.725 - j * 0.587
      const m = mat('#342821', 'plaster', 0.114, 0.626)
      group(4.835 + Math.sin(j * 3.061 + 0.986) * 0.137, 0.016, z, 0.238 * Math.cos(j), () => {
        ball(m, 0, 0, -0.069, 0.056, 0.002, 0.086)
        ball(m, 0, 0, 0.051, 0.043, 0.002, 0.042)
        for (let k = 0; k < 5; k++)
          ball(m, rand(-0.086, 0.077), 0, rand(0.066, 0.187), 0.009, 0.001, 0.013, 6)
      })
    }
  })
}
function spare() {
  room(
    'spare',
    2,
    [2.2, -6.4, 7.8, 0.3],
    { face: paint(green, { color: '#b2ceca' }), trim: milk },
    {
      W: [passage(-2.517)],
      N: [win(5.6, 1.998, undefined, 'blind')],
      E: [win(-2.41, 1.69, undefined, 'blind')],
    },
  )
  wallSwitch(2.2, -3.458, Q, 'swSpare')
  const fill = (i: number) => {
    if (i === 3) {
      snapshot(0.292, 0, 0.044, 6, 0.19)
      camera(-0.249, 0, 0, -0.05)
    } else {
      for (let j = -1; j <= 1; j++) crate(j * 0.451, 0, 0.012, 0.419, 0.253, 0.34, 0.063 * j, true)
    }
    return true
  }
  shelf(3.329, -6.003, 0, 1.622, 2.186, 5, oak, fill)
  shelf(3.434, -0.069, PI, 1.586, 2.279, 5, walnut, fill)
  shelf(5.107, -0.069, PI, 1.698, 2.279, 5, walnut)
  frame(7.726, 1.7, -4.529, -Q, 0.923, 0.774, 5)
  frame(7.726, 1.617, -0.91, -Q, 0.73, 0.853, 4)
  carpet(4.918, -3.109, 2.477, 3.214, '#b2bba9', 0, 1, 'mat0')
  table(5.508, -5.401, 0, 2.394, 0.923, 0.835, wood, 'archiveDrawer', () => {
    book(-0.886, 0.002, 0.156, 0.011, '#816136', 0.313, 0.432, 0.094)
    book(-0.885, 0.097, 0.156, 0.114, '#81533e', 0.312, 0.428, 0.06)
    lamp(0.921, 0, -0.101, 'archiveLamp', 0.901, 1.4, bronze)
    camera(0.513, 0.014, -0.102, -0.183)
    book(-0.145, 0, 0.102, 0.059, '#513936', 0.437, 0.471, 0.093)
    panel(pic('label'), -0.124, 0.099, 0.024, 0.235, 0.112, [-Q, 0.059, 0])
    use('album', -0.147, 0.102, 0.089, 0.651, 0.235, 0.587)
    papers(-0.315, 0, -0.217, 0.132, 6)
  })
  chair(6.161, -4.319, -2.912)
  group(7.08, 0, -1.247, -Q, () => {
    crate(0, 0, 0, 0.741, 0.612, 0.756, 0.164, true)
    crate(0.072, 0.622, 0.119, 0.562, 0.477, 0.502, -0.058)
    crate(0, 0, 0.806, 0.571, 0.526, 0.589, -0.076, true)
    solid(0, 0.39, 0.316, 0.746, 0.78, 1.42)
  })
  table(7.22, -2.773, -Q, 1.754, 0.731, 0.861, coffee, undefined, () => {
    box(black, 0, 0.072, 0.0, 0.694, 0.141, 0.449)
    box(steel, 0, 0.129, 0.016, 0.67, 0.037, 0.418)
    panel(emissive('#fcffe6', 0.75), 0, 0.153, 0, 0.623, 0.37, [-Q, 0, 0])
    for (let i = 0; i < 3; i++)
      panel(pic('p' + (i + 4)), (i - 1) * 0.171, 0.155, 0.0, 0.139, 0.108, [-Q, 0, 0])
    use('viewer', 0, 0.137, 0.0, 0.786, 0.298, 0.585)
    crate(0.572, 0.009, 0.026, 0.327, 0.286, 0.357, 0, true)
    book(-0.609, 0.003, 0.042)
  })
  fixture(4.655, -2.807, 0.436, 2.687, 2.94, 'pendant')
}
function bath() {
  room('bath', 2, [-7.8, -6.4, -2.2, 0.3], bathStyle, {
    E: [passage(-2.517)],
    W: [win(-3.241, 1.449, undefined, 'blind', 1.228, 2.52)],
    N: [win(-4.219, 1.39, undefined, 'blind', 1.129, 2.471)],
  })
  wallSwitch(-2.2, -3.464, -Q, 'swBath')
  washstand(-4.901, -0.193, PI, 2.437)
  group(-4.901, 0, -0.193, PI, () => {
    use('tap', 0, 0.996, 0, 0.557, 0.306, 0.448, { radius: 2.29 })
    use('glass', 0, 1.657, -0.167, 0.68, 1, 0.12, { radius: 2.31 })
    variant('stream', () => {
      cyl(emissive('#b3dde2', 0.72), 0, 1.009, 0.04, 0.009, 0.091, 0.007, 8)
      for (let i = 0; i < 4; i++)
        ring(steel, 0.008, 0.99 - 0.004 * i, 0.046, 0.034 + i * 0.012, 0.003, [-Q, 0, 0], 18)
      ball('#bacdd2', -0.024, 0.988, 0.059, 0.018, 0.021, 0.016)
    })
    variant('steam', () => {
      panel(paint(milk, { color: '#b4b7af', scale: 0.53 }), 0, 1.65, -0.179, 0.621, 0.966)
    })
  })
  toilet(-7.226, -1.323, Q)
  carpet(-5.041, -1.443, 2.108, 1.047, '#a0c5bc', 0, 1, 'mat2')
  group(-6.581, 0, -5.425, 0, () => {
    solid(0, 0.381, 0, 2.112, 0.762, 0.934)
    rounded(milk, 0, 0.346, 0, 2.078, 0.634, 0.917, 0.136)
    rounded(porcelain, 0, 0.631, 0, 2.165, 0.138, 1.051, 0.069)
    rounded('#b6b8a4', 0, 0.692, 0, 1.845, 0.043, 0.845, 0.02)
    bar(steel, [-0.972, 0.678, 0], [-0.972, 2.059, 0], 0.024)
    bar(steel, [-0.972, 2.059, 0], [-0.734, 2.059, 0], 0.025)
    cyl(steel, -0.705, 2.047, 0, 0.101, 0.093, 0.05, 13, [0, 0, 0.317])
    bar(steel, [-1.103, 2.362, 0.479], [1.092, 2.362, 0.479], 0.025)
    fabric(textile('#abb9a2'), 31, 8, (u, v) => [
      u * (0.91 - v * 0.167) - 0.996,
      0.463 + 1.875 * v + 0.015 * Math.cos(u * 27),
      0.49 + 0.049 * Math.sin(u * 57),
    ])
  })
  chest(-2.773, -5.23, -Q, 1.215, 0.632, 1.126, 3, milk, 'linenDrawer', () => {
    for (let j = 0; j < 3; j++)
      rounded(textile(j === 1 ? '#809888' : '#e1d5bb'), 0, 0.06 + 0.11 * j, 0, 0.584, 0.111, 0.373, 0.05)
  })
  plant(-3.127, -0.631, 0.913)
  fixture(-4.869, -3.051, 0.276, 3.123)
  wallSwitch(-2.2, -1.411, -Q, 'swBathB')
}
function landing() {
  room(
    'landing',
    2,
    [-2.2, -6.4, 2.2, 6.4],
    hallStyle,
    {
      W: [door(4.988, 'bedDoor', 1.18, 1, 1), door(-2.517, 'bathDoor', 1.18, 1, 1)],
      E: [door(4.988, 'guestDoor', 1.18, -1, 1), door(-2.517, 'spareDoor', 1.18, -1, 1)],
      S: [win(0, 1.678, undefined, '#dbc599')],
      N: [win(0.236, 1.867, undefined, '#e2ceae')],
    },
    [stairsHole(1)],
    [stairsHole(2)],
  )
  section('atticStair', () => buildStairs(2))
  // Shallow cupboard underneath the attic staircase.
  box(vertical(wood), -1.324, 1.419, -1.031, 1.495, 2.858, 0.119)
  group(-1.312, 0, -1.111, PI, () => {
    raised(walnut, 0, 1.099, 0, 1.143, 2.169, 0.062)
    raised(wood, 0, 1.107, 0.093, 0.92, 1.845, 0.05)
    pull(0.389, 1.142, 0.211)
    use('linen', 0, 1.125, 0.184, 1.243, 2.174, 0.383, {
      kind: 'look',
      text: 'Armário do corredor',
      hint: 'Lençóis de flanela e cobertores. Preciso pôr tudo no sol antes do inverno.',
    })
  })
  fixture(0.013, -3.41, 0.275, 2.841)
  fixture(-0.004, 4.973, 0.243, 1.481)
  // At the top of the flight the chair is just within reach of the fitting.
  fixture(1.313, -0.275, 0.571, 0, 2.94, 'bare', 'highLamp')
  variant('placedStool', () => group(1.322, 0, -1.463, PI, stool))
  wallSwitch(-2.2, -3.594, Q, 'swLanding')
  carpet(0, 1.334, 0.828, 5.288, '#bbad99', 0, 2)
  carpet(-0.058, -4.101, 2.216, 2.842)
  rad(0.25, -6.159, 0, 1.589)
  table(1.681, -4.608, -Q, 1.49, 0.542, 0.802, wood, undefined, () => {
    lamp(-0.373, 0, 0.007, 'upperLamp', 0.917, 1.362, '#a99d80')
    snapshot(0.323, 0, 0.06, 8, -0.152)
    book(0.589, 0, 0.024, -0.171)
  })
  frame(2.135, 1.874, -4.568, -Q, 1.367, 0.876, 1)
  frame(-2.134, 1.735, -4.818, Q, 0.811, 0.903, 2)
  plant(-1.553, -5.653, 0.865)
  chest(-0.063, 5.836, PI, 1.399, 0.426, 0.747, 3, walnut, 'upperDrawer', () => {
    snapshot(-0.438, 0, 0, 3, 0.098)
    flowers(0.19, 0, 0, 1)
  })
}
export function upper() {
  landing()
  master()
  guest()
  bath()
  spare()
}
