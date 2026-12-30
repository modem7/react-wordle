import styles from './Navbar.module.css'

import {
  CalendarIcon,
  ChartBarIcon,
  Cog6ToothIcon,
  InformationCircleIcon,
} from '@heroicons/react/24/outline'

import { ENABLE_ARCHIVED_GAMES } from '../../constants/settings'
import {
  DATEPICKER_TITLE,
  GAME_TITLE,
  STATISTICS_TITLE,
} from '../../constants/strings'
import { blurOnPointer } from '../../lib/focus'

type Props = {
  setIsInfoModalOpen: (value: boolean) => void
  setIsStatsModalOpen: (value: boolean) => void
  setIsDatePickerModalOpen: (value: boolean) => void
  setIsSettingsModalOpen: (value: boolean) => void
}

export const Navbar = ({
  setIsInfoModalOpen,
  setIsStatsModalOpen,
  setIsDatePickerModalOpen,
  setIsSettingsModalOpen,
}: Props) => {
  const button = (
    label: string,
    Icon: typeof InformationCircleIcon,
    open: (value: boolean) => void
  ) => (
    <button
      type="button"
      aria-label={label}
      className={styles.button}
      onClick={(event) => {
        blurOnPointer(event)
        open(true)
      }}
    >
      <Icon strokeWidth={2} className={styles.icon} />
    </button>
  )

  return (
    <header className={styles.navbar}>
      <div className={styles.rules}>
        <p className={styles.title}>{GAME_TITLE}</p>
        <div className={styles.actions}>
          {button('How to play', InformationCircleIcon, setIsInfoModalOpen)}
          {ENABLE_ARCHIVED_GAMES &&
            button(DATEPICKER_TITLE, CalendarIcon, setIsDatePickerModalOpen)}
          {button(STATISTICS_TITLE, ChartBarIcon, setIsStatsModalOpen)}
          {button('Settings', Cog6ToothIcon, setIsSettingsModalOpen)}
        </div>
      </div>
    </header>
  )
}
