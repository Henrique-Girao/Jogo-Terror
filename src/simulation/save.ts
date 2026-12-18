import { fresh, phases, follow, type State, type Snapshot, type Phase } from './progress'
import { roomNames, portableLamps, grade, defaultPose, type Room, type Vec } from '../world/plan'
import { papers } from './papers'

const saveKey = 'casa-errada/campanha-v1',
  configKey = 'casa-errada/opcoes-v1',
  endingKey = 'casa-errada/desfecho'
export const fileLimit = 8 * 1024 * 1024
export const defaultSettings = {
  sound: 78,
  voices: 90,
  muted: false,
  ambient: 83,
  sensitivity: 48,
  bright: 100,
  resolution: 0,
  fov: 67,
  invert: false,
  motion: true,
  safe: true,
  size: 100,
  captions: true,
  hints: true,
  dot: true,
  unlocked: false,
  showTorch: true,
}
export type Settings = typeof defaultSettings
const ranges: Partial<Record<keyof Settings, [number, number]>> = {
  sound: [0, 100],
  voices: [0, 100],
  ambient: [0, 100],
  sensitivity: [5, 100],
  fov: [54, 86],
  bright: [55, 175],
  size: [85, 145],
}
function record(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === 'object' && !Array.isArray(v)
}
function number(v: unknown, min: number, max: number): v is number {
  return typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max
}
export function readOptions(options: unknown, reduceMotion = false): Settings {
  const value = { ...defaultSettings, motion: !reduceMotion }
  if (!record(options)) return value
  for (const key of Object.keys(value) as (keyof Settings)[]) {
    const incoming = options[key],
      limits = ranges[key]
    if (typeof value[key] === 'boolean' && typeof incoming === 'boolean')
      Object.assign(value, { [key]: incoming })
    else if (limits && number(incoming, ...limits)) Object.assign(value, { [key]: Math.round(incoming) })
    else if (
      key === 'resolution' &&
      typeof incoming === 'number' &&
      [0, 40, 60, 80, 100].includes(incoming)
    )
      value[key] = incoming
  }
  return value
}
export function settings() {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  try {
    return readOptions(JSON.parse(localStorage.getItem(configKey) || '{}'), reduced)
  } catch {
    return readOptions({}, reduced)
  }
}
export function storeSettings(cfg: Settings) {
  try {
    localStorage.setItem(configKey, JSON.stringify(cfg))
  } catch {
    /* optional */
  }
}
let backup: State | null = null
let transient = false,
  unlockedThisSession = false
export function temporaryProgress() {
  return transient
}
export function persist(s: State) {
  s.date = Date.now()
  backup = structuredClone(s)
  try {
    localStorage.setItem(saveKey, JSON.stringify(s))
    transient = false
  } catch {
    transient = true
  }
  return !transient
}
const identifiers = (v: unknown): string[] => {
  if (!Array.isArray(v)) return []
  const names = v.filter((t) => typeof t === 'string' && /^[A-Za-z][A-Za-z0-9_-]{0,48}$/.test(t))
  return [...new Set(names)].slice(0, 200)
}
function knownRoom(room: unknown): room is Room {
  return typeof room === 'string' && Object.hasOwn(roomNames, room)
}

/** Only accept the 848 x 636 JPEGs used by the instant camera. A saved image
 * can never become a file or network URL, markup or a giant bitmap. */
