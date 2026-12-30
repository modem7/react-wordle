import styles from './Grid.module.css'

import classnames from 'classnames'

import { REVEAL_TIME_MS } from '../../constants/settings'
import { CharStatus } from '../../lib/statuses'

type Props = {
  value?: string
  status?: CharStatus
  isRevealing?: boolean
  isCompleted?: boolean
  position?: number
}

// Split-flap layers over the tile. The letter is drawn by CSS from data-char,
// so the tile's text is unchanged.
const Flaps = ({ value, position }: { value?: string; position: number }) => {
  const start = position * REVEAL_TIME_MS
  const flap = (className: string, delayMs?: number) => (
    <span
      aria-hidden="true"
      className={className}
      data-char={value}
      style={
        delayMs === undefined ? undefined : { animationDelay: `${delayMs}ms` }
      }
    />
  )

  return (
    <>
      {flap(classnames(styles.flap, styles.bottom, styles.old))}
      {flap(classnames(styles.flap, styles.top))}
      {flap(
        classnames(styles.flap, styles.top, styles.old, styles.fold),
        start
      )}
      {flap(
        classnames(styles.flap, styles.bottom, styles.unfold),
        start + REVEAL_TIME_MS / 2
      )}
    </>
  )
}

export const Cell = ({
  value,
  status,
  isRevealing,
  isCompleted,
  position = 0,
}: Props) => {
  const isFilled = value && !isCompleted
  const shouldReveal = isRevealing && isCompleted
  const animationDelay = `${position * REVEAL_TIME_MS}ms`
  const label = value ? (status ? `${value}, ${status}` : value) : 'empty'
  const classes = classnames(styles.tile, status && styles[status], {
    [styles.filled]: isFilled,
    [styles.reveal]: shouldReveal,
  })

  return (
    <div
      className={classes}
      style={{ animationDelay }}
      role="img"
      aria-label={label}
    >
      {/* the tests find letters by this class */}
      <div className={classnames('letter-container', styles.letter)}>
        {value}
      </div>
      {shouldReveal && <Flaps value={value} position={position} />}
    </div>
  )
}
