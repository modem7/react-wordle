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
  const classes = classnames(styles.tile, status && styles[status], {
    [styles.filled]: isFilled,
    [styles.reveal]: shouldReveal,
  })

  return (
    <div className={classes} style={{ animationDelay }}>
      {/* the tests find letters by this class */}
      <div className={classnames('letter-container', styles.letter)}>
        {value}
      </div>
    </div>
  )
}
