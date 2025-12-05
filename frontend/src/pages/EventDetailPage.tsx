import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useEvent, useEventRealtime, useUpdateEvent } from '../hooks/useEvents'
import { formatDate } from '../utils/dates'
import { useAuth } from '../auth/AuthProvider'
import { useDeleteRsvp, useMyRsvp, useUpsertRsvp } from '../hooks/useRsvp'
import { useLiveUpdates, useCreateLiveUpdate } from '../hooks/useLiveUpdates'
import { format } from 'date-fns'

export function EventDetailPage() {
  const { eventId } = useParams()
  const { data, isLoading } = useEvent(eventId)
  // Enable real-time updates
  useEventRealtime(eventId)
  const { user } = useAuth()
  const { data: myRsvp } = useMyRsvp(eventId)
  const upsert = useUpsertRsvp(eventId)
  const cancel = useDeleteRsvp(eventId)
  const { data: liveUpdates } = useLiveUpdates(eventId)
  const createUpdate = useCreateLiveUpdate(eventId)
  const updateEvent = useUpdateEvent(eventId)
  
  const [showLiveUpdateForm, setShowLiveUpdateForm] = useState(false)
  const [updateTitle, setUpdateTitle] = useState('')
  const [updateContent, setUpdateContent] = useState('')
  const [updateType, setUpdateType] = useState<'score' | 'status' | 'announcement' | 'general'>('general')
  
  // Check if user is admin/staff (simplified - should check custom claims)
  const isStaff = user?.email?.includes('admin') || user?.email?.includes('staff')

  if (isLoading) return <p>Loading event…</p>
  if (!data) return <p className="error">Event not found.</p>

  const buttonsDisabled = upsert.isPending || cancel.isPending
  const isSavingAttending = upsert.isPending && upsert.variables === 'yes'
  const isSavingWaitlist = upsert.isPending && upsert.variables === 'waitlist'
  const isCanceling = cancel.isPending

  return (
    <section className="card">
      <p className="eyebrow">{data.category || 'General'}</p>
      <h2>{data.title}</h2>
      <p className="muted">{data.description || 'No description yet.'}</p>
      <dl className="event-meta">
        <div>
          <dt>Status</dt>
          <dd>
            <span className={`status-pill status-${data.status}`}>
              {data.status}
            </span>
          </dd>
        </div>
        <div>
          <dt>Starts</dt>
          <dd>{formatDate(data.startAt)}</dd>
        </div>
        {data.endAt && (
          <div>
            <dt>Ends</dt>
            <dd>{formatDate(data.endAt)}</dd>
          </div>
        )}
        {data.location && (
          <div>
            <dt>Location</dt>
            <dd>{data.location}</dd>
          </div>
        )}
        {data.capacity ? (
          <div>
            <dt>Capacity</dt>
            <dd>
              {data.attendingCount ?? 0} / {data.capacity}{' '}
              {data.waitlistCount ? `(waitlist: ${data.waitlistCount})` : ''}
            </dd>
          </div>
        ) : null}
      </dl>
      <div className="rsvp-panel">
        <h3>RSVP</h3>
        {!user && <p className="muted">Sign in to RSVP.</p>}
        {user && (
          <div className="rsvp-actions">
            <button
              className="primary-btn"
              disabled={buttonsDisabled}
              onClick={() => upsert.mutate('yes')}
            >
              {isSavingAttending ? 'Saving…' : myRsvp?.status === 'yes' ? 'Attending ✓' : 'Attend'}
            </button>
            <button
              className="ghost-btn"
              disabled={buttonsDisabled}
              onClick={() => upsert.mutate('waitlist')}
            >
              {isSavingWaitlist ? 'Saving…' : myRsvp?.status === 'waitlist' ? 'On waitlist ✓' : 'Join waitlist'}
            </button>
            {myRsvp && (
              <button
                className="ghost-btn"
                disabled={buttonsDisabled}
                onClick={() => cancel.mutate()}
              >
                {isCanceling ? 'Canceling…' : 'Cancel RSVP'}
              </button>
            )}
          </div>
        )}
        {myRsvp && !isSavingAttending && !isSavingWaitlist && !isCanceling && (
          <p className="muted">
            Your status: <strong>{myRsvp.status}</strong>
          </p>
        )}
        {(upsert.error || cancel.error) && (
          <p className="error">
            {upsert.error instanceof Error
              ? upsert.error.message
              : cancel.error instanceof Error
                ? cancel.error.message
                : 'Failed to update RSVP. Check console for details.'}
          </p>
        )}
      </div>

      {/* Live Updates Section */}
      <div className="live-updates-panel">
        <div className="live-updates-header">
          <h3>Live Updates</h3>
          {isStaff && (
            <button
              className="ghost-btn"
              onClick={() => setShowLiveUpdateForm(!showLiveUpdateForm)}
            >
              {showLiveUpdateForm ? 'Cancel' : 'Post Update'}
            </button>
          )}
        </div>

        {isStaff && showLiveUpdateForm && (
          <div className="live-update-form">
            <select
              value={updateType}
              onChange={(e) => setUpdateType(e.target.value as any)}
              className="filter-select"
            >
              <option value="general">General</option>
              <option value="score">Score</option>
              <option value="status">Status</option>
              <option value="announcement">Announcement</option>
            </select>
            <input
              type="text"
              placeholder="Update title..."
              value={updateTitle}
              onChange={(e) => setUpdateTitle(e.target.value)}
              className="filter-input"
            />
            <textarea
              placeholder="Update content (optional)..."
              value={updateContent}
              onChange={(e) => setUpdateContent(e.target.value)}
              rows={2}
              className="form-grid textarea"
            />
            <button
              className="primary-btn"
              disabled={!updateTitle || createUpdate.isPending}
              onClick={() => {
                createUpdate.mutate(
                  { type: updateType, title: updateTitle, content: updateContent || undefined },
                  {
                    onSuccess: () => {
                      setUpdateTitle('')
                      setUpdateContent('')
                      setShowLiveUpdateForm(false)
                    },
                  }
                )
              }}
            >
              {createUpdate.isPending ? 'Posting...' : 'Post Update'}
            </button>
            {createUpdate.error && (
              <p className="error">
                {createUpdate.error instanceof Error
                  ? createUpdate.error.message
                  : 'Failed to post update'}
              </p>
            )}
          </div>
        )}

        {liveUpdates && liveUpdates.length > 0 ? (
          <div className="live-updates-feed">
            {liveUpdates.map((update) => (
              <div key={update.id} className="live-update-item">
                <div className="live-update-header">
                  <span className={`update-type-badge type-${update.type}`}>
                    {update.type}
                  </span>
                  <span className="muted">
                    {format(update.createdAt instanceof Date ? update.createdAt : update.createdAt.toDate(), 'MMM d, h:mm a')}
                  </span>
                </div>
                <h4>{update.title}</h4>
                {update.content && <p className="muted">{update.content}</p>}
                {update.metadata && Object.keys(update.metadata).length > 0 && (
                  <div className="update-metadata">
                    {Object.entries(update.metadata).map(([key, value]) => (
                      <span key={key} className="metadata-tag">
                        {key}: {String(value)}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="muted">No live updates yet.</p>
        )}
      </div>

      {/* Admin Status Management */}
      {isStaff && data && (
        <div className="admin-panel">
          <h3>Admin Actions</h3>
          <div className="admin-actions">
            <Link to={`/events/${eventId}/edit`} className="primary-btn">
              Edit Event
            </Link>
            <select
              value={data.status}
              onChange={(e) => {
                updateEvent.mutate(
                  { status: e.target.value as any },
                  {
                    onSuccess: () => {
                      // Status updated
                    },
                  }
                )
              }}
              className="filter-select"
              disabled={updateEvent.isPending}
            >
              <option value="scheduled">Scheduled</option>
              <option value="live">Live</option>
              <option value="ended">Ended</option>
            </select>
            {updateEvent.error && (
              <p className="error">
                {updateEvent.error instanceof Error
                  ? updateEvent.error.message
                  : 'Failed to update status'}
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  )
}

