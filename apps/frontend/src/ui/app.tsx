import { AdminScreen } from './screens/admin_screen'
import { AccountScreen } from './screens/account_screen.tsx'
import { AuthScreen } from './screens/auth_screen.tsx'
import { LearningSessionScreen, LegacySessionRedirect } from './screens/learning_session_screen.tsx'
import { SettingsScreen } from './screens/settings_screen.tsx'
import { VocabularyScreen } from './screens/vocabulary_screen.tsx'
import { useAuth } from '../application/use_auth'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router'

export function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  )
}

function AppContent() {
  const auth = useAuth()
  const { pathname } = useLocation()

  if (auth.isLoading) {
    return (
      <div className="app-page loading-screen">
        <span className="brand-mark" aria-label="Chargement">
          ✳
        </span>
      </div>
    )
  }

  if (auth.user) {
    return (
      <Routes>
        <Route
          path="/"
          element={
            <AccountScreen
              user={auth.user}
              onLogout={() => void auth.logout.mutateAsync().catch(() => undefined)}
              isLoggingOut={auth.logout.isPending}
            />
          }
        />
        {auth.user.isAdmin && <Route path="/admin" element={<AdminScreen key={auth.user.id} />} />}
        <Route path="/units/:unitId" element={<LegacySessionRedirect />} />
        <Route path="/units/:unitId/levels/:levelNumber" element={<LegacySessionRedirect />} />
        <Route
          path="/levels/:unitId/session"
          element={
            <LearningSessionScreen
              onLogout={() => void auth.logout.mutateAsync().catch(() => undefined)}
              isLoggingOut={auth.logout.isPending}
            />
          }
        />
        <Route
          path="/settings"
          element={
            <SettingsScreen
              userId={auth.user.id}
              isAdmin={auth.user.isAdmin}
              onLogout={() => void auth.logout.mutateAsync().catch(() => undefined)}
              isLoggingOut={auth.logout.isPending}
            />
          }
        />
        <Route
          path="/vocabulary"
          element={
            <VocabularyScreen
              user={auth.user}
              onLogout={() => void auth.logout.mutateAsync().catch(() => undefined)}
              isLoggingOut={auth.logout.isPending}
            />
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    )
  }

  const currentError = auth.login.error ?? auth.signup.error

  return (
    <AuthScreen
      registering={/^\/signup\/?$/.test(pathname)}
      onLogin={(credentials) => auth.login.mutateAsync(credentials)}
      onSignup={(details) => auth.signup.mutateAsync(details)}
      isBusy={auth.login.isPending || auth.signup.isPending}
      error={currentError instanceof Error ? currentError.message : null}
    />
  )
}
