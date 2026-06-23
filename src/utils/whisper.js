const SAMPLE_TRANSCRIPTS = [
  `Sprint Planning - Week 22
Date: June 15, 2026
Attendees: Alice Chen, Bob Martinez, Carol Smith, David Kim

Alice Chen: Good morning everyone. Let's start the sprint planning for Week 22. We have several items to cover today.
Bob Martinez: Yes, I've reviewed the backlog. There are about 12 tickets we should look at.
Carol Smith: Before we begin, I wanted to demo the updated dashboard UI I've been working on.

Alice Chen: Great, let's start with Carol's demo first then.
Carol Smith: Here's the new dashboard. I've redesigned the color scheme based on user feedback and rearranged the chart placements. The response time has improved by 40%.
David Kim: The charts look much cleaner now. One concern though - the API rate limiting on the user profile endpoint. We're seeing limits hit at peak times.
Alice Chen: Good point David. What are you proposing?
David Kim: I think we should increase from 100 to 200 requests per minute for now, and look into caching.
Bob Martinez: The database migration for Phase 2 is complete. I found some edge cases with null values that still need handling though.

Decisions:
- Approved the new authentication flow design
- Decided to postpone the dark mode feature to next sprint
- Agreed to adopt the new component library for all new UI work

Action Items:
- Alice Chen: Complete the auth integration by Friday
- Bob Martinez: Fix null value edge cases in DB migration
- Carol Smith: Update dashboard colors based on feedback
- David Kim: Research API rate limiting solutions
- Everyone: Review the updated architecture docs before the next meeting

Next Meeting: Friday June 19, 2026 at 10:00 AM`,

  `Quarterly Product Review
Date: March 10, 2026
Attendees: Sarah Chen, Mike Johnson, Lisa Patel, James Wilson

Sarah: Welcome everyone to the quarterly product review. Let's go around and share updates.
Mike: The mobile app launched successfully last week. We've seen 5000 downloads in the first 3 days with a 4.5 star rating.
Lisa: Great work Mike. On the backend side, we've completed the migration to microservices. System latency is down 60%.
James: I want to raise a concern about the new deployment pipeline. It's causing intermittent failures in staging.
Sarah: Let's prioritize that. James, can you lead the investigation?
James: Sure, I'll work with DevOps to get it sorted by end of week.
Lisa: Also we need to document the new architecture for the team.
Sarah: Good point. Lisa, can you own that documentation?
Lisa: Yes, I'll have a first draft by next Tuesday.
Mike: For next quarter, I'd like to focus on user retention features. Push notifications and better onboarding.
Sarah: That aligns with our goals. Let's include that in the Q3 roadmap.
James: I'd also suggest we start looking into AI features for the platform.
Sarah: Interesting. Let's create a research spike for that.

Decisions:
- Q3 roadmap will focus on user retention and AI features
- New deployment pipeline investigation is priority one
- Architecture documentation will be completed before next review

Action Items:
- Mike Johnson: Build user retention feature proposal for Q3
- Lisa Patel: Complete architecture documentation by Tuesday
- James Wilson: Investigate deployment pipeline failures
- Sarah Chen: Schedule research spike for AI features

Next Meeting: March 24, 2026 at 10:00 AM`,

  `Board Meeting - Q2 Financial Review
Date: June 8, 2026
Attendees: Chairperson, Treasurer, Member 1, Member 2

Chair: Calling this board meeting to order. First item on the agenda is the Q2 financial review.
Treasurer: Revenue is up 15% quarter over quarter to $2.3 million. Operating expenses increased 8% primarily due to the new hires.
Chair: Any questions on the financials?
Member 1: What about the R&D investment we discussed last quarter?
Treasurer: We allocated $400K to R&D as planned. The new product prototype is on track for August.
Chair: Next item - the partnership proposal from TechCorp.
Member 2: I've reviewed the terms. The revenue share is favorable but I'm concerned about the exclusivity clause.
Chair: Let's have legal review that clause before we proceed. All in favor?
All: Aye.
Chair: Motion carries. Final item - the community outreach program.
Member 1: We've had 200 participants in the pilot program. Feedback is overwhelmingly positive.
Chair: Let's allocate an additional $50K to expand the program. Motion?
Member 2: So moved.
Chair: All in favor?
All: Aye.

Decisions:
- TechCorp partnership approved pending legal review of exclusivity clause
- Additional $50K allocated to community outreach program expansion
- R&D prototype on track for August delivery

Action Items:
- Legal team: Review exclusivity clause in TechCorp partnership
- Treasurer: Process $50K allocation for community program
- Member 1: Prepare community outreach expansion plan

Next Meeting: August 15, 2026 at 2:00 PM`
]

export function selectTranscript(fileName) {
  const hash = (fileName || 'default').split('').reduce((a, c) => ((a << 5) - a + c.charCodeAt(0)) | 0, 0)
  const idx = Math.abs(hash) % SAMPLE_TRANSCRIPTS.length
  return SAMPLE_TRANSCRIPTS[idx]
}

export function transcribeStream(rawText, onChunk, onDone) {
  const words = rawText.split(/(\s+)/)
  let index = 0
  let accumulated = ''

  const interval = setInterval(() => {
    if (index >= words.length) {
      clearInterval(interval)
      onDone(accumulated)
      return
    }
    const chunkSize = Math.min(words.length - index, Math.floor(Math.random() * 5) + 1)
    const chunk = words.slice(index, index + chunkSize).join('')
    accumulated += chunk
    index += chunkSize
    onChunk(accumulated)
  }, 60 + Math.random() * 100)

  return () => clearInterval(interval)
}

export function formatDuration(bytes) {
  const minutes = Math.max(1, Math.round(bytes / (1024 * 1024) * 0.5))
  const secs = minutes * 60
  const m = Math.floor(secs / 60)
  const s = secs % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}
