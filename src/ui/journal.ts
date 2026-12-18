import {
  chapter,
  chapterLabels,
  checklist,
  follow,
  current,
  has,
  householdTime,
  type Task,
  type State,
} from '../simulation/progress'
import { floorIndex, roomNames, storeys, locate, type House, type Room } from '../world/plan'
import { papers } from '../simulation/papers'
import { asset } from '../assets'
import { icon, pad } from './icon'
import { contactSheet, inspectPhoto } from './album'
import { examine } from './inspect'
import { btn, type Panels } from './panel'

const gaps = [
  [
    [-2.2, -2.51, 1.08],
    [-2.2, 3.876, 2.14],
    [3, -2.235, 2.14],
    [3, 4.427, 2.5],
  ],
  [
    [-2.2, 4.38, 1.86],
    [-2.2, -2.97, 1.68],
    [2.2, 5.05, 1.06],
    [2.2, -3.566, 1.92],
    [-6.27, 0.3, 1.26, 1],
    [-3.17, -4.42, 1, 1],
    [3.24, -1.89, 1, 1],
    [0, 6.4, 1.27, 1],
  ],
  [
    [-2.2, 4.99, 1.05],
    [2.2, 4.99, 1.05],
    [-2.2, -2.52, 1.05],
    [2.2, -2.52, 1.05],
  ],
  [],
]
const short: Partial<Record<Room, string>> = {
  hall: 'Hall',
  guest: 'Quarto de|hóspedes',
  spare: 'Quarto|dos fundos',
  landing: 'Corredor',
  living: 'Sala|de estar',
  dining: 'Sala|de jantar',
}
function map(h: House, s: State, floor: number, goal: Room) {
  const [x, y, z] = s.pose.at
  let lines = '',
    names = ''
  const walls = (x: number, z: number, w: number, d: number) =>
    `<rect x="${x - w / 2}" y="${z - d / 2}" width="${w}" height="${d}"/>`
  for (const r of h.rooms.filter((r) => r.floor === floor)) {
    lines += walls(r.x, r.z, r.w, r.d)
    const label = (short[r.room] ?? roomNames[r.room]).split('|')
    let xx = r.x,
      zz = r.z
    const tiny = ['wc', 'pantry'].includes(r.room)
    if (r.room === 'hall' || r.room === 'cellar' || r.room === 'landing') zz = -3.12
    if (r.room === 'attic') zz = -3.75
    if (r.room === 'dining') xx = 5.48
    if (r.room === 'kitchen') xx = -5.24
    const active = r.room === goal
    names += `<g transform="translate(${xx} ${zz + 0.19})" fill="${active ? '#9e2a1b' : '#342e22'}"
    font-size="${tiny ? 0.5 : 0.77}">${label.map((text, i) => `<text y="${(i - (label.length - 1) / 2) * 0.75}">${text}</text>`).join('')}
    ${active ? `<path d="M${tiny ? -0.68 : -1.35} 0q1.23 -.17 ${tiny ? 1.4 : 2.7} 0" transform="translate(0 ${label.length === 2 ? 0.58 : 0.22})" fill="none" stroke="#ac3523" stroke-width=".066"/>` : ''}</g>`
  }
  const stairs = (
    x: number,
    sign: number,
  ) => `<g transform="translate(${x} 1.4) scale(1 ${sign})" stroke-width=".046" stroke="#574833">
  ${walls(0, 0, 1.54, 4.8)}
  <path d="${Array.from({ length: 15 }, (_, i) => 'M-.77 ' + (-2.1 + i * 0.3) + 'h1.54').join(' ')}"/>
  <path d="M0 2v-4m-.37 .6L0 -2l.37 .6" stroke-width=".114" stroke="#332012"/></g>`
  return `<svg class="plan" viewBox="-8.3 -6.84 16.6 14.2" aria-label="Planta do ${storeys[floor]}">
  <g fill="none" stroke="#443d2e" stroke-width=".113" stroke-linejoin="round">
  ${lines}
  ${gaps[floor].map(([x, z, d, h]) => `<path stroke="#f1dbb2" stroke-width=".24" d="M${x - (h ? d / 2 : 0)} ${z - (h ? 0 : d / 2)}${h ? 'h' : 'v'}${d}"/>`).join('')}
  ${floor <= 2 ? stairs(1.32, floor < 2 ? 1 : -1) : ''}${floor >= 2 ? stairs(-1.32, floor === 2 ? 1 : -1) : ''}
  ${floor === 1 ? '<path stroke-width=".076" d="M-.65 6.4v-1.3a1.3 1.3 0 0 1 1.3 1.3"/>' : ''}
  </g>
  <g font-family="Hand" text-anchor="middle">${names}
   <g fill="#803722" font-size=".54">
    ${floor === 1 ? '<text x="1.08" y="-1.43">Porão ↓</text><text x="1.26" y="4.39">Subir</text>' : ''}
    ${floor === 2 ? '<text x="-1.24" y="4.39">Sótão</text><text x="1.24" y="-1.43">Descer</text>' : ''}
   </g>
   <text x="0" y="7.18" fill="#74523d" font-size=".63">Laurel Lane</text></g>
  ${
    floor === floorIndex(y)
      ? `<g transform="translate(${x} ${z}) rotate(${(-s.pose.yaw * 180) / Math.PI})" stroke="#fbedd3" stroke-width=".072">
   <circle r=".45" fill="#193f46"/><path d="M0 -.91l.27 .51h-.54Z" fill="#193f46"/><circle r=".12" fill="#faf1de" stroke="none"/></g>`
      : ''
  }
 </svg>`
}
function pockets(s: State) {
  const things = []
  if (has(s, 'bags') && (!has(s, 'pantry') || !has(s, 'fridge'))) things.push('Compras')
  if (has(s, 'basket') && !has(s, 'washed')) things.push('Cesto de roupa')
  if (s.stage === 'expose') things.push('Negativo 17')
  if (s.stage === 'listen') things.push('Fita C-60')
  if (s.stage === 'tidy' && !has(s, 'hung')) things.push('Roupa úmida')
  if (has(s, 'steps')) things.push('Escadinha')
  if (has(s, 'bulb')) things.push('Lâmpada 60 W')
  return things
}
function entry(t: Task, i: number, selected: number) {
  return btn(
    'task' + i,
    `<span class="tickbox">${t.done ? icon('check') : ''}</span><span>${t.goal}</span>`,
    'entry ' + (t.done ? 'struck' : selected === i ? 'marked' : ''),
  )
}
export async function journal(ui: Panels, page: 'tasks' | 'clues' | 'map' | 'album' = 'tasks') {
  const p = ui.push('journal')
  const { s, house } = p.game
  const tasks = checklist(s),
    place = locate(house.rooms, s.pose.at)
  const tracked = current(s).id
  let selected = Math.max(
    0,
    tasks.findIndex((t) => t.id === tracked),
  )
  let floor = floorIndex(s.pose.at[1])
  let tip = false
  const taskFloor = () => house.rooms.find((r) => r.room === tasks[selected].place)?.floor
  p.game.fx('page')
  function draw() {
    const task = tasks[selected]
    const packed = pockets(s)
    const pages = s.pages.filter((k) => Object.hasOwn(papers, k)).reverse()
    const onMap = page === 'tasks' || page === 'map'
    const dest = house.rooms.find((r) => r.room === task.place)?.floor ?? 1
    const location = storeys[dest] + ' · ' + roomNames[task.place]
    const book = onMap
      ? `<div class="floor-nav">${storeys.map((f, i) => btn('floor' + i, f, (i === floor ? 'marked ' : '') + (i === dest && !task.done ? 'destination' : ''))).join('')}</div>
  <div class="mapholder">${map(house, s, floor, task.place)}</div>
  <p class="legend"><i></i>${roomNames[place]} · ${storeys[floorIndex(s.pose.at[1])]}</p>`
      : page === 'album'
        ? contactSheet(s)
        : `<h2>Guardados <small>${pad(pages.length)}</small></h2>
   ${pages.length ? pages.map((k, i) => btn('view' + k, `<span>${pad(pages.length - i)}</span> ${papers[k].tag} ${icon('zoom')}`, 'clue')).join('') : '<p>Ainda não guardei nada.</p>'}`
    const target = `<p class="where">${icon('map')} ${location}</p>
    <p class="jot">${task.detail}</p>
    ${!task.done && task.tip ? btn('tip', tip ? 'Ocultar dica' : 'Ver dica', 'hintlink') : ''}
    ${tip ? `<p class="jot clue-tip">${task.tip}</p>` : ''}`
    const time = householdTime(s)
    p.html(`<div class="journal-header">
    <nav>${btn('tasks', 'Tarefas', page === 'tasks' ? 'marked' : '')}${btn('map', 'Planta', page === 'map' ? 'marked' : '')}${btn('clues', 'Pistas', page === 'clues' ? 'marked' : '')}${has(s, 'camera') ? btn('album', 'Álbum', page === 'album' ? 'marked' : '') : ''}</nav>
    ${btn('close', icon('close') + '<span>Fechar</span>', 'text-btn', true)}</div>
   <div class="book-open ${page === 'tasks' ? 'left-first' : 'right-first'}" style="--paper:url('${asset('art/caderno.webp')}')">
    <div class="leaf left">
     <div class="journal-date">12 out. 1996 <span>${time.label}</span></div>
     <h2>${chapterLabels[chapter(s)]}</h2>
     ${tasks.map((t, i) => entry(t, i, selected)).join('')}
     ${s.stage === 'home' && has(s, 'defer') ? '<p class="scribble">A lâmpada fica pra depois.</p>' : ''}
     <div class="underline"></div>${target}
     ${packed.length ? `<p class="contents">Comigo &nbsp;·&nbsp; ${packed.join(' · ')}</p>` : ''}
    </div>
    <div class="leaf right">${book}</div>
   </div>`)
    if (tip) p.find('.clue-tip').scrollIntoView({ block: 'nearest' })
  }
  p.press = (id) => {
    if (id === 'close') {
      p.game.fx('page')
      p.finish()
      return
    }
    if (id.startsWith('view')) {
      p.game.fx('page')
      void examine(ui, id.slice(4), false, true)
      return
    }
    if (id.startsWith('instant')) {
      const shot = s.album[Number(id.slice(7))]
      if (shot)
        void inspectPhoto(ui, shot).then((r) => {
          if (r === 'removed' && p.live) draw()
        })
      return
    }
    if (id === 'tasks' || id === 'clues' || id === 'map' || id === 'album') {
      page = id
      if (id === 'map') floor = taskFloor() ?? floorIndex(s.pose.at[1])
    } else if (id === 'tip') tip = !tip
    else if (id.startsWith('task')) {
      selected = Number(id.slice(4))
      tip = false
      follow(s, tasks[selected].id)
      floor = house.rooms.find((r) => r.room === tasks[selected].place)?.floor ?? 1
    } else if (id.startsWith('floor')) floor = Number(id.slice(5))
    p.game.fx('page')
    draw()
  }
  p.key = (e) => {
    if (e.repeat) return false
    if (e.code === 'KeyJ' || (e.code === 'KeyM' && page === 'map')) {
      p.press('close')
      return true
    }
    if (e.code === 'KeyM') {
      p.press('map')
      return true
    }
    if (e.code === 'KeyV' && has(s, 'camera')) {
      p.press('album')
      return true
    }
    if (e.code === 'KeyQ') {
      p.press('clues')
      return true
    }
    if (e.code === 'BracketLeft' || e.code === 'BracketRight') {
      page = 'map'
      p.press('floor' + ((floor + (e.code === 'BracketLeft' ? 3 : 1)) % 4))
      return true
    }
    return false
  }
  p.escape = () => p.press('close')
  draw()
  return p.result
}
