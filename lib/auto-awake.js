/**
 * The plugin's state machine: the on/off switch, the display-sleep preference,
 * and the count of live agents that are currently running.
 *
 * The computer is kept awake only when the switch is on and at least one
 * session is running. `allowDisplaySleep` lets the display follow the system
 * while the computer stays awake.
 *
 * @param {{
 *   agents: { list(): Array<{ status: 'idle' | 'running' }> },
 *   power: ReturnType<typeof import('./power.js').createPowerKeeper>,
 *   store: {
 *     read(): { enabled: boolean, allowDisplaySleep: boolean },
 *     write(state: { enabled: boolean, allowDisplaySleep: boolean }): Promise<void>,
 *   },
 *   log?: (message: string, error?: unknown) => void,
 *   platform?: string,
 * }} options
 */
export function createAutoAwake(options) {
  const { agents, power, store } = options
  const log = options.log ?? (() => {})
  const platform = options.platform ?? process.platform
  const testMaxMs =
    Number.isFinite(options.testMaxMs) && options.testMaxMs > 0
      ? Math.floor(options.testMaxMs)
      : 12 * 60 * 1000

  const initial = store.read()
  let enabled = initial.enabled === true
  let allowDisplaySleep = initial.allowDisplaySleep === true
  let running = 0
  let controllerError = null
  let testStartedAt = 0
  let testAutoStopped = false
  let testTimer = null

  function countRunning() {
    try {
      return agents.list().filter((agent) => agent.status === 'running').length
    } catch (error) {
      controllerError = describe(error)
      log('could not read live sessions', error)
      return 0
    }
  }

  function refresh() {
    running = countRunning()
    const testing = testStartedAt > 0
    if (((enabled && running > 0) || testing) && power.supported()) {
      power.hold({ allowDisplaySleep })
    } else {
      power.release()
    }
    return status()
  }

  function status() {
    const supported = power.supported()
    const keepingAwake = power.active
    const testing = testStartedAt > 0
    const now = Date.now()
    let reason

    if (!supported) {
      reason = 'unsupported'
    } else if (testing) {
      reason = keepingAwake ? 'testing' : 'error'
    } else if (!enabled) {
      reason = 'disabled'
    } else if (running === 0) {
      reason = 'idle'
    } else if (keepingAwake) {
      reason = 'keeping-awake'
    } else {
      reason = 'error'
    }

    return {
      enabled,
      allowDisplaySleep,
      supported,
      keepingAwake,
      testing,
      testStartedAt: testing ? testStartedAt : null,
      testElapsedMs: testing ? Math.max(0, now - testStartedAt) : 0,
      testRemainingMs: testing ? Math.max(0, testMaxMs - (now - testStartedAt)) : 0,
      testMaxMs,
      testAutoStopped,
      runningSessions: running,
      platform,
      backend: power.backend,
      reason,
      lastError: power.error ?? controllerError,
      updatedAt: Date.now(),
    }
  }

  async function save() {
    try {
      await store.write({ enabled, allowDisplaySleep })
      controllerError = null
    } catch (error) {
      controllerError = `could not save the settings: ${describe(error)}`
      log('could not save the settings', error)
    }
  }

  async function update(patch = {}) {
    let changed = false
    if (typeof patch.enabled === 'boolean' && patch.enabled !== enabled) {
      enabled = patch.enabled
      changed = true
    }
    if (
      typeof patch.allowDisplaySleep === 'boolean' &&
      patch.allowDisplaySleep !== allowDisplaySleep
    ) {
      allowDisplaySleep = patch.allowDisplaySleep
      changed = true
    }
    if (changed) {
      await save()
      log(`settings updated: enabled=${enabled}, allowDisplaySleep=${allowDisplaySleep}`)
    }
    return refresh()
  }

  function clearTestTimer() {
    if (testTimer !== null) {
      clearTimeout(testTimer)
      testTimer = null
    }
  }

  function startTest() {
    clearTestTimer()
    testStartedAt = Date.now()
    testAutoStopped = false
    testTimer = setTimeout(() => {
      testTimer = null
      testStartedAt = 0
      testAutoStopped = true
      log(`test auto-stopped after ${testMaxMs}ms to prevent screen burn-in`)
      refresh()
    }, testMaxMs)
    log(`test started; auto-stop after ${testMaxMs}ms`)
    return refresh()
  }

  function stopTest() {
    if (testStartedAt === 0) return refresh()
    clearTestTimer()
    testStartedAt = 0
    testAutoStopped = false
    log('test stopped by user')
    return refresh()
  }

  function dispose() {
    clearTestTimer()
    testStartedAt = 0
    testAutoStopped = false
    power.dispose()
  }

  refresh()

  return {
    getStatus: status,
    refresh,
    update,
    setEnabled: (next) => update({ enabled: next === true }),
    setAllowDisplaySleep: (next) => update({ allowDisplaySleep: next === true }),
    startTest,
    stopTest,
    dispose,
  }
}

function describe(error) {
  if (error instanceof Error) return error.message || error.name
  return String(error)
}
