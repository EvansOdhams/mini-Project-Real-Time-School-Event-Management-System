import { useState } from 'react'
import Calendar from 'react-calendar'
import 'react-calendar/dist/Calendar.css'
import { format, isSameDay, startOfDay } from 'date-fns'
import type { Event } from '../types'
import { formatDate } from '../utils/dates'
import './CalendarView.css'

type CalendarViewProps = {
  events: Event[]
  onEventClick: (eventId: string) => void
}

export function CalendarView({ events, onEventClick }: CalendarViewProps) {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())

  // Group events by date
  const eventsByDate = new Map<string, Event[]>()
  events.forEach((event) => {
    const eventDate = startOfDay(
      event.startAt instanceof Date ? event.startAt : event.startAt.toDate()
    )
    const dateKey = format(eventDate, 'yyyy-MM-dd')
    if (!eventsByDate.has(dateKey)) {
      eventsByDate.set(dateKey, [])
    }
    eventsByDate.get(dateKey)!.push(event)
  })

  // Mark dates with events
  const tileContent = ({ date }: { date: Date }) => {
    const dateKey = format(startOfDay(date), 'yyyy-MM-dd')
    const dayEvents = eventsByDate.get(dateKey) || []
    if (dayEvents.length === 0) return null
    return (
      <div className="calendar-event-indicator">
        <span className="calendar-event-count">{dayEvents.length}</span>
      </div>
    )
  }

  // Highlight dates with events
  const tileClassName = ({ date }: { date: Date }) => {
    const dateKey = format(startOfDay(date), 'yyyy-MM-dd')
    const dayEvents = eventsByDate.get(dateKey) || []
    if (dayEvents.length > 0) return 'has-events'
    return null
  }

  const selectedDateEvents = eventsByDate.get(format(startOfDay(selectedDate), 'yyyy-MM-dd')) || []

  return (
    <div className="calendar-view">
      <div className="calendar-container">
        <Calendar
          onChange={(value) => setSelectedDate(value as Date)}
          value={selectedDate}
          tileContent={tileContent}
          tileClassName={tileClassName}
          className="event-calendar"
        />
      </div>
      <div className="calendar-events-list">
        <h3>
          {isSameDay(selectedDate, new Date())
            ? "Today's Events"
            : `Events on ${format(selectedDate, 'MMMM d, yyyy')}`}
        </h3>
        {selectedDateEvents.length === 0 ? (
          <p className="muted">No events on this date.</p>
        ) : (
          <div className="calendar-events-grid">
            {selectedDateEvents.map((event) => (
              <div
                key={event.id}
                className="calendar-event-card"
                onClick={() => onEventClick(event.id)}
              >
                <div className="calendar-event-card__header">
                  <span className={`status-pill status-${event.status}`}>
                    {event.status}
                  </span>
                  <span className="eyebrow">{event.category || 'General'}</span>
                </div>
                <h4>{event.title}</h4>
                <p className="muted">{formatDate(event.startAt)}</p>
                {event.location && (
                  <p className="muted">📍 {event.location}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

