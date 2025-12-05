import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore'
import { db } from '../firebase'
import type { Event, EventStatus } from '../types'

const eventsRef = collection(db, 'events')

const eventConverter = {
  toFirestore(event: Omit<Event, 'id'>) {
    return {
      ...event,
      createdAt: serverTimestamp(),
    }
  },
  fromFirestore(snapshot: any): Event {
    const data = snapshot.data()
    return { 
      id: snapshot.id, 
      ...data,
      startAt: data.startAt,
      endAt: data.endAt,
    } as Event
  },
}

export async function fetchEvents(options?: { upcomingOnly?: boolean }) {
  const constraints = [
    orderBy('startAt', 'asc'),
    limit(25),
  ] as Parameters<typeof query>[1][]

  if (options?.upcomingOnly) {
    constraints.unshift(where('startAt', '>=', Timestamp.now()))
  }

  try {
    const q = query(eventsRef.withConverter(eventConverter), ...constraints)
    const snap = await getDocs(q)
    const events = snap.docs.map((d) => d.data() as Event)
    console.log(`[fetchEvents] Loaded ${events.length} events (upcomingOnly: ${options?.upcomingOnly})`)
    return events
  } catch (error: any) {
    console.error('[fetchEvents] Error loading events:', error)
    if (error?.code === 'permission-denied') {
      throw new Error('Permission denied. Make sure Firestore rules allow reading events.')
    }
    if (error?.code === 'failed-precondition') {
      throw new Error('Missing Firestore index. Check console for index creation link.')
    }
    throw error
  }
}

export async function fetchEventById(id: string) {
  const ref = doc(eventsRef, id).withConverter(eventConverter)
  const snap = await getDoc(ref)
  if (!snap.exists()) return null
  return snap.data()
}

// Real-time subscription for events list
export function subscribeToEvents(
  options: { upcomingOnly?: boolean },
  onNext: (events: Event[]) => void,
  onError?: (error: Error) => void
): () => void {
  const constraints = [
    orderBy('startAt', 'asc'),
    limit(25),
  ] as Parameters<typeof query>[1][]

  if (options.upcomingOnly) {
    constraints.unshift(where('startAt', '>=', Timestamp.now()))
  }

  const q = query(eventsRef.withConverter(eventConverter), ...constraints)
  
  return onSnapshot(
    q,
    (snapshot) => {
      const events = snapshot.docs.map((d) => d.data() as Event)
      console.log(`[subscribeToEvents] Snapshot received: ${events.length} events (upcomingOnly: ${options.upcomingOnly})`)
      onNext(events)
    },
    (error) => {
      console.error('[subscribeToEvents] Subscription error:', error)
      if (error.code === 'permission-denied') {
        console.error('[subscribeToEvents] Permission denied - check Firestore rules are deployed!')
      }
      onError?.(error as Error)
    }
  )
}

// Real-time subscription for single event
export function subscribeToEvent(
  eventId: string,
  onNext: (event: Event | null) => void,
  onError?: (error: Error) => void
): () => void {
  const ref = doc(eventsRef, eventId).withConverter(eventConverter)
  
  return onSnapshot(
    ref,
    (snapshot) => {
      onNext(snapshot.exists() ? (snapshot.data() as Event) : null)
    },
    (error) => {
      console.error('Event subscription error:', error)
      onError?.(error as Error)
    }
  )
}

export type CreateEventInput = {
  title: string
  description?: string
  category?: string
  location?: string
  startAt: Date
  endAt?: Date
  capacity?: number
  visibility?: 'public' | 'private'
}

export async function createEvent(input: CreateEventInput, userId?: string) {
  const payload: Record<string, unknown> = {
    title: input.title,
    description: input.description,
    category: input.category,
    location: input.location,
    startAt: Timestamp.fromDate(input.startAt),
    status: 'scheduled',
    visibility: input.visibility ?? 'public',
    capacity: input.capacity,
    attendingCount: 0,
    waitlistCount: 0,
    createdBy: userId,
  }

  if (input.endAt) {
    payload.endAt = Timestamp.fromDate(input.endAt)
  }

  try {
    console.log('[createEvent] Attempting to create event:', payload)
    const ref = await addDoc(eventsRef.withConverter(eventConverter), payload)
    console.log('[createEvent] Event created successfully with ID:', ref.id)
    return ref.id
  } catch (error: any) {
    console.error('[createEvent] Error creating event:', error)
    if (error?.code === 'permission-denied') {
      throw new Error('Permission denied. Make sure Firestore rules allow event creation and you have staff role. Check DEPLOY_FIRESTORE_RULES.md for setup instructions.')
    }
    if (error?.code === 'failed-precondition') {
      throw new Error('Missing Firestore index. Check console for index creation link.')
    }
    throw error
  }
}

export type UpdateEventInput = Partial<CreateEventInput> & {
  status?: EventStatus
}

export async function updateEvent(eventId: string, input: UpdateEventInput) {
  const ref = doc(eventsRef, eventId)
  const payload: Record<string, unknown> = {}

  if (input.title !== undefined) payload.title = input.title
  if (input.description !== undefined) payload.description = input.description
  if (input.category !== undefined) payload.category = input.category
  if (input.location !== undefined) payload.location = input.location
  if (input.startAt !== undefined) payload.startAt = Timestamp.fromDate(input.startAt)
  if (input.endAt !== undefined) {
    payload.endAt = input.endAt ? Timestamp.fromDate(input.endAt) : null
  }
  if (input.status !== undefined) payload.status = input.status
  if (input.visibility !== undefined) payload.visibility = input.visibility
  if (input.capacity !== undefined) payload.capacity = input.capacity

  try {
    await updateDoc(ref, payload)
  } catch (error: any) {
    if (error?.code === 'permission-denied') {
      throw new Error('Permission denied. Make sure Firestore rules allow event updates and you have staff role.')
    }
    throw error
  }
}

