import buttonStyles from '../button.module.css'
import styles from './Panel.module.css'

import { Square2StackIcon } from '@heroicons/react/24/outline'
import { useState } from 'react'

import { COPY_FAILURE_TEXT } from '../../constants/strings'
import { useAlert } from '../../context/AlertContext'
import { copyTextToClipboard } from '../../lib/clipboard'
import { encrypt } from '../../lib/encryption'
import { loadGameStateFromLocalStorage } from '../../lib/localStorage'
import { loadStats } from '../../lib/stats'
import { MigrationStats } from '../modals/MigrateStatsModal'

export const EmigratePanel = () => {
  const [isCopyButtonEnabled, setIsCopyButtonEnabled] = useState(true)
  const { showError } = useAlert()
  const [copyButtonText, setCopyButtonText] = useState('Copy')
  const stats = loadStats()
  const gameState = loadGameStateFromLocalStorage(true)

  const migrationStats: MigrationStats = {
    statistics: stats,
    gameState: gameState,
  }

  const emigrationCode = encrypt(JSON.stringify(migrationStats))

  const copyEmigrationCodeToClipboard = async () => {
    if (!(await copyTextToClipboard(emigrationCode))) {
      showError(COPY_FAILURE_TEXT)
      return
    }
    setCopyButtonText('Copied!')
    setIsCopyButtonEnabled(false)
  }

  return (
    <div className={styles.panel}>
      <label htmlFor="emigration-code" className={styles.label}>
        Copy your migration code:
      </label>
      <textarea
        id="emigration-code"
        readOnly={true}
        rows={8}
        className={styles.code}
        value={emigrationCode}
      />
      <button
        disabled={!isCopyButtonEnabled}
        onClick={copyEmigrationCodeToClipboard}
        type="button"
        className={buttonStyles.button}
      >
        {isCopyButtonEnabled && (
          <Square2StackIcon strokeWidth={2} className={buttonStyles.icon} />
        )}
        {copyButtonText}
      </button>
    </div>
  )
}
