import { format } from 'date-fns'
import type { Timestamp } from 'firebase/firestore'

export function formatDate(ts?: Timestamp, pattern = 'MMM d, yyyy p') {
  if (!ts) return 'TBD'
  return format(ts.toDate(), pattern)
}

