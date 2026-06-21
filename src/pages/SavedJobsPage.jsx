import { useState } from 'react'
import { useApp } from '../context/AppContext'
import './SavedJobsPage.css'

const COLLECTION_COLORS = [
  '#0ea5e9','#10b981','#f59e0b','#8b5cf6','#ef4444','#ec4899',
]

export default function SavedJobsPage() {
  const { savedJobs, collections, addCollection, toggleSave, setPage } = useApp()
  const [newColName, setNewColName] = useState('')
  const [showInput, setShowInput]  = useState(false)

  function handleAddCollection(e) {
    e.preventDefault()
    if (!newColName.trim()) return
    addCollection(newColName.trim())
    setNewColName('')
    setShowInput(false)
  }

  return (
    <div className="saved-page">
      <div className="saved-page__inner">
        <h1 className="saved-page__title">Saved Jobs</h1>

        {/* Collections grid */}
        <div className="collections-grid">
          {/* Create collection card */}
          <div className="collection-card collection-card--create">
            {showInput ? (
              <form onSubmit={handleAddCollection} className="new-col-form">
                <input
                  className="new-col-input"
                  value={newColName}
                  onChange={(e) => setNewColName(e.target.value)}
                  placeholder="Collection name"
                  autoFocus
                  aria-label="New collection name"
                />
                <button type="submit" className="new-col-submit">Add</button>
                <button type="button" className="new-col-cancel" onClick={() => setShowInput(false)}>✕</button>
              </form>
            ) : (
              <button
                className="create-btn"
                onClick={() => setShowInput(true)}
                aria-label="Create new collection"
              >
                <span className="create-btn__plus" aria-hidden="true">+</span>
              </button>
            )}
            <p className="collection-label">Create Collection</p>
          </div>

          {/* All saved jobs card */}
          <div
            className="collection-card collection-card--all"
            onClick={() => {}}
            role="button"
            tabIndex={0}
            aria-label={`All saved collections, ${savedJobs.length} jobs`}
          >
            <div className="collection-mosaic">
              {savedJobs.slice(0, 4).map((job, i) => (
                <div
                  key={job.id}
                  className="mosaic-tile"
                  style={{ background: job.logoBg }}
                  aria-hidden="true"
                >
                  <span>{job.logoText}</span>
                </div>
              ))}
              {savedJobs.length === 0 && (
                <div className="mosaic-empty" aria-label="No saved jobs">🔖</div>
              )}
            </div>
            <p className="collection-label">All Saved Collections <span className="col-count">({savedJobs.length})</span></p>
          </div>

          {/* User collections */}
          {collections.map((col, idx) => (
            <div
              key={col.id}
              className="collection-card"
              role="button"
              tabIndex={0}
              aria-label={`${col.name} collection`}
            >
              <div
                className="collection-mosaic collection-mosaic--single"
                style={{ background: COLLECTION_COLORS[idx % COLLECTION_COLORS.length] }}
                aria-hidden="true"
              >
                <span className="col-initial">{col.name[0].toUpperCase()}</span>
              </div>
              <p className="collection-label">{col.name}</p>
            </div>
          ))}
        </div>

        {/* Saved Jobs List */}
        <div className="saved-jobs-section">
          <h2 className="saved-jobs__heading">
            All Saved Jobs
            <span className="saved-jobs__count">{savedJobs.length}</span>
          </h2>

          {savedJobs.length === 0 ? (
            <div className="saved-empty">
              <span className="saved-empty__icon" aria-hidden="true">🔖</span>
              <p>No saved jobs yet.</p>
              <button className="browse-btn" onClick={() => setPage('jobs')}>
                Browse Jobs
              </button>
            </div>
          ) : (
            <ul className="saved-list" aria-label="Saved jobs">
              {savedJobs.map((job) => (
                <li key={job.id} className="saved-list-item">
                  <div
                    className="saved-logo"
                    style={{ background: job.logoBg }}
                    aria-hidden="true"
                  >
                    {job.logoText}
                  </div>
                  <div className="saved-info">
                    <span className="saved-company">{job.company}</span>
                    <span className="saved-role">{job.role}</span>
                    <div className="saved-meta">
                      <span>📍 {job.location}</span>
                      <span>•</span>
                      <span>{job.contract}</span>
                      <span>•</span>
                      <span>{job.salary}</span>
                    </div>
                  </div>
                  <button
                    className="unsave-btn"
                    onClick={() => toggleSave(job)}
                    aria-label={`Remove ${job.role} from saved`}
                  >
                    🗑
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
