export default function MeetingMinutes({ data }) {
  if (!data) return null

  return (
    <section className="output-section">
      <div className="section-header">
        <h2>Meeting Minutes</h2>
        <button className="btn btn-ghost" onClick={() => window.print()}>
          Print
        </button>
      </div>

      <div className="minutes-card">
        <div className="minutes-header">
          <h3>{data.title}</h3>
          <div className="minutes-meta">
            <span><strong>Date:</strong> {data.date}</span>
            <span><strong>Attendees:</strong> {data.attendees.join(', ')}</span>
          </div>
        </div>

        <div className="minutes-section">
          <h4>Summary</h4>
          <p>{data.summary}</p>
        </div>

        <div className="minutes-section">
          <h4>Key Discussion Points</h4>
          <ul className="points-list">
            {data.keyPoints.map((point, i) => (
              <li key={i}>{point}</li>
            ))}
          </ul>
        </div>

        <div className="minutes-section">
          <h4>Decisions Made</h4>
          <ul className="decisions-list">
            {data.decisions.map((d, i) => (
              <li key={i}>{d}</li>
            ))}
          </ul>
        </div>

        {data.nextMeeting !== 'TBD' && (
          <div className="minutes-section next-meeting">
            <h4>Next Meeting</h4>
            <p>{data.nextMeeting}</p>
          </div>
        )}
      </div>
    </section>
  )
}
