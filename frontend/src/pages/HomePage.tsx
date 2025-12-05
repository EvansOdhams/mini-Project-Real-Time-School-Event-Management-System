export function HomePage() {
  return (
    <section className="card">
      <h1>Welcome</h1>
      <p>
        This app streams real-time school event updates (sports, academic,
        clubs), RSVPs with waitlists, and push notifications via Firebase.
      </p>
      <ul className="feature-list">
        <li>Calendar and list views of upcoming events</li>
        <li>Live status and score updates</li>
        <li>RSVP with capacity and waitlist handling</li>
        <li>Push notifications and preferences</li>
        <li>Admin console for creating and updating events</li>
      </ul>
    </section>
  )
}

