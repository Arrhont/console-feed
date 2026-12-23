import {
  HookedConsole,
  Callback,
  Storage,
  Methods as ConsoleMethods,
  Message,
} from '../definitions/Console'
import Methods from '../definitions/Methods'

import Parse from './parse'
import { Encode } from '../Transform'

/**
 * Forwards calls to selected console methods and preserves their native behavior.
 *
 * @param console Console to intercept.
 * @param callback Receives the forwarded message and the original parsed payload.
 * @param encode Serialize messages for transport. Defaults to true.
 * @param limit Maximum number of entries to serialize per object or array.
 * @param methods Methods to intercept. Omit for the default set or pass [] for none.
 * @returns The same console with the original methods saved for Unhook.
 *
 * @example
 * ```ts
 * const hooked = Hook(console, onMessage, false, undefined, ['warn'])
 * Unhook(hooked)
 * ```
 */
export default function Hook(
  console: Console,
  callback: Callback,
  encode = true,
  limit?: number,
  methods?: readonly (keyof Console | ConsoleMethods)[]
) {
  const TargetConsole = console as HookedConsole
  const Storage: Storage = {
    pointers: {},
    src: {
      npm: 'https://npmjs.com/package/console-feed',
      github: 'https://github.com/samdenty/console-feed',
    },
  }

  // Override console methods
  for (const method of methods ?? Methods) {
    if (Object.prototype.hasOwnProperty.call(Storage.pointers, method)) continue

    const NativeMethod = TargetConsole[method]

    // Override
    TargetConsole[method] = function () {
      // Pass back to native method
      NativeMethod.apply(this, arguments)

      // Parse arguments and send to transport
      const args = [].slice.call(arguments)

      // setTimeout to prevent lag
      setTimeout(() => {
        const parsed = Parse(method as ConsoleMethods, args)
        if (parsed) {
          let encoded: Message = parsed as Message
          if (encode) {
            encoded = Encode(parsed, limit) as Message
          }
          callback(encoded, parsed)
        }
      })
    }

    // Store native methods
    Storage.pointers[method] = NativeMethod
  }

  TargetConsole.feed = Storage

  return TargetConsole
}
