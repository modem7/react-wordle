import styles from './Histogram.module.css'

import classNames from 'classnames'

type Props = {
  index: number
  size: number
  label: string
  isCurrentDayStatRow: boolean
}

export const Progress = ({
  index,
  size,
  label,
  isCurrentDayStatRow,
}: Props) => {
  const barClass = classNames(styles.bar, isCurrentDayStatRow && styles.today)
  return (
    <div className={styles.row}>
      <div className={styles.index}>{index + 1}</div>
      <div className={styles.track}>
        <div style={{ width: `${8 + size}%` }} className={barClass} />
      </div>
      <div className={styles.count}>{label}</div>
    </div>
  )
}
