/** Test-only navigator. It checks the real collision solids and line of sight.
 No pathfinding or privileged interaction API is shipped with the game. */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import {
  Walk,
  startPhysics,
  inside,
  actual,
  viewpoint,
  aim,
  direction,
  dist,
} from '../src/simulation/walk'
import { grade, type House, type Vec, type Bounds, type Focus, type Room } from '../src/world/plan'
import { fresh, usable, targetId, type State } from '../src/simulation/progress'
import { act, actions, reduce, type Puzzle } from '../src/simulation/story'

export const schedule = [
  'mail',
  'officeDoor',
  'oldCamera',
  'clock',
  'bags',
  'fridge',
  'pantryDoor',
  'pantry',
  'sink',
  'guestDoor',
  'sash',
  'bedDoor',
  'hamper',
  'washer',
  'stove',
  'meal',
  'phone',
  'clock',
  'sash',
  'tap',
  'glass',
  'tv',
  'photo',
  'breaker',
  'visitor',
  'album',
  'officeDoor',
  'deskDrawer',
  'negative',
  'officeDoor',
  'labDoor',
  'develop',
  'labDoor',
  'officeDoor',
  'directory',
  'phone',
  'wardrobe',
  'coat',
  'hide',
  'ledger',
  'trunk',
  'tape',
  'stereo',
  'front',
  'officeDoor',
  'index',
  'radio',
  'mail',
  'viewer',
  'meal',
  'visitor',
  'washer',
  'line',
  'sink',
  'pantryDoor',
  'bulb',
  'steps',
  'highLamp',
]
const livingDoors = ['pantryDoor', 'labDoor', 'officeDoor', 'guestDoor', 'bedDoor']
export type Stop = {
  id: string
  stage: string
  at: Vec
  yaw: number
  pitch: number
  path: Vec[]
  puzzles: Puzzle[]
}
const roomId = (x: number, z: number) => Math.floor(x) * 64 + Math.floor(z)
class LocalGrid {
  cells = new Map<number, Bounds[]>()
  constructor(
    public walk: Walk,
    public s: State,
  ) {
    for (const box of walk.house.blocks) {
      const b = actual(box, walk.parts, s.motion),
        sin = Math.abs(Math.sin(b.yaw)),
        cos = Math.abs(Math.cos(b.yaw))
      const dx = b.size[0] * 0.5 * cos + b.size[2] * 0.5 * sin + 0.3,
        dz = b.size[2] * 0.5 * cos + b.size[0] * 0.5 * sin + 0.3
      for (let ix = Math.floor(b.at[0] - dx); ix <= b.at[0] + dx; ix++)
        for (let iz = Math.floor(b.at[2] - dz); iz <= b.at[2] + dz; iz++) {
          const id = roomId(ix, iz)
          if (!this.cells.has(id)) this.cells.set(id, [])
          this.cells.get(id)!.push(b)
        }
    }
  }
  open(at: Vec) {
    if (Math.abs(at[0]) > 7.71 || Math.abs(at[2]) > 6.32) return false
    const obstacles = this.cells.get(roomId(at[0], at[2]))
    if (obstacles) for (const b of obstacles) if (inside(at, b, 0.242)) return false
    return true
  }
}
const deltas = [
  [0, -1],
  [-1, 0],
  [1, 0],
  [0, 1],
  [-1, -1],
  [1, -1],
  [-1, 1],
  [1, 1],
]
function route(w: Walk, s: State, focus: Focus) {
  const grid = new LocalGrid(w, s)
  const dest = actual(focus, w.parts, s.motion).at
  const target = targetId(s)
  const usableNow = (f: Focus) =>
    f.id === 'visitor'
      ? s.stage === 'encounter' || s.stage === 'declare'
      : usable(s, f, f.part ? w.parts.get(f.part)?.type : undefined)
  const visited = new Set<number>()
  const cell = 0.202
  interface Point {
    p: Vec
    from?: Point
    total: number
    score: number
    ix: number
    iz: number
  }
  const queue: Point[] = [{ p: s.pose.at, ix: 0, iz: 0, score: 0, total: 0 }]
  const path = (it: Point) => {
    const v: Vec[] = []
    for (let q: Point | undefined = it; q; q = q.from) v.push(q.p)
    return v.reverse()
  }
  let near = 999,
    closest: Vec | undefined
  while (queue.length) {
    const item = queue.pop()!
    const eye = viewpoint(item.p)
    const gap = dist(eye, dest)
    if (gap < near) {
      near = gap
      closest = item.p
    }
    const threshold = focus.id === 'visitor' ? 3.92 : focus.id === 'highLamp' ? 3.28 : 2.015
    if (
      gap < threshold &&
      (w.room(item.p) === focus.room || focus.kind === 'door' || focus.id === 'pantry') &&
      Math.abs(item.p[1] - sFloor(focus)) < 0.18
    ) {
      const { yaw, pitch } = aim(eye, dest)
      const hit = w.select(eye, direction(yaw, pitch), s.motion, usableNow, target)
      if (hit?.id === focus.id && Math.abs(pitch) < 1.55) return path(item)
    }
    for (const [x, z] of deltas) {
      const ix = item.ix + x,
        iz = item.iz + z
      const u = s.pose.at[0] + ix * cell,
        v = s.pose.at[2] + iz * cell,
        h = grade(u, item.p[1], v)
      const id = (ix + 125) * 50000 + (iz + 125) * 250 + Math.round(h * 11)
      if (visited.has(id) || Math.abs(h - item.p[1]) > 0.18) continue
      visited.add(id)
      const p: Vec = [u, h, v]
      if (!grid.open(p)) continue
      const total = item.total + Math.hypot(x, z) * cell
      const score = total + dist(viewpoint(p), dest) * 1.14
      let a = 0,
        b = queue.length
      while (a < b) {
        const j = (a + b) >> 1
        if (queue[j].score > score) a = j + 1
        else b = j
      }
      queue.splice(a, 0, { p, ix, iz, from: item, score, total })
    }
  }
  throw Error(
    'No route ' +
      s.stage +
      ' ' +
      focus.id +
      ' from ' +
      s.pose.at +
      ' nearest ' +
      closest +
      ' ' +
      near +
      ' after ' +
      visited.size +
      ' cells',
  )
  function sFloor(f: Focus) {
    return [-2.85, 0, 3.1, 6.2][w.house.rooms.find((r) => r.room === f.room)!.floor]
  }
}

