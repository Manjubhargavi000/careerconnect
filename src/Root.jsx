import { AppProvider, useApp } from './context/AppContext'
import Navbar from './components/Navbar'
import ResumeUploadModal from './components/ResumeUploadModal'
import JobsPage from './App'
import SignInPage from './pages/SignInPage'
import SavedJobsPage from './pages/SavedJobsPage'
import AppearancePage from './pages/AppearancePage'
import ProfilePage from './pages/ProfilePage'
import BasicDetailsPage from './pages/BasicDetailsPage'

function PageRouter() {
  const { page } = useApp()

  return (
    <div className="root-layout">
      <Navbar />
      <ResumeUploadModal />

      {page === 'jobs'          && <JobsPage />}
      {page === 'signin'        && <SignInPage />}
      {page === 'saved'         && <SavedJobsPage />}
      {page === 'appearance'    && <AppearancePage />}
      {page === 'profile'       && <ProfilePage />}
      {page === 'basic-details' && <BasicDetailsPage />}
    </div>
  )
}

export default function Root() {
  return (
    <AppProvider>
      <PageRouter />
    </AppProvider>
  )
}
