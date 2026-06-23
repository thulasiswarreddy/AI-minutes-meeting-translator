function extractTitle(text) {
  const titlePatterns = [
    /(?:^|\n)(?:#\s*|Meeting:\s*|Title:\s*|Subject:\s*|Topic:\s*|Agenda:\s*)(.+)/im,
    /(?:^|\n)(.{10,100}?)(?:Meeting|Minutes|Discussion)/im,
  ]
  for (const p of titlePatterns) {
    const m = text.match(p)
    if (m) return m[1].trim()
  }
  const lines = text.split('\n').filter(l => l.trim())
  if (lines.length > 0 && lines[0].trim().length > 3) return lines[0].trim()
  return 'Team Meeting'
}

function extractDate(text) {
  const datePatterns = [
    /(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})/,
    /(?:Date:\s*|on\s+)?([A-Z][a-z]+ \d{1,2},?\s*\d{4})/i,
    /(?:Date:\s*|on\s+)?(\d{1,2}(?:st|nd|rd|th)?\s+(?:of\s+)?[A-Z][a-z]+\s*\d{4})/i,
    /(?:^|\n)(?:Date|When):\s*(.+)/im,
  ]
  for (const p of datePatterns) {
    const m = text.match(p)
    if (m) return m[1].trim()
  }
  const d = new Date()
  return d.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
}

function extractAttendees(text) {
  const set = new Set()
  const patterns = [
    /(?:Attendees?|Participants|Present|Who|People):\s*(.+)/im,
    /(?:^|\n)[-*]\s*(@?\w[\w\s.]+?)(?:\s*\(.+?\))?\s*$/im,
  ]
  for (const p of patterns) {
    const m = text.match(p)
    if (m) {
      m[1].split(/[,;]\s*/).forEach(n => {
        const name = n.trim().replace(/^@/, '')
        if (name && name.length > 1) set.add(name)
      })
    }
  }
  const nameRegex = /\b([A-Z][a-z]{2,}(?:\s+[A-Z][a-z]{2,})+)\b/g
  let match
  while ((match = nameRegex.exec(text)) !== null) {
    const name = match[1].trim()
    if (name.length > 2 && !/^(?:January|February|March|April|May|June|July|August|September|October|November|December|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)$/i.test(name.split(' ')[0])) {
      set.add(name)
    }
  }
  return set.size > 0 ? [...set].slice(0, 15) : ['Team Members']
}

function extractKeyPoints(text) {
  const points = []
  const lines = text.split('\n')
  let inSection = false

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim()
    if (!line) continue

    const sectionHeaders = /(?:key\s*(?:points|discussions?|topics?)|discussion\s*points|main\s*topics|agenda|summary\s*of\s*discussion)/i
    if (sectionHeaders.test(line) && line.length < 50) {
      inSection = true
      continue
    }

    if (/^(?:action\s*items|next\s*steps|decisions?|conclusion|closing)/i.test(line) && line.length < 50) {
      inSection = false
      continue
    }

    if (inSection || /^[-*•]\s+/.test(line) || /^\d+[.)]\s+/.test(line)) {
      const clean = line.replace(/^[-*•]\s+/, '').replace(/^\d+[.)]\s+/, '')
      if (clean.length > 10) points.push(clean)
    }
  }

  if (points.length < 3) {
    const bulletLines = lines
      .filter(l => /^[-*•]\s+/.test(l.trim()) || /^\d+[.)]\s+/.test(l.trim()))
      .map(l => l.trim().replace(/^[-*•]\s+/, '').replace(/^\d+[.)]\s+/, ''))
      .filter(l => l.length > 10)
    points.push(...bulletLines)
  }

  if (points.length < 3) {
    const meaningful = lines
      .map(l => l.trim())
      .filter(l => l.length > 20 && l.length < 300 && !/^(?:Attendees?|Date|Meeting|Title|Subject|Action|Next|Decision|Note)/i.test(l))
      .slice(0, 6)
    points.push(...meaningful)
  }

  return points.slice(0, 10)
}

function extractDecisions(text) {
  const decisions = []
  const lines = text.split('\n')
  let inSection = false

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim()
    if (!line) continue

    if (/^(?:decisions?|agreed|consensus|outcome|resolution)/i.test(line) && line.length < 50) {
      inSection = true
      continue
    }
    if (/^(?:action\s*items|next\s*steps|key\s*points|closing)/i.test(line) && line.length < 50) {
      inSection = false
      continue
    }

    if (inSection || /decided|agreed|approved|resolved|chosen|selected|consensus/i.test(line)) {
      if (inSection && (line.startsWith('-') || line.startsWith('*') || line.startsWith('•'))) {
        decisions.push(line.replace(/^[-*•]\s+/, ''))
      } else if (/decided|agreed|approved|resolved|consensus/i.test(line) && line.length > 10) {
        decisions.push(line)
      }
    }
  }

  if (decisions.length === 0) {
    const decisionLines = lines.filter(l =>
      /(?:decided|agreed|approved|resolved|consensus|will (?:be|move|adopt|use|implement)|voted)/i.test(l)
    )
    decisions.push(...decisionLines.map(l => l.trim()))
  }

  return decisions.length > 0 ? decisions.slice(0, 5) : ['No formal decisions recorded.']
}

