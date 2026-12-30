import buttonStyles from '../button.module.css'
import styles from './Panel.module.css'

import { ArrowDownOnSquareIcon } from '@heroicons/react/24/outline'
import { useState } from 'react'

import { decrypt } from '../../lib/encryption'
import {
  saveGameStateToLocalStorage,
  saveStatsToLocalStorage,
} from '../../lib/localStorage'
import { MigrationStats } from '../modals/MigrateStatsModal'

export const ImmigratePanel = () => {
  const [isSaveButtonEnabled, setIsSaveButtonEnabled] = useState(false)

  const [isCodeInvalid, setIsCodeInvalid] = useState(false)

  const handleImmigrationCodeChange = (
    event: React.ChangeEvent<HTMLTextAreaElement>
  ) => {
    setIsSaveButtonEnabled(false)
    setIsCodeInvalid(false)

    try {
      const migrationStats = JSON.parse(
        decrypt(event.target.value) ?? ''
      ) as MigrationStats
      if (
        !migrationStats ||
        (!migrationStats.gameState && !migrationStats.statistics)
      ) {
        setIsCodeInvalid(true)
        return
      }

      setIsSaveButtonEnabled(true)
    } catch (error) {
      setIsCodeInvalid(true)
    }
  }

  const handleSaveButton = () => {
    const textarea = document.getElementById(
      'immigration-code'
    ) as HTMLInputElement
    if (
      textarea &&
      window.confirm(
        'Are you sure you want to override the statistics on this device? This action is not reversable.'
      )
    ) {
      var migrationStats = JSON.parse(
        decrypt(textarea.value) ?? ''
      ) as MigrationStats
      if (!migrationStats) return

      if (migrationStats.gameState) {
        saveGameStateToLocalStorage(true, migrationStats.gameState)
      }

      if (migrationStats.statistics) {
        saveStatsToLocalStorage(migrationStats.statistics)
      }

      alert('The site will now reload.')

      window.location.reload()
    }
  }

  return (
    <div className={styles.panel}>
      <label htmlFor="immigration-code" className={styles.label}>
        Paste your migration code:
      </label>
      <textarea
        onChange={handleImmigrationCodeChange}
        aria-invalid={isCodeInvalid}
        id="immigration-code"
        rows={8}
        className={styles.code}
      ></textarea>
      <button
        disabled={!isSaveButtonEnabled}
        onClick={handleSaveButton}
        type="button"
        className={buttonStyles.button}
      >
        {isSaveButtonEnabled && (
          <ArrowDownOnSquareIcon
            strokeWidth={2}
            className={buttonStyles.icon}
          />
        )}
        Save
      </button>
    </div>
  )
}
