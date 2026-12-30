import styles from './Keyboard.module.css'

import classnames from 'classnames'
import { ReactNode } from 'react'

import { REVEAL_TIME_MS } from '../../constants/settings'
import { blurOnPointer } from '../../lib/focus'
import { CharStatus } from '../../lib/statuses'
import { solution } from '../../lib/words'

type Props = {
  children?: ReactNode
  value: string
  wide?: boolean
  status?: CharStatus
  onClick: (value: string) => void
  isRevealing?: boolean
}

export const Key = ({
  children,
  status,
  wide,
  value,
  onClick,
  isRevealing,
}: Props) => {
  const keyDelayMs = REVEAL_TIME_MS * solution.length
  const classes = classnames(
    styles.key,
    wide && styles.wide,
    status && styles[status],
    isRevealing && styles.revealing
  )

  const style = {
    transitionDelay: isRevealing ? `${keyDelayMs}ms` : 'unset',
  }

  const handleClick: React.MouseEventHandler<HTMLButtonElement> = (event) => {
    onClick(value)
    blurOnPointer(event)
  }

  // a press dragged off the key never clicks, so would leave it focused
  const handleMouseLeave: React.MouseEventHandler<HTMLButtonElement> = (
    event
  ) => {
    if (event.buttons > 0) {
      event.currentTarget.blur()
    }
  }

  return (
    <button
      type="button"
      style={style}
      aria-label={`${value}${status ? ' ' + status : ''}`}
      className={classes}
      onClick={handleClick}
      onMouseLeave={handleMouseLeave}
    >
      {children || value}
    </button>
  )
}
