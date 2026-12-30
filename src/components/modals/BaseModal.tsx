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
  afterLeave?: () => void
}

export const BaseModal = ({
  title,
  children,
  isOpen,
  handleClose,
  afterLeave,
}: Props) => {
  return (
    <Transition show={isOpen} as={Fragment} afterLeave={afterLeave}>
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
                type="button"
                aria-label="Close"
                className={styles.close}
              >
                <XCircleIcon strokeWidth={2} className={styles.icon} />
              </button>
              <DialogTitle as="h3" className={styles.title}>
                {title}
              </DialogTitle>
              {/* focusable, so a keyboard can scroll a tall modal */}
              <div
                className={styles.body}
                tabIndex={0}
                // Safari below 15.4 has no :focus-visible to tell a tap from a
                // key press
                onMouseDown={(event) => {
                  event.currentTarget.dataset.pointer = ''
                }}
                // a tap on a child never blurs the body, so Tab clears the mark
                onKeyDown={(event) => {
                  if (event.key === 'Tab') {
                    delete event.currentTarget.dataset.pointer
                  }
                }}
                onBlur={(event) => {
                  if (event.target === event.currentTarget) {
                    delete event.currentTarget.dataset.pointer
                  }
                }}
              >
                {children}
              </div>
            </DialogPanel>
          </TransitionChild>
        </div>
      </Dialog>
    </Transition>
  )
}
