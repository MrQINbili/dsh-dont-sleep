import assert from 'node:assert/strict'
import test from 'node:test'

import { buildDiagnostics, buildLogText } from '../lib/diagnostics.js'

function status(overrides = {}) {
  return {
    supported: true,
    platform: 'darwin',
    backend: 'caffeinate',
    enabled: true,
    allowDisplaySleep: false,
    keepingAwake: true,
    runningSessions: 1,
    reason: 'keeping-awake',
    lastError: null,
    ...overrides,
  }
}

const store = { filePath: '/tmp/dont-sleep/state.json' }
const logBuffer = { size: () => 1, toText: () => '2026-11-30T00:00:00.000Z [info] started' }

test('reports healthy platform, backend, assertion, state and route checks', () => {
  const result = buildDiagnostics({ status: status(), store, logBuffer, version: '1.0.0' })

  assert.equal(result.version, '1.0.0')
  assert.equal(result.stateFile, store.filePath)
  assert.deepEqual(
    result.checks.map((check) => [check.id, check.status]),
    [
      ['platform', 'ok'],
      ['backend', 'ok'],
      ['assertion', 'ok'],
      ['state', 'ok'],
      ['route', 'ok'],
    ],
  )
})

test('marks the assertion as idle when no session is running', () => {
  const result = buildDiagnostics({
    status: status({ runningSessions: 0, keepingAwake: false, reason: 'idle' }),
    store,
    logBuffer,
    version: '1.0.0',
  })
  assert.equal(result.checks.find((check) => check.id === 'assertion').status, 'idle')
})

test('fails the assertion check when it should be held but is not', () => {
  const result = buildDiagnostics({
    status: status({ keepingAwake: false, reason: 'error', lastError: 'spawn failed' }),
    store,
    logBuffer,
    version: '1.0.0',
  })
  const assertion = result.checks.find((check) => check.id === 'assertion')
  assert.equal(assertion.status, 'fail')
  assert.match(assertion.detail, /spawn failed/)
})

test('reports the assertion as healthy while test mode is holding it', () => {
  const result = buildDiagnostics({
    status: status({
      enabled: false,
      testing: true,
      runningSessions: 0,
      keepingAwake: true,
      reason: 'testing',
    }),
    store,
    logBuffer,
    version: '1.0.0',
  })
  const assertion = result.checks.find((check) => check.id === 'assertion')
  assert.equal(assertion.status, 'ok')
  assert.match(assertion.detail, /test hold/)
  assert.equal(result.testing, true)
})

test('renders a downloadable log with diagnostics and entries', () => {
  const diagnostics = buildDiagnostics({ status: status(), store, logBuffer, version: '1.0.0' })
  const text = buildLogText({ diagnostics, logBuffer })

  assert.match(text, /DSH Don't Sleep diagnostic log/)
  assert.match(text, /version: 1.0.0/)
  assert.match(text, /stateFile: \/tmp\/dont-sleep\/state.json/)
  assert.match(text, /--- log ---/)
  assert.match(text, /started/)
})
