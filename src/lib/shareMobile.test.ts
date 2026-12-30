import { shareStatus } from './share'

// share.ts and browser.ts read the user agent once, when first imported
const userAgent = vi.hoisted(() => {
  const agents = {
    safari:
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
  }
  Object.defineProperty(navigator, 'userAgent', {
    configurable: true,
    value: agents.safari,
  })
  return agents
})

const share = vi.fn(() => Promise.resolve())
const writeText = vi.fn(() => Promise.resolve())
const onCopied = vi.fn()
const onFailure = vi.fn()

const shareGame = () =>
  shareStatus('CRANE', ['CRANE'], false, false, false, onCopied, onFailure)

beforeEach(() => {
  vi.clearAllMocks()
  Object.defineProperties(navigator, {
    share: { configurable: true, value: share },
    canShare: { configurable: true, value: () => true },
    clipboard: { configurable: true, value: { writeText } },
  })
})

test('a phone shares through the share sheet, not the clipboard', () => {
  expect(navigator.userAgent).toBe(userAgent.safari)

  shareGame()

  expect(share).toHaveBeenCalledWith({
    text: expect.stringContaining('1/6\n\n🟥🟥🟥🟥🟥'),
  })
  expect(writeText).not.toHaveBeenCalled()
  expect(onCopied).not.toHaveBeenCalled()
})

test('a phone whose share sheet throws falls back to the clipboard', async () => {
  share.mockImplementationOnce(() => {
    throw new Error('no')
  })

  shareGame()

  expect(writeText).toHaveBeenCalled()
  await vi.waitFor(() => expect(onCopied).toHaveBeenCalled())
  expect(onFailure).not.toHaveBeenCalled()
})
