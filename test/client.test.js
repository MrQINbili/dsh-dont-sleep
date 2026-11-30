import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import vm from 'node:vm'

const CLIENT_SOURCE = readFileSync(new URL('../client.js', import.meta.url), 'utf8')

function loadFactory() {
  let definition
  const sandbox = {
    window: {
      __ModuleLoader__: {
        load(value) {
          definition = value
        },
      },
    },
    console,
    fetch: () => new Promise(() => {}),
    AbortController: class {
      abort() {}
    },
    setTimeout: () => 0,
    clearTimeout: () => {},
  }
  vm.runInNewContext(CLIENT_SOURCE, sandbox, { filename: 'client.js' })
  assert.ok(definition, 'client.js must register a loader definition')
  return definition
}

function fakeReact() {
  return {
    createElement: () => null,
    useState: () => [null, () => {}],
    useEffect: () => {},
  }
}

test('registers the expected module id and factory', () => {
  const definition = loadFactory()

  assert.equal(definition.id, 'dsh-dont-sleep')
  assert.equal(typeof definition.factory, 'function')
})

test('the client half registers the dock switch and both locale dictionaries', () => {
  const definition = loadFactory()
  const plugin = definition.factory((name) => {
    if (name === 'react') return fakeReact()
    if (name === 'react-dom') return { createPortal: (node) => node }
    throw new Error(`unexpected require: ${name}`)
  })

  const dictionaries = {}
  const registrations = []
  const injections = []
  const ctx = {
    effect(callback) {
      callback()
    },
    locale: {
      register(namespace, locale, dictionary) {
        assert.equal(namespace, 'dont-sleep')
        dictionaries[locale] = dictionary
        return () => {}
      },
      bind(namespace) {
        assert.equal(namespace, 'dont-sleep')
        return (key) => dictionaries.zh?.[key] ?? key
      },
      subscribe() {
        return () => {}
      },
    },
    slots: {
      inject(slot, callback) {
        injections.push(slot)
        callback()
      },
      register(options, component) {
        registrations.push({ options, component })
        return () => {}
      },
    },
  }

  assert.equal(plugin.inject.join(','), 'slots,locale')
  plugin.apply(ctx)

  assert.equal(injections.join(','), 'conversation.composer.dock')
  assert.equal(registrations.length, 1)
  assert.equal(registrations[0].options.name, 'conversation.composer.dock')
  assert.equal(registrations[0].options.id, 'dont-sleep')
  assert.equal(registrations[0].options.order, 99)
  assert.equal(typeof registrations[0].component, 'function')
  assert.deepEqual(
    Object.keys(dictionaries).sort(),
    ['de', 'en', 'es', 'fr', 'ja', 'ko', 'pt', 'ru', 'zh', 'zh-TW'].sort(),
  )
  assert.equal(dictionaries.zh.button, '防休眠')
  assert.equal(dictionaries.en.button, 'Auto-awake')
  assert.equal(dictionaries.zh['settings.displayLabel'], '屏幕可以休眠')
  assert.equal(dictionaries.en['settings.displayLabel'], 'Allow display sleep')
  assert.match(dictionaries.zh['tip.keeping'], /\{count\}/)
})


test('the dock control renders without a client-side exception', () => {
  const definition = loadFactory()
  let component
  const dictionaries = {}
  const react = {
    createElement: () => null,
    Fragment: {},
    useState: (initial) => [initial, () => {}],
    useRef: (initial) => ({ current: initial }),
    useEffect: (callback) => callback(),
  }
  const plugin = definition.factory((name) => {
    if (name === 'react') return react
    if (name === 'react-dom') return { createPortal: (node) => node }
    throw new Error(`unexpected require: ${name}`)
  })
  const ctx = {
    effect(callback) {
      callback()
    },
    locale: {
      register(namespace, locale, dictionary) {
        dictionaries[locale] = dictionary
        return () => {}
      },
      bind() {
        return (key) => dictionaries.zh?.[key] ?? key
      },
      subscribe() {
        return () => {}
      },
    },
    slots: {
      inject(slot, callback) {
        callback()
      },
      register(options, value) {
        component = value
        return () => {}
      },
    },
  }

  plugin.apply(ctx)
  assert.equal(typeof component, 'function')
  assert.doesNotThrow(() => component())
})


test('every locale has the same complete UI key set', () => {
  const definition = loadFactory()
  const plugin = definition.factory((name) => {
    if (name === 'react') return fakeReact()
    if (name === 'react-dom') return { createPortal: (node) => node }
    throw new Error(`unexpected require: ${name}`)
  })
  const dictionaries = {}
  const ctx = {
    effect(callback) {
      callback()
    },
    locale: {
      register(namespace, locale, dictionary) {
        dictionaries[locale] = dictionary
        return () => {}
      },
      bind() {
        return (key) => dictionaries.zh?.[key] ?? key
      },
      subscribe() {
        return () => {}
      },
    },
    slots: {
      inject(slot, callback) {
        callback()
      },
      register() {
        return () => {}
      },
    },
  }

  plugin.apply(ctx)

  const baseKeys = Object.keys(dictionaries.zh).sort()
  for (const [locale, dictionary] of Object.entries(dictionaries)) {
    assert.deepEqual(Object.keys(dictionary).sort(), baseKeys, `${locale} keys`)
    for (const [key, value] of Object.entries(dictionary)) {
      assert.equal(typeof value, 'string', `${locale}.${key} must be a string`)
      assert.ok(value.length > 0, `${locale}.${key} must not be empty`)
    }
    assert.match(dictionary['tip.keeping'], /\{count\}/)
    assert.match(dictionary['tip.testing'], /\{elapsed\}/)
    assert.match(dictionary['tip.error'], /\{error\}/)
  }
})
