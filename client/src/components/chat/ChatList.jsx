
import { useState } from 'react'

function ChatList({ chats, selectedChat, onSelectChat, loading, error }) {
  const [searchTerm, setSearchTerm] = useState('')

  const filteredChats = chats.filter((chat) =>
    `${chat.name} ${chat.email}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  )

  return (
    <section className="chat-list">
      <div className="chat-list-header">
        <div>
          <h2>Messages</h2>
          <p style={{ color: '#98a5b1', fontSize: '12px', marginTop: '5px' }}>
            Stay close, wherever you are.
          </p>
        </div>

        <button type="button" title="New chat">＋</button>
      </div>

      <input
        type="text"
        placeholder="Search people..."
        className="chat-search"
        value={searchTerm}
        onChange={(event) => setSearchTerm(event.target.value)}
      />

      <div className="chat-items">
        {loading ? (
          <p className="no-chats-found">Finding your people...</p>
        ) : error ? (
          <p className="no-chats-found">{error}</p>
        ) : filteredChats.length > 0 ? (
          filteredChats.map((chat) => (
            <div
              key={chat.id}
              className={`chat-item ${
                selectedChat?.id === chat.id ? 'selected' : ''
              }`}
              onClick={() => onSelectChat(chat)}
              role="button"
              tabIndex={0}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  onSelectChat(chat)
                }
              }}
            >
              <div className="chat-avatar">
                {chat.avatar || chat.name?.charAt(0)?.toUpperCase() || '?'}
              </div>

              <div className="chat-info">
                <div className="chat-top-row">
                  <strong>{chat.name}</strong>
                  <span>CHATZY</span>
                </div>

                <div className="chat-bottom-row">
                  <p>{chat.email}</p>
                </div>
              </div>
            </div>
          ))
        ) : (
          <p className="no-chats-found">
            {searchTerm
              ? 'No people match your search.'
              : 'No other users registered yet.'}
          </p>
        )}
      </div>
    </section>
  )
}

export default ChatList
