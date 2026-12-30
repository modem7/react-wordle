// Pins the behaviour of the Create React App build so the toolchain upgrade
// cannot change it. Run with TZ=Europe/London. Uses only describe/test/expect
// and jsdom, so it also runs under Vitest with `globals: true`.
import { GAME_TITLE } from './constants/strings'
import { decrypt, encrypt } from './lib/encryption'
import {
  getStoredIsHighContrastMode,
  loadGameStateFromLocalStorage,
  loadStatsFromLocalStorage,
  saveGameStateToLocalStorage,
  saveStatsToLocalStorage,
  setStoredIsHighContrastMode,
} from './lib/localStorage'
import { shareStatus } from './lib/share'
import { addStatsForCompletedGame } from './lib/stats'
import { getSolution, solutionIndex } from './lib/words'

const gameState = { guesses: ['CRANE', 'PILOT'], solution: 'REBUS' }

const stats = () => ({
  winDistribution: [0, 1, 4, 3, 2, 1],
  gamesFailed: 2,
  currentStreak: 3,
  bestStreak: 7,
  totalGames: 13,
  successRate: 85,
})

const oldGameState = '{"guesses":["CRANE","PILOT"],"solution":"REBUS"}'
const oldStats =
  '{"winDistribution":[0,1,4,3,2,1],"gamesFailed":2,"currentStreak":3,"bestStreak":7,"totalGames":13,"successRate":85}'

describe('localStorage', () => {
  test('latest game is stored under gameState', () => {
    localStorage.clear()
    saveGameStateToLocalStorage(true, gameState)

    expect(localStorage.getItem('gameState')).toBe(oldGameState)
    expect(localStorage.getItem('archiveGameState')).toBe(null)
    expect(loadGameStateFromLocalStorage(true)).toEqual(gameState)
    expect(loadGameStateFromLocalStorage(false)).toBe(null)
  })

  test('archive game is stored under archiveGameState', () => {
    localStorage.clear()
    saveGameStateToLocalStorage(false, gameState)

    expect(localStorage.getItem('archiveGameState')).toBe(oldGameState)
    expect(localStorage.getItem('gameState')).toBe(null)
    expect(loadGameStateFromLocalStorage(false)).toEqual(gameState)
  })

  test('statistics are stored under gameStats', () => {
    localStorage.clear()
    expect(loadStatsFromLocalStorage()).toBe(null)
    saveStatsToLocalStorage(stats())

    expect(localStorage.getItem('gameStats')).toBe(oldStats)
    expect(loadStatsFromLocalStorage()).toEqual(stats())
  })

  test('high contrast is stored as highContrast=1 and removed when off', () => {
    localStorage.clear()
    expect(getStoredIsHighContrastMode()).toBe(false)

    setStoredIsHighContrastMode(true)
    expect(localStorage.getItem('highContrast')).toBe('1')
    expect(getStoredIsHighContrastMode()).toBe(true)

    setStoredIsHighContrastMode(false)
    expect(localStorage.getItem('highContrast')).toBe(null)
  })

  test('reads values written by the old build', () => {
    localStorage.clear()
    localStorage.setItem('gameState', oldGameState)
    localStorage.setItem('archiveGameState', oldGameState)
    localStorage.setItem('gameStats', oldStats)
    localStorage.setItem('highContrast', '1')

    expect(loadGameStateFromLocalStorage(true)).toEqual(gameState)
    expect(loadGameStateFromLocalStorage(false)).toEqual(gameState)
    expect(loadStatsFromLocalStorage()).toEqual(stats())
    expect(getStoredIsHighContrastMode()).toBe(true)
  })
})

// count is the number of guesses made before the winning one; 6 is a loss
describe('addStatsForCompletedGame', () => {
  test('win on guess 3', () => {
    localStorage.clear()
    const expected = {
      winDistribution: [0, 1, 5, 3, 2, 1],
      gamesFailed: 2,
      currentStreak: 4,
      bestStreak: 7,
      totalGames: 14,
      successRate: 86,
    }

    expect(addStatsForCompletedGame(stats(), 2)).toEqual(expected)
    expect(loadStatsFromLocalStorage()).toEqual(expected)
  })

  test('loss', () => {
    localStorage.clear()
    const expected = {
      winDistribution: [0, 1, 4, 3, 2, 1],
      gamesFailed: 3,
      currentStreak: 0,
      bestStreak: 7,
      totalGames: 14,
      successRate: 79,
    }

    expect(addStatsForCompletedGame(stats(), 6)).toEqual(expected)
    expect(loadStatsFromLocalStorage()).toEqual(expected)
  })

  test('streak restarts from 1 after a loss', () => {
    localStorage.clear()
    const lost = addStatsForCompletedGame(stats(), 6)

    expect(addStatsForCompletedGame(lost, 0)).toEqual({
      winDistribution: [1, 1, 4, 3, 2, 1],
      gamesFailed: 3,
      currentStreak: 1,
      bestStreak: 7,
      totalGames: 15,
      successRate: 80,
    })
  })
})

