export const solutions = {
  bags: 'bag0 bag1 bag0 bag1',
  sink: 'scrub ~rinse rinse',
  washer: 'heat heat cycle scoop run',
  latch: 'lower ~lower lever',
  stove: 'ring3 heat start',
  mist: 'sweep ~glass sweep',
  screen: 'channel channel channel vhold=7 off',
  power: 'load1 load2 main',
  files: 'year2 month6 file3',
  lab: 'red time+ time+ time+ expose ~image bath0 bath1 bath2',
  loupe: '@.15,.24 @.81,.45 @.82,.69 keep',
  directory: 'page1 shop1',
  phone: 'tone5 tone5 tone5 tone0 tone1 tone3 tone8 pick',
  padlock: 'up0 up0 up0 up0 up1 dn2 dn2 dn2 dn2 open',
  tape: 'insert play ~side flip rewind rewind rewind rewind rewind rewind rewind rewind play',
  index: 'tab2 name1',
  radio: 'frequency=1017 hear',
  align: 'rotate rotate left left left left down down check',
  case: 'opt2 opt0 opt1 finish',
  hang: 'slot0 slot1 slot2',
  bulb: 'spin spin spin spin spin',
}
export async function solve(p, name) {
  const board = p.locator('.puzzle-' + name)
  for (const item of solutions[name].split(' ')) {
    if (item.startsWith('@')) {
      const [x, y] = item.slice(1).split(',').map(Number)
      const frame = board.locator('.proof-print')
      const r = await frame.boundingBox()
      await frame.click({ position: { x: x * r.width, y: y * r.height } })
      continue
    }
    if (item.startsWith('~')) {
      const selector = {
        glass: '.mirror-pane .clear',
        rinse: '.sponge.rest',
        lower: '[data-do="lower"]:disabled',
        image: '.lab-print[data-phase="1"]',
        side: '.puzzle-board:not(.running) .counter',
      }[item.slice(1)]
      await board.locator(selector).waitFor({ state: 'attached', timeout: 30000 })
      continue
    }
    if (item.includes('=')) {
      const [key, v] = item.split('=')
      await board.locator('[data-name="' + key + '"]').evaluate((el, v) => {
        el.value = v
        el.dispatchEvent(new Event('input', { bubbles: true }))
      }, v)
      continue
    }
    await board
      .locator('[data-do="' + item + '"]')
      .last()
      .click({ timeout: 10000 })
  }
  await board.waitFor({ state: 'detached', timeout: 42000 })
}
