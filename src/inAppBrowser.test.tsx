import { render, screen } from '@testing-library/react'

import App from './App'
import { DISCOURAGE_INAPP_BROWSER_TEXT } from './constants/strings'
import { AlertProvider } from './context/AlertContext'

// browser.ts reads the user agent once, when first imported
vi.hoisted(() => {
  Object.defineProperty(navigator, 'userAgent', {
    configurable: true,
    value:
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 300.0.0.0',
  })
})

test('an in-app browser is warned about', async () => {
  render(
    <AlertProvider>
      <App />
    </AlertProvider>
  )

  expect(
    await screen.findByText(DISCOURAGE_INAPP_BROWSER_TEXT)
  ).toBeInTheDocument()
})
