import styles from './Grid.module.css'

import classnames from 'classnames'
import { useState } from 'react'

import { REVEAL_TIME_MS } from '../../constants/settings'
import { getGuessStatuses } from '../../lib/statuses'
import { unicodeSplit } from '../../lib/words'
import { Cell } from './Cell'

type Props = {
  solution: string
  guess: string
  isRevealing?: boolean
}

export const CompletedRow = ({ solution, guess, isRevealing }: Props) => {
  const statuses = getGuessStatuses(solution, guess)
  const splitGuess = unicodeSplit(guess)

  // true only for a row guessed now, so a reload replays nothing
  const [wasRevealed] = useState(() => isRevealing)
  const isClacking = wasRevealed && guess === solution

  return (
    <div
      className={classnames(styles.row, isClacking && styles.clack)}
      style={
        isClacking
          ? { animationDelay: `${splitGuess.length * REVEAL_TIME_MS}ms` }
          : undefined
      }
    >
      {splitGuess.map((letter, i) => (
        <Cell
          key={i}
          value={letter}
          status={statuses[i]}
          position={i}
          isRevealing={isRevealing}
          isCompleted
        />
      ))}
    </div>
  )
}
