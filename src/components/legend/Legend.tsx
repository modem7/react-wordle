import styles from './Legend.module.css'

import {
  LEGEND_ABSENT_TEXT,
  LEGEND_CORRECT_TEXT,
  LEGEND_PRESENT_TEXT,
} from '../../constants/strings'

export const Legend = () => (
  <ul className={styles.legend} aria-label="Tile colours">
    <li className={styles.correct}>{LEGEND_CORRECT_TEXT}</li>
    <li className={styles.present}>{LEGEND_PRESENT_TEXT}</li>
    <li className={styles.absent}>{LEGEND_ABSENT_TEXT}</li>
  </ul>
)
