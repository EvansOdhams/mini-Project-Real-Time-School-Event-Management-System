import { Link, Outlet } from 'react-router-dom'
import { useAuth } from './auth/AuthProvider'
import { Protected } from './components/Protected'
import { HomePage } from './pages/HomePage'
import { EventsPage } from './pages/EventsPage'
import { EventDetailPage } from './pages/EventDetailPage'
import { AdminPage } from './pages/AdminPage'
import { SettingsPage } from './pages/SettingsPage'
import { EditEventPage } from './pages/EditEventPage'
import './App.css'

export function AppLayout() {
  const { user, signInWithGoogle, signOut, loading } = useAuth()

  return (
    <div className="app-shell">
      <header className="app-header">
      <div>
          <p className="app-title">School Events</p>
          <p className="app-subtitle">Real-time updates & RSVPs</p>
      </div>
            <nav className="app-nav">
              <Link to="/">Home</Link>
              <Link to="/events">Events</Link>
              <Link to="/admin">Admin</Link>
              <Link to="/settings">Settings</Link>
            </nav>
        <div className="auth-box">
          {loading ? (
            <span className="muted">Loading…</span>
          ) : user ? (
            <>
              <span className="muted">
                Signed in as <strong>{user.displayName || user.email}</strong>
              </span>
              <button className="ghost-btn" onClick={signOut}>
                Sign out
              </button>
            </>
          ) : (
            <button className="primary-btn" onClick={signInWithGoogle}>
              Sign in with Google
        </button>
          )}
        </div>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
      <footer className="app-footer">
        <span>Powered by React + Firebase (Firestore, Auth, FCM)</span>
      </footer>
      </div>
  )
}

export const routes = [
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'events', element: <EventsPage /> },
      { path: 'events/:eventId', element: <EventDetailPage /> },
      {
        path: 'events/:eventId/edit',
        element: (
          <Protected>
            <EditEventPage />
          </Protected>
        ),
      },
      {
        path: 'admin',
        element: (
          <Protected>
            <AdminPage />
          </Protected>
        ),
      },
      {
        path: 'settings',
        element: (
          <Protected>
            <SettingsPage />
          </Protected>
        ),
      },
    ],
  },
]

export default AppLayout
