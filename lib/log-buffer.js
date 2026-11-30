/**
 * Bounded in-memory error log for the diagnostics panel. It deliberately keeps
 * only plugin-level messages: no session prompts, file contents or credentials.
 *
 * @param {{ limit?: number }} [options]
 */
export function createLogBuffer(options = {}) {
  const limit = Number.isFinite(options.limit) && options.limit > 0 ? Math.floor(options.limit) : 200
  const entries = []

  function add(level, message, detail) {
    if (message === undefined || message === null || message === '') return
    const entry = {
      time: new Date().toISOString(),
      level: level === 'error' || level === 'warn' ? level : 'info',
      message: String(message),
    }
    if (detail !== undefined) {
      const text = detailText(detail)
      if (text) entry.detail = text.length > 3000 ? `${text.slice(0, 3000)}…` : text
    }
    entries.push(entry)
    if (entries.length > limit) entries.splice(0, entries.length - limit)
  }

  return {
    add,
    size: () => entries.length,
    snapshot: () => entries.map((entry) => ({ ...entry })),
    toText() {
      if (entries.length === 0) return '(no log entries)'
      return entries
        .map((entry) => {
          const head = `${entry.time} [${entry.level}] ${entry.message}`
          return entry.detail ? `${head}\n  ${entry.detail.replace(/\n/g, '\n  ')}` : head
        })
        .join('\n')
    },
  }
}

function detailText(detail) {
  if (detail instanceof Error) return detail.stack || detail.message || detail.name
  if (typeof detail === 'string') return detail
  if (detail === null || typeof detail !== 'object') return String(detail)
  try {
    return JSON.stringify(detail)
  } catch {
    return String(detail)
  }
}
