import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { existsSync, readFileSync } from 'node:fs'
import { playRoute } from '../tools/route'
import { actions, act, reduce, type Script, type Cue } from '../src/simulation/story'
import {
  chapter,
  checklist,
  chores,
  current,
  follow,
  fresh,
  go,
  has,
  normal,
  phases,
  shown,
  targetId,
  type State,
} from '../src/simulation/progress'
import { papers } from '../src/simulation/papers'
import { voices } from '../src/simulation/voices'
import { Timeline } from '../src/simulation/timeline'
import type { House } from '../src/world/plan'

const house: House = JSON.parse(readFileSync('public/house/planta.json', 'utf8'))
function complete(s: State, list: Script, option = 0) {
  const results: Cue[] = []
  const pending = [...list]
  while (pending.length) {
    const q = pending.shift()!
    if (q.kind === 'pick') pending.unshift(...q.options[option].then)
    if (q.kind === 'page') {
      assert.ok(papers[q.key], q.key)
      if (q.flip) assert.ok(papers[q.key].verso?.length)
    }
    reduce(s, q)
    results.push(q)
  }
  return results
}

test('A rota da porta à escada atravessa todos os capítulos com colisão e mira reais', async () => {
  const { s, stops, places } = await playRoute()
  assert.equal(s.stage, 'end')
  assert.equal(s.pages.length, new Set(s.pages).size)
  assert.ok(
    [
      'post',
      'news',
      'photo',
      'book',
      'negative',
      'print',
      'pub',
      'tag',
      'pool',
      'tape',
      'tracks',
      'file',
      'radio',
      'address',
      'case',
    ].every((id) => s.pages.includes(id)),
  )
  assert.ok(
    [
      'attic',
      'dining',
      'kitchen',
      'guest',
      'spare',
      'boiler',
      'study',
      'hall',
      'laundry',
      'darkroom',
    ].every((id) => [...places].some((r) => r === id)),
  )
  assert.deepEqual(
    [...new Set(stops.map((stop) => stop.stage))],
    phases.filter((p) => p !== 'fall' && p !== 'end'),
  )
  assert.equal(new Set(stops.flatMap((stop) => stop.puzzles)).size, 21)
  assert.equal(stops.at(-1)?.id, 'highLamp')
  assert.ok(has(s, 'storedDishes') && has(s, 'hung') && has(s, 'bulb') && has(s, 'steps'))
})

