import { readFileSync } from 'node:fs'

import { createAutoAwake } from './lib/auto-awake.js'
import { buildDiagnostics, buildLogText } from './lib/diagnostics.js'
import { createLogBuffer } from './lib/log-buffer.js'
import { createPowerKeeper } from './lib/power.js'
import { createStateStore, defaultStatePath } from './lib/state-store.js'

const PACKAGE_ID = 'dsh-dont-sleep'
const ROUTE = '/api/dont-sleep'
const DIAGNOSTICS_ROUTE = `${ROUTE}/diagnostics`
const LOG_ROUTE = `${ROUTE}/logs`
const TEST_ROUTE = `${ROUTE}/test`
const MAX_BODY_BYTES = 4096

let VERSION = '0.0.0'
try {
  VERSION = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')).version
} catch {
  // A packaged copy without package.json still runs; the version is cosmetic.
}

/** The Host half needs the Agent registry: no agents means no sessions to watch. */
export const inject = ['agents']

/**
 * @param {import('@deepseek-ai/cordis').Context} ctx
 */
export function apply(ctx) {
  const logBuffer = createLogBuffer()
  const log = createLogger(ctx, logBuffer)
  const store = createStateStore(defaultStatePath())
  const power = createPowerKeeper({ log })
  const controller = createAutoAwake({
    agents: ctx.agents,
    power,
    store,
    log,
    platform: process.platform,
  })

  log(`plugin activated on ${process.platform}`)

  ctx.effect(() => {
    const disposers = [
      ctx.on('agent/status', () => controller.refresh()),
      ctx.on('agent/created', () => controller.refresh()),
      ctx.on('agent/disposed', () => controller.refresh()),
    ]
    // A plugin installed while a turn is already running has no earlier event
    // to replay, so establish the initial truth from the live registry.
    controller.refresh()
    return () => {
      for (const dispose of disposers) dispose()
    }
  }, 'dont-sleep: live session activity')

  ctx.effect(() => () => controller.dispose(), 'dont-sleep: power assertion')

  // Optional: a profile without the Web connection still gets the power
  // behavior; it simply has no browser control surface to talk to.
  ctx.inject(['connection'], (scope) => {
    try {
      scope.effect(
        () => {
          const routes = [
            {
              path: ROUTE,
              methods: ['GET', 'POST'],
              requestBody: 'buffered',
              fetch: (request) => handleStatus(request, controller, log),
            },
            {
              path: DIAGNOSTICS_ROUTE,
              methods: ['GET'],
              requestBody: 'buffered',
              fetch: () => handleDiagnostics(controller, store, logBuffer),
            },
            {
              path: LOG_ROUTE,
              methods: ['GET'],
              requestBody: 'buffered',
              fetch: () => handleLogs(controller, store, logBuffer),
            },
            {
              path: TEST_ROUTE,
              methods: ['POST'],
              requestBody: 'buffered',
              fetch: (request) => handleTest(request, controller, log),
            },
          ]
          const disposers = routes.map((route) => scope.connection.fetch.register(route))
          return () => {
            for (const dispose of disposers) {
              try {
                dispose()
              } catch {
                // Unloading is best-effort; the route table is going away anyway.
              }
            }
          }
        },
        `dont-sleep: ${ROUTE} routes`,
      )
    } catch (error) {
      // The power behavior is still useful without a browser control surface;
      // a route collision must not take the whole plugin down.
      log('could not register the browser control routes', error)
    }
  })
}

async function handleStatus(request, controller, log) {
  try {
    if (request.method === 'GET') {
      // Polling doubles as a cheap reconciliation point: if the assertion died
      // for an external reason, the next poll re-establishes or reports it.
      controller.refresh()
      return json(controller.getStatus())
    }

    if (request.method !== 'POST') {
      return new Response(null, { status: 405, headers: { allow: 'GET, POST' } })
    }

    const declaredLength = Number(request.headers.get('content-length') ?? 0)
    if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
      return json({ error: 'body-too-large' }, 413)
    }

    let body
    try {
      body = await request.json()
    } catch {
      return json({ error: 'invalid-json' }, 400)
    }

    if (body === null || typeof body !== 'object') {
      return json({ error: 'invalid-body' }, 400)
    }

    const patch = {}
    if (typeof body.enabled === 'boolean') patch.enabled = body.enabled
    if (typeof body.allowDisplaySleep === 'boolean') {
      patch.allowDisplaySleep = body.allowDisplaySleep
    }
    if (!('enabled' in patch) && !('allowDisplaySleep' in patch)) {
      return json({ error: 'invalid-body' }, 400)
    }

    return json(await controller.update(patch))
  } catch (error) {
    log('settings request failed', error)
    return json({ error: 'internal' }, 500)
  }
}

async function handleTest(request, controller, log) {
  try {
    if (request.method !== 'POST') {
      return new Response(null, { status: 405, headers: { allow: 'POST' } })
    }
    const declaredLength = Number(request.headers.get('content-length') ?? 0)
    if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
      return json({ error: 'body-too-large' }, 413)
    }
    let body
    try {
      body = await request.json()
    } catch {
      return json({ error: 'invalid-json' }, 400)
    }
    if (body === null || typeof body !== 'object') {
      return json({ error: 'invalid-body' }, 400)
    }
    if (body.action === 'stop') {
      return json(await controller.stopTest())
    }
    if (body.action !== 'start') {
      return json({ error: 'invalid-action' }, 400)
    }
    return json(await controller.startTest(body.durationMs))
  } catch (error) {
    log('test request failed', error)
    return json({ error: 'internal' }, 500)
  }
}

function handleDiagnostics(controller, store, logBuffer) {
  controller.refresh()
  return json(
    buildDiagnostics({
      status: controller.getStatus(),
      store,
      logBuffer,
      version: VERSION,
    }),
  )
}

function handleLogs(controller, store, logBuffer) {
  controller.refresh()
  const diagnostics = buildDiagnostics({
    status: controller.getStatus(),
    store,
    logBuffer,
    version: VERSION,
  })
  const text = buildLogText({ diagnostics, logBuffer })
  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  return new Response(text, {
    status: 200,
    headers: {
      'cache-control': 'no-store',
      'content-disposition': `attachment; filename="dont-sleep-logs-${stamp}.log"`,
      'content-type': 'text/plain; charset=utf-8',
    },
  })
}

function json(value, status = 200) {
  return new Response(JSON.stringify(value), {
    status,
    headers: {
      'cache-control': 'no-store',
      'content-type': 'application/json; charset=utf-8',
    },
  })
}

function createLogger(ctx, logBuffer) {
  let sink
  try {
    const candidate = ctx?.logger
    sink = typeof candidate === 'function' ? candidate(PACKAGE_ID) : candidate
  } catch {
    sink = undefined
  }

  return (message, error) => {
    const level = error === undefined ? 'info' : 'error'
    try {
      logBuffer.add(level, message, error)
    } catch {
      // Logging must never break the plugin.
    }
    try {
      const text = error === undefined ? message : `${message}: ${describe(error)}`
      if (level === 'error' && sink && typeof sink.warn === 'function') {
        sink.warn(`[${PACKAGE_ID}] ${text}`)
      } else if (sink && typeof sink.info === 'function') {
        sink.info(`[${PACKAGE_ID}] ${text}`)
      } else if (level === 'error') {
        console.warn(`[${PACKAGE_ID}] ${text}`)
      } else {
        console.info(`[${PACKAGE_ID}] ${text}`)
      }
    } catch {
      // Logging must never break the plugin.
    }
  }
}

function describe(error) {
  if (error instanceof Error) return error.message || error.name
  return String(error)
}
