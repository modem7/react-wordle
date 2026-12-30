import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import App from './App'
import {
  COPY_FAILURE_TEXT,
  CORRECT_WORD_MESSAGE,
  DISCOURAGE_INAPP_BROWSER_TEXT,
  GAME_TITLE,
} from './constants/strings'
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

test('tiles say their state', () => {
  saveTodaysGame([solution])
  renderApp()

  expect(
    screen.getAllByRole('img', { name: `${solution[0]}, correct` }).length
  ).toBeGreaterThan(0)
  expect(screen.getAllByRole('img', { name: 'empty' }).length).toBeGreaterThan(
    0
  )
})

test('a typed tile is named by its letter', () => {
  saveTodaysGame([])
  renderApp()

  fireEvent.keyUp(window, { key: 'q' })

  expect(screen.getByRole('img', { name: 'Q' })).toBeInTheDocument()
})

test('enter on a focused button does not submit', async () => {
  saveTodaysGame([])
  renderApp()

  fireEvent.keyUp(window, { key: 'a' })
  fireEvent.keyUp(window, { key: 'b' })
  fireEvent.keyUp(screen.getByRole('button', { name: 'Q' }), { code: 'Enter' })

  // the alert is shown on a timer, so wait for it
  await expect(
    screen.findByText('Not enough letters', {}, { timeout: 100 })
  ).rejects.toThrow()
})

test('a keyboard click keeps focus', () => {
  saveTodaysGame([])
  renderApp()

  const key = screen.getByRole('button', { name: 'Q' })
  key.focus()
  fireEvent.click(key, { detail: 0 })

  expect(document.activeElement).toBe(key)
})

test('only a row revealed now clacks', () => {
  saveTodaysGame([solution])
  const { container } = renderApp()

  expect(container.querySelector('[class*="clack"]')).toBeNull()
  expect(container.querySelector('[data-char]')).toBeNull()
})

test('a winning guess flaps each tile and clacks the row', () => {
  saveTodaysGame([])
  const { container } = renderApp()

  solution.split('').forEach((key) => fireEvent.keyUp(window, { key }))
  fireEvent.keyUp(window, { code: 'Enter' })

  expect(container.querySelector('[class*="clack"]')).not.toBeNull()
  expect(container.querySelectorAll('[data-char]').length).toBeGreaterThan(0)
  expect(letters(container)).toBe(solution)
})

const openTransferModal = async (
  user: ReturnType<typeof userEvent.setup>,
  press: (element: HTMLElement) => Promise<void>
) => {
  await press(screen.getByRole('button', { name: 'Statistics' }))
  await press(await screen.findByRole('button', { name: 'Transfer' }))
  await screen.findByText('Transfer your statistics')
  // both dialogs have finished their transitions
  await new Promise((resolve) => setTimeout(resolve, 500))
}

test('the transfer modal takes keyboard focus and gives it back', async () => {
  const user = userEvent.setup()
  saveTodaysGame([])
  renderApp()

  await openTransferModal(user, async (element) => {
    element.focus()
    await user.keyboard('{Enter}')
  })

  expect(screen.getByRole('dialog')).toContainElement(
    document.activeElement as HTMLElement
  )
  await user.keyboard('{Escape}')
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  await waitFor(() =>
    expect(document.activeElement).toBe(
      screen.getByRole('button', { name: 'Statistics' })
    )
  )
})

test('closing the transfer modal by mouse leaves focus on the page', async () => {
  const user = userEvent.setup()
  saveTodaysGame([])
  renderApp()

  await openTransferModal(user, (element) => user.click(element))
  await user.click(screen.getByRole('button', { name: 'Close' }))
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  await new Promise((resolve) => setTimeout(resolve, 50))

  expect(document.activeElement).toBe(document.body)
})

test('enter inside a modal does not submit', async () => {
  const user = userEvent.setup()
  saveTodaysGame([])
  renderApp()
  fireEvent.keyUp(window, { key: 'a' })

  await user.click(screen.getByRole('button', { name: 'Settings' }))
  const dialog = await screen.findByRole('dialog')
  fireEvent.keyUp(within(dialog).getByRole('heading'), { code: 'Enter' })

  await expect(
    screen.findByText('Not enough letters', {}, { timeout: 100 })
  ).rejects.toThrow()
})

test('enter from the page with a modal open does not submit', async () => {
  const user = userEvent.setup()
  saveTodaysGame([])
  renderApp()
  fireEvent.keyUp(window, { key: 'a' })

  await user.click(screen.getByRole('button', { name: 'Settings' }))
  await screen.findByRole('dialog')
  // focus can drop to the page, for example when a button disables itself
  fireEvent.keyUp(document.body, { code: 'Enter' })

  await expect(
    screen.findByText('Not enough letters', {}, { timeout: 100 })
  ).rejects.toThrow()
})

