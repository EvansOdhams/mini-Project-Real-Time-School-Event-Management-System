import { useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  subscribeToLiveUpdates,
  createLiveUpdate,
  type CreateLiveUpdateInput,
  type LiveUpdate,
} from '../api/liveUpdates'
import { useAuth } from '../auth/AuthProvider'

const LIVE_UPDATES_KEY = (eventId?: string) => ['live_updates', eventId]

export function useLiveUpdates(eventId?: string) {
  const queryKey = LIVE_UPDATES_KEY(eventId)
  const client = useQueryClient()

  // Initial fetch
  const query = useQuery<LiveUpdate[]>({
    queryKey,
    enabled: Boolean(eventId),
    queryFn: () => Promise.resolve([]), // Will be updated by subscription
    staleTime: 0, // Always use real-time data
  })

  // Real-time subscription
  useEffect(() => {
    if (!eventId) return

    const unsubscribe = subscribeToLiveUpdates(
      eventId,
      (updates) => {
        client.setQueryData(queryKey, updates)
      },
      (error) => {
        console.error('Live updates subscription error:', error)
      }
    )

    return () => unsubscribe()
  }, [eventId, queryKey, client])

  return query
}

export function useCreateLiveUpdate(eventId?: string) {
  const client = useQueryClient()
  const { user } = useAuth()

  return useMutation({
    mutationFn: (input: Omit<CreateLiveUpdateInput, 'eventId'>) =>
      createLiveUpdate({ ...input, eventId: eventId! }, user?.uid),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: LIVE_UPDATES_KEY(eventId) })
    },
  })
}

