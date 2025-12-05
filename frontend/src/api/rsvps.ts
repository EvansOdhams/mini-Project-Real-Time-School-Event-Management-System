import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore'
import { db } from '../firebase'

export type RsvpStatus = 'yes' | 'no' | 'waitlist'

const rsvpConverter = {
  toFirestore(data: { status: RsvpStatus; updatedAt?: unknown }) {
    return {
      ...data,
      updatedAt: serverTimestamp(),
    }
  },
  fromFirestore(snapshot: any) {
    const data = snapshot.data()
    return { id: snapshot.id, ...data } as { id: string; status: RsvpStatus }
  },
}

export async function upsertRsvp(eventId: string, userId: string, status: RsvpStatus) {
  const ref = doc(collection(db, 'events', eventId, 'rsvps'), userId).withConverter(
    rsvpConverter,
  )
  try {
    await setDoc(ref, { status })
  } catch (error: any) {
    if (error?.code === 'permission-denied') {
      throw new Error('Permission denied. Make sure Firestore rules allow RSVP writes.')
    }
    throw error
  }
}

export async function deleteRsvp(eventId: string, userId: string) {
  const ref = doc(collection(db, 'events', eventId, 'rsvps'), userId)
  try {
    await deleteDoc(ref)
  } catch (error: any) {
    if (error?.code === 'permission-denied') {
      throw new Error('Permission denied. Make sure Firestore rules allow RSVP deletes.')
    }
    throw error
  }
}

export async function fetchMyRsvp(eventId: string, userId: string) {
  const ref = doc(collection(db, 'events', eventId, 'rsvps'), userId).withConverter(
    rsvpConverter,
  )
  const snap = await getDoc(ref)
  return snap.exists() ? snap.data() : null
}

