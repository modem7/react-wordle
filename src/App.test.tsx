import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import App from './App'
import { GAME_TITLE } from './constants/strings'
import { AlertProvider } from './context/AlertContext'
import { solution, solutionIndex } from './lib/words'

const mockColorScheme = (prefersDark: boolean) => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query) => ({
      matches: prefersDark,
      media: query,
      onchange: null,
      addListener: vi.fn(), // deprecated
      removeListener: vi.fn(), // deprecated
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  })
}

const renderApp = () =>
  render(
    <AlertProvider>
      <App />
    </AlertProvider>
  )

const letters = (container: HTMLElement) =>
  Array.from(
    container.querySelectorAll('.letter-container'),
    (cell) => cell.textContent
  ).join('')

const saveTodaysGame = (guesses: string[]) =>
  localStorage.setItem('gameState', JSON.stringify({ guesses, solution }))

beforeEach(() => {
  localStorage.clear()
  document.documentElement.className = ''
  mockColorScheme(false)
})

test('renders App component', () => {
  renderApp()

  expect(screen.getByText(GAME_TITLE)).toBeInTheDocument()
})

test('a saved dark theme wins over a light system preference', () => {
  localStorage.setItem('theme', 'dark')
  renderApp()

  expect(document.documentElement).toHaveClass('dark')
})

test('a saved light theme wins over a dark system preference', () => {
  mockColorScheme(true)
  localStorage.setItem('theme', 'light')
  renderApp()

  expect(document.documentElement).not.toHaveClass('dark')
})

test('a new visitor gets the dark theme', () => {
  renderApp()

  expect(document.documentElement).toHaveClass('dark')
})

test('the header icons are named buttons', () => {
  renderApp()

  for (const name of ['How to play', 'Statistics', 'Settings']) {
    expect(screen.getByRole('button', { name })).toBeInTheDocument()
  }
})

test('closing a modal opened by mouse leaves no header button focused', async () => {
  const user = userEvent.setup()
  renderApp()

  const opener = screen.getByRole('button', { name: 'Statistics' })
  await user.click(opener)
  await screen.findByRole('dialog')
  await user.keyboard('{Escape}')
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  // focus is restored after the dialog has gone
  await new Promise((resolve) => setTimeout(resolve, 50))

  expect(document.activeElement).toBe(document.body)
})

test('closing a modal opened by keyboard returns focus to its button', async () => {
  const user = userEvent.setup()
  renderApp()

  const opener = screen.getByRole('button', { name: 'Statistics' })
  opener.focus()
  fireEvent.click(opener, { detail: 0 })
  await screen.findByRole('dialog')
  await user.keyboard('{Escape}')
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())

  await waitFor(() => expect(document.activeElement).toBe(opener))
})

test('the settings toggles are switches', async () => {
  const user = userEvent.setup()
  // a saved game keeps the welcome modal away
  saveTodaysGame([])
  renderApp()

  await user.click(screen.getByRole('button', { name: 'Settings' }))
  const darkMode = await screen.findByRole('switch', { name: /Dark Mode/ })
  expect(darkMode).toHaveAttribute('aria-checked', 'true')
  await user.click(darkMode)

  expect(darkMode).toHaveAttribute('aria-checked', 'false')
  expect(localStorage.getItem('theme')).toBe('light')
})

test('the modal close button is named', async () => {
  const user = userEvent.setup()
  saveTodaysGame([])
  renderApp()

  await user.click(screen.getByRole('button', { name: 'Statistics' }))
  await user.click(await screen.findByRole('button', { name: 'Close' }))

  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
})

test('a saved game for today is restored', () => {
  saveTodaysGame([solution])
  const { container } = renderApp()

  expect(letters(container)).toBe(solution)
  expect(
    screen.getByRole('button', { name: `${solution[0]} correct` })
  ).toBeInTheDocument()
  expect(JSON.parse(localStorage.getItem('gameState')!)).toEqual({
    guesses: [solution],
    solution,
  })
})

test('a saved hard mode is enforced', async () => {
  // the saved guess has the first four letters in place, and the typed word
  // does not start with today's first letter, whatever the day
  const filler = 'QXZJVK'.split('').find((l) => !solution.includes(l))!
  const word = ['FUZZY', 'CIVIC'].find((w) => w[0] !== solution[0])!
  localStorage.setItem('gameMode', 'hard')
  saveTodaysGame([solution.slice(0, 4) + filler])
  renderApp()

  word.split('').forEach((key) => fireEvent.keyUp(window, { key }))
  fireEvent.keyUp(window, { code: 'Enter' })

  expect(
    await screen.findByText(`Must use ${solution[0]} in position 1`)
  ).toBeVisible()
})

test('the title and share text default to Reactle', async () => {
  vi.stubEnv('REACT_APP_GAME_NAME', '')
  vi.resetModules()
  const { GAME_TITLE } = await import('./constants/strings')
  const { shareStatus } = await import('./lib/share')
  const writeText = vi.fn(() => Promise.resolve())
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText },
  })

  shareStatus(
    'CRANE',
    ['CRANE'],
    false,
    false,
    false,
    () => {},
    () => {}
  )

  expect(GAME_TITLE).toBe('Reactle')
  expect(writeText).toHaveBeenCalledWith(
    `Reactle ${solutionIndex} 1/6\n\n🟥🟥🟥🟥🟥`
  )
  vi.unstubAllEnvs()
})