function cameraPrint(url: unknown): url is string {
  const prefix = 'data:image/jpeg;base64,'
  if (typeof url !== 'string' || url.length > 1200000 || !url.startsWith(prefix)) return false
  const payload = url.slice(prefix.length)
  if (
    !payload.startsWith('/9j/') ||
    payload.length % 4 ||
    !/^[a-zA-Z0-9+/]+=*$/.test(payload) ||
    (payload.indexOf('=') >= 0 && payload.indexOf('=') < payload.length - 2)
  )
    return false
  try {
    const header = atob(payload.slice(0, 8192))
    const read = (i: number) => (header.charCodeAt(i) << 8) | header.charCodeAt(i + 1)
    for (let i = 2; i < header.length - 8;) {
      if (header.charCodeAt(i) !== 255) break
      const tag = header.charCodeAt(i + 1)
      const len = read(i + 2)
      if (tag === 192 || tag === 194) return read(i + 5) === 636 && read(i + 7) === 848
      if (len < 2 || tag === 218) break
      i += len + 2
    }
  } catch {
    /* invalid base64 */
  }
  return false
}
function album(raw: unknown) {
  const photos: Snapshot[] = []
  if (!Array.isArray(raw)) return photos
  for (const p of raw.slice(0, 12)) {
    if (
      !record(p) ||
      !knownRoom(p.room) ||
      !cameraPrint(p.image) ||
      typeof p.stamp !== 'string' ||
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(p.stamp)
    )
      continue
    const tag =
      p.tag === 'clock' && !photos.some((a) => a.tag === 'clock')
        ? 'clock'
        : p.tag === 'empty'
          ? 'empty'
          : 'room'
    photos.push({ tag, room: p.room, stamp: p.stamp, image: p.image })
  }
  return photos
}
function pose(raw: unknown) {
  if (
    !record(raw) ||
    !Array.isArray(raw.at) ||
    raw.at.length !== 3 ||
    !number(raw.yaw, -1e6, 1e6) ||
    !number(raw.pitch, -1.58, 1.58)
  )
    return defaultPose()
  const [x, y, z] = raw.at
  if (
    !number(x, -7.8, 7.8) ||
    !number(y, -2.86, 6.21) ||
    !number(z, -6.4, 6.4) ||
    (y > 6 && Math.abs(x) > 6.22) ||
    Math.abs(grade(x, y, z) - y) > 0.05
  )
    return defaultPose()
  return { at: [x, y, z] as Vec, yaw: raw.yaw, pitch: raw.pitch }
}
/** Both local autosaves and transfers use a versioned list of fields. Older
 * saves without a photo album still work. Never reuse unknown fields verbatim. */
export function decodeSave(text: string): State | null {
  if (!text.length || text.length > fileLimit) return null
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    return null
  }
  if (
    !record(raw) ||
    raw.version !== 1 ||
    !phases.includes(raw.stage as Phase) ||
    !record(raw.motion) ||
    !record(raw.pose) ||
    !Array.isArray(raw.flags) ||
    !Array.isArray(raw.pages)
  )
    return null
  const s = fresh()
  s.stage = raw.stage === 'fall' ? 'height' : (raw.stage as Phase)
  s.pose = pose(raw.pose)
  s.flags = identifiers(raw.flags)
  s.pages = identifiers(raw.pages).filter((k) => Object.hasOwn(papers, k))
  s.seen = identifiers(raw.seen)
  s.visited = identifiers(raw.visited).filter(knownRoom)
  if (!s.visited.length) s.visited = ['hall']
  s.off = identifiers(raw.off).filter((k) => knownRoom(k) || portableLamps.has(k))
  s.flash = raw.flash === true
  for (const key of ['date', 'areaTime', 'elapsed', 'deaths'] as const) {
    const v = raw[key]
    if (number(v, 0, key === 'date' ? 8640000000000000 : key === 'deaths' ? 10000 : 1e9)) s[key] = v
  }
  for (const id of identifiers(Object.keys(raw.motion))) {
    const v = raw.motion[id]
    if ((v === 1 || v === 0) && !Object.hasOwn(Object.prototype, id)) s.motion[id] = v
  }
  if (s.motion.receiver) s.motion.receiver = 0
  s.album = album(raw.album)
  if (typeof raw.tracked === 'string') follow(s, raw.tracked)
  if (s.stage === 'danger') {
    s.pose = { at: [4.92, 3.1, 2.438], yaw: 0, pitch: -0.219 }
    s.motion.wardrobe = s.motion.wardrobeR = s.motion.guestDoor = 1
    s.areaTime = 0
  }
  return s
}
export function restore(): State | null {
  try {
    return decodeSave(backup ? JSON.stringify(backup) : localStorage.getItem(saveKey) || '')
  } catch {
    return null
  }
}
export function hasEnded() {
  if (unlockedThisSession) return true
  try {
    return localStorage.getItem(endingKey) === '1'
  } catch {
    return false
  }
}
export function complete() {
  unlockedThisSession = true
  try {
    localStorage.setItem(endingKey, '1')
  } catch {
    /* optional */
  }
}
