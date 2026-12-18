import './device.css'
import './analog.css'
import './investigate.css'
import { loupe } from './loupe'
import { mist } from './mirror'
import * as home from './home'
import * as analog from './analog'
import { files, lab, index, padlock, align, conclude, directory } from './investigate'
import { Device, type PuzzleFn } from './device'
import type { Puzzle } from '../simulation/story'
import type { Panels } from './panel'
export const puzzles: Record<Puzzle, PuzzleFn> = {
  ...home,
  ...analog,
  mist,
  files,
  lab,
  loupe,
  index,
  padlock,
  align,
  case: conclude,
  directory,
}
export function puzzle(ui: Panels, name: Puzzle) {
  const device = new Device(ui, name)
  puzzles[name](device)
  return device.sheet.result
}