test('As sete tarefas podem ser concluídas em qualquer ordem', () => {
  const tasks = [
    ['mail'],
    ['bags', 'fridge'],
    ['bags', 'pantry'],
    ['sink'],
    ['sash'],
    ['hamper', 'washer'],
    ['oldCamera', 'clock'],
  ]
  let orders = 0
  function permute(s: State, left: number[]) {
    if (left.length === 0) {
      assert.ok(chores.every((k) => has(s, k)))
      assert.equal(s.stage, 'cook')
      assert.equal(current(s).id, 'stove')
      orders++
      return
    }
    for (const i of left) {
      const copy = structuredClone(s)
      assert.equal(copy.stage, 'home')
      for (const id of tasks[i]) {
        if (id === 'bags' && has(copy, 'bags')) continue
        const available = checklist(copy).find((t) => t.id === id && !t.done)
        if (id !== 'oldCamera' || has(copy, 'mail')) assert.ok(available, id)
        const seq = complete(copy, actions(copy, id))
        if (seq.some((q) => q.kind === 'scene' && q.key === 'compose'))
          complete(copy, actions(copy, 'keepsake'))
      }
      permute(
        copy,
        left.filter((n) => i !== n),
      )
    }
  }
  permute(
    fresh(),
    tasks.map((_, i) => i),
  )
  assert.equal(orders, 5040)
})
test('Uma visita antecipada preserva itens e interações fora da ordem sugerida', () => {
  const s = fresh()
  for (const id of [
    'pantry',
    'washer',
    'stove',
    'highLamp',
    'radio',
    'album',
    'directory',
    'develop',
    'steps',
    'trunk',
    'bulb',
    'tv',
    'viewer',
    'stereo',
    'meal',
  ]) {
    const script = actions(s, id)
    assert.ok(!script.some((q) => q.kind === 'puzzle'), id)
    complete(s, script)
  }
  assert.equal(s.stage, 'home')
  assert.ok(has(s, 'defer'))
  assert.equal(shown(s, 'spareBulb'), true)
  assert.equal(shown(s, 'steps'), true)
  assert.equal(shown(s, 'jacket'), false)
  assert.equal(shown(s, 'foreign'), false)
  assert.equal(shown(s, 'cassette'), false)
  assert.equal(shown(s, 'filmCan'), false)
  assert.equal(s.pages.includes('case'), false)
  assert.equal(s.pages.includes('tracks'), false)
})
test('Os dois caminhos das conversas chegam ao mesmo epílogo, sem antecipar a lembrança', () => {
  for (const i of [0, 1]) {
    const s = fresh()
    s.flags.push(...chores, 'bags', 'basket')
    go(s, 'encounter')
    const first = complete(s, actions(s, 'visitor'), i)
    assert.equal(s.stage, 'archive')
    go(s, 'knock')
    const second = complete(s, actions(s, 'front'), i)
    assert.equal(s.stage, 'files')
    go(s, 'declare')
    s.off.push('study')
    s.flash = true
    const last = complete(s, actions(s, 'visitor'), i)
    const lines = [...first, ...second, ...last].filter((q) => q.kind === 'line')
    assert.ok(!lines.some((q) => /homicídio|matei|a morte/i.test(q.text ?? '')))
    assert.equal(lines.filter((q) => q.voice).at(-1)?.voice, 'final')
    assert.equal(voices.final[1], 'Eu nunca me engano.')
    assert.equal(s.stage, 'quiet')
    assert.ok(normal(s) && !s.flash && !s.off.length)
    assert.equal(chapter(s), 6)
    assert.equal(targetId(s), 'washer')
    assert.equal(shown(s, 'jacket'), false)
    for (const id of ['washer', 'line', 'sink', 'steps', 'bulb']) {
      complete(s, actions(s, id))
      assert.ok(normal(s))
    }
    assert.equal(targetId(s), 'highLamp')
  }
})
test('O caderno indica alvos existentes e as pistas apontam para mídias locais', () => {
  for (const key of phases.slice(0, -2)) {
    const s = fresh()
    go(s, key)
    for (const t of checklist(s)) {
      const f = house.focus.find((f) => f.id === t.id)
      if (t.id !== 'visitor') assert.ok(f, key + ': ' + t.id)
      assert.ok(t.goal && t.tip && t.detail, key)
      if (f) assert.ok(act(s, f).length, key)
    }
  }
  for (const item of Object.values(papers))
    if (item.image) assert.ok(existsSync('public/' + item.image), item.image)
})
test('Avançar uma fala não pula a cena e sair interrompe as transições pendentes', async () => {
  const time = new Timeline()
  let fraction = 0
  const fade = time.delay(1, (v) => {
    fraction = v
  })
  const short = time.delay(5, undefined, true)
  time.tick(0.25)
  time.skip()
  assert.equal(await short, true)
  assert.equal(fraction, 0.25)
  time.tick(0.75)
  assert.ok(await fade)
  assert.equal(fraction, 1)
  const interrupted = time.delay(12)
  time.cancel()
  assert.equal(await interrupted, false)
})
test('O telefonema é opcional, tem dois caminhos e deixa de estar disponível na volta da visita', () => {
  for (const option of [0, 1]) {
    const s = fresh()
    const frame = house.focus.find((f) => f.id === 'family')!
    const regular = act(s, frame)
    assert.ok(!regular.some((q) => q.kind === 'page'))
    go(s, 'files')
    complete(s, act(s, frame))
    assert.ok(s.pages.includes('frame'))
    complete(s, actions(s, 'index'))
    assert.equal(checklist(s)[1]?.id, 'phone')
    const seq = complete(s, actions(s, 'phone'), option)
    assert.equal(s.stage, 'tune')
    assert.equal(current(s).id, 'radio')
    assert.equal(s.motion.receiver, 0)
    assert.deepEqual(
      seq.flatMap((q) => (q.kind === 'line' && q.voice ? [q.voice] : [])),
      ['machine1', 'machine2', 'machine3', 'machine4'],
    )
    assert.equal(has(s, 'warned'), option === 0)
    assert.ok(s.pages.includes('returnCall') && checklist(s)[1].done)
    assert.ok(!actions(s, 'phone').some((q) => q.kind === 'puzzle'))
    go(s, 'declare')
    const lines = complete(s, actions(s, 'visitor'), option)
    assert.equal(
      lines.some((q) => q.kind === 'line' && q.text?.includes('aviso')),
      option === 0,
    )
    assert.deepEqual(act(s, frame), regular)
    assert.ok(!actions(s, 'phone').some((q) => q.kind === 'puzzle' || (q.kind === 'line' && q.voice)))
  }
})
test('As falas do roteiro têm som local e legenda em português', () => {
  for (const [key, [source, line]] of Object.entries(voices)) {
    assert.ok(source && line)
    assert.ok(existsSync('public/sound/' + key + '.mp3'), key)
  }
})
test('Cada abajur possui um circuito próprio salvo à parte da luz de teto', async () => {
  const { portableLamps } = await import('../src/world/plan')
  const { decodeSave } = await import('../src/simulation/save')
  const lamps = house.lights.filter((l) => l.bulb)
  assert.deepEqual(new Set(lamps.map((l) => l.bulb)), portableLamps)
  for (const { bulb, room } of lamps) {
    const s = fresh()
    const point = house.focus.find((o) => o.id === bulb)!
    const ceiling = house.focus.find(
      (o) => o.kind === 'switch' && o.room === room && o.id.startsWith('sw'),
    )!
    assert.equal(point.kind, 'switch')
    act(s, point)
    assert.deepEqual(s.off, [bulb])
    act(s, ceiling)
    assert.deepEqual(s.off, [bulb, room])
    const saved = decodeSave(JSON.stringify(s))!
    assert.deepEqual(saved.off, s.off)
    act(s, point)
    assert.deepEqual(s.off, [room])
    go(s, 'blackout')
    act(s, point)
    assert.deepEqual(s.off, [room])
    go(s, 'quiet')
    assert.deepEqual(s.off, [])
  }
})

