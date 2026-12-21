import { afterEach, beforeEach, expect, test, vi } from 'vitest'

// The default Convex runtime can omit `Atomics`, which `@discordjs/rest` reads
// while loading. Every function module must still load; see ./atomics.ts.
const modules = import.meta.glob(['./*.ts', '!./*.test.ts', '!./convex.config.ts'])

const atomics = globalThis.Atomics

// Each case must evaluate the SDK again, not reuse a copy loaded through the shim.
beforeEach(() => {
  vi.resetModules()
})

afterEach(() => {
  globalThis.Atomics = atomics
})

test.each(Object.keys(modules))('%s loads without Atomics', async (path) => {
  Reflect.deleteProperty(globalThis, 'Atomics')

  await expect(modules[path]?.()).resolves.toBeDefined()
})
