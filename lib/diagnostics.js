/**
 * Build the machine-readable self-check shown by the settings panel and the
 * downloadable log header. The values are local facts only.
 *
 * @param {{
 *   status: ReturnType<typeof import('./auto-awake.js').createAutoAwake> extends { getStatus(): infer S } ? S : never,
 *   store: { filePath: string },
 *   logBuffer: { size(): number },
 *   version: string,
 * }} options
 */
export function buildDiagnostics(options) {
  const { status, store, logBuffer, version } = options
  const checks = []

  checks.push({
    id: 'platform',
    status: status.supported ? 'ok' : 'fail',
    detail: `${status.platform} · ${status.backend}`,
  })

  checks.push({
    id: 'backend',
    status: status.supported ? 'ok' : 'fail',
    detail: status.backend,
  })

  if (status.testing) {
    checks.push({
      id: 'assertion',
      status: status.keepingAwake ? 'ok' : 'fail',
      detail: status.keepingAwake
        ? 'temporary test hold'
        : status.lastError || 'test assertion is not active',
    })
  } else if (!status.enabled) {
    checks.push({ id: 'assertion', status: 'idle', detail: 'switch is off' })
  } else if (status.runningSessions === 0) {
    checks.push({ id: 'assertion', status: 'idle', detail: 'no running sessions' })
  } else if (status.keepingAwake) {
    checks.push({
      id: 'assertion',
      status: 'ok',
      detail: `${status.runningSessions} running session(s)`,
    })
  } else {
    checks.push({
      id: 'assertion',
      status: 'fail',
      detail: status.lastError || 'assertion is not active',
    })
  }

  checks.push({
    id: 'state',
    status: 'ok',
    detail: store.filePath,
  })

  checks.push({
    id: 'route',
    status: 'ok',
    detail: 'authenticated same-origin fetch route',
  })

  return {
    generatedAt: new Date().toISOString(),
    version,
    platform: status.platform,
    backend: status.backend,
    supported: status.supported,
    enabled: status.enabled,
    allowDisplaySleep: status.allowDisplaySleep,
    keepingAwake: status.keepingAwake,
    testing: status.testing === true,
    testElapsedMs: status.testElapsedMs ?? 0,
    testRemainingMs: status.testRemainingMs ?? 0,
    testAutoStopped: status.testAutoStopped === true,
    runningSessions: status.runningSessions,
    reason: status.reason,
    lastError: status.lastError,
    stateFile: store.filePath,
    logEntries: logBuffer.size(),
    checks,
  }
}

/**
 * @param {{
 *   diagnostics: ReturnType<typeof buildDiagnostics>,
 *   logBuffer: { toText(): string },
 * }} options
 */
export function buildLogText(options) {
  const { diagnostics, logBuffer } = options
  const { checks, ...summary } = diagnostics
  const lines = [
    "DSH Don't Sleep diagnostic log",
    ...Object.entries(summary).map(([key, value]) => `${key}: ${format(value)}`),
    'checks:',
    ...checks.map((check) => `- ${check.id}: ${check.status} (${check.detail})`),
    '',
    '--- log ---',
    logBuffer.toText(),
    '',
  ]
  return lines.join('\n')
}

function format(value) {
  if (value === null || value === undefined) return ''
  if (Array.isArray(value)) return value.join(', ')
  return String(value)
}
