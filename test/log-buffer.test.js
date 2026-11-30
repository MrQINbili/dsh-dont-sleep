import assert from 'node:assert/strict'
import test from 'node:test'

import { createLogBuffer } from '../lib/log-buffer.js'

test('keeps a bounded newest-first window', () => {
  const log = createLogBuffer({ limit: 2 })
  log.add('info', 'one')
  log.add('error', 'two', new Error('boom'))
  log.add('warn', 'three')

  assert.equal(log.size(), 2)
  const entries = log.snapshot()
  assert.deepEqual(entries.map((entry) => entry.message), ['two', 'three'])
  assert.equal(entries[0].level, 'error')
})

test('renders a plain-text log with details', () => {
  const log = createLogBuffer()
  log.add('info', 'started on darwin')
  log.add('error', 'assertion failed', 'exited (1)')

  const text = log.toText()

  assert.match(text, /started on darwin/)
  assert.match(text, /\[error\] assertion failed/)
  assert.match(text, /exited \(1\)/)
})
