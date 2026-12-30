import type React from 'react'

// Drops focus after a mouse or touch click (detail is 0 for keyboard clicks)
export const blurOnPointer = (event: React.MouseEvent<HTMLElement>) => {
  if (event.detail > 0) {
    event.currentTarget.blur()
    // Headless UI returns focus to the last clicked element when a dialog
    // closes. Record the unfocusable root instead, so focus stays on the page.
    document.documentElement.dispatchEvent(new MouseEvent('mousedown'))
  }
}
