import { useState } from 'react'

export default function ActionItems({ items }) {
  const [statuses, setStatuses] = useState({})

  if (!items || items.length === 0) return null

  const toggleStatus = (index) => {
    setStatuses((prev) => ({
      ...prev,
      [index]: prev[index] === 'done' ? 'pending' : 'done',
    }))
  }

  const downloadCSV = () => {
    const headers = ['Task', 'Assignee', 'Deadline', 'Status']
    const rows = items.map((item, i) => [
      item.task,
      item.assignee || '',
      item.deadline || '',
      statuses[i] === 'done' ? 'Completed' : 'Pending',
    ])
    const csv = [headers, ...rows].map(r => r.map(c => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'action-items.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <section className="output-section">
      <div className="section-header">
        <h2>Action Items ({items.length})</h2>
        <button className="btn btn-ghost" onClick={downloadCSV}>
          Export CSV
        </button>
      </div>

      <div className="action-items-list">
        {items.map((item, i) => (
          <div
            key={i}
            className={`action-item ${statuses[i] === 'done' ? 'completed' : ''}`}
            onClick={() => toggleStatus(i)}
          >
            <div className="action-checkbox">
              <div className={`checkbox ${statuses[i] === 'done' ? 'checked' : ''}`}>
                {statuses[i] === 'done' && '✓'}
              </div>
            </div>
            <div className="action-body">
              <p className="action-task">{item.task}</p>
              <div className="action-meta">
                {item.assignee && (
                  <span className="action-assignee">@{item.assignee}</span>
                )}
                {item.deadline && (
                  <span className="action-deadline">Due: {item.deadline}</span>
                )}
              </div>
            </div>
            <span className={`action-status ${statuses[i] === 'done' ? 'status-done' : 'status-pending'}`}>
              {statuses[i] === 'done' ? 'Done' : 'Pending'}
            </span>
          </div>
        ))}
      </div>
    </section>
  )
}
