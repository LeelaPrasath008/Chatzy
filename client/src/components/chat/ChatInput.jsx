
import { useState , useRef, useEffect} from 'react'

function ChatInput({ onStopTyping, onTyping, onSendMessage, disabled = false }) {
  const [message, setMessage] = useState('')
  const typingTimerRef = useRef(null)
  useEffect(() => {
    return () => {
      clearTimeout(typingTimerRef.current)
    }
  }, [])
  function handleChange(event) {
    const value = event.target.value

    setMessage(value)

    if (!value.trim()) {
      clearTimeout(typingTimerRef.current)
      onStopTyping()
      return
    }

    onTyping()

    clearTimeout(typingTimerRef.current)

    typingTimerRef.current = setTimeout(() => {
      onStopTyping()
    }, 2000)
  }

  function handleSubmit(event) {
    event.preventDefault()

    const trimmedMessage = message.trim()

    if (!trimmedMessage || disabled) return
    clearTimeout(typingTimerRef.current)
    onStopTyping()
    onSendMessage(trimmedMessage)
    setMessage('')
  }

  return (
    <form className="chat-input-container" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Write your message..."
        value={message}
        onChange={handleChange}
        disabled={disabled}
        aria-label="Write a message"
      />

      <button
        type="submit"
        disabled={disabled || !message.trim()}
      >
        {disabled ? 'Sending...' : 'Send ↗'}
      </button>
    </form>
  )
}

export default ChatInput
