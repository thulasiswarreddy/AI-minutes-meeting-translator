export default function Header({ onReset }) {
  return (
    <header className="app-header">
      <div className="header-content">
        <h1 className="header-title" onClick={onReset}>
          <span className="header-icon">&#9670;</span>
          Meeting Minutes AI
        </h1>
        <p className="header-subtitle">
          Upload a recording or speak live &mdash; AI generates structured minutes &amp; action items
        </p>
      </div>
    </header>
  )
}
