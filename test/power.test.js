import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import test from 'node:test'

import { createPowerKeeper } from '../lib/power.js'

class FakeChild extends EventEmitter {
  constructor() {
    super()
    this.kills = []
    this.exitCode = null
  }

  kill(signal) {
    this.kills.push(signal)
    this.exitCode = 0
    this.emit('exit', 0, signal)
    return true
  }
}

function harness(options = {}) {
  const children = []
  const keeper = createPowerKeeper({
    platform: options.platform ?? 'darwin',
    pid: 4242,
    env: options.env ?? {},
    log: () => {},
    spawn(command, args, spawnOptions) {
      if (options.throwOnSpawn) throw Object.assign(new Error('spawn failed'), { code: 'ENOENT' })
      const child = new FakeChild()
      child.command = command
      child.args = args
      child.spawnOptions = spawnOptions
      children.push(child)
      return child
    },
  })
  return { keeper, children }
}

test('macOS holds a caffeinate assertion tied to the host pid', () => {
  const { keeper, children } = harness()

  keeper.hold()

  assert.equal(keeper.active, true)
  assert.equal(keeper.backend, 'caffeinate')
  assert.equal(children.length, 1)
  assert.equal(children[0].command, '/usr/bin/caffeinate')
  assert.deepEqual(children[0].args, ['-d', '-i', '-s', '-u', '-w', '4242'])
  assert.equal(keeper.error, null)
})

test('macOS can allow the display to sleep while keeping the computer awake', () => {
  const { keeper, children } = harness()

  keeper.hold({ allowDisplaySleep: true })

  assert.deepEqual(children[0].args, ['-i', '-s', '-u', '-w', '4242'])
  assert.equal(keeper.allowDisplaySleep, true)
})

test('changing the display mode restarts the child', () => {
  const { keeper, children } = harness()

  keeper.hold({ allowDisplaySleep: false })
  keeper.hold({ allowDisplaySleep: true })

  assert.equal(children.length, 2)
  assert.deepEqual(children[0].kills, ['SIGTERM'])
  assert.deepEqual(children[1].args, ['-i', '-s', '-u', '-w', '4242'])
  assert.equal(keeper.active, true)
})

test('holding the same mode twice keeps one child', () => {
  const { keeper, children } = harness()

  keeper.hold()
  keeper.hold()

  assert.equal(children.length, 1)
})

test('release stops the child and clears the error', () => {
  const { keeper, children } = harness()

  keeper.hold()
  keeper.release()

  assert.equal(keeper.active, false)
  assert.deepEqual(children[0].kills, ['SIGTERM'])
  assert.equal(keeper.error, null)
})

test('an unexpected exit surfaces an error and allows a later retry', () => {
  const { keeper, children } = harness()

  keeper.hold()
  children[0].emit('exit', 1, null)

  assert.equal(keeper.active, false)
  assert.match(keeper.error, /exited/)

  keeper.hold()
  assert.equal(keeper.active, true)
  assert.equal(children.length, 2)
})

test('does nothing on an unsupported platform', () => {
  const { keeper, children } = harness({ platform: 'freebsd' })

  assert.equal(keeper.supported(), false)
  keeper.hold()

  assert.equal(children.length, 0)
  assert.equal(keeper.active, false)
  assert.equal(keeper.error, 'unsupported-platform')
})

test('a spawn failure is reported, not thrown', () => {
  const { keeper } = harness({ throwOnSpawn: true })

  assert.doesNotThrow(() => keeper.hold())
  assert.equal(keeper.active, false)
  assert.match(keeper.error, /spawn failed/)
})

test('dispose releases and refuses later holds', () => {
  const { keeper, children } = harness()

  keeper.hold()
  keeper.dispose()
  keeper.hold()

  assert.equal(keeper.active, false)
  assert.equal(children.length, 1)
  assert.deepEqual(children[0].kills, ['SIGTERM'])
})

test('Windows uses SetThreadExecutionState with display flags as configured', () => {
  const { keeper, children } = harness({ platform: 'win32', env: { SystemRoot: 'C:\\Windows' } })

  keeper.hold({ allowDisplaySleep: false })
  keeper.hold({ allowDisplaySleep: true })

  assert.equal(children.length, 2)
  assert.match(children[0].command, /WindowsPowerShell/)
  assert.equal(children[0].args[4], '-EncodedCommand')

  const prevented = Buffer.from(children[0].args[5], 'base64').toString('utf16le')
  const allowed = Buffer.from(children[1].args[5], 'base64').toString('utf16le')

  assert.match(prevented, /-bor 2/)
  assert.doesNotMatch(allowed, /-bor 2/)
  assert.match(prevented, /SetThreadExecutionState/)
})

test('Linux uses systemd-inhibit idle+sleep or sleep only', () => {
  const { keeper, children } = harness({ platform: 'linux' })

  keeper.hold({ allowDisplaySleep: false })
  keeper.hold({ allowDisplaySleep: true })

  assert.equal(children.length, 2)
  assert.equal(children[0].command, 'systemd-inhibit')
  assert.equal(children[0].args[0], '--what=idle:sleep')
  assert.equal(children[1].args[0], '--what=sleep')
})
