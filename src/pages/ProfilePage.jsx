import { useState, useEffect } from 'react'
import { useApp } from '../context/AppContext'
import './ProfilePage.css'

const SKILL_SUGGESTIONS = [
  'React.js','JavaScript','TypeScript','Node.js','Python','Java','Spring Boot',
  'AWS','Azure','Docker','Kubernetes','MongoDB','PostgreSQL','MySQL','Redux',
  'Next.js','GraphQL','REST API','HTML','CSS','Figma','Git','CI/CD','Kafka',
  'Go','Kotlin','Swift','Flutter','TensorFlow','Pandas','SQL','Linux','C#','.NET',
]

const JOB_ROLES = [
  'React Developer','Frontend Developer','Backend Developer','Full Stack Developer',
  'Java Developer','Python Developer','Software Engineer','Software Developer',
  'Web Developer','UI/UX Designer','Mobile App Developer','Android Developer',
  'iOS Developer','Data Analyst','Data Scientist','Machine Learning Engineer',
  'AI Engineer','DevOps Engineer','Cloud Engineer','QA Engineer','Test Engineer',
  'Automation Test Engineer','Cybersecurity Analyst','Network Engineer',
  'System Administrator','Business Analyst','Product Manager',
  'Technical Support Engineer','Database Administrator','Embedded Systems Engineer',
]

const LOCATIONS = [
  'Bangalore','Mumbai','Hyderabad','Pune','Chennai','Delhi','Noida','Gurugram',
  'Kolkata','Ahmedabad','Remote','Anywhere in India',
]

const EXPERIENCE_OPTIONS = ['0 - 1 years','1 - 3 years','3 - 5 years','5 - 8 years','8+ years']

// Build a fresh form object from user data safely
function buildForm(user) {
  return {
    // From sign-in
    name:         user?.name         ?? user?.fullName    ?? '',
    email:        user?.email        ?? '',
    // From basic details page
    phone:        user?.phone        ?? user?.mobile      ?? '',
    location:     user?.currentCity  ?? user?.location    ?? '',
    // Professional info (filled in profile page)
    desiredRole:  user?.desiredRole  ?? '',
    experience:   user?.experience   ?? '',
    bio:          user?.bio          ?? '',
    skills:       Array.isArray(user?.skills) ? user.skills : [],
    linkedin:     user?.linkedin     ?? '',
    github:       user?.github       ?? '',
    portfolio:    user?.portfolio    ?? '',
    appliedJobs:  Array.isArray(user?.appliedJobs) ? user.appliedJobs : [],
  }
}

