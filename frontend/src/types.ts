import type { Timestamp } from 'firebase/firestore'

export type EventStatus = 'scheduled' | 'live' | 'ended'
export type EventVisibility = 'public' | 'private'

export type Event = {
  id: string
  title: string
  description?: string
  category?: string
  location?: string
  startAt: Timestamp
  endAt?: Timestamp
  status: EventStatus
  visibility: EventVisibility
  capacity?: number
  attendingCount?: number
  waitlistCount?: number
  createdBy?: string
}