test('A ampliação permanece na bancada se Henry interromper a leitura com a lupa', () => {
  const s = fresh()
  go(s, 'expose')
  const process = actions(s, 'develop')
  const cut = process.findIndex((q) => q.kind === 'puzzle' && q.key === 'loupe')
  assert.ok(cut > 0)
  assert.ok(process.slice(0, cut).some((q) => q.kind === 'puzzle' && q.key === 'lab'))
  complete(s, process.slice(0, cut))
  assert.equal(current(s).goal, 'Examinar a ampliação')
  assert.equal(shown(s, 'print'), true)
  assert.equal(s.pages.includes('print'), false)
  const resumed = actions(s, 'develop')
  assert.deepEqual(
    resumed.filter((q) => q.kind === 'puzzle').map((q) => q.key),
    ['loupe'],
  )
  complete(s, resumed)
  assert.equal(s.pages.includes('print'), true)
  assert.equal(s.stage, 'lookup')
  go(s, 'quiet')
  assert.equal(shown(s, 'print'), false)
})

test('O caderno acompanha uma rotina escolhida e respeita tarefas feitas fora de ordem', () => {
  const s = fresh()
  assert.equal(targetId(s), 'mail')
  follow(s, 'hamper')
  assert.equal(targetId(s), 'hamper')
  complete(s, actions(s, 'sink'))
  assert.equal(targetId(s), 'hamper')
  complete(s, actions(s, 'hamper'))
  assert.equal(targetId(s), 'washer')
  complete(s, actions(s, 'washer'))
  assert.equal(targetId(s), 'mail')
  follow(s, 'washer')
  assert.equal(targetId(s), 'mail')
  follow(s, 'bags')
  complete(s, actions(s, 'bags'))
  assert.equal(targetId(s), 'fridge')
  complete(s, actions(s, 'pantry'))
  assert.equal(targetId(s), 'fridge')
  complete(s, actions(s, 'fridge'))
  follow(s, 'mail')
  complete(s, actions(s, 'mail'))
  assert.equal(targetId(s), 'oldCamera')
  complete(s, actions(s, 'oldCamera'))
  assert.equal(targetId(s), 'clock')
  complete(s, actions(s, 'keepsake'))
  assert.equal(targetId(s), 'sash')
  complete(s, actions(s, 'sash'))
  assert.equal(s.stage, 'cook')
  assert.equal(targetId(s), 'stove')
})

test('Uma ligação opcional pode ser acompanhada sem tomar o lugar da missão principal', () => {
  const s = fresh()
  go(s, 'tune')
  s.pages.push('file')
  follow(s, 'phone')
  assert.equal(targetId(s), 'phone')
  assert.equal(checklist(s)[0].id, 'radio')
  complete(s, actions(s, 'phone'))
  assert.equal(s.stage, 'tune')
  assert.equal(targetId(s), 'radio')
  go(s, 'supplies')
  follow(s, 'steps')
  assert.equal(targetId(s), 'steps')
  complete(s, actions(s, 'steps'))
  assert.equal(targetId(s), 'bulb')
  complete(s, actions(s, 'bulb'))
  assert.equal(targetId(s), 'highLamp')
  assert.equal(s.tracked, undefined)
})
