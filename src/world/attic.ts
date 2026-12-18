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
  bronze,
  black,
  dark,
  textile,
  vertical,
  pic,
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
  ball,
  fabric,
  rand,
} from './build'
import { room, win, fixture, wallSwitch, stairsHole } from './architecture'
import { carpet, frame, lamp, table, papers, note, crate, chair } from './furniture'
import { camera } from './east'
function boxes(x: number, z: number, n: number, angle = 0, scale = 1) {
  group(x, 0, z, angle, () => {
    for (let i = 0; i < n; i++) {
      const w = 0.827 * scale * (1 - i * 0.137),
        d = 0.686 * scale * (1 - 0.061 * i)
      crate(
        rand(-0.057, 0.061),
        i * 0.52 * scale,
        rand(-0.038, 0.036),
        w,
        0.512 * scale,
        d,
        rand(-0.173, 0.14),
        !!(i % 2),
      )
    }
    solid(0, 0.251 * n * scale, 0, 0.891 * scale, n * 0.509 * scale, 0.657 * scale)
  })
}
function cloth(x: number, z: number, h: number, w: number, d: number, yaw: number, tint: string) {
  group(x, 0, z, yaw, () => {
    solid(0, h * 0.5, 0, w, h, d)
    const m = textile(tint, 0.46)
    fabric(m, 50, 12, (u, v) => {
      const a = -TAU * u,
        c = Math.cos(a),
        s = Math.sin(a),
        drift = 1 + 0.11 * (1 - v) + 0.023 * Math.cos(u * 12 * TAU) * (1 - v ** 4)
      const r = drift * Math.pow(1 / Math.max(0.001, c ** 6 + s ** 6), 0.1666)
      const taper = v > 0.84 ? Math.sqrt(Math.max(0, 1 - ((v - 0.84) / 0.16) ** 2)) : 1
      return [
        c * r * w * 0.5 * taper,
        0.032 + 0.034 * Math.sin(8 * a) * (1 - v) + h * (1 - (1 - v) ** 1.36),
        s * r * d * 0.5 * taper,
      ]
    })
  })
}
function trunk() {
  const leather = mat('#4c3527', 'cloth', 0.39, 0.26)
  solid(0, 0.369, 0, 1.174, 0.762, 0.743)
  box(leather, 0, 0.321, 0, 1.178, 0.568, 0.716)
  box(wood, 0, 0.056, 0, 1.225, 0.098, 0.763)
  for (const s of [-1, 1]) {
    box(oak, 0, 0.522, 0.356 * s, 1.209, 0.071, 0.047)
    box(oak, 0.569 * s, 0.524, 0, 0.074, 0.071, 0.717)
    box(coffee, s * 0.368, 0.294, 0, 0.07, 0.498, 0.746)
    box(bronze, s * 0.368, 0.419, 0.383, 0.125, 0.129, 0.037)
    for (const y of [0.142, 0.318, 0.498]) ball(bright, s * 0.368, y, 0.372, 0.014, 0.014, 0.016, 7)
  }
  box(gilt, 0, 0.518, 0.391, 0.243, 0.154, 0.021)
  for (let i = -1; i <= 1; i++) cyl(black, i * 0.061, 0.509, 0.413, 0.029, 0.041, 0.029, 9, [Q, 0, 0])
  box(dark, 0, 0.606, 0, 1.11, 0.027, 0.644)
  moving('lidTrunk', 0, 0.606, -0.371, 'special', [-1.26, 0, 0], undefined, () => {
    rounded(leather, 0, 0.694, 0, 1.187, 0.211, 0.734, 0.065)
    box(walnut, 0, 0.608, 0, 1.211, 0.049, 0.764)
    for (const s of [-1, 1]) {
      box(coffee, s * 0.368, 0.698, 0, 0.071, 0.221, 0.748)
      box(gilt, s * 0.364, 0.609, 0.382, 0.131, 0.089, 0.04)
    }
    panel(pic('label'), 0, 0.804, 0, 0.36, 0.112, [-Q, 0, 0])
  })
  variant('cassette', () => {
    group(0, 0.664, 0.121, -0.046, () => {
      box('#272626', 0, 0, 0, 0.239, 0.043, 0.17)
      panel(pic('tape'), 0, 0.023, 0, 0.213, 0.114, [-Q, 0, 0])
      for (const s of [-1, 1]) cyl(black, s * 0.046, 0.023, 0, 0.017, 0.011, 0.017, 9)
      use('tape', 0, 0.051, 0, 0.549, 0.226, 0.343)
    })
  })
  use('trunk', 0, 0.454, 0, 1.283, 0.929, 0.883, { radius: 2.267 })
}
export function attic() {
  const style = {
    face: paint(plank, { color: '#a99271', turn: true }),
    floor: paint(plank, { color: '#baa589' }),
    trim: oak,
    plain: true,
  }
  room(
    'attic',
    3,
    [-6.22, -6.4, 6.22, 6.4],
    style,
    {
      N: [win(0, 1.191, undefined, 'none', 1.044, 2.292)],
      S: [win(0.781, 1.185, undefined, 'none', 0.921, 2.262)],
      E: false,
      W: false,
    },
    [stairsHole(2)],
    [],
    4.453,
  )
  const rise = 3.468,
    angle = Math.atan2(rise, 6.28),
    len = Math.hypot(6.28, rise)
  for (const s of [-1, 1]) {
    box(vertical(oak), s * 6.173, 0.494, 0, 0.138, 1.038, 12.694)
    solid(s * 5.27, 1.026, 0, 1.981, 2.052, 12.824)
    group(s * 3.14, 2.704, 0, [0, 0, -s * angle], () => {
      detail(12, () => panel(paint(plank, { color: '#ab9381' }), 0, 0, 0, len, 12.801, [Q, 0, 0]))
      for (let j = 0; j < 15; j++) box(oak, 0, -0.078, -6.21 + j * 0.891, len, 0.174, 0.125)
    })
    box(vertical(oak), s * 3.386, 2.388, 0, 0.164, 0.238, 12.697)
    for (const z of [-4.523, -0.229, 4.337]) {
      block(vertical(oak), s * 3.387, 1.187, z, 0.178, 2.374, 0.191)
      box(vertical(wood), s * 2.971, 2.387, z, 0.123, 1.29, 0.216, [0, 0, s * 0.652])
    }
    for (let j = 0; j < 9; j++)
      boxes(s * 4.398, -5.036 + j * 1.252, 1 + (j % 3), rand(-0.204, 0.21), rand(0.756, 1.079))
  }
  box(vertical(walnut), 0, 4.141, 0, 0.242, 0.427, 12.748)
  for (const z of [-4.526, -0.229, 4.341]) box(oak, 0, 3.078, z, 4.861, 0.223, 0.193)
  group(1.118, 0, 4.577, -2.917, trunk)
  carpet(0.831, 3.69, 2.135, 2.119, '#a59172', 0.126, 1, 'mat3')
  boxes(2.512, 4.831, 3, 0.136)
  boxes(2.594, 3.806, 2, -0.124)
  chair(2.724, 2.122, -1.565, coffee)
  boxes(-2.917, -3.934, 2)
  boxes(-2.541, -4.843, 3, 0.371)
  boxes(-2.118, -5.69, 1)
  table(-0.044, -5.336, 0, 1.941, 0.887, 0.925, wood, 'atticDrawer', () => {
    camera(0.462, 0, 0.091, -0.275, 1.246)
    papers(-0.513, 0.014, 0.134, 0.131, 7)
    note('ledger', -0.17, 0.031, 0.116, 0.036, 'paper')
    lamp(-0.728, 0, -0.11, 'atticLamp', 0.916, 1.036)
  })
  cloth(2.949, -2.268, 1.886, 1.042, 0.819, -0.223, '#c0b7a5')
  cloth(1.55, -3.567, 1.265, 1.246, 0.881, 0.092, '#b1aa95')
  cloth(-2.921, 2.963, 1.721, 0.882, 0.854, -0.284, '#aea08d')
  cloth(-2.114, 5.115, 1.239, 1.36, 0.945, 0.29, '#b4a282')
  frame(-2.617, 1.219, 6.327, PI, 0.84, 1.211, 3)
  group(3.068, 0, -5.619, -0.454, () => {
    box(vertical(coffee), 0, 0.742, 0.062, 0.972, 1.483, 0.696)
    frame(0, 0.849, 0.401, 0, 0.822, 1.176, 'mirror')
    solid(0, 0.743, 0, 0.922, 1.491, 0.673)
  })
  fixture(-0.51, -2.716, 1.417, 1.748, 4.186, 'bare')
  fixture(0.725, 2.991, 1.583, 2.311, 4.165, 'bare')
  wallSwitch(-3.315, -0.228, Q, 'swRoof')
}
