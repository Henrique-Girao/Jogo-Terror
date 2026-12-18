/** Metres, +Y up, north is -Z. The house is authored in room-local coordinates. */
export const levels = [-2.85, 0, 3.1, 6.2] as const
export const storeys = ['Porão', 'Térreo', 'Andar de cima', 'Sótão']
export type Vec = [number, number, number]
export type Place = [number, number, number, number?]
export const roomNames = {
  laundry: 'Lavanderia',
  shop: 'Oficina',
  darkroom: 'Laboratório',
  boiler: 'Caldeira',
  cellar: 'Depósito',
  living: 'Sala de estar',
  hall: 'Hall de entrada',
  kitchen: 'Cozinha',
  pantry: 'Despensa',
  dining: 'Sala de jantar',
  wc: 'Lavabo',
  study: 'Escritório',
  master: 'Meu quarto',
  guest: 'Quarto de hóspedes',
  landing: 'Corredor de cima',
  spare: 'Quarto dos fundos',
  bath: 'Banheiro',
  linen: 'Rouparia',
  attic: 'Sótão',
}
export type Room = keyof typeof roomNames
export const portableLamps = new Set([
  'hallLamp',
  'reading',
  'dinnerLamp',
  'upperLamp',
  'bedside',
  'bedsideB',
  'guestLamp',
  'guestTable',
  'archiveLamp',
  'atticLamp',
])
export type Stair = { x: number; near: number; far: number; width: number; base: number; top: number }
export const stairs: Stair[] = [
  { x: 1.32, near: 3.8, far: -1, width: 1.53, base: levels[0], top: 0 },
  { x: 1.32, near: 3.8, far: -1, width: 1.53, base: 0, top: levels[2] },
  { x: -1.32, near: 3.8, far: -1, width: 1.53, base: levels[2], top: levels[3] },
]
export interface Bounds {
  at: Vec
  size: Vec
  yaw: number
  part?: string
}
export interface Focus extends Bounds {
  id: string
  room: Room
  radius: number
  text?: string
  hint?: string
  kind?: 'switch' | 'door' | 'drawer' | 'prop' | 'story' | 'look' | 'window'
}
export interface Move {
  id: string
  at: Vec
  rotate?: Vec
  shift?: Vec
  room: Room
  type: 'hinge' | 'slide' | 'show' | 'clock' | 'special'
}
export interface Light {
  at: Vec
  strength: number
  radius: number
  room: Room
  sky?: Vec
  bulb?: string
}
export interface Rect {
  room: Room
  floor: number
  x: number
  z: number
  w: number
  d: number
}
export interface House {
  blocks: Bounds[]
  focus: Focus[]
  parts: Move[]
  lights: Light[]
  rooms: Rect[]
}
export function floorIndex(y: number) {
  return y < -1.42 ? 0 : y < 1.55 ? 1 : y < 4.65 ? 2 : 3
}
export function locate(rooms: Rect[], [x, y, z]: Vec) {
  const floor = floorIndex(y)
  return (
    rooms.find(
      (r) =>
        r.floor === floor &&
        Math.abs(x - r.x) <= r.w / 2 + 0.001 &&
        Math.abs(z - r.z) <= r.d / 2 + 0.001,
    )?.room ?? (['cellar', 'hall', 'landing', 'attic'] as Room[])[floor]
  )
}
export function defaultPose() {
  return { at: [-0.46, 0, 5.83] as Vec, yaw: 0.05, pitch: -0.105 }
}
export function grade(x: number, y: number, z: number) {
  for (const s of stairs) {
    if (Math.abs(x - s.x) > s.width / 2 + 0.11 || z > s.near + 0.025 || z < s.far - 0.025) continue
    const h = s.base + (s.top - s.base) * Math.max(0, Math.min(1, (s.near - z) / (s.near - s.far)))
    if (Math.abs(h - y) < 0.35) return h
  }
  return levels[floorIndex(y)]
}
export function relative(pos: Vec, move: Move, t: number): Vec {
  const [u, , w] = move.at,
    [x, y, z] = pos
  const a = (move.rotate?.[1] || 0) * t,
    c = Math.cos(a),
    s = Math.sin(a)
  const [dx, dy, dz] = move.shift ?? [0, 0, 0]
  return [u + (x - u) * c + (z - w) * s + dx * t, y + dy * t, w + (z - w) * c - (x - u) * s + dz * t]
}
