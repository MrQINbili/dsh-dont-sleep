import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'

import { createStateStore } from '../lib/state-store.js'

function temporaryDirectory(t) {
  const directory = mkdtempSync(join(tmpdir(), 'wpa-state-'))
  t.after(() => rmSync(directory, { recursive: true, force: true }))
  return directory
}

test('missing state reads as off with the display kept awake', (t) => {
  const store = createStateStore(join(temporaryDirectory(t), 'nested', 'state.json'))
  assert.deepEqual(store.read(), { enabled: false, allowDisplaySleep: false })
})

test('writes and reads both settings, creating the directory', async (t) => {
  const directory = temporaryDirectory(t)
  const file = join(directory, 'nested', 'state.json')
  const store = createStateStore(file)

  await store.write({ enabled: true, allowDisplaySleep: true })

  assert.deepEqual(store.read(), { enabled: true, allowDisplaySleep: true })
  assert.match(readFileSync(file, 'utf8'), /"allowDisplaySleep": true/)
})

test('an old state file without allowDisplaySleep keeps the display awake', (t) => {
  const directory = temporaryDirectory(t)
  const file = join(directory, 'state.json')
  writeFileSync(file, '{"enabled":true}')
  const store = createStateStore(file)

  assert.deepEqual(store.read(), { enabled: true, allowDisplaySleep: false })
})

test('malformed state falls back to off', (t) => {
  const directory = temporaryDirectory(t)
  const file = join(directory, 'state.json')
  writeFileSync(file, '{not json')
  const store = createStateStore(file)

  assert.deepEqual(store.read(), { enabled: false, allowDisplaySleep: false })
})

test('serialized writes keep the last value', async (t) => {
  const store = createStateStore(join(temporaryDirectory(t), 'state.json'))

  await Promise.all([
    store.write({ enabled: true, allowDisplaySleep: false }),
    store.write({ enabled: false, allowDisplaySleep: true }),
    store.write({ enabled: true, allowDisplaySleep: true }),
  ])

  assert.deepEqual(store.read(), { enabled: true, allowDisplaySleep: true })
})
