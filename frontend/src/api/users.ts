import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore'
import { db } from '../firebase'

export type NotificationPreferences = {
  categories?: string[] // Categories to receive notifications for
  quietHoursStart?: string // e.g., "22:00"
  quietHoursEnd?: string // e.g., "08:00"
  eventReminders?: boolean
  rsvpUpdates?: boolean
  liveUpdates?: boolean
}

export type UserProfile = {
  id: string
  email?: string
  displayName?: string
  role?: 'admin' | 'staff' | 'student' | 'guardian'
  notificationPreferences?: NotificationPreferences
  fcmTokens?: string[]
  createdAt?: Date
  updatedAt?: Date
}

const userConverter = {
  toFirestore(data: Partial<UserProfile>) {
    const { id, createdAt, updatedAt, ...rest } = data
    return {
      ...rest,
      updatedAt: serverTimestamp(),
    }
  },
  fromFirestore(snapshot: any): UserProfile {
    const data = snapshot.data()
    return {
      id: snapshot.id,
      ...data,
      createdAt: data.createdAt?.toDate(),
      updatedAt: data.updatedAt?.toDate(),
    } as UserProfile
  },
}

export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  const ref = doc(db, 'users', userId).withConverter(userConverter)
  const snap = await getDoc(ref)
  return snap.exists() ? (snap.data() as UserProfile) : null
}

export async function createOrUpdateUserProfile(
  userId: string,
  data: Partial<UserProfile>
): Promise<void> {
  const ref = doc(db, 'users', userId)
  const existing = await getDoc(ref)
  
  const { id, createdAt, updatedAt, ...profileData } = data
  
  if (existing.exists()) {
    await updateDoc(ref, {
      ...profileData,
      updatedAt: serverTimestamp(),
    })
  } else {
    await setDoc(ref, {
      ...profileData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  }
}

export async function updateNotificationPreferences(
  userId: string,
  preferences: NotificationPreferences
): Promise<void> {
  const ref = doc(db, 'users', userId)
  await updateDoc(ref, {
    notificationPreferences: preferences,
    updatedAt: serverTimestamp(),
  })
}

