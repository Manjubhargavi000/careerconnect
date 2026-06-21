import { createContext, useContext, useState, useEffect } from 'react'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  // ── Theme ──────────────────────────────────────────────────
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem('cc_dark') === 'true'
  )
  const [accentColor, setAccentColor] = useState(
    () => localStorage.getItem('cc_accent') || 'blue'
  )

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light')
    document.documentElement.setAttribute('data-accent', accentColor)
    localStorage.setItem('cc_dark', darkMode)
    localStorage.setItem('cc_accent', accentColor)
  }, [darkMode, accentColor])

  // ── Auth ───────────────────────────────────────────────────
  const [user, setUser] = useState(
    () => JSON.parse(localStorage.getItem('cc_user') || 'null')
  )

  function login(userData) {
    setUser(userData)
    localStorage.setItem('cc_user', JSON.stringify(userData))
  }
  function logout() {
    setUser(null)
    localStorage.removeItem('cc_user')
  }

  // ── Saved Jobs ─────────────────────────────────────────────
  const [savedJobs, setSavedJobs] = useState(
    () => JSON.parse(localStorage.getItem('cc_saved') || '[]')
  )
  const [collections, setCollections] = useState(
    () => JSON.parse(localStorage.getItem('cc_collections') || '[]')
  )

  function toggleSave(job) {
    setSavedJobs((prev) => {
      const next = prev.find((j) => j.id === job.id)
        ? prev.filter((j) => j.id !== job.id)
        : [...prev, job]
      localStorage.setItem('cc_saved', JSON.stringify(next))
      return next
    })
  }
  function isJobSaved(id) {
    return savedJobs.some((j) => j.id === id)
  }
  function addCollection(name) {
    const col = { id: Date.now(), name, jobs: [] }
    setCollections((prev) => {
      const next = [...prev, col]
      localStorage.setItem('cc_collections', JSON.stringify(next))
      return next
    })
  }

  // ── Page / Modal ───────────────────────────────────────────
  const [page, setPage] = useState('jobs') // 'jobs' | 'saved' | 'signin' | 'appearance'
  const [showUpload, setShowUpload] = useState(false)

  return (
    <AppContext.Provider value={{
      darkMode, setDarkMode,
      accentColor, setAccentColor,
      user, login, logout,
      savedJobs, toggleSave, isJobSaved,
      collections, addCollection,
      page, setPage,
      showUpload, setShowUpload,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  return useContext(AppContext)
}
