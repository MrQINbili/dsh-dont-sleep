import { spawn } from 'node:child_process'

const ES_CONTINUOUS = 0x80000000
const ES_SYSTEM_REQUIRED = 0x00000001
const ES_DISPLAY_REQUIRED = 0x00000002

/**
 * Hold a native "do not sleep" assertion for the lifetime of a child process.
 *
 * - macOS: `caffeinate` (display + idle system sleep; `-s` on AC, `-u` active).
 * - Windows: a long-running PowerShell thread calling SetThreadExecutionState.
 * - Linux: `systemd-inhibit --mode=block sleep infinity`.
 *
 * `allowDisplaySleep` is a user preference: when true, the display may sleep
 * while the computer stays awake. The child is restarted if the mode changes.
 *
 * @param {{
 *   platform?: string,
 *   pid?: number,
 *   spawn?: typeof import('node:child_process').spawn,
 *   env?: NodeJS.ProcessEnv,
 *   log?: (message: string, error?: unknown) => void,
 * }} [options]
 */
export function createPowerKeeper(options = {}) {
  const platform = options.platform ?? process.platform
  const pid = options.pid ?? process.pid
  const spawnProcess = options.spawn ?? spawn
  const env = options.env ?? process.env
  const log = options.log ?? (() => {})

  const backend = createBackend(platform, pid, env)
  let child = null
  let mode = null
  let lastError = null
  let fatal = false
  let disposed = false

  function hold({ allowDisplaySleep = false } = {}) {
    if (disposed || fatal) return
    if (backend === null) {
      lastError = 'unsupported-platform'
      return
    }

    const nextMode = allowDisplaySleep === true
    if (child !== null) {
      if (mode === nextMode) return
      release()
    }

    let spec
    try {
      spec = backend.command(nextMode)
    } catch (error) {
      lastError = describe(error)
      fatal = true
      log('could not prepare the sleep assertion', error)
      return
    }

    let processHandle
    try {
      processHandle = spawnProcess(spec.command, spec.args, spec.options ?? { stdio: 'ignore' })
    } catch (error) {
      lastError = describe(error)
      fatal = true
      log(`could not start ${backend.name}`, error)
      return
    }

    child = processHandle
    mode = nextMode
    lastError = null

    processHandle.once('error', (error) => {
      if (child !== processHandle) return
      child = null
      mode = null
      lastError = describe(error)
      if (error?.code === 'ENOENT' || error?.code === 'EACCES') fatal = true
      log(`${backend.name} failed`, error)
    })

    processHandle.once('exit', (code, signal) => {
      if (child !== processHandle) return
      child = null
      mode = null
      if (!fatal) lastError = `${backend.name} exited (${signal ?? code ?? 'unknown'})`
      log(`${backend.name} exited (${signal ?? code ?? 'unknown'})`)
    })
  }

  function release() {
    const processHandle = child
    child = null
    mode = null
    lastError = null
    if (processHandle) {
      try {
        processHandle.kill('SIGTERM')
      } catch (error) {
        log('could not stop the sleep assertion', error)
      }
    }
  }

  function dispose() {
    disposed = true
    release()
  }

  return {
    backend: backend?.name ?? 'unsupported',
    supported: () => backend !== null,
    hold,
    release,
    dispose,
    get active() {
      return child !== null
    },
    get allowDisplaySleep() {
      return mode
    },
    get error() {
      return lastError
    },
  }
}

function createBackend(platform, pid, env) {
  if (platform === 'darwin') {
    return {
      name: 'caffeinate',
      command(allowDisplaySleep) {
        return {
          command: '/usr/bin/caffeinate',
          args: [
            ...(allowDisplaySleep ? [] : ['-d']),
            '-i',
            '-s',
            '-u',
            '-w',
            String(pid),
          ],
        }
      },
    }
  }

  if (platform === 'win32') {
    return {
      name: 'windows-execution-state',
      command(allowDisplaySleep) {
        return {
          command: env.SystemRoot
            ? `${env.SystemRoot}\\System32\\WindowsPowerShell\\v1.0\\powershell.exe`
            : 'powershell.exe',
          args: [
            '-NoProfile',
            '-NonInteractive',
            '-ExecutionPolicy',
            'Bypass',
            '-EncodedCommand',
            encodePowerShell(windowsScript(allowDisplaySleep)),
          ],
          options: { stdio: 'ignore', windowsHide: true },
        }
      },
    }
  }

  if (platform === 'linux') {
    return {
      name: 'systemd-inhibit',
      command(allowDisplaySleep) {
        return {
          command: 'systemd-inhibit',
          args: [
            `--what=${allowDisplaySleep ? 'sleep' : 'idle:sleep'}`,
            '--who=DeepSeek Harness',
            '--why=DSH session running',
            '--mode=block',
            'sleep',
            'infinity',
          ],
        }
      },
    }
  }

  return null
}

function windowsScript(allowDisplaySleep) {
  const flags = allowDisplaySleep
    ? `${ES_CONTINUOUS} -bor ${ES_SYSTEM_REQUIRED}`
    : `${ES_CONTINUOUS} -bor ${ES_SYSTEM_REQUIRED} -bor ${ES_DISPLAY_REQUIRED}`

  return `
$ErrorActionPreference = 'Stop'
$signature = @'
using System;
using System.Runtime.InteropServices;
public static class DshDontSleep {
  [DllImport("kernel32.dll")]
  public static extern uint SetThreadExecutionState(uint esFlags);
}
'@
Add-Type -TypeDefinition $signature
[uint32]$flags = ${flags}
[DshDontSleep]::SetThreadExecutionState($flags) | Out-Null
try {
  while ($true) { Start-Sleep -Seconds 60 }
} finally {
  [DshDontSleep]::SetThreadExecutionState([uint32]${ES_CONTINUOUS}) | Out-Null
}
`.trim()
}

function encodePowerShell(script) {
  return Buffer.from(script, 'utf16le').toString('base64')
}

function describe(error) {
  if (error instanceof Error) return error.message || error.name
  return String(error)
}
