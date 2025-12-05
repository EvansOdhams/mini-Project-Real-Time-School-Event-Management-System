import { useState, useEffect } from 'react'
import {
  requestNotificationPermission,
  onForegroundMessage,
  isNotificationSupported,
  getNotificationPermission,
} from '../api/notifications'
import { useAuth } from '../auth/AuthProvider'

export function useNotifications() {
  const { user } = useAuth()
  const [permission, setPermission] = useState<NotificationPermission>(getNotificationPermission())
  const [token, setToken] = useState<string | null>(null)
  const isSupported = isNotificationSupported()

  useEffect(() => {
    if (!user || !isSupported) return

    // Only auto-retrieve token if permission was already granted
    // Don't auto-request permission - user must click button
    if (permission === 'granted') {
      // Try to get existing token without requesting permission
      requestNotificationPermission().then((token) => {
        if (token) setToken(token)
      }).catch(() => {
        // Silently fail - permission might have been revoked
      })
    }

    // Listen for foreground messages
    const unsubscribe = onForegroundMessage((payload) => {
      console.log('Foreground message received:', payload)
      
      // Show notification if permission granted
      if (permission === 'granted' && payload.notification) {
        try {
          new Notification(payload.notification.title || 'New Update', {
            body: payload.notification.body,
            icon: '/vite.svg',
            badge: '/vite.svg',
          })
        } catch (error) {
          console.warn('Failed to show notification:', error)
        }
      }
    })

    return () => unsubscribe()
  }, [user, permission, isSupported])

  const requestPermission = async () => {
    if (!isSupported) {
      console.warn('Notifications not supported in this browser')
      return false
    }

    try {
      const newToken = await requestNotificationPermission()
      if (newToken) {
        setToken(newToken)
        setPermission('granted')
        return true
      }
      // Update permission state even if token wasn't obtained
      setPermission(getNotificationPermission())
      return false
    } catch (error) {
      console.error('Error requesting notification permission:', error)
      setPermission(getNotificationPermission())
      return false
    }
  }

  return {
    isSupported,
    permission,
    token,
    requestPermission,
  }
}

