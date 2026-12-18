const paths = {
  camera:
    '<path d="M8 6l2-3h4l2 3h5a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zM18 9h1"/><circle cx="12" cy="13" r="4"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
  volume: '<path d="M4 9h3l5-4v14l-5-4H4z M15.5 8.5q3 3.5 0 7 M18 5.5q6 6.5 0 13"/>',
  muted: '<path d="M4 9h3l5-4v14l-5-4H4z M16 10l5 5m0-5-5 5"/>',
  fullscreen: '<path d="M3 9V4h6M15 4h6v5M21 15v5h-6M9 20H3v-5"/>',
  exit: '<path d="M9 4v5H3m18 0h-6V4M15 20v-5h6M3 15h6v5"/>',
  headphones:
    '<path d="M3 14v-2a9 9 0 0 1 18 0v2M7 14v6a1 1 0 0 1-1 1 3 3 0 0 1-3-3v-2a3 3 0 0 1 3-3 1 1 0 0 1 1 1zm10 0v6a1 1 0 0 0 1 1 3 3 0 0 0 3-3v-2a3 3 0 0 0-3-3 1 1 0 0 0-1 1z"/>',
  book: '<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1zm0 0v14M6 9q1.2-.5 3 0M6 12h3m6-3q2-.5 4-1m-4 4 4-1"/>',
  pause: '<path d="M8 5v14m8-14v14" stroke-width="3"/>',
  light: '<path d="m6 18 7-7-1-4 5-4 5 5-4 5-4-1-7 7zM15 5l5 5M6 17l2 2"/>',
  back: '<path d="M20 12H4m7-7-7 7 7 7"/>',
  enter: '<path d="M21 6v9H3m6-6-6 6 6 6"/>',
  close: '<path d="m5 5 14 14M19 5 5 19"/>',
  zoom: '<circle cx="10" cy="10" r="6.6"/><path d="m15 15 6 6M7 10h6m-3-3v6"/>',
  flip: '<path d="M5 14q-4-5 0-9m14 0q4 5 0 9M1 14h4v-4m18 4h-4v-4M9 3h6v18H9z"/>',
  check: '<path stroke-width="2" d="m4 13 5 5L20 6"/>',
  eye: '<path d="M2 12q10-14 20 0Q12 26 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  save: '<path d="M4 4h14l2 3v13H4V4zm4 0v6h8V4M8 20v-7h8v7"/>',
  walk: '<path d="m6 10 3-3 5 1 3 4 3 1M12 8l-2 5 4 3-1 6M10 13l-2 4-5 2"/><circle cx="14" cy="3.5" r="2"/>',
  map: '<path d="M2 6l6-3 8 3 6-3v15l-6 3-8-3-6 3zM8 3v15m8-12v15"/>',
  play: '<path d="M7 4v16l13-8z" fill="currentColor"/>',
  rewind: '<path d="M12 5L2 12l10 7zm10 0-10 7 10 7z" fill="currentColor"/>',
}
export type Icon = keyof typeof paths
export const icon = (type: Icon) =>
  `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">${paths[type]}</svg>`
const wing = `<path fill="currentColor" fill-opacity=".13" d="M60 29C43 11 9 7 2 6c2 9 1 18 10 22 8 3 16 3 20 4-8 8 6 18 13 20 7 3 11-11 15-23z"/>
<path d="M58 27C43 11 14 10 2 6Q6 26 11 28q9 3 25 4M49 32Q34 30 31 36q-3 6 11 15c8 7 13-7 17-20L9 16m46 10Q31 14 6 10m51 19L25 14M9 22l42 8m7 1L34 42l24-9-17 14 17-14-10 18"/>
<path d="M36 32q-12 7 10 17M9 11l10 15 13 3-6-5M17 11l13 9 18 2M33 35q1 7 9 10m8-16L10 22" stroke-width=".6"/>
<ellipse cx="25" cy="20" rx="5.7" ry="2.7" transform="rotate(24 25 20)" /><ellipse cx="25" cy="20" rx="2" ry="1" fill="currentColor"/><circle cx="42" cy="39" r="2.5"/> `
export const moth = `<svg class="moth" viewBox="0 0 120 60" fill="none" stroke="currentColor" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${wing}<g transform="translate(120 0) scale(-1 1)">${wing}</g><path d="M60 27Q58 10 46 5m14 22Q61 11 74 5"/><path fill="currentColor" d="M60 21q-6 1-1 20l1 4q7-21 0-24Z"/></svg>`
export const rule = `<div class="rule" aria-hidden="true"><i></i>${moth}<i></i></div>`
export const arrow = (id: string, label: string) =>
  `<button type="button" class="back" data-action="${id}">${icon('back')} ${label}</button>`
export const small = (id: string, label: string, symbol: Icon, extra = '') =>
  `<button type="button" class="small ${extra}" data-action="${id}" title="${label}" aria-label="${label}">${icon(symbol)}</button>`
export function el<T extends HTMLElement = HTMLElement>(selector: string, root: ParentNode = document) {
  return root.querySelector<T>(selector)!
}
export const pad = (n: number) => String(n).padStart(2, '0')
