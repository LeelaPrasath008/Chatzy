
function Sidebar({ user, onLogout }) {
  const username = user?.username || 'User'
  const initial = username.charAt(0).toUpperCase()

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <h1>Chatzy</h1>
        <span>Connect. Chat. Share.</span>
      </div>

      <nav className="sidebar-navigation">
        <button className="nav-item active">
          <span>💬</span>
          <span>Chats</span>
        </button>

        <button className="nav-item">
          <span>👥</span>
          <span>Communities</span>
        </button>

        <button className="nav-item">
          <span>⚙️</span>
          <span>Settings</span>
        </button>
      </nav>

      <div className="sidebar-profile">
        <div className="profile-avatar">{initial}</div>

        <div className="profile-details">
          <strong>{username}</strong>
          <span>Available</span>
        </div>

        <button
          className="logout-button"
          onClick={onLogout}
          title="Logout"
          aria-label="Logout"
        >
          ↪
        </button>
      </div>
    </aside>
  )
}

export default Sidebar
