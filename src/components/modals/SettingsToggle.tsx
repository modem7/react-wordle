import styles from './SettingsToggle.module.css'

import classnames from 'classnames'
import { useId } from 'react'

type Props = {
  settingName: string
  flag: boolean
  handleFlag: Function
  description?: string
}

export const SettingsToggle = ({
  settingName,
  flag,
  handleFlag,
  description,
}: Props) => {
  const descriptionId = useId()

  return (
    <>
      <div className={styles.row}>
        <div className={styles.text}>
          <p className={styles.name}>{settingName}</p>
          {description && (
            <p id={descriptionId} className={styles.description}>
              {description}
            </p>
          )}
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={flag}
          aria-label={settingName}
          aria-describedby={description ? descriptionId : undefined}
          className={classnames(styles.track, flag && styles.on)}
          onClick={() => handleFlag(!flag)}
        >
          <span className={styles.knob} />
        </button>
      </div>
    </>
  )
}
