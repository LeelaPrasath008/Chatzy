
import { useState } from 'react'

function ChatInput({ onSendMessage, disabled = false }) {
  const [message, setMessage] = useState('')

  function handleSubmit(event) {
    event.preventDefault()

    const trimmedMessage = message.trim()

    if (!trimmedMessage || disabled) return

    onSendMessage(trimmedMessage)
    setMessage('')
  }

  return (
    <form className="chat-input-container" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Write your message..."
        value={message}
        onChange={(event) => setMessage(event.target.value)}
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