test('enter submits again once a modal has closed', async () => {
  const user = userEvent.setup()
  saveTodaysGame([])
  renderApp()

  await user.click(screen.getByRole('button', { name: 'Settings' }))
  await user.click(await screen.findByRole('button', { name: 'Close' }))
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  fireEvent.keyUp(document.body, { code: 'Enter' })

  expect(await screen.findByText('Not enough letters')).toBeInTheDocument()
})

test('a key under the board says what each tile colour means', () => {
  renderApp()

  const key = screen.getByRole('list', { name: 'Tile colours' })

  expect(
    within(key)
      .getAllByRole('listitem')
      .map((item) => item.textContent)
  ).toEqual(['Right spot', 'Wrong spot', 'Not in word'])
})

const openOldDevicePanel = async (writeText: () => Promise<void>) => {
  const user = userEvent.setup()
  // after setup(), which installs its own clipboard
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText },
  })
  saveTodaysGame([])
  renderApp()
  await openTransferModal(user, (element) => user.click(element))
  return user
}

test('copying the transfer code says so once it is on the clipboard', async () => {
  const user = await openOldDevicePanel(() => Promise.resolve())

  await user.click(screen.getByRole('button', { name: 'Copy' }))

  expect(await screen.findByRole('button', { name: 'Copied!' })).toBeDisabled()
})

test('a refused clipboard write is not reported as copied', async () => {
  const user = await openOldDevicePanel(() => Promise.reject(new Error('no')))

  await user.click(screen.getByRole('button', { name: 'Copy' }))

  expect(await screen.findByText(COPY_FAILURE_TEXT)).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Copy' })).toBeEnabled()
  expect(screen.queryByText('Copied!')).toBeNull()
})

test('the transfer text areas are named', async () => {
  const user = await openOldDevicePanel(() => Promise.resolve())

  expect(
    screen.getByRole('textbox', { name: 'Copy your migration code:' })
  ).toBeInTheDocument()
  await user.click(screen.getByRole('radio', { name: 'new device' }))
  expect(
    screen.getByRole('textbox', { name: 'Paste your migration code:' })
  ).toBeInTheDocument()
})

test('letters do not reach the board behind a modal', async () => {
  const user = userEvent.setup()
  saveTodaysGame([])
  const { container } = renderApp()
  fireEvent.keyUp(window, { key: 'a' })

  await user.click(screen.getByRole('button', { name: 'Settings' }))
  await screen.findByRole('dialog')
  fireEvent.keyUp(document.body, { key: 'q' })
  expect(letters(container)).toBe('A')
  fireEvent.keyUp(document.body, { code: 'Backspace' })
  expect(letters(container)).toBe('A')
})

test('a key press dragged off the key drops focus', () => {
  saveTodaysGame([])
  renderApp()
  const key = screen.getByRole('button', { name: 'Q' })

  // moving over a key with no button held is not a press
  key.focus()
  fireEvent.mouseLeave(key, { buttons: 0 })
  expect(document.activeElement).toBe(key)

  fireEvent.mouseLeave(key, { buttons: 1 })
  expect(document.activeElement).toBe(document.body)
})

test('a modal body focused by pointer is marked, to hide its ring', async () => {
  const user = userEvent.setup()
  saveTodaysGame([])
  renderApp()
  await user.click(screen.getByRole('button', { name: 'Settings' }))
  const dialog = await screen.findByRole('dialog')
  const body = dialog.querySelector<HTMLElement>('[class*="body"]')!

  await user.click(body)
  expect(document.activeElement).toBe(body)
  expect(body).toHaveAttribute('data-pointer')

  fireEvent.blur(body)
  expect(body).not.toHaveAttribute('data-pointer')

  // tapping something inside, then tabbing back to the body
  fireEvent.mouseDown(body.firstElementChild!)
  fireEvent.keyDown(body.firstElementChild!, { key: 'Tab' })
  expect(body).not.toHaveAttribute('data-pointer')
})

test('an ordinary browser gets no in-app warning', async () => {
  renderApp()

  await expect(
    screen.findByText(DISCOURAGE_INAPP_BROWSER_TEXT, {}, { timeout: 100 })
  ).rejects.toThrow()
})

test('a lost game is still lost after a reload', async () => {
  const miss = ['FUZZY', 'CIVIC'].find((w) => w !== solution)!
  saveTodaysGame(Array(6).fill(miss))
  const { container } = renderApp()

  expect(
    await screen.findByText(CORRECT_WORD_MESSAGE(solution))
  ).toBeInTheDocument()
  expect(letters(container)).toBe(miss.repeat(6))
  // the statistics open once the rows have been shown
  expect(
    await screen.findByRole('dialog', {}, { timeout: 4000 })
  ).toHaveTextContent('Statistics')
  fireEvent.keyUp(document.body, { key: 'a' })
  expect(letters(container)).toBe(miss.repeat(6))
})
