import { useAlert } from '../../context/AlertContext'
import { Alert } from './Alert'

export const AlertContainer = () => {
  const { message, isVisible } = useAlert()

  return <Alert isOpen={isVisible} message={message || ''} />
}
