import styles from './BaseModal.module.css'

import {
  Dialog,
  DialogPanel,
  DialogTitle,
  Transition,
  TransitionChild,
} from '@headlessui/react'
import { XCircleIcon } from '@heroicons/react/24/outline'
import { Fragment } from 'react'

type Props = {
  title: string
  children: React.ReactNode
  isOpen: boolean
  handleClose: () => void
}

export const BaseModal = ({ title, children, isOpen, handleClose }: Props) => {
  return (
    <Transition show={isOpen} as={Fragment}>
      <Dialog as="div" className={styles.root} onClose={handleClose}>
        <div className={styles.wrap}>
          <TransitionChild
            as={Fragment}
            enter={styles.fadeEnter}
            enterFrom={styles.hidden}
            enterTo={styles.shown}
            leave={styles.fadeLeave}
            leaveFrom={styles.shown}
            leaveTo={styles.hidden}
          >
            <div className={styles.backdrop} aria-hidden="true" />
          </TransitionChild>
          <TransitionChild
            as={Fragment}
            enter={styles.panelEnter}
            enterFrom={styles.panelHidden}
            enterTo={styles.panelShown}
            leave={styles.panelLeave}
            leaveFrom={styles.panelShown}
            leaveTo={styles.panelHidden}
          >
            <DialogPanel className={styles.panel}>
              <button
                onClick={() => handleClose()}
                tabIndex={0}
                data-autofocus
                aria-pressed="false"
                className={styles.close}
              >
                <XCircleIcon strokeWidth={2} className={styles.icon} />
              </button>
              <div>
                <div>
                  <DialogTitle as="h3" className={styles.title}>
                    {title}
                  </DialogTitle>
                  <div className={styles.body}>{children}</div>
                </div>
              </div>
            </DialogPanel>
          </TransitionChild>
        </div>
      </Dialog>
    </Transition>
  )
}
