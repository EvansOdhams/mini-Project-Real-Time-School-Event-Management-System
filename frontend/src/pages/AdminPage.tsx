import { type FormEvent, useState } from 'react'
import { useCreateEvent } from '../hooks/useEvents'

export function AdminPage() {
  const [title, setTitle] = useState('')
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  const [location, setLocation] = useState('')
  const [category, setCategory] = useState('')
  const [capacity, setCapacity] = useState<number | undefined>()
  const [description, setDescription] = useState('')
  const mutation = useCreateEvent()

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!title || !start) {
      return
    }

    const startDate = new Date(start)
    const endDate = end ? new Date(end) : undefined

    mutation.mutate(
      {
        title,
        description,
        category,
        location,
        capacity,
        startAt: startDate,
        endAt: endDate,
      },
      {
        onSuccess: () => {
          setTitle('')
          setStart('')
          setEnd('')
          setLocation('')
          setCategory('')
          setCapacity(undefined)
          setDescription('')
        },
      },
    )
  }

  return (
    <section className="card">
      <h2>Admin</h2>
      <p>Create a new event (writes to Firestore).</p>
      <form className="form-grid" onSubmit={onSubmit}>
        <label>
          <span>Title</span>
          <input value={title} onChange={(e) => setTitle(e.target.value)} />
        </label>
        <label>
          <span>Starts</span>
          <input
            type="datetime-local"
            value={start}
            onChange={(e) => setStart(e.target.value)}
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
            disabled={mutation.isPending || mutation.isSuccess}
          >
            {mutation.isPending ? 'Saving…' : mutation.isSuccess ? 'Saved!' : 'Create event'}
          </button>
          {mutation.isSuccess && (
            <span className="success">Event created! It should appear in the list automatically.</span>
          )}
          {mutation.error && (
            <span className="error">
              Failed:{' '}
              {mutation.error instanceof Error
                ? mutation.error.message
                : String(mutation.error)}
              <br />
              <small>Check browser console for details. Make sure Firestore rules are deployed.</small>
            </span>
          )}
        </div>
      </form>
    </section>
  )
}

