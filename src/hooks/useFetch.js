import { useState, useEffect, useRef, useCallback } from 'react'

/**
 * Generic fetch hook.
 *
 * Usage:
 *   const { data, status, error, refetch } = useFetch(url, options)
 *
 * status: 'idle' | 'loading' | 'success' | 'error'
 */
export function useFetch(url, options = {}) {
  const [data,   setData]   = useState(null)
  const [status, setStatus] = useState('idle')   // idle | loading | success | error
  const [error,  setError]  = useState(null)

  // Keep a stable ref to options so we don't re-run on every render
  const optionsRef = useRef(options)
  optionsRef.current = options

  // AbortController ref to cancel in-flight requests on unmount / re-fetch
  const abortRef = useRef(null)

  const execute = useCallback(async (fetchUrl) => {
    if (!fetchUrl) return

    // Cancel any previous request
    if (abortRef.current) abortRef.current.abort()
    abortRef.current = new AbortController()

    setStatus('loading')
    setError(null)

    try {
      const res = await fetch(fetchUrl, {
        ...optionsRef.current,
        signal: abortRef.current.signal,
      })

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: ${res.statusText}`)
      }

      const json = await res.json()
      setData(json)
      setStatus('success')
    } catch (err) {
      if (err.name === 'AbortError') return   // intentional cancel — ignore
      setError(err.message || 'Something went wrong')
      setStatus('error')
    }
  }, [])

  useEffect(() => {
    execute(url)
    return () => { if (abortRef.current) abortRef.current.abort() }
  }, [url, execute])

  // Manual refetch
  const refetch = useCallback(() => execute(url), [url, execute])

  return { data, status, error, refetch }
}
