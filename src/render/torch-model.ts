import * as T from 'three'
import type { Vec } from '../world/plan'

// The prop is modelled in centimetres, starting at the glass and working
// back towards the viewer. Bake the shaped parts into a single draw.
type Profile = [z: number, radius: number, shade?: number]
type Section = [x: number, y: number, z: number, width: number, height: number, shade?: number]
type Finish = [colour: number, polish: number]
const tau = 2 * Math.PI
const point = (x: number, y: number, z: number) => new T.Vector3(x, y, z)

export function torchModel() {
  const points: number[] = [],
    colours: number[] = [],
    indices: number[] = []
  function vertex(p: T.Vector3, finish: Finish, shade = 1) {
    points.push(p.x, p.y, p.z)
    const [c, gloss] = finish
    colours.push(
      ((c >> 16) / 255) * shade,
      (((c >> 8) & 255) / 255) * shade,
      ((c & 255) / 255) * shade,
      gloss,
    )
  }
  // Rings rotate CCW around the local Z axis, including the rounded pads
  // of Henry's fingers. Split rings where the metal surface has a hard edge.
  function connect(offset: number, count: number) {
    for (let j = 0; j < count; j++) {
      const a = offset + j,
        b = offset + ((j + 1) % count)
      indices.push(a, b, a + count, b, b + count, a + count)
    }
  }
  function barrel(finish: Finish, profile: Profile[], n = 40, ribs = 0) {
    for (const [i, [z, r, shade = 1]] of profile.entries()) {
      const here = points.length / 3
      for (let j = 0; j < n; j++) {
        const t = (tau * j) / n
        const a = j % 2 ? r : r - ribs
        vertex(point(Math.cos(t) * a, Math.sin(t) * a, z), finish, shade * (j % 2 || !ribs ? 1 : 0.61))
      }
      if (i) connect(here - n, n)
    }
  }
  function form(finish: Finish, rings: Section[], axis: Vec = [1, 0, 0], n = 16) {
    let u = new T.Vector3(...axis)
    for (const [i, [x, y, z, w, h, shade = 1]] of rings.entries()) {
      const here = points.length / 3
      const before = rings[Math.max(0, i - 1)],
        after = rings[Math.min(i + 1, rings.length - 1)]
      const normal = point(after[0] - before[0], after[1] - before[1], after[2] - before[2]).normalize()
      const v = new T.Vector3().crossVectors(normal, u).normalize()
      u = new T.Vector3().crossVectors(v, normal).normalize()
      for (let j = 0; j < n; j++) {
        const t = (tau * j) / n
        const p = point(x, y, z)
          .addScaledVector(u, w * Math.cos(t))
          .addScaledVector(v, h * Math.sin(t))
        vertex(p, finish, shade)
      }
      if (i) connect(here - n, n)
    }
  }
  const body: Finish = [0x383d36, 0.35],
    charcoal: Finish = [0x1b2022, 0.13],
    brass: Finish = [0xc39858, 0.69]
  const steel: Finish = [0x8d9290, 0.84],
    edge: Finish = [0x575951, 0.51]
  const handle: Finish = [0x252b29, 0.24],
    seal: Finish = [0x10100f, 0.03]
  barrel(
    seal,
    [
      [0, 0.001],
      [0, 3.5],
      [0.22, 3.88],
      [2.6, 3.98],
      [3, 3.75],
      [5.6, 2],
      [22.9, 1.8],
      [23.4, 0.001],
    ],
    32,
  )
  // Thick rubber armour, two fine brass bands and the knurled focus collar.
  barrel(
    charcoal,
    [
      [-0.2, 3.58],
      [-0.2, 3.99],
      [0.03, 4.19],
      [0.18, 4.24],
      [0.36, 4.24],
      [0.49, 4.13],
      [0.53, 4.02, 0.67],
      [1.17, 4.01],
      [1.19, 3.9],
    ],
    48,
  )
  barrel(
    edge,
    [
      [0.435, 4.11, 0.7],
      [0.53, 4.14],
      [0.588, 4.086],
      [0.61, 4, 0.5],
    ],
    48,
  )
  barrel(
    brass,
    [
      [0.63, 4, 0.5],
      [0.675, 4.058],
      [0.97, 4.05],
      [1.03, 4.02],
      [1.06, 3.97, 0.58],
    ],
    48,
  )
  barrel(
    charcoal,
    [
      [1.09, 4],
      [1.18, 4.12],
      [1.37, 4.13],
      [1.46, 4, 0.52],
      [2.76, 4, 0.73],
      [2.85, 4.07],
      [3.07, 4.05],
      [3.19, 3.95, 0.65],
    ],
    48,
  )
  barrel(
    body,
    [
      [1.38, 3.99, 0.46],
      [1.46, 4.13],
      [2.71, 4.13],
      [2.79, 3.98, 0.44],
    ],
    120,
    0.18,
  )
  barrel(
    seal,
    [
      [3.05, 3.92],
      [3.21, 3.97],
      [3.36, 3.91],
      [3.39, 3.69],
    ],
    48,
  )
  barrel(
    body,
    [
      [3.23, 3.72, 0.47],
      [3.37, 3.87],
      [3.61, 3.85],
      [3.83, 3.71],
      [4.87, 2.55],
      [5.31, 2.2],
      [5.72, 2.12],
      [6.86, 2.12],
      [7.09, 1.95, 0.42],
    ],
    48,
  )
  barrel(
    brass,
    [
      [3.73, 3.72, 0.68],
      [3.78, 3.83],
      [3.9, 3.69],
      [3.96, 3.56, 0.45],
    ],
    48,
  )
  for (let z = 0; z < 3; z++) {
    const base = 5.54 + z * 0.39
    barrel(
      charcoal,
      [
        [base, 2.07, 0.74],
        [base + 0.06, 2.22],
        [base + 0.145, 2.26],
        [base + 0.215, 2.13, 0.58],
      ],
      36,
    )
  }
  barrel(steel, [
    [6.78, 2.01, 0.62],
    [6.84, 2.15],
    [7.07, 2.15],
    [7.14, 1.97, 0.62],
  ])
  barrel(
    handle,
    [
      [6.92, 1.8, 0.66],
      [7.09, 1.935],
      [7.19, 2.01],
      [10.32, 2.01],
      [10.43, 1.92, 0.57],
      [22.52, 1.92],
      [22.96, 1.78],
    ],
    36,
  )
  barrel(
    handle,
    [
      [10.32, 1.89],
      [10.46, 2.011, 0.64],
      [21.95, 2.011],
      [22.09, 1.9],
    ],
    88,
    0.108,
  )
  barrel(
    charcoal,
    [
      [22, 1.84],
      [22.19, 2],
      [22.39, 2],
      [22.52, 1.97],
      [23.86, 2.03],
      [24.08, 1.84],
      [24.17, 0.001, 0.6],
    ],
    36,
  )
  form(seal, [
    [0, 1.86, 7.18, 0.08, 0.13],
    [0, 1.86, 7.38, 0.66, 0.32],
    [0, 1.86, 8.1, 0.94, 0.42],
    [0, 1.86, 9.38, 0.94, 0.4],
    [0, 1.86, 9.96, 0.55, 0.3],
    [0, 1.86, 10.16, 0.05, 0.079],
  ])
  form(
    [0x944227, 0.32],
    [
      [0, 2.12, 7.7, 0.09, 0.1],
      [0, 2.17, 7.91, 0.58, 0.27],
      [0, 2.17, 8.64, 0.58, 0.23],
      [0, 2, 9, 0.08, 0.04],
    ],
  )
  for (let i = 0; i < 4; i++) {
    const z = 7.92 + i * 0.18
    form(
      [0xb35e35, 0.2],
      [
        [-0.5, 2.3, z, 0.04, 0.04],
        [0, 2.45, z, 0.066, 0.076],
        [0.5, 2.3, z, 0.04, 0.04],
      ],
      [0, 1, 0],
      6,
    )
  }

  // Right hand. The thumb crosses the switch, with the other four fingers
  // closing under the tube. The knuckle pads join the heel above the cuff.
  const skin: Finish = [0xce8965, -0.17],
    palm: Finish = [0xc47a5a, -0.135]
  form(
    skin,
    [
      [2.48, -0.93, 10.08, 0.34, 0.47, 0.67],
      [2.65, -0.88, 10.42, 1.02, 1.41, 0.86],
      [2.87, -0.5, 11.13, 1.47, 2.19],
      [2.95, -0.41, 12.35, 1.71, 2.46, 1.02],
      [2.93, -0.47, 14.64, 1.96, 2.72],
      [2.68, -0.65, 16.76, 2.16, 2.83, 0.94],
      [2.28, -1.17, 18.46, 2.5, 2.76, 0.92],
      [2.51, -1.75, 19.93, 2.69, 2.61],
      [3.38, -2.43, 21.68, 3.15, 2.64, 0.95],
      [4.14, -3, 23.17, 3.31, 2.68, 0.57],
    ],
    [1, 0, 0],
    20,
  )
  for (let i = 0; i < 4; i++) {
    const z = 11.31 + i * 1.94
    const r = [1, 0.99, 0.945, 0.82][i],
      bend = [-0.26, -0.09, 0.07, 0.35][i]
    const curve: Section[] = [
      [3.17, 0.02, z, 0.62, 0.68, 0.72],
      [3.35, -0.9, z - 0.14, 1.06, 1.13, 1.045],
      [2.65, -2.31, z - 0.21, 1.1, 1.02, 0.91],
      [1.55, -2.84, z - 0.13, 1, 0.931, 0.77],
      [0.38, -2.88, z, 0.92, 0.93],
      [-0.82, -2.86, z + bend * 0.24, 1, 0.99, 1.01],
      [-1.86, -2.21, z + bend * 0.49, 0.96, 0.91],
      [-2.51, -1.49, z + bend * 0.67, 1, 0.91, 0.92],
      [-2.69, -0.81, z + bend * 0.79, 0.96, 0.867, 0.99],
      [-2.805, -0.476, z + bend * 0.85, 0.95, 0.83, 0.86],
      [-2.813, -0.39, z + bend * 0.87, 0.94, 0.736, 0.755],
      [-2.78, -0.27, z + bend * 0.89, 0.91, 0.79, 0.87],
      [-2.694, 0.31 - i * 0.095, z + bend, 0.875, 0.777, 0.96],
      [-2.36, 1.22 - i * 0.16, z + bend, 0.81, 0.661, 0.98],
      [-2.13, 1.55 - i * 0.17, z + bend, 0.57, 0.475, 0.78],
      [-1.99, 1.69 - i * 0.17, z + bend, 0.115, 0.06, 0.66],
    ]
    form(
      palm,
      curve.map(([x, y, z, w, h, k]) => [x, y, z, w * r, h * r, k]),
      [0, 0, 1],
      14,
    )
    const t = z + bend,
      d = i * 0.14,
      side = (1 - r) * 0.68
    form(
      [0xd0987c, -0.34],
      [
        [-3.52 + side, 0.14 - d, t - 0.08, 0.17, 0.04, 0.84],
        [-3.44 + side, 0.32 - d, t, 0.51 * r, 0.07, 0.94],
        [-3.29 + side, 0.68 - d, t, 0.537 * r, 0.095],
        [-3.127 + side, 1.1 - d, t, 0.51 * r, 0.107],
        [-3.045 + side, 1.214 - d, t, 0.478 * r, 0.131, 1.05],
        [-2.974 + side, 1.344 - d, t, 0.43 * r, 0.097, 1.18],
        [-2.879 + side, 1.39 - d, t, 0.28 * r, 0.027, 1.06],
      ],
      [0, 0, 1],
      12,
    )
  }
  form(
    skin,
    [
      [2.61, -0.68, 18.73, 1.39, 1.13, 0.77],
      [2.23, 0.9, 17.04, 2.08, 1.53, 0.95],
      [1.75, 1.92, 15.33, 1.81, 1.26],
      [1.25, 2.34, 14.22, 1.48, 1.12, 1.04],
      [0.83, 2.61, 13.34, 1.21, 0.96, 0.94],
      [0.53, 2.83, 12.21, 1.12, 0.973, 1.02],
      [0.31, 2.92, 11.68, 1.119, 0.98, 1.07],
      [0.21, 2.92, 11.45, 1.09, 0.95, 0.95],
      [0.15, 2.91, 11.36, 1.087, 0.91, 0.96],
      [0.06, 2.86, 11.13, 1.06, 0.93],
      [-0.18, 2.79, 10.42, 1, 0.86, 1.044],
      [-0.37, 2.69, 9.47, 0.97, 0.79, 1.08],
      [-0.44, 2.62, 9.04, 0.82, 0.71, 1.045],
      [-0.5, 2.54, 8.8, 0.61, 0.56, 0.95],
      [-0.55, 2.48, 8.67, 0.32, 0.33, 0.91],
      [-0.56, 2.47, 8.57, 0.052, 0.06, 0.83],
    ],
    [1, 0, 0],
    20,
  )
  // The slightly pitched nail wraps around the distal phalanx.
  form(
    [0xe0aa91, -0.47],
    [
      [0.035, 3.67, 10.84, 0.22, 0.035, 0.75],
      [-0.05, 3.64, 10.71, 0.57, 0.064, 0.96],
      [-0.14, 3.565, 10.44, 0.72, 0.134],
      [-0.32, 3.474, 9.66, 0.72, 0.155],
      [-0.385, 3.46, 9.4, 0.697, 0.16, 1.04],
      [-0.406, 3.43, 9.27, 0.68, 0.14, 1.11],
      [-0.449, 3.35, 9.17, 0.49, 0.09, 1.11],
      [-0.47, 3.3, 9.11, 0.154, 0.02, 0.97],
    ],
    [1, 0, 0],
    16,
  )
  form(
    [0x39443f, 0.03],
    [
      [3.31, -2.79, 21.27, 3.28, 2.8, 0.38],
      [3.58, -2.85, 21.48, 3.75, 3.34],
      [3.72, -2.93, 21.59, 3.93, 3.43, 1.14],
      [4.17, -3.36, 22.21, 3.98, 3.43],
      [5.73, -4.48, 24.39, 4.14, 3.52],
      [5.91, -4.6, 24.73, 4.14, 3.6, 0.61],
      [6.28, -4.9, 25.12, 4.56, 4.13, 1.09],
      [8.6, -6, 29.9, 4.78, 4.88],
    ],
  )
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  geo.setAttribute('finish', new T.Float32BufferAttribute(colours, 4))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}
