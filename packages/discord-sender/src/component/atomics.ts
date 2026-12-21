// The default Convex runtime can omit `Atomics` (first seen December 2026). While
// loading, the Discord SDK's bundled util.inspect copies the properties of
// `globalThis.Atomics` and throws when it is missing. Components cannot use Node
// actions, so the SDK gets an empty namespace instead; nothing here uses Atomics.
// Import this module before `@discordjs/rest`.
if (!Reflect.has(globalThis, 'Atomics')) {
  Reflect.defineProperty(globalThis, 'Atomics', {
    configurable: true,
    value: Object.freeze({ __proto__: null }),
    writable: true,
  })
}
