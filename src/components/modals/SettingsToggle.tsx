import styles from './SettingsToggle.module.css'

import classnames from 'classnames'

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
  return (
    <>
      <div className={styles.row}>
        <div className={styles.text}>
          <p className={styles.name}>{settingName}</p>
          {description && <p className={styles.description}>{description}</p>}
        </div>
        <div
          className={classnames(styles.track, flag && styles.on)}
          onClick={() => handleFlag(!flag)}
        >
          <div className={styles.knob} />
        </div>
      </div>
    </>
  )
}
