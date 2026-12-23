import type { Opts } from 'linkifyjs'

/**
 * Preserves console-feed's link styling and target defaults across renderers.
 * Spread caller options last to let them override these defaults.
 *
 * @example
 * ```ts
 * const options = { ...linkifyOptions, target: '_self' }
 * ```
 */
export const linkifyOptions: Opts = {
  className: 'linkified',
  target: { url: '_blank' },
}
