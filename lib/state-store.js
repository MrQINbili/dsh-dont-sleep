import { readFileSync } from 'node:fs'
import { mkdir, rename, unlink, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'

/**
 * Where the on/off and display-sleep preferences are kept. It is deliberately
 * outside the profile so installing, updating or removing the plugin never
 * rewrites profile files.
 *
 * @param {NodeJS.ProcessEnv} [env]
 * @returns {string}
 */
export function defaultStatePath(env = process.env) {
  const home = env.DSH_HOME || join(homedir(), '.dsh')
  return join(home, 'plugin-data', 'dsh-dont-sleep', 'state.json')
}

/**
 * A tiny synchronous-read / serialized-write JSON store.
 *
 * Old files written by 1.0.x contain only `{ enabled }`; `allowDisplaySleep`
 * defaults to false, which preserves "screen stays awake" behavior.
 *
 * @param {string} filePath
 */
export function createStateStore(filePath) {
  let queue = Promise.resolve()
  let sequence = 0

  return {
    filePath,

    /** @returns {{ enabled: boolean, allowDisplaySleep: boolean }} */
    read() {
      try {
        const parsed = JSON.parse(readFileSync(filePath, 'utf8'))
        return {
          enabled: parsed?.enabled === true,
          allowDisplaySleep: parsed?.allowDisplaySleep === true,
        }
      } catch {
        // Missing, unreadable or malformed state means "off": never surprise
        // the user by keeping the computer awake after a bad edit.
        return { enabled: false, allowDisplaySleep: false }
      }
    },

    /**
     * @param {{ enabled: boolean, allowDisplaySleep: boolean }} state
     * @returns {Promise<void>}
     */
    write(state) {
      const content = `${JSON.stringify(
        {
          enabled: state.enabled === true,
          allowDisplaySleep: state.allowDisplaySleep === true,
        },
        null,
        2,
      )}\n`
      const temporary = `${filePath}.${process.pid}.${++sequence}.tmp`
      const task = queue.then(async () => {
        await mkdir(dirname(filePath), { recursive: true })
        await writeFile(temporary, content, { encoding: 'utf8', mode: 0o600 })
        await rename(temporary, filePath)
      })
      // Keep the queue usable after a failed write, while still returning the
      // failure to this caller.
      queue = task.catch(() => {
        unlink(temporary).catch(() => {})
      })
      return task
    },
  }
}
