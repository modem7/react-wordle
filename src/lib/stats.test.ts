import { loadStats } from './stats'

test('a new player starts with empty statistics', () => {
  localStorage.clear()

  expect(loadStats()).toEqual({
    winDistribution: [0, 0, 0, 0, 0, 0],
    gamesFailed: 0,
    currentStreak: 0,
    bestStreak: 0,
    totalGames: 0,
    successRate: 0,
  })
})