export default function ProfilePage() {
  const { user, login, setPage, savedJobs } = useApp()

  const [form,       setForm]       = useState(() => buildForm(user))
  const [skillInput, setSkillInput] = useState('')
  const [editMode,   setEditMode]   = useState(false)
  const [saved,      setSaved]      = useState(false)
  const [activeTab,  setActiveTab]  = useState('profile')

  // Re-sync form whenever user changes (e.g. after BasicDetails save)
  useEffect(() => {
    setForm(buildForm(user))
  }, [user])

  // ── Guest guard ──────────────────────────────────────────
  if (!user) {
    return (
      <div className="profile-page">
        <div className="profile-guest">
          <span className="profile-guest__icon" aria-hidden="true">👤</span>
          <h2>You're not signed in</h2>
          <p>Sign in to view and manage your profile.</p>
          <button className="profile-signin-btn" onClick={() => setPage('signin')}>
            Sign In
          </button>
        </div>
      </div>
    )
  }

  // ── Handlers ─────────────────────────────────────────────
  function handleChange(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  function addSkill(skill) {
    const s = skill.trim()
    if (!s || form.skills.includes(s)) return
    setForm((f) => ({ ...f, skills: [...f.skills, s] }))
    setSkillInput('')
  }

  function removeSkill(skill) {
    setForm((f) => ({ ...f, skills: f.skills.filter((s) => s !== skill) }))
  }

  function handleSkillKeyDown(e) {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      addSkill(skillInput)
    }
  }

  function handleSave(e) {
    e.preventDefault()
    login({ ...user, ...form })
    setSaved(true)
    setEditMode(false)
    setTimeout(() => setSaved(false), 2500)
  }

  function handleCancel() {
    setForm(buildForm(user)) // reset to last saved user data
    setEditMode(false)
  }

  // ── Derived values ────────────────────────────────────────
  const initials = form.name
    ? form.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : (user.username?.[0]?.toUpperCase() ?? '?')

  const completionFields = ['name','email','phone','location','desiredRole','experience','bio','linkedin']
  const completed   = completionFields.filter((f) => form[f]).length
  const skillBonus  = form.skills.length >= 3 ? 1 : 0
  const completion  = Math.round(((completed + skillBonus) / (completionFields.length + 1)) * 100)

  return (
    <div className="profile-page">
      <div className="profile-inner">

        {/* ── Sidebar ── */}
        <aside className="profile-sidebar">
          <div className="profile-avatar-wrap">
            <div className="profile-avatar" aria-label={`${form.name || 'User'} avatar`}>
              {initials}
            </div>
            {editMode && (
              <button className="avatar-change-btn" aria-label="Change profile picture">
                📷
              </button>
            )}
          </div>

          <div className="profile-name-block">
            <h2 className="profile-display-name">{form.name || user?.username || 'Your Name'}</h2>
            <p className="profile-display-role">{form.desiredRole || 'Add your job role'}</p>
            <p className="profile-display-location">
              {user?.currentCity
                ? `📍 ${user.currentCity}${user.currentState ? `, ${user.currentState}` : ''}`
                : form.location ? `📍 ${form.location}` : ''}
            </p>
          </div>

          {/* Profile strength */}
          <div className="profile-completion">
            <div className="completion-header">
              <span className="completion-label">Profile Strength</span>
              <span className="completion-pct">{completion}%</span>
            </div>
            <div
              className="completion-bar"
              role="progressbar"
              aria-valuenow={completion}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div className="completion-fill" style={{ width: `${completion}%` }} />
            </div>
            <p className="completion-hint">
              {completion < 40  ? 'Add more details to improve visibility' :
               completion < 70  ? 'Almost there! Fill in the missing info' :
               completion < 100 ? 'Looking great! Just a few more fields' :
               '🎉 Profile complete!'}
            </p>
          </div>

          {/* Social links */}
          <div className="profile-socials">
            {form.linkedin && (
              <a href={form.linkedin} target="_blank" rel="noopener noreferrer"
                className="social-link social-link--linkedin">
                🔗 LinkedIn
              </a>
            )}
            {form.github && (
              <a href={form.github} target="_blank" rel="noopener noreferrer"
                className="social-link social-link--github">
                🐙 GitHub
              </a>
            )}
            {form.portfolio && (
              <a href={form.portfolio} target="_blank" rel="noopener noreferrer"
                className="social-link social-link--portfolio">
                🌐 Portfolio
              </a>
            )}
            {!form.linkedin && !form.github && !form.portfolio && (
              <p className="no-socials">No links added yet</p>
            )}
          </div>

          {/* Stats */}
          <div className="profile-stats">
            <div className="stat-item">
              <span className="stat-num">{savedJobs.length}</span>
              <span className="stat-label">Saved</span>
            </div>
            <div className="stat-item">
              <span className="stat-num">{form.appliedJobs.length}</span>
              <span className="stat-label">Applied</span>
            </div>
            <div className="stat-item">
              <span className="stat-num">{form.skills.length}</span>
              <span className="stat-label">Skills</span>
            </div>
          </div>

          {/* Basic details shortcut */}
          <button
            className="edit-basic-btn"
            onClick={() => setPage('basic-details')}
          >
            ✏️ Edit Basic Details
          </button>
        </aside>

        {/* ── Main content ── */}
        <div className="profile-content">

          {/* Tabs */}
          <div className="profile-tabs" role="tablist">
            {[
              { key: 'profile', label: '👤 Profile' },
              { key: 'applied', label: '📋 Applied' },
              { key: 'saved',   label: '🔖 Saved'   },
            ].map((tab) => (
              <button
                key={tab.key}
                role="tab"
                aria-selected={activeTab === tab.key}
                className={`profile-tab ${activeTab === tab.key ? 'profile-tab--active' : ''}`}
                onClick={() => setActiveTab(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* ── Profile tab ── */}
          {activeTab === 'profile' && (
            <form onSubmit={handleSave} className="profile-form" noValidate>
              <div className="profile-form-header">
                <h3 className="section-title">Personal Information</h3>
                {!editMode ? (
                  <button type="button" className="edit-btn" onClick={() => setEditMode(true)}>
                    ✏️ Edit Profile
                  </button>
                ) : (
                  <div className="form-actions">
                    <button type="button" className="cancel-edit-btn" onClick={handleCancel}>
                      Cancel
                    </button>
                    <button type="submit" className="save-profile-btn">
                      💾 Save Changes
                    </button>
                  </div>
                )}
              </div>

              {saved && (
                <div className="save-toast" role="status" aria-live="polite">
                  ✅ Profile saved successfully!
                </div>
              )}

              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label" htmlFor="p-name">Full Name</label>
                  <input id="p-name" className="form-input" type="text"
                    value={form.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    placeholder="e.g. Arjun Sharma"
                    disabled={!editMode} />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="p-email">Email Address</label>
                  <input id="p-email" className="form-input" type="email"
                    value={form.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    placeholder="you@example.com"
                    disabled={!editMode} />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="p-phone">Phone Number</label>
                  <input id="p-phone" className="form-input" type="tel"
                    value={form.phone}
                    onChange={(e) => handleChange('phone', e.target.value)}
                    placeholder="+91 98765 43210"
                    disabled={!editMode} />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="p-location">Location</label>
                  {editMode ? (
                    <select id="p-location" className="form-input form-select"
                      value={form.location}
                      onChange={(e) => handleChange('location', e.target.value)}>
                      <option value="">Select location</option>
                      {LOCATIONS.map((l) => <option key={l} value={l}>{l}</option>)}
                    </select>
                  ) : (
                    <input className="form-input" value={form.location || '—'} readOnly disabled />
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="p-role">Desired Job Role</label>
                  {editMode ? (
                    <select id="p-role" className="form-input form-select"
                      value={form.desiredRole}
                      onChange={(e) => handleChange('desiredRole', e.target.value)}>
                      <option value="">Select job role</option>
                      {JOB_ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                    </select>
                  ) : (
                    <input className="form-input" value={form.desiredRole || '—'} readOnly disabled />
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="p-exp">Experience</label>
                  {editMode ? (
                    <select id="p-exp" className="form-input form-select"
                      value={form.experience}
                      onChange={(e) => handleChange('experience', e.target.value)}>
                      <option value="">Select experience</option>
                      {EXPERIENCE_OPTIONS.map((exp) => (
                        <option key={exp} value={exp}>{exp}</option>
                      ))}
                    </select>
                  ) : (
                    <input className="form-input" value={form.experience || '—'} readOnly disabled />
                  )}
                </div>
              </div>

              {/* Bio */}
              <div className="form-group form-group--full">
                <label className="form-label" htmlFor="p-bio">About Me</label>
                <textarea id="p-bio" className="form-input form-textarea"
                  value={form.bio}
                  onChange={(e) => handleChange('bio', e.target.value)}
                  placeholder="Write a short bio about yourself, your experience, and what you're looking for..."
                  rows={4}
                  disabled={!editMode} />
              </div>

              {/* Skills */}
              <div className="form-group form-group--full">
                <label className="form-label">
                  Skills
                  {form.skills.length > 0 && (
                    <span className="skills-count">{form.skills.length}</span>
                  )}
                </label>
                <div className="skills-wrap">
                  <div className="skills-list" aria-label="Your skills">
                    {form.skills.length === 0 && !editMode ? (
                      <span className="no-skills">No skills added yet — click Edit Profile to add some</span>
                    ) : (
                      form.skills.map((s) => (
                        <span key={s} className="skill-chip">
                          {s}
                          {editMode && (
                            <button
                              type="button"
                              className="skill-remove"
                              onClick={() => removeSkill(s)}
                              aria-label={`Remove ${s}`}
                            >×</button>
                          )}
                        </span>
                      ))
                    )}
                  </div>
                  {editMode && (
                    <div className="skill-input-row">
                      <input
                        className="form-input skill-input"
                        value={skillInput}
                        onChange={(e) => setSkillInput(e.target.value)}
                        onKeyDown={handleSkillKeyDown}
                        placeholder="Type a skill and press Enter or comma"
                        list="skill-suggestions"
                        aria-label="Add skill"
                      />
                      <datalist id="skill-suggestions">
                        {SKILL_SUGGESTIONS.map((s) => <option key={s} value={s} />)}
                      </datalist>
                      <button
                        type="button"
                        className="add-skill-btn"
                        onClick={() => addSkill(skillInput)}
                      >
                        + Add
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Online presence */}
              <h3 className="section-title section-title--mt">Online Presence</h3>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label" htmlFor="p-linkedin">LinkedIn URL</label>
                  <input id="p-linkedin" className="form-input" type="url"
                    value={form.linkedin}
                    onChange={(e) => handleChange('linkedin', e.target.value)}
                    placeholder="https://linkedin.com/in/yourname"
                    disabled={!editMode} />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="p-github">GitHub URL</label>
                  <input id="p-github" className="form-input" type="url"
                    value={form.github}
                    onChange={(e) => handleChange('github', e.target.value)}
                    placeholder="https://github.com/yourname"
                    disabled={!editMode} />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="p-portfolio">Portfolio URL</label>
                  <input id="p-portfolio" className="form-input" type="url"
                    value={form.portfolio}
                    onChange={(e) => handleChange('portfolio', e.target.value)}
                    placeholder="https://yourportfolio.com"
                    disabled={!editMode} />
                </div>
              </div>
            </form>
          )}

          {/* ── Applied jobs tab ── */}
          {activeTab === 'applied' && (
            <div className="tab-panel">
              <h3 className="section-title">Applied Jobs</h3>
              {form.appliedJobs.length === 0 ? (
                <div className="empty-state">
                  <span className="empty-state__icon" aria-hidden="true">📋</span>
                  <p>You haven't applied to any jobs yet.</p>
                  <button className="browse-jobs-btn" onClick={() => setPage('jobs')}>
                    Browse Jobs
                  </button>
                </div>
              ) : (
                <ul className="applied-list">
                  {form.appliedJobs.map((job, i) => (
                    <li key={i} className="applied-item">
                      <div className="applied-logo" style={{ background: job.logoBg }}>
                        {job.logoText}
                      </div>
                      <div className="applied-info">
                        <span className="applied-company">{job.company}</span>
                        <span className="applied-role">{job.role}</span>
                        <span className="applied-status applied-status--pending">⏳ Under Review</span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* ── Saved jobs tab ── */}
          {activeTab === 'saved' && (
            <div className="tab-panel">
              <h3 className="section-title">Saved Jobs</h3>
              {savedJobs.length === 0 ? (
                <div className="empty-state">
                  <span className="empty-state__icon" aria-hidden="true">🔖</span>
                  <p>No saved jobs yet. Start saving jobs you like!</p>
                  <button className="browse-jobs-btn" onClick={() => setPage('jobs')}>
                    Browse Jobs
                  </button>
                </div>
              ) : (
                <ul className="applied-list">
                  {savedJobs.map((job) => (
                    <li key={job.id} className="applied-item">
                      <div className="applied-logo" style={{ background: job.logoBg }}>
                        {job.logoText}
                      </div>
                      <div className="applied-info">
                        <span className="applied-company">{job.company}</span>
                        <span className="applied-role">{job.role}</span>
                        <div className="applied-meta">
                          <span>📍 {job.location}</span>
                          <span>•</span>
                          <span>{job.salary}</span>
                        </div>
                      </div>
                      <div className="applied-tags">
                        {job.tags?.slice(0, 3).map((t) => (
                          <span key={t} className="applied-tag">{t}</span>
                        ))}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  )
}
