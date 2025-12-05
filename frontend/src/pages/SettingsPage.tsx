import { useState, useEffect } from 'react'
import { useUserProfile, useUpdateNotificationPreferences } from '../hooks/useUserProfile'
import { useNotifications } from '../hooks/useNotifications'

export function SettingsPage() {
  const { data: profile, isLoading } = useUserProfile()
  const updatePreferences = useUpdateNotificationPreferences()
  const { isSupported, permission, requestPermission } = useNotifications()

  const [categories, setCategories] = useState<string[]>([])
  const [quietHoursStart, setQuietHoursStart] = useState('22:00')
  const [quietHoursEnd, setQuietHoursEnd] = useState('08:00')
  const [eventReminders, setEventReminders] = useState(true)
  const [rsvpUpdates, setRsvpUpdates] = useState(true)
  const [liveUpdates, setLiveUpdates] = useState(true)

  useEffect(() => {
    if (profile?.notificationPreferences) {
      const prefs = profile.notificationPreferences
      setCategories(prefs.categories || [])
      setQuietHoursStart(prefs.quietHoursStart || '22:00')
      setQuietHoursEnd(prefs.quietHoursEnd || '08:00')
      setEventReminders(prefs.eventReminders ?? true)
      setRsvpUpdates(prefs.rsvpUpdates ?? true)
      setLiveUpdates(prefs.liveUpdates ?? true)
    }
  }, [profile])

  const handleSave = () => {
    updatePreferences.mutate({
      categories,
      quietHoursStart,
      quietHoursEnd,
      eventReminders,
      rsvpUpdates,
      liveUpdates,
    })
  }

  if (isLoading) return <p>Loading settings...</p>

  const availableCategories = ['Sports', 'Academic', 'Clubs', 'General']

  return (
    <section className="card">
      <h2>Settings</h2>

      <div className="settings-section">
        <h3>Push Notifications</h3>
        {!isSupported && (
          <p className="muted">Your browser doesn't support push notifications.</p>
        )}
        {isSupported && (
          <>
            <p className="muted">
              Status: <strong>{permission}</strong>
            </p>
            {permission !== 'granted' && (
              <button className="primary-btn" onClick={requestPermission}>
                Enable Notifications
              </button>
            )}
            {permission === 'granted' && (
              <p className="success">✓ Notifications enabled</p>
            )}
          </>
        )}
      </div>

      <div className="settings-section">
        <h3>Notification Preferences</h3>
        
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={eventReminders}
            onChange={(e) => setEventReminders(e.target.checked)}
          />
          <span>Event reminders</span>
        </label>

        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={rsvpUpdates}
            onChange={(e) => setRsvpUpdates(e.target.checked)}
          />
          <span>RSVP updates</span>
        </label>

        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={liveUpdates}
            onChange={(e) => setLiveUpdates(e.target.checked)}
          />
          <span>Live event updates</span>
        </label>

        <div className="form-grid">
          <label>
            <span>Categories to receive notifications for</span>
            <div className="checkbox-group">
              {availableCategories.map((cat) => (
                <label key={cat} className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={categories.includes(cat)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setCategories([...categories, cat])
                      } else {
                        setCategories(categories.filter((c) => c !== cat))
                      }
                    }}
                  />
                  <span>{cat}</span>
                </label>
              ))}
            </div>
          </label>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <label>
              <span>Quiet hours start</span>
              <input
                type="time"
                value={quietHoursStart}
                onChange={(e) => setQuietHoursStart(e.target.value)}
              />
            </label>
            <label>
              <span>Quiet hours end</span>
              <input
                type="time"
                value={quietHoursEnd}
                onChange={(e) => setQuietHoursEnd(e.target.value)}
              />
            </label>
          </div>
        </div>

        <button
          className="primary-btn"
          onClick={handleSave}
          disabled={updatePreferences.isPending}
        >
          {updatePreferences.isPending ? 'Saving...' : 'Save Preferences'}
        </button>
        {updatePreferences.isSuccess && (
          <p className="success">Preferences saved!</p>
        )}
        {updatePreferences.error && (
          <p className="error">
            {updatePreferences.error instanceof Error
              ? updatePreferences.error.message
              : 'Failed to save preferences'}
          </p>
        )}
      </div>
    </section>
  )
}

