
import { useState } from 'react'

function ChatInput({ onSendMessage, disabled = false }) {
  const [message, setMessage] = useState('')

  function handleSubmit(event) {
    event.preventDefault()

    const trimmedMessage = message.trim()

    if (!trimmedMessage || disabled) {
      return
    }

    onSendMessage(trimmedMessage)
    setMessage('')
  }

  return (
    <form className="chat-input-container" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Type a message..."
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        disabled={disabled}
      />

      <button
        type="submit"
        disabled={disabled || !message.trim()}
      >
        {disabled ? 'Please wait...' : 'Send'}
      </button>
    </form>
  )
}

export default ChatInput
