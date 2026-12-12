
import { useEffect, useRef } from 'react'
import ChatInput from './ChatInput'

function ChatWindow({
  selectedChat,
  messages,
  onSendMessage,
  loading,
  error,
  sending,
  onBack,
}) {
  const messagesEndRef = useRef(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth',
    })
  }, [messages, loading])

  if (!selectedChat) {
    return (
      <main className="chat-window empty-chat">
        <h2>Welcome to Chatzy</h2>
        <p>Select a user to start messaging.</p>
      </main>
    )
  }

  return (
    <main className="chat-window">
      <header className="chat-window-header">
        <button
          type="button"
          className="mobile-back-button"
          onClick={onBack}
          aria-label="Back to chats"
        >
          ←
        </button>

        <div className="chat-avatar">
          {selectedChat.avatar}
        </div>

        <div className="chat-header-info">
          <h2>{selectedChat.name}</h2>
          <span>Chatzy user</span>
        </div>
      </header>

      <section className="messages-container">
        {loading ? (
          <p className="no-chats-found">
            Loading conversation...
          </p>
        ) : error ? (
          <p className="no-chats-found">{error}</p>
        ) : messages.length === 0 ? (
          <p className="no-chats-found">
            No messages yet. Say hello!
          </p>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={`message-row ${
                message.sender === 'You' ? 'outgoing' : 'incoming'
              }`}
            >
              <div className="message-bubble">
                <p>{message.text}</p>

                <div className="message-meta">
                  <span>{message.time}</span>

                  {message.sender === 'You' && (
                    <span className="message-status sent">
                      ✓
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))
        )}

        <div ref={messagesEndRef} />
      </section>

      <ChatInput
        onSendMessage={onSendMessage}
        disabled={loading || sending}
      />
    </main>
  )
}

export default ChatWindow
