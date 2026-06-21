import './FetchStatus.css'

/**
 * Renders idle / loading / error / success states visually.
 * Pass `status` and optional `error` / `onRetry`.
 */
export default function FetchStatus({ status, error, onRetry, count }) {
  if (status === 'idle') {
    return (
      <div className="fetch-state fetch-state--idle" role="status">
        <span className="fetch-state__icon" aria-hidden="true">💤</span>
        <p className="fetch-state__msg">Ready to search. Click <strong>Find Job</strong> to begin.</p>
      </div>
    )
  }

  if (status === 'loading') {
    return (
      <div className="fetch-state fetch-state--loading" role="status" aria-live="polite">
        <div className="fetch-spinner" aria-hidden="true">
          <span /><span /><span />
        </div>
        <p className="fetch-state__msg">Loading jobs…</p>
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="fetch-state fetch-state--error" role="alert">
        <span className="fetch-state__icon" aria-hidden="true">❌</span>
        <p className="fetch-state__msg">
          <strong>Failed to load jobs.</strong><br />
          <span className="fetch-state__detail">{error}</span>
        </p>
        {onRetry && (
          <button className="fetch-retry-btn" onClick={onRetry}>
            🔄 Retry
          </button>
        )}
      </div>
    )
  }

  if (status === 'success' && count === 0) {
    return (
      <div className="fetch-state fetch-state--empty" role="status">
        <span className="fetch-state__icon" aria-hidden="true">🔍</span>
        <p className="fetch-state__msg">No jobs match your filters. Try adjusting them.</p>
      </div>
    )
  }

  return null  // success + results → render job list normally
}
