import { type FormEvent, useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useEvent, useUpdateEvent } from '../hooks/useEvents'
import { format } from 'date-fns'

export function EditEventPage() {
  const { eventId } = useParams()
  const navigate = useNavigate()
  const { data: event, isLoading } = useEvent(eventId)
  const updateEvent = useUpdateEvent(eventId)

  const [title, setTitle] = useState('')
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  const [location, setLocation] = useState('')
  const [category, setCategory] = useState('')
  const [capacity, setCapacity] = useState<number | undefined>()
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState<'scheduled' | 'live' | 'ended'>('scheduled')

  useEffect(() => {
    if (event) {
      setTitle(event.title || '')
      setStart(
        event.startAt instanceof Date
          ? format(event.startAt, "yyyy-MM-dd'T'HH:mm")
          : format(event.startAt.toDate(), "yyyy-MM-dd'T'HH:mm")
      )
      setEnd(
        event.endAt
          ? event.endAt instanceof Date
            ? format(event.endAt, "yyyy-MM-dd'T'HH:mm")
            : format(event.endAt.toDate(), "yyyy-MM-dd'T'HH:mm")
          : ''
      )
      setLocation(event.location || '')
      setCategory(event.category || '')
      setCapacity(event.capacity)
      setDescription(event.description || '')
      setStatus(event.status)
    }
  }, [event])

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!title || !start) return

    const startDate = new Date(start)
    const endDate = end ? new Date(end) : undefined

    updateEvent.mutate(
      {
        title,
        description,
        category,
        location,
        capacity,
        startAt: startDate,
        endAt: endDate,
        status,
      },
      {
        onSuccess: () => {
          navigate(`/events/${eventId}`)
        },
      }
    )
  }

  if (isLoading) return <p>Loading event...</p>
  if (!event) return <p className="error">Event not found.</p>

  return (
    <section className="card">
      <h2>Edit Event</h2>
      <form className="form-grid" onSubmit={onSubmit}>
        <label>
          <span>Title</span>
          <input value={title} onChange={(e) => setTitle(e.target.value)} required />
        </label>
        <label>
          <span>Status</span>
          <select value={status} onChange={(e) => setStatus(e.target.value as any)}>
            <option value="scheduled">Scheduled</option>
            <option value="live">Live</option>
            <option value="ended">Ended</option>
          </select>
        </label>
        <label>
          <span>Starts</span>
          <input
            type="datetime-local"
            value={start}
            onChange={(e) => setStart(e.target.value)}
            required
          />
        </label>
        <label>
          <span>Ends (optional)</span>
          <input
            type="datetime-local"
            value={end}
            onChange={(e) => setEnd(e.target.value)}
          />
        </label>
        <label>
          <span>Location</span>
          <input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Gym, Hall, Field..."
          />
        </label>
        <label>
          <span>Category</span>
          <input
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Sports, Academic..."
          />
        </label>
        <label>
          <span>Capacity</span>
          <input
            type="number"
            value={capacity ?? ''}
            onChange={(e) =>
              setCapacity(e.target.value ? Number(e.target.value) : undefined)
            }
            placeholder="Optional"
          />
        </label>
        <label className="full-width">
          <span>Description</span>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
          />
        </label>
        <div className="form-actions">
          <button
            className="primary-btn"
            type="submit"
            disabled={updateEvent.isPending}
          >
            {updateEvent.isPending ? 'Saving...' : 'Save Changes'}
          </button>
          <button
            type="button"
            className="ghost-btn"
            onClick={() => navigate(`/events/${eventId}`)}
          >
            Cancel
          </button>
          {updateEvent.isSuccess && (
            <span className="success">Event updated!</span>
          )}
          {updateEvent.error && (
            <span className="error">
              Failed:{' '}
              {updateEvent.error instanceof Error
                ? updateEvent.error.message
                : String(updateEvent.error)}
            </span>
          )}
        </div>
      </form>
    </section>
  )
}