function extractActionItems(text) {
  const items = []
  const lines = text.split('\n')
  let inSection = false

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim()
    if (!line) continue

    if (/^(?:action\s*items?|next\s*steps?|to\s*-?\s*do|todo|follow\s*-?\s*ups?|tasks?|assignments?|owners?)/i.test(line) && line.length < 50) {
      inSection = true
      continue
    }
    if (/^(?:key\s*points|decisions?|closing|meeting\s*adjourned)/i.test(line) && line.length < 50) {
      inSection = false
      continue
    }

    if (inSection || /^(?:action|todo|task|assign|owner)/i.test(line) || /^[-*•]\s+/.test(line)) {
      const clean = line.replace(/^[-*•]\s+/, '').trim()
      if (inSection && clean.length > 5) {
        items.push(clean)
      }
    }
  }

  if (items.length < 2) {
    const actionLines = lines.filter(l =>
      /(?:will|shall|needs?\s+to|responsible|accountable|due\s*:|deadline|by\s+|assign|owner)/i.test(l)
    )
    items.push(...actionLines.map(l => l.trim()).filter(l => l.length > 10))
  }

  if (items.length < 2) {
    const meaningful = lines
      .map(l => l.trim())
      .filter(l => l.length > 15 && l.length < 200 && /(?:implement|create|review|update|fix|build|test|deploy|write|prepare|send|schedule|organize|research|investigate|follow|complete|finish|deliver|setup|configure|migrate|refactor|optimize)/i.test(l))
      .slice(0, 8)
    items.push(...meaningful)
  }

  return items.length > 0 ? items.map(i => parseActionItem(i)) : [{ task: 'Review meeting notes and follow up on outstanding items', assignee: 'Team', deadline: 'Next meeting' }]
}

function parseActionItem(raw) {
  const item = { task: raw, assignee: '', deadline: '' }

  const assigneeMatch = raw.match(/(?:assign(?:ed)?\s+to|owner:?|responsible:?|by:?)\s*(@?\w[\w\s.]+?)(?=\s*(?:due|deadline|,|$))/i)
  if (assigneeMatch) item.assignee = assigneeMatch[1].trim().replace(/^@/, '')

  const deadlineMatch = raw.match(/(?:due:?|deadline:?|by:?)\s*(.+?)(?:\s*$|[,;])/i)
  if (deadlineMatch) item.deadline = deadlineMatch[1].trim()

  const verbMatch = raw.match(/^(.*?)(?:assign(?:ed)?\s+to|owner:|responsible:|due:|deadline:).*$/i)
  if (verbMatch) item.task = verbMatch[1].trim()

  item.task = item.task.replace(/^[-*•]\s+/, '').trim()
  if (!item.assignee) {
    const namePattern = /\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+))\b/
    const nm = item.task.match(namePattern)
    if (nm) item.assignee = nm[1]
  }

  return item
}

function extractNextMeeting(text) {
  const patterns = [
    /(?:next\s+meeting|follow[- ]up)\s*:?\s*(.+)/im,
    /(?:next|upcoming)\s+(?:meeting|call|sync)\s*(?::|on|will be|is|at)?\s*(.+)/im,
  ]
  for (const p of patterns) {
    const m = text.match(p)
    if (m) return m[1].trim()
  }
  return 'TBD'
}

function summarize(text) {
  const lines = text.split('\n').filter(l => l.trim().length > 20)
  if (lines.length <= 3) return text
  const important = lines.filter(l =>
    /(?:discussed|presented|reviewed|updated|proposed|decided|agreed|launched|completed|started|introduced|demonstrated|announced|goal|objective|milestone|key|important|crucial|critical|major)/i.test(l)
  )
  if (important.length >= 2) return important.slice(0, 4).join(' ')
  return lines.slice(0, 3).join(' ')
}

export function generateMinutes(transcript) {
  if (!transcript || transcript.trim().length < 10) return null

  const text = transcript.trim()
  const keyPoints = extractKeyPoints(text)
  const decisions = extractDecisions(text)
  const actionItems = extractActionItems(text)

  return {
    title: extractTitle(text),
    date: extractDate(text),
    attendees: extractAttendees(text),
    summary: summarize(text),
    keyPoints,
    decisions,
    actionItems,
    nextMeeting: extractNextMeeting(text),
    raw: text,
    generatedAt: new Date().toISOString(),
  }
}
