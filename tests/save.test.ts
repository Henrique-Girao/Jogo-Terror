import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { fresh, phases, go } from '../src/simulation/progress'
import { decodeSave, fileLimit, readOptions, defaultSettings } from '../src/simulation/save'

test('A leitura de uma versão anterior conserva o progresso sem exigir uma foto', () => {
  const s = fresh()
  s.stage = 'expose'
  s.pages.push('post', 'negative')
  s.flags.push('mail', 'camera')
  s.motion.icebox = 1
  const raw = { ...s, album: undefined, seen: undefined, visited: undefined }
  assert.deepEqual(decodeSave(JSON.stringify(raw)), s)
})
test('Uma retomada na cena de esconderijo volta a uma posição alcançável e zera o cronômetro', () => {
  const s = fresh()
  go(s, 'danger')
  s.areaTime = 11.9
  s.deaths = 2
  const restored = decodeSave(JSON.stringify(s))!
  assert.equal(restored.areaTime, 0)
  assert.equal(restored.motion.wardrobe, 1)
  assert.equal(restored.deaths, 2)
  assert.equal(restored.pose.at[1], 3.1)
})
test('A campanha pode ser serializada em cada etapa e uma queda interrompida volta ao patamar', () => {
  for (const stage of phases) {
    const s = fresh()
    go(s, stage)
    const copy = decodeSave(JSON.stringify(s))!
    assert.equal(copy.stage, stage === 'fall' ? 'height' : stage)
    if (stage !== 'danger' && stage !== 'fall') assert.deepEqual(copy, s)
  }
})
test('Um arquivo quebrado, desconhecido ou grande demais é recusado', () => {
  for (const text of [
    '',
    'null',
    'true',
    '{',
    '[]',
    '{}',
    '0'.repeat(fileLimit + 1),
    JSON.stringify({ ...fresh(), version: 2 }),
    JSON.stringify({ ...fresh(), stage: 'no' }),
    JSON.stringify({ ...fresh(), motion: [] }),
    JSON.stringify({ ...fresh(), flags: 'clock' }),
    JSON.stringify({ ...fresh(), pose: null }),
  ])
    assert.equal(decodeSave(text), null)
})
test('A cópia só contém chaves conhecidas, fotos locais e valores utilizáveis', () => {
  const s = fresh()
  const shot = { room: 'hall', tag: 'clock', stamp: '16:44' }
  const data = {
    ...s,
    off: ['hall', 'invented', null, 'hall', 5],
    pages: ['post', '<invalid>', 'post', 'other', 'constructor'],
    visited: ['kitchen', 'invented'],
    extra: 'unused',
    elapsed: -1,
    motion: { sash: 1, receiver: 1, icebox: 42, constructor: 1 },
    album: [
      null,
      1,
      { ...shot, image: 'https://example.invalid/shot' },
      { ...shot, image: 'data:image/jpeg;base64,/9j/AAAA"' },
    ],
    pose: { at: [30, 50, 30], yaw: 0, pitch: -20 },
  }
  const clean = decodeSave(JSON.stringify(data))!
  assert.deepEqual(clean.off, ['hall'])
  assert.deepEqual(clean.pages, ['post'])
  assert.deepEqual(clean.visited, ['kitchen'])
  assert.deepEqual(clean.pose, s.pose)
  assert.deepEqual(clean.album, [])
  assert.deepEqual(clean.motion, { sash: 1, receiver: 0 })
  assert.equal(clean.elapsed, 0)
  assert.equal(Object.hasOwn(clean, 'extra'), false)
})
test('Opções descartam valores fora das faixas da interface e mantêm a preferência de movimento', () => {
  assert.deepEqual(
    readOptions(
      { muted: true, size: 135, fov: -100, resolution: 1, bright: 2e99, hints: 1, extra: 'text' },
      true,
    ),
    { ...defaultSettings, muted: true, size: 135, motion: false },
  )
  assert.equal(readOptions({ motion: true }, true).motion, true)
  assert.equal(readOptions({ resolution: 40 }).resolution, 40)
  assert.deepEqual(readOptions(null), defaultSettings)
})

test('O caderno conserva apenas uma tarefa pendente do capítulo atual', () => {
  const s = fresh()
  const read = (tracked: unknown) => decodeSave(JSON.stringify({ ...s, tracked }))?.tracked
  assert.equal(read('sash'), 'sash')
  assert.equal(read('clock'), undefined)
  assert.equal(read('visitor'), undefined)
  assert.equal(read(['mail']), undefined)
  s.flags.push('sash')
  assert.equal(read('sash'), undefined)
})