export async function playRoute(print = false) {
  const h: House = JSON.parse(readFileSync('public/house/planta.json', 'utf8'))
  await startPhysics()
  const w = new Walk(h),
    s = fresh(),
    stops: Stop[] = [],
    places = new Set<Room>()
  h.focus.push({
    id: 'visitor',
    kind: 'story',
    room: 'hall',
    at: [-0.568, 1.17, 3.71],
    size: [0.66, 2.18, 0.4],
    radius: 5.87,
    yaw: 0,
  })
  let meters = 0
  for (const id of schedule) {
    if (livingDoors.includes(id) && s.motion[id]) continue
    const f = h.focus.find((f) => f.id === id)!
    w.sync(s.motion, s.pose.at)
    const path = route(w, s, f)
    for (const to of path.slice(1)) {
      const here = s.pose.at
      const dest = w.move(here, to[0] - here[0], to[2] - here[2])
      meters += dist(here, dest)
      places.add(w.room(dest))
      assert.ok(dist(to, dest) < 0.17, 'blocked seeking ' + id + ' at ' + dest + ' wanted ' + to)
      s.pose.at = dest
    }
    const eye = viewpoint(s.pose.at)
    const { yaw, pitch } = aim(eye, actual(f, w.parts, s.motion).at)
    const selected = w.select(
      eye,
      direction(yaw, pitch),
      s.motion,
      (x) =>
        x.id === 'visitor'
          ? ['encounter', 'declare'].includes(s.stage)
          : usable(s, x, x.part ? w.parts.get(x.part)?.type : undefined),
      targetId(s),
    )
    assert.equal(selected?.id, id, 'selection in ' + s.stage + ' from ' + s.pose.at)
    const item: Stop = { id, stage: s.stage, at: s.pose.at, yaw, pitch, path, puzzles: [] }
    const list = [...act(s, f)]
    assert.ok(list.length, id)
    while (list.length) {
      const cue = list.shift()!
      if (cue.kind === 'puzzle') item.puzzles.push(cue.key)
      if (cue.kind === 'pick') list.unshift(...cue.options[0].then)
      if (cue.kind === 'scene') {
        if (cue.key === 'compose') list.unshift(...actions(s, 'keepsake'))
        if (cue.key === 'visitor') s.pose.at = [-0.963, 0, 1.039]
        if (cue.key === 'visitor2') s.pose.at = [-0.44, 0, 4.99]
        if (cue.key === 'visitor3') s.pose.at = [-0.963, 0, 1.57]
        if (cue.key === 'hide') {
          s.pose.at = [4.846, 3.1, 2.627]
          s.motion.wardrobe = s.motion.wardrobeR = 0
        }
      }
      reduce(s, cue)
    }
    if (item.stage === 'desk' && id === 'deskDrawer') s.motion.officeDoor = 0
    if (item.stage === 'expose' && id === 'develop') s.motion.labDoor = 0
    stops.push(item)
    if (print)
      console.log(
        item.stage,
        id,
        item.at.map((n) => n.toFixed(1)).join(' '),
        item.puzzles.join(' '),
        '→',
        s.stage,
      )
  }
  w.free()
  return { s, stops, meters, places }
}
if (process.argv[1]?.endsWith('/route.ts')) {
  const result = await playRoute(true)
  console.log(result.stops.length, 'stops', Math.round(result.meters), 'm', result.places.size, 'rooms')
  mkdirSync('.cache', { recursive: true })
  writeFileSync('.cache/tour.json', JSON.stringify(result.stops))
}
