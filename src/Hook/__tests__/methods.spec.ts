import { Hook, Unhook } from '../..'
import Methods from '../../definitions/Methods'

function makeConsole() {
  return { ...console, log: jest.fn(), warn: jest.fn(), trace: jest.fn() }
}

beforeEach(() => {
  jest.useFakeTimers()
})

afterEach(() => {
  jest.useRealTimers()
})

it('keeps the original set when methods are omitted', () => {
  const target = makeConsole()
  const hooked = Hook(target, jest.fn(), false)
  expect(Object.keys(hooked.feed.pointers)).toEqual(Methods)
  expect(Unhook(hooked)).toBe(true)
})

it('intercepts only warn and restores only the selected method', () => {
  const target = makeConsole()
  const { log, warn } = target
  const callback = jest.fn()
  const methods = ['warn'] as const
  const hooked = Hook(target, callback, false, undefined, methods)
  expect(target.log).toBe(log)
  target.log('ignored')
  target.warn('forwarded')
  jest.runAllTimers()
  expect(warn).toHaveBeenCalledWith('forwarded')
  expect(callback).toHaveBeenCalledTimes(1)
  expect(callback.mock.calls[0][0]).toMatchObject({
    method: 'warn',
    data: ['forwarded'],
  })

  const replacement = jest.fn()
  target.log = replacement
  expect(Unhook(hooked)).toBe(true)
  expect(target.warn).toBe(warn)
  expect(target.log).toBe(replacement)
  expect(hooked).not.toHaveProperty('feed')
})

it('intercepts nothing for an empty list', () => {
  const target = makeConsole()
  const callback = jest.fn()
  const hooked = Hook(target, callback, false, undefined, [])
  expect(Object.keys(hooked.feed.pointers)).toEqual([])
  target.warn('ignored')
  jest.runAllTimers()
  expect(callback).not.toHaveBeenCalled()
  expect(Unhook(hooked)).toBe(true)
})

it('wraps repeated console keys only once and keeps the original pointer', () => {
  const target = makeConsole()
  const { trace } = target
  const callback = jest.fn()
  const methods: (keyof Console)[] = ['trace', 'trace']
  const hooked = Hook(target, callback, false, undefined, methods)
  target.trace('once')
  jest.runAllTimers()
  expect(trace).toHaveBeenCalledTimes(1)
  expect(callback).toHaveBeenCalledTimes(1)
  expect(Unhook(hooked)).toBe(true)
  expect(target.trace).toBe(trace)
})
