// @vitest-environment node
import { readFileSync } from 'node:fs'

import { injectHead } from './vite.config'

const template = readFileSync(new URL('./index.html', import.meta.url), 'utf8')

describe('injectHead', () => {
  test('uses the defaults and no analytics when nothing is set', () => {
    const html = injectHead(template, {})

    expect(html).toContain('<title>Reactle</title>')
    expect(html).toContain(
      '<meta name="description" content="A daily word puzzle" />'
    )
    expect(html).not.toContain('googletagmanager')
    expect(html).not.toContain('plausible')
    expect(html).not.toContain('__GAME')
    expect(html).not.toContain('undefined')
    expect(html).not.toMatch(/%[A-Z_]+%/)
  })

  test('adds both analytics tags when both are set', () => {
    const html = injectHead(template, {
      REACT_APP_GOOGLE_MEASUREMENT_ID: 'G-TEST123',
      REACT_APP_PLAUSIBLE_DOMAIN: 'example.test',
    })

    expect(html).toContain(
      'src="https://www.googletagmanager.com/gtag/js?id=G-TEST123"'
    )
    expect(html).toContain('gtag(\'config\', "G-TEST123")')
    expect(html).toContain(
      '<script defer data-domain="example.test" src="https://plausible.io/js/plausible.js"></script>'
    )
  })

  test('escapes the name and description', () => {
    const html = injectHead(template, {
      REACT_APP_GAME_NAME: '"<$& Name',
      REACT_APP_GAME_DESCRIPTION: '"<script>',
    })

    expect(html).toContain('<title>&quot;&lt;$&amp; Name</title>')
    expect(html).toContain('content="&quot;&lt;script&gt;"')
    expect(html).not.toContain('<script>')
  })
})
