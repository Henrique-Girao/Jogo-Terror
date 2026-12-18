import '../src/ui/base.css'
import '../src/ui/panel.css'
import { puzzles as fns, puzzle } from '../src/ui/puzzles'
import type { Puzzle } from '../src/simulation/story'
import { settings } from '../src/simulation/save'
import { fresh } from '../src/simulation/progress'
import { Panels } from '../src/ui/panel'
import { examine } from '../src/ui/inspect'
import { journal } from '../src/ui/journal'
import { papers } from '../src/simulation/papers'
import { getJSON } from '../src/assets'
import type { House } from '../src/world/plan'
const s = fresh()
s.pages = Object.keys(papers)
const house = await getJSON<House>('house/planta.json')
const ui = new Panels({
  cfg: settings(),
  s,
  house,
  inputReset() {},
  cursor() {},
  fx() {},
  voice: async () => true,
  cancelVoice() {},
})
function open(key: string) {
  ui.clear()
  if (key === 'journal') return journal(ui)
  if (key === 'clues') return journal(ui, 'clues')
  if (key === 'map') return journal(ui, 'map')
  if (key.startsWith('page-')) return examine(ui, key.slice(5), !!papers[key.slice(5)].verso)
  if (Object.hasOwn(fns, key)) void puzzle(ui, key as Puzzle)
  else if (papers[key]) return examine(ui, key, !!papers[key].verso)
}
Object.assign(window, { ui, openPanel: open })
document.addEventListener('keydown', (e) => ui.key(e))
let then = performance.now()
function frame(now: number) {
  ui.top?.tick?.(Math.min((now - then) / 1000, 0.1))
  then = now
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
