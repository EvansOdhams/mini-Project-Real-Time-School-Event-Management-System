import { getMessaging, getToken, onMessage, type Messaging } from 'firebase/messaging'
import { getAuth } from 'firebase/auth'
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '../firebase'
import { getApps } from 'firebase/app'

// Initialize messaging (only in browser)
let messaging: Messaging | null = null
if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  try {
    const app = getApps()[0]
    if (app) {
      messaging = getMessaging(app)
    }
  } catch (error) {
    console.warn('Firebase Messaging not available:', error)
  }
}

// Request notification permission and get FCM token
export async function requestNotificationPermission(): Promise<string | null> {
  if (!messaging) {
    console.warn('Messaging not initialized - Firebase Messaging may not be configured')
    return null
  }

  const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY
  if (!vapidKey || vapidKey === 'your_vapid_key') {
    console.warn('VAPID key not configured. Add VITE_FIREBASE_VAPID_KEY to .env')
    return null
  }

  try {
    // Check current permission first
    if (Notification.permission === 'denied') {
      console.warn('Notification permission was previously denied. User must enable in browser settings.')
      return null
    }

    const permission = await Notification.requestPermission()
    if (permission !== 'granted') {
      // Don't log as error - user may have declined
      if (permission === 'denied') {
        console.info('Notification permission denied by user')
      } else {
        console.info('Notification permission not granted')
      }
      return null
    }

    const token = await getToken(messaging, {
      vapidKey,
    })

    if (token) {
      // Save token to Firestore
      const auth = getAuth()
      if (auth.currentUser) {
        await saveFCMToken(auth.currentUser.uid, token)
      }
      return token
    }

    return null
  } catch (error: any) {
    // Handle specific Firebase errors gracefully
    if (error?.code === 'messaging/unsupported-browser') {
      console.warn('Browser does not support Firebase Messaging')
    } else if (error?.code === 'messaging/registration-token-not-ready') {
      console.warn('Messaging service worker not ready')
    } else {
      console.error('Error getting FCM token:', error)
    }
    return null
  }
}

// Save FCM token to user's document
async function saveFCMToken(userId: string, token: string) {
  const userRef = doc(db, 'users', userId)
  const userSnap = await getDoc(userRef)
  
  const tokens = userSnap.exists() 
    ? (userSnap.data().fcmTokens || [])
    : []

  if (!tokens.includes(token)) {
    tokens.push(token)
  }

  await setDoc(
    userRef,
    {
      fcmTokens: tokens,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  )
}

// Listen for foreground messages
export function onForegroundMessage(callback: (payload: any) => void) {
  if (!messaging) return () => {}

  return onMessage(messaging, callback)
}

// Check if notifications are supported
export function isNotificationSupported(): boolean {
  return 'Notification' in window && 'serviceWorker' in navigator
}

// Check current permission status
export function getNotificationPermission(): NotificationPermission {
  if (!('Notification' in window)) return 'denied'
  return Notification.permission
}

