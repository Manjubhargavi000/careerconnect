import { useApp } from '../context/AppContext'
import './Navbar.css'

export default function Navbar() {
  const { user, logout, page, setPage, setShowUpload, darkMode } = useApp()

  return (
    <nav className="navbar" role="navigation" aria-label="Main navigation">
      <div className="navbar__inner">
        {/* Brand */}
        <button
          className="navbar__brand"
          onClick={() => setPage('jobs')}
          aria-label="CareerConnect home"
        >
          <svg width="28" height="28" viewBox="0 0 64 64" fill="none" aria-hidden="true">
            <circle cx="32" cy="32" r="32" fill="#2563eb"/>
            <rect x="13" y="26" width="38" height="26" rx="4" fill="white"/>
            <path d="M24 26v-5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v5"
              stroke="white" strokeWidth="3" strokeLinecap="round" fill="none"/>
            <rect x="13" y="36" width="38" height="4" rx="2" fill="#bfdbfe"/>
            <circle cx="32" cy="38" r="3.5" fill="#2563eb" stroke="white" strokeWidth="1.5"/>
          </svg>
          <span>CareerConnect</span>
        </button>

        {/* Nav links */}
        <div className="navbar__links">
          <button
            className={`navbar__link ${page === 'jobs' ? 'navbar__link--active' : ''}`}
            onClick={() => setPage('jobs')}
          >
            🏠 Jobs
          </button>
          <button
            className={`navbar__link ${page === 'saved' ? 'navbar__link--active' : ''}`}
            onClick={() => setPage('saved')}
          >
            🔖 Saved
          </button>
          <button
            className={`navbar__link ${page === 'appearance' ? 'navbar__link--active' : ''}`}
            onClick={() => setPage('appearance')}
          >
            🎨 Appearance
          </button>
          <button
            className={`navbar__link ${page === 'profile' ? 'navbar__link--active' : ''}`}
            onClick={() => setPage('profile')}
          >
            👤 Profile
          </button>
        </div>

        {/* Right actions */}
        <div className="navbar__actions">
          <button className="navbar__upload-btn" onClick={() => setShowUpload(true)}>
            📄 Upload Resume
          </button>
          {user ? (
            <div className="navbar__user">
              <span className="navbar__avatar" aria-hidden="true">
                {user.name?.[0]?.toUpperCase() ?? '?'}
              </span>
              <span className="navbar__username">{user.name}</span>
              <button className="navbar__signout" onClick={logout}>Sign Out</button>
            </div>
          ) : (
            <button className="navbar__signin-btn" onClick={() => setPage('signin')}>
              Sign In
            </button>
          )}
        </div>
      </div>
    </nav>
  )
}
