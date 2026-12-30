const fallbackCopyTextToClipboard = (text: string) => {
  var textArea = document.createElement('textarea')
  textArea.value = text
  textArea.style.top = '0'
  textArea.style.left = '0'
  textArea.style.position = 'fixed'
  document.body.appendChild(textArea)
  textArea.focus()
  textArea.select()
  let isCopied = false
  try {
    isCopied = document.execCommand('copy')
  } catch (err) {
    console.error('Fallback: Oops, unable to copy', err)
  }
  document.body.removeChild(textArea)
  return isCopied
}

// resolves to whether the text reached the clipboard
export const copyTextToClipboard = async (text: string) => {
  if (!navigator.clipboard) {
    return fallbackCopyTextToClipboard(text)
  }
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}
