import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  getUserProfile,
  createOrUpdateUserProfile,
  updateNotificationPreferences,
  type UserProfile,
  type NotificationPreferences,
} from '../api/users'
import { useAuth } from '../auth/AuthProvider'

const USER_PROFILE_KEY = (userId?: string) => ['userProfile', userId]

export function useUserProfile() {
  const { user } = useAuth()
  return useQuery({
    queryKey: USER_PROFILE_KEY(user?.uid),
    enabled: Boolean(user?.uid),
    queryFn: () => getUserProfile(user!.uid),
  })
}

export function useUpdateUserProfile() {
  const client = useQueryClient()
  const { user } = useAuth()

  return useMutation({
    mutationFn: (data: Partial<UserProfile>) =>
      createOrUpdateUserProfile(user!.uid, data),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: USER_PROFILE_KEY(user?.uid) })
    },
  })
}

export function useUpdateNotificationPreferences() {
  const client = useQueryClient()
  const { user } = useAuth()

  return useMutation({
    mutationFn: (preferences: NotificationPreferences) =>
      updateNotificationPreferences(user!.uid, preferences),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: USER_PROFILE_KEY(user?.uid) })
    },
  })
}

