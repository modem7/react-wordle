import buttonStyles from '../button.module.css'
import styles from './MigrationIntro.module.css'

import { ArrowRightOnRectangleIcon } from '@heroicons/react/24/outline'
import classnames from 'classnames'

import {
  MIGRATE_BUTTON_TEXT,
  MIGRATE_DESCRIPTION_TEXT,
} from '../../constants/strings'

type Props = {
  handleMigrateStatsButton: () => void
}

export const MigrationIntro = ({ handleMigrateStatsButton }: Props) => {
  return (
    <div className={styles.intro}>
      <div className={styles.text}>{MIGRATE_DESCRIPTION_TEXT}</div>
      <button
        type="button"
        className={classnames(buttonStyles.button, buttonStyles.block)}
        onClick={handleMigrateStatsButton}
      >
        <ArrowRightOnRectangleIcon
          strokeWidth={2}
          className={buttonStyles.icon}
        />
        {MIGRATE_BUTTON_TEXT}
      </button>
    </div>
  )
}
