
import { useEffect, useRef } from 'react'
import ChatInput from './ChatInput'

function ChatWindow({
  selectedChat,
  messages,
  onSendMessage,
  onDeleteMessage,
  onTyping,
  onStopTyping,
  isOtherUserTyping,
  loading,
  error,
  sending,
  onBack,
}) {
  const messagesEndRef = useRef(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  if (!selectedChat) {
    return (
      <main className="chat-window empty-chat">
        <h2>Welcome to Chatzy</h2>
        <p>Select someone and start a conversation.</p>
      </main>
    )
  }

  return (
    <main className="chat-window">
      <header className="chat-window-header">
        <button
          className="mobile-back-button"
          type="button"
          onClick={onBack}
          aria-label="Back to messages"
        >
          ←
        </button>

        <div className="chat-avatar">
          {selectedChat.avatar || selectedChat.name?.charAt(0)?.toUpperCase() || '?'}
        </div>

        <div>
          <h2>{selectedChat.name}</h2>

          <span className={isOtherUserTyping ? 'typing-indicator' : ''}>
            {isOtherUserTyping ? 'typing...' : (selectedChat.email || 'Chatzy user')}
          </span>
        </div>
      </header>

      <section className="messages-container">
        {loading ? (
          <p className="no-chats-found">Loading conversation...</p>
        ) : error ? (
          <p className="no-chats-found">{error}</p>
        ) : messages.length === 0 ? (
          <p className="no-chats-found">
            This is the beginning of your conversation. Say hello!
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
                    <>
                      <span
                        className={`message-status ${message.status || 'sent'}`}
                        title={
                          message.status === 'seen'
                            ? 'Seen'
                            : message.status === 'delivered'
                              ? 'Delivered'
                              : 'Sent'
                        }
                      >
                        {message.status === 'seen' || message.status === 'delivered'
                          ? '✓✓'
                          : '✓'}
                      </span>

                      <button
                        type="button"
                        className="delete-message-button"
                        onClick={() => onDeleteMessage(message.id)}
                        title="Delete for everyone"
                        aria-label="Delete message for everyone"
                      >
                        Delete
                      </button>
                    </>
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
        onTyping={onTyping}
        onStopTyping={onStopTyping}
        isOtherUserTyping={isOtherUserTyping}
        disabled={loading || sending}
      />
    </main>
  )
}

export default ChatWindow
