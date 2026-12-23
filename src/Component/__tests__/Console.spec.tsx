import * as React from 'react'
import { shallow } from 'enzyme'

import Console from '..'
import formatMessage from '../devtools-parser'
import ErrorPanel from '../message-parsers/Error'

it('renders', () => {
  const result = shallow(
    <Console
      logs={[
        {
          method: 'log',
          id: 'id',
          data: ['my-log'],
        },
      ]}
    />
  )

  expect(result.html()).toContain('my-log')
})

it('formats messages', () => {
  const result = shallow(
    <Console
      logs={[
        {
          method: 'log',
          id: 'id',
          data: [
            '%ctest',
            'color: red',
            'foo',
            [2, '__console_feed_remaining__0'],
          ],
        },
      ]}
    />
  )

  const html = result.html()
  expect(html).toContain('<span style="color: red;">test</span>')
  expect(html).toContain('foo')
  expect(html).toContain('[<span style="color:rgb(28, 0, 207)">2</span>]')
})

it('various data types', () => {
  const result = shallow(
    <Console
      logs={[
        {
          method: 'log',
          id: 'id',
          data: [
            1,
            'test',
            { foo: 'bar' },
            [1, 2, 3, 4, 5],
            [],
            [{}],
            {},
            null,
          ],
        },
      ]}
    />
  )

  const html = result.html()
  expect(html).toContain('<span style="color:rgb(233,63,59)">test</span>')
  expect(html).toContain('<span style="color:rgb(136, 19, 145)">foo</span>:')
  expect(html).toContain(
    '<span style="color:rgb(233,63,59)">&quot;bar&quot;</span>'
  )
})

it('skips non-existent substitution', () => {
  const result = shallow(
    <Console
      logs={[
        {
          method: 'log',
          id: 'id',
          data: ['%u', 'foo'],
        },
      ]}
    />
  )

  const html = result.html()
  expect(html).toContain('%u')
  expect(html).toContain('foo')
})

it('displays object names', () => {
  const result = shallow(
    <Console
      logs={[
        {
          method: 'log',
          id: 'id',
          data: [new (class MyObject {})()],
        },
      ]}
    />
  )

  expect(result.html()).toContain(
    '<span style="font-style:italic">MyObject </span><span style="font-style:italic">{}</span>'
  )
})

it('linkify object', () => {
  const result = shallow(
    <Console
      logs={[
        {
          method: 'log',
          id: 'id',
          data: ['hello https://example.com'],
        },
      ]}
    />
  )

  const link = result.render().find('a')
  expect(link.attr('href')).toBe('https://example.com')
  expect(link.attr('class')).toBe('linkified')
  expect(link.attr('target')).toBe('_blank')
  expect(link.text()).toBe('https://example.com')
})

it('linkify object and pass options', () => {
  const result = shallow(
    <Console
      logs={[
        {
          method: 'log',
          id: 'id',
          data: ['hello https://example.com'],
        },
      ]}
      linkifyOptions={{
        attributes: (href, type) => (type === 'url' ? { rel: 'nofollow' } : {}),
      }}
    />
  )

  const link = result.render().find('a')
  expect(link.attr('href')).toBe('https://example.com')
  expect(link.attr('class')).toBe('linkified')
  expect(link.attr('target')).toBe('_blank')
  expect(link.text()).toBe('https://example.com')
  expect(link.attr('rel')).toBe('nofollow')
})

it('links formatted URLs and keeps email links in the current tab', () => {
  const container = document.createElement('div')
  container.innerHTML = formatMessage([
    '%s',
    'https://example.com user@example.com',
  ])
  const [url, email] = Array.from(container.querySelectorAll('a'))
  expect(url.target).toBe('_blank')
  expect(url.className).toBe('linkified')
  expect(email.getAttribute('href')).toBe('mailto:user@example.com')
  expect(email.hasAttribute('target')).toBe(false)
})

it('links URLs in error details', () => {
  const error = shallow(<ErrorPanel error={'Error\nhttps://example.com'} />)
  expect(error.render().find('a').attr('href')).toBe('https://example.com')
})

it('allows all types methods', () => {
  expect(() =>
    shallow(
      <Console
        logs={[
          { method: 'log', id: 'id', data: [] },
          { method: 'debug', id: 'id', data: [] },
          { method: 'info', id: 'id', data: [] },
          { method: 'warn', id: 'id', data: [] },
          { method: 'error', id: 'id', data: [] },
          { method: 'table', id: 'id', data: [] },
          { method: 'clear', id: 'id', data: [] },
          { method: 'time', id: 'id', data: [] },
          { method: 'timeEnd', id: 'id', data: [] },
          { method: 'count', id: 'id', data: [] },
          { method: 'assert', id: 'id', data: [] },
          { method: 'result', id: 'id', data: [] },
          { method: 'command', id: 'id', data: [] },
        ]}
      />
    )
  ).not.toThrow()
})

it('displays limited arrays correctly', () => {
  const result = shallow(
    <Console
      logs={[
        {
          method: 'log',
          id: 'id',
          data: [
            [
              ...Array.from(Array(100).keys()),
              '__console_feed_remaining__99899',
            ],
          ],
        },
      ]}
    />
  )

  expect(result.html()).toContain('(99999)')
  expect(result.html()).toContain('<span>…</span>]')
})

it('displays nested limited arrays correctly', () => {
  const result = shallow(
    <Console
      logs={[
        {
          method: 'log',
          id: 'id',
          data: [
            [
              [
                ...Array.from(Array(100).keys()),
                '__console_feed_remaining__99899',
              ],
              '__console_feed_remaining__0',
            ],
          ],
        },
      ]}
    />
  )

  expect(result.html()).toContain('<span>Array(99999)</span>')
})

it('renders DOM elements with the inspector', () => {
  const element = document.createElement('section')
  element.id = 'inspected-element'
  const result = shallow(
    <Console logs={[{ method: 'log', id: 'id', data: [element] }]} />
  )

  expect(result.html()).toContain('inspected-element')
})
