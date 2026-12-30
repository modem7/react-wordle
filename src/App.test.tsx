import { fireEvent, render, screen } from '@testing-library/react'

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

// a valid word that shares no letter with today's word
const unrelatedWords = () =>
  ['FUZZY', 'CIVIC', 'MAMMA', 'PUPPY', 'BOBBY', 'KIOSK', 'NINNY'].filter(
    (word) => !word.split('').some((letter) => solution.includes(letter))
  )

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
  const [word] = unrelatedWords()
  // the first guess reveals letters of the solution, the second ignores them
  const first = solution.split('').reverse().join('')
  localStorage.setItem('gameMode', 'hard')
  saveTodaysGame([first])
  renderApp()

  word.split('').forEach((key) => fireEvent.keyUp(window, { key }))
  fireEvent.keyUp(window, { code: 'Enter' })

  expect(
    await screen.findByText(/^(Must use|Guess must contain)/)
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
    false,
    () => {},
    () => {}
  )

  expect(GAME_TITLE).toBe('Reactle')
  expect(writeText).toHaveBeenCalledWith(
    `Reactle ${solutionIndex} 1/6\n\n🟩🟩🟩🟩🟩`
  )
  vi.unstubAllEnvs()
})
