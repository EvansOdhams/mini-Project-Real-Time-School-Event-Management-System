import { useState, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useEvents, useEventsRealtime } from '../hooks/useEvents'
import { formatDate } from '../utils/dates'
import { CalendarView } from '../components/CalendarView'

type ViewMode = 'list' | 'calendar'

export function EventsPage() {
  const [showUpcomingOnly, setShowUpcomingOnly] = useState(false)
  const [viewMode, setViewMode] = useState<ViewMode>('list')
  const [categoryFilter, setCategoryFilter] = useState<string>('')
  const [locationFilter, setLocationFilter] = useState<string>('')
  const navigate = useNavigate()
  
  const { data, isLoading, error } = useEvents(showUpcomingOnly)
  // Enable real-time updates
  useEventsRealtime(showUpcomingOnly)

  // Filter events
  const filteredEvents = useMemo(() => {
    if (!data) return []
    return data.filter((event) => {
      if (categoryFilter && event.category !== categoryFilter) return false
      if (locationFilter && event.location?.toLowerCase().includes(locationFilter.toLowerCase()) === false) return false
      return true
    })
  }, [data, categoryFilter, locationFilter])

  // Get unique categories
  const categories = useMemo(() => {
    if (!data) return []
    const cats = new Set(data.map(e => e.category).filter(Boolean))
    return Array.from(cats).sort()
  }, [data])

  return (
    <section className="card">
      <div className="events-page-header">
        <h2>{showUpcomingOnly ? 'Upcoming events' : 'All events'}</h2>
        <div className="events-page-controls">
          <div className="view-mode-toggle">
            <button
              className={viewMode === 'list' ? 'active' : ''}
              onClick={() => setViewMode('list')}
            >
              List
            </button>
            <button
              className={viewMode === 'calendar' ? 'active' : ''}
              onClick={() => setViewMode('calendar')}
            >
              Calendar
            </button>
          </div>
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={showUpcomingOnly}
              onChange={(e) => setShowUpcomingOnly(e.target.checked)}
            />
            <span>Upcoming only</span>
          </label>
        </div>
      </div>

      <div className="events-filters">
        {categories.length > 0 && (
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="filter-select"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        )}
        <input
          type="text"
          placeholder="Filter by location..."
          value={locationFilter}
          onChange={(e) => setLocationFilter(e.target.value)}
          className="filter-input"
        />
      </div>

      {isLoading && <p>Loading events…</p>}
      {error && <p className="error">Failed to load events.</p>}
      {!isLoading && !error && (!filteredEvents || filteredEvents.length === 0) && (
        <p className="placeholder">
          {showUpcomingOnly ? 'No upcoming events.' : 'No events match your filters.'}
        </p>
      )}

      {viewMode === 'calendar' ? (
        <CalendarView
          events={filteredEvents}
          onEventClick={(eventId) => navigate(`/events/${eventId}`)}
        />
      ) : (
        <div className="event-grid">
          {filteredEvents.map((event) => (
            <article key={event.id} className="event-card">
              <header className="event-card__head">
                <div>
                  <p className="eyebrow">{event.category || 'General'}</p>
                  <h3>{event.title}</h3>
                </div>
                <span className={`status-pill status-${event.status}`}>
                  {event.status}
                </span>
              </header>
              <p className="muted">{event.description || 'No description yet.'}</p>
              <dl className="event-meta">
                <div>
                  <dt>Starts</dt>
                  <dd>{formatDate(event.startAt)}</dd>
                </div>
                {event.location ? (
                  <div>
                    <dt>Location</dt>
                    <dd>{event.location}</dd>
                  </div>
                ) : null}
              </dl>
              <footer className="event-card__footer">
                <Link to={`/events/${event.id}`} className="primary-link">
                  View details
                </Link>
              </footer>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

