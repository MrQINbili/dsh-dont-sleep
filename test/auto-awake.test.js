import assert from 'node:assert/strict'
import test from 'node:test'

import { createAutoAwake } from '../lib/auto-awake.js'

function fakePower({ supported = true } = {}) {
  const power = {
    backend: 'test',
    supported: () => supported,
    holds: [],
    releases: 0,
    active: false,
    error: null,
    lastMode: null,
    hold(options = {}) {
      this.holds.push(options.allowDisplaySleep === true)
      this.lastMode = options.allowDisplaySleep === true
      if (supported) this.active = true
    },
    release() {
      this.releases += 1
      this.active = false
      this.lastMode = null
    },
    dispose() {
      this.release()
    },
  }
  return power
}

function fakeStore(initial = { enabled: false, allowDisplaySleep: false }) {
  const store = {
    state: { ...initial },
    writes: [],
    read() {
      return { ...store.state }
    },
    write(next) {
      store.writes.push({ ...next })
      store.state = { ...next }
      return Promise.resolve()
    },
  }
  return store
}

function harness({ initial, supported = true, testMaxMs } = {}) {
  const state = { status: 'idle' }
  const agents = { list: () => [{ status: state.status }, { status: 'idle' }] }
  const power = fakePower({ supported })
  const store = fakeStore(initial)
  const controller = createAutoAwake({
    agents,
    power,
    store,
    platform: supported ? 'darwin' : 'freebsd',
    log: () => {},
    testMaxMs,
  })
  return { state, agents, power, store, controller }
}

test('starts disabled and only releases the assertion', () => {
  const { power, controller } = harness()

  assert.equal(power.holds.length, 0)
  assert.equal(controller.getStatus().enabled, false)
  assert.equal(controller.getStatus().allowDisplaySleep, false)
  assert.equal(controller.getStatus().reason, 'disabled')
})

test('enabling while a session runs holds the assertion and persists both settings', async () => {
  const { state, power, store, controller } = harness()
  state.status = 'running'

  const status = await controller.setEnabled(true)

  assert.equal(status.enabled, true)
  assert.equal(status.allowDisplaySleep, false)
  assert.equal(status.keepingAwake, true)
  assert.equal(status.reason, 'keeping-awake')
  assert.equal(status.runningSessions, 1)
  assert.deepEqual(power.holds, [false])
  assert.deepEqual(store.writes, [{ enabled: true, allowDisplaySleep: false }])
})

test('the assertion is released when the last running session becomes idle', async () => {
  const { state, power, controller } = harness({
    initial: { enabled: true, allowDisplaySleep: false },
  })
  state.status = 'running'
  controller.refresh()

  state.status = 'idle'
  const status = controller.refresh()

  assert.equal(status.enabled, true)
  assert.equal(status.keepingAwake, false)
  assert.equal(status.reason, 'idle')
  assert.equal(power.active, false)
})

test('disabling releases immediately', async () => {
  const { state, power, store, controller } = harness({
    initial: { enabled: true, allowDisplaySleep: false },
  })
  state.status = 'running'
  controller.refresh()
  assert.equal(power.active, true)

  const status = await controller.setEnabled(false)

  assert.equal(status.enabled, false)
  assert.equal(status.reason, 'disabled')
  assert.equal(power.active, false)
  assert.deepEqual(store.writes, [{ enabled: false, allowDisplaySleep: false }])
})

test('restores a persisted enabled choice', () => {
  const { power, controller } = harness({
    initial: { enabled: true, allowDisplaySleep: false },
  })
  const status = controller.getStatus()

  assert.equal(status.enabled, true)
  assert.equal(power.active, false) // no running session in this fixture
  assert.equal(status.reason, 'idle')
})

test('allowDisplaySleep is persisted and passed to the power layer', async () => {
  const { state, power, store, controller } = harness({
    initial: { enabled: true, allowDisplaySleep: false },
  })
  state.status = 'running'
  controller.refresh()

  const status = await controller.setAllowDisplaySleep(true)

  assert.equal(status.allowDisplaySleep, true)
  assert.equal(power.lastMode, true)
  assert.deepEqual(store.writes, [{ enabled: true, allowDisplaySleep: true }])
})

test('update can change both settings in one write', async () => {
  const { state, power, store, controller } = harness()
  state.status = 'running'

  const status = await controller.update({ enabled: true, allowDisplaySleep: true })

  assert.equal(status.enabled, true)
  assert.equal(status.allowDisplaySleep, true)
  assert.equal(power.lastMode, true)
  assert.equal(store.writes.length, 1)
  assert.deepEqual(store.writes[0], { enabled: true, allowDisplaySleep: true })
})

test('test mode holds an assertion without a running session and can be stopped', async () => {
  const { power, controller } = harness()

  const started = await controller.startTest(60_000)

  assert.equal(started.testing, true)
  assert.equal(started.keepingAwake, true)
  assert.equal(started.runningSessions, 0)
  assert.equal(started.reason, 'testing')
  assert.ok(started.testRemainingMs > 11 * 60 * 1000)
  assert.equal(typeof started.testStartedAt, 'number')
  assert.ok(started.testElapsedMs < 1_000)
  assert.equal(power.active, true)
  assert.deepEqual(power.holds, [false])

  const stopped = await controller.stopTest()

  assert.equal(stopped.testing, false)
  assert.equal(stopped.testRemainingMs, 0)
  assert.equal(stopped.keepingAwake, false)
  assert.equal(power.active, false)
})

test('test mode auto-stops at the hard cap and reports why', async () => {
  const { controller, power } = harness({ testMaxMs: 20 })

  await controller.startTest()
  assert.equal(power.active, true)

  await new Promise((resolve) => setTimeout(resolve, 50))
  const status = controller.getStatus()

  assert.equal(status.testing, false)
  assert.equal(status.testAutoStopped, true)
  assert.equal(status.keepingAwake, false)
  assert.equal(power.active, false)
})

test('test mode works even when the switch itself is off', async () => {
  const { controller, power } = harness()

  const started = await controller.startTest(60_000)

  assert.equal(started.enabled, false)
  assert.equal(started.testing, true)
  assert.equal(started.keepingAwake, true)
  assert.equal(power.active, true)

  await controller.stopTest()
})

test('reports unsupported platforms without spawning anything', async () => {
  const { state, power, controller } = harness({ supported: false })
  state.status = 'running'

  const status = await controller.setEnabled(true)

  assert.equal(status.supported, false)
  assert.equal(status.reason, 'unsupported')
  assert.equal(status.keepingAwake, false)
  assert.equal(power.holds.length, 0)
})

test('a failed persistence write keeps the switch usable and reports the problem', async () => {
  const { store, controller } = harness()
  store.write = () => Promise.reject(new Error('disk full'))

  const status = await controller.setEnabled(true)

  assert.equal(status.enabled, true)
  assert.match(status.lastError, /could not save the settings/)
})

test('a power-layer error is exposed in the status', async () => {
  const { power, controller } = harness()
  power.error = 'caffeinate exited (1)'

  assert.equal(controller.getStatus().lastError, 'caffeinate exited (1)')
})
