import styles from './InfoModal.module.css'

import { Cell } from '../grid/Cell'
import { BaseModal } from './BaseModal'

type Props = {
  isOpen: boolean
  handleClose: () => void
}

export const InfoModal = ({ isOpen, handleClose }: Props) => {
  return (
    <BaseModal title="How to play" isOpen={isOpen} handleClose={handleClose}>
      <p className={styles.text}>
        Guess the word in 6 tries. After each guess, the color of the tiles will
        change to show how close your guess was to the word.
      </p>

      <div className={styles.example}>
        <Cell
          isRevealing={true}
          isCompleted={true}
          value="W"
          status="correct"
        />
        <Cell value="E" isCompleted={true} />
        <Cell value="A" isCompleted={true} />
        <Cell value="R" isCompleted={true} />
        <Cell value="Y" isCompleted={true} />
      </div>
      <p className={styles.text}>
        The letter W is in the word and in the correct spot.
      </p>

      <div className={styles.example}>
        <Cell value="P" isCompleted={true} />
        <Cell value="I" isCompleted={true} />
        <Cell
          isRevealing={true}
          isCompleted={true}
          value="L"
          status="present"
        />
        <Cell value="O" isCompleted={true} />
        <Cell value="T" isCompleted={true} />
      </div>
      <p className={styles.text}>
        The letter L is in the word but in the wrong spot.
      </p>

      <div className={styles.example}>
        <Cell value="V" isCompleted={true} />
        <Cell value="A" isCompleted={true} />
        <Cell value="G" isCompleted={true} />
        <Cell isRevealing={true} isCompleted={true} value="U" status="absent" />
        <Cell value="E" isCompleted={true} />
      </div>
      <p className={styles.text}>
        The letter U is not in the word in any spot.
      </p>

      <p className={styles.about}>
        This is an open source daily word puzzle -{' '}
        <a
          href="https://github.com/modem7/react-wordle"
          className={styles.link}
        >
          check out the code here
        </a>{' '}
      </p>
    </BaseModal>
  )
}