describe('shareStatus', () => {
  const share = (
    guesses: string[],
    { lost = false, hard = false, dark = false, highContrast = false } = {}
  ) => {
    const written: string[] = []
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: (text: string) => {
          written.push(text)
          return Promise.resolve()
        },
      },
    })
    shareStatus(
      'CRANE',
      guesses,
      lost,
      hard,
      dark,
      highContrast,
      () => {},
      () => {}
    )
    return written
  }

  const win = ['TOILS', 'NACRE', 'CRANE']
  // the title and puzzle number depend on the build settings and today's date
  const header = `${GAME_TITLE} ${solutionIndex}`
  const lightGrid = '⬜⬜⬜⬜⬜\n🟨🟨🟨🟨🟩\n🟩🟩🟩🟩🟩'

  test('normal', () => {
    expect(share(win)).toEqual([`${header} 3/6\n\n${lightGrid}`])
  })

  test('hard mode', () => {
    expect(share(win, { hard: true })).toEqual([
      `${header} 3/6*\n\n${lightGrid}`,
    ])
  })

  test('lost', () => {
    const guesses = ['TOILS', 'TOILS', 'TOILS', 'TOILS', 'TOILS', 'NACRE']

    expect(share(guesses, { lost: true })).toEqual([
      `${header} X/6\n\n⬜⬜⬜⬜⬜\n⬜⬜⬜⬜⬜\n⬜⬜⬜⬜⬜\n⬜⬜⬜⬜⬜\n⬜⬜⬜⬜⬜\n🟨🟨🟨🟨🟩`,
    ])
  })

  test('high contrast dark', () => {
    expect(share(win, { dark: true, highContrast: true })).toEqual([
      `${header} 3/6\n\n⬛⬛⬛⬛⬛\n🟦🟦🟦🟦🟧\n🟧🟧🟧🟧🟧`,
    ])
  })

  test('high contrast light', () => {
    expect(share(win, { highContrast: true })).toEqual([
      `${header} 3/6\n\n⬜⬜⬜⬜⬜\n🟦🟦🟦🟦🟧\n🟧🟧🟧🟧🟧`,
    ])
  })
})

describe('daily word', () => {
  // [year, month index, day, word, puzzle number]
  const days: [number, number, number, string, number][] = [
    [2022, 0, 1, 'WHICH', 0],
    [2022, 2, 28, 'MAKES', 86], // day after the clocks go forward
    [2022, 9, 31, 'TYPES', 303], // day after the clocks go back
    [2026, 11, 30, 'BARED', 1824],
  ]

  days.forEach(([year, month, day, word, index]) => {
    test(`${year}-${month + 1}-${day} is ${word}`, () => {
      const result = getSolution(new Date(year, month, day))

      expect(result.solution).toBe(word)
      expect(result.solutionIndex).toBe(index)
      expect(result.tomorrow).toBe(new Date(year, month, day + 1).valueOf())
    })
  })
})

describe('statistics transfer code', () => {
  const code =
    'P/adJGUSlg+QWc01MvC7BVMNRbCzILpXv4UbUyvl+w1AFdZr6XNYAiIAx71nBvb9QINJcGvUjfK30pg8WP2LBPpEhFwL9k8Gl3/JMb+8BoJwbraYuqFJTnxATYgVC2JDwV51RerUUuNdGEdaj5Lgjr1kExE0T50J0/cV1QqS/uhPHp0uYGi0OEO7Vva/Azsf4IfXEEUnLS1GyWbmeVOWVMMIxEoeTqvxWwULcnEa7dlTv1lHvXU+jv6+n7OLIYv6'

  test('a code from the old build decrypts', () => {
    expect(JSON.parse(decrypt(code) ?? '')).toEqual({
      statistics: stats(),
      gameState,
    })
  })

  test('the same data still produces the same code', () => {
    expect(encrypt(JSON.stringify({ statistics: stats(), gameState }))).toBe(
      code
    )
  })
})
