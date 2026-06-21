import { useApp } from '../context/AppContext'
import './AppearancePage.css'

const ACCENT_OPTIONS = [
  { key: 'blue',   label: 'Blue',   color: '#2563eb' },
  { key: 'green',  label: 'Green',  color: '#10b981' },
  { key: 'violet', label: 'Violet', color: '#7c3aed' },
  { key: 'orange', label: 'Orange', color: '#f97316' },
]

export default function AppearancePage() {
  const { darkMode, setDarkMode, accentColor, setAccentColor } = useApp()

  return (
    <div className="appearance-page">
      <div className="appearance-inner">
        <h1 className="appearance-title">Appearance</h1>
        <p className="appearance-subtitle">Customize the look and feel of your interface.</p>

        <div className="appearance-card">
          {/* Theme section */}
          <section className="ap-section">
            <h2 className="ap-section__title">Theme</h2>
            <p className="ap-section__desc">Select the interface style.</p>

            <div className="theme-row">
              <div className="theme-row__info">
                <span className="theme-icon" aria-hidden="true">
                  {darkMode ? '🌙' : '☀️'}
                </span>
                <span className="theme-label">{darkMode ? 'Dark Mode' : 'Light Mode'}</span>
              </div>
              <button
                className={`toggle-btn ${darkMode ? 'toggle-btn--on' : ''}`}
                onClick={() => setDarkMode((d) => !d)}
                role="switch"
                aria-checked={darkMode}
                aria-label="Toggle dark mode"
              >
                Toggle
              </button>
            </div>
          </section>

          <div className="ap-divider" aria-hidden="true" />

          {/* Accent Color section */}
          <section className="ap-section">
            <h2 className="ap-section__title">Accent Color</h2>
            <p className="ap-section__desc">Apply a primary color to components.</p>

            <div className="accent-grid">
              {ACCENT_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  className={`accent-option ${accentColor === opt.key ? 'accent-option--selected' : ''}`}
                  onClick={() => setAccentColor(opt.key)}
                  aria-pressed={accentColor === opt.key}
                  aria-label={`${opt.label} accent color`}
                >
                  <span
                    className="accent-dot"
                    style={{ background: opt.color }}
                    aria-hidden="true"
                  />
                  <span className="accent-label">{opt.label}</span>
                </button>
              ))}
            </div>

            {/* Selected indicator */}
            <div className="accent-selected-row">
              {ACCENT_OPTIONS.map((opt) => (
                <div key={opt.key} className="accent-check-slot">
                  {accentColor === opt.key && (
                    <span className="accent-checkmark" style={{ color: opt.color }} aria-label="Selected">✓</span>
                  )}
                </div>
              ))}
            </div>
          </section>

          <div className="ap-divider" aria-hidden="true" />

          {/* Preview */}
          <section className="ap-section">
            <h2 className="ap-section__title">Preview</h2>
            <p className="ap-section__desc">See how your settings look.</p>
            <div className="preview-box">
              <div className="preview-card">
                <div className="preview-badge" style={{ background: 'var(--accent, #2563eb)' }}>NEW!</div>
                <div className="preview-role">Senior Developer</div>
                <div className="preview-meta">📍 Remote  •  Full Time</div>
                <div className="preview-tags">
                  <span className="preview-tag" style={{ background: 'color-mix(in srgb, var(--accent, #2563eb) 10%, transparent)', color: 'var(--accent, #2563eb)' }}>React</span>
                  <span className="preview-tag" style={{ background: 'color-mix(in srgb, var(--accent, #2563eb) 10%, transparent)', color: 'var(--accent, #2563eb)' }}>TypeScript</span>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
