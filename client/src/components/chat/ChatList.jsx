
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
        <h2>Chats</h2>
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
          <p className="no-chats-found">Loading users...</p>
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
            >
              <div className="chat-avatar">
                {chat.avatar}
              </div>

              <div className="chat-info">
                <div className="chat-top-row">
                  <strong>{chat.name}</strong>
                  <span>Chatzy</span>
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
              ? 'No users match your search.'
              : 'No other users registered yet.'}
          </p>
        )}
      </div>
    </section>
  )
}

export default ChatList
