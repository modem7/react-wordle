import styles from './Alert.module.css'

import { Transition } from '@headlessui/react'
import { Fragment } from 'react'

type Props = {
  isOpen: boolean
  message: string
  topMost?: boolean
}

export const Alert = ({ isOpen, message, topMost = false }: Props) => {
  return (
    <Transition
      show={isOpen}
      as={Fragment}
      enter={styles.enter}
      enterFrom={styles.hidden}
      enterTo={styles.shown}
      leave={styles.leave}
      leaveFrom={styles.shown}
      leaveTo={styles.hidden}
    >
      <div className={styles.alert}>
        <p>{message}</p>
      </div>
    </Transition>
  )
}
