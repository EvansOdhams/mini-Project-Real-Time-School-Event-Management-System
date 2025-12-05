import {
  addDoc,
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore'
import { db } from '../firebase'

export type LiveUpdate = {
  id: string
  eventId: string
  type: 'score' | 'status' | 'announcement' | 'general'
  title: string
  content?: string
  metadata?: Record<string, unknown>
  createdAt: Timestamp | Date
  createdBy?: string
}

const liveUpdateConverter = {
  toFirestore(data: Omit<LiveUpdate, 'id' | 'createdAt'>) {
    return {
      ...data,
      createdAt: serverTimestamp(),
    }
  },
  fromFirestore(snapshot: any): LiveUpdate {
    const data = snapshot.data()
    return {
      id: snapshot.id,
      ...data,
      createdAt: data.createdAt?.toDate() || new Date(),
    } as LiveUpdate
  },
}

export function subscribeToLiveUpdates(
  eventId: string,
  onNext: (updates: LiveUpdate[]) => void,
  onError?: (error: Error) => void
): () => void {
  const updatesRef = collection(db, 'events', eventId, 'live_updates')
  const q = query(
    updatesRef.withConverter(liveUpdateConverter),
    orderBy('createdAt', 'desc'),
    limit(50)
  )

  return onSnapshot(
    q,
    (snapshot) => {
      const updates = snapshot.docs.map((d) => d.data() as LiveUpdate)
      onNext(updates)
    },
    (error) => {
      console.error('Live updates subscription error:', error)
      onError?.(error as Error)
    }
  )
}

export type CreateLiveUpdateInput = {
  eventId: string
  type: LiveUpdate['type']
  title: string
  content?: string
  metadata?: Record<string, unknown>
}

export async function createLiveUpdate(
  input: CreateLiveUpdateInput,
  userId?: string
) {
  const updatesRef = collection(db, 'events', input.eventId, 'live_updates')
  const payload = {
    eventId: input.eventId,
    type: input.type,
    title: input.title,
    content: input.content,
    metadata: input.metadata,
    createdBy: userId,
  }

  try {
    const ref = await addDoc(updatesRef.withConverter(liveUpdateConverter), payload)
    return ref.id
  } catch (error: any) {
    if (error?.code === 'permission-denied') {
      throw new Error('Permission denied. Only staff can post live updates.')
    }
    throw error
  }
}

