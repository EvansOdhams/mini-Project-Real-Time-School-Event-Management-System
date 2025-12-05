import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { deleteRsvp, fetchMyRsvp, upsertRsvp, type RsvpStatus } from '../api/rsvps'
import { useAuth } from '../auth/AuthProvider'

const RSVP_KEY = (eventId: string | undefined, userId: string | undefined) =>
  ['rsvp', eventId, userId] as const

export function useMyRsvp(eventId?: string) {
  const { user } = useAuth()
  return useQuery({
    enabled: Boolean(eventId && user),
    queryKey: RSVP_KEY(eventId, user?.uid),
    queryFn: () => fetchMyRsvp(eventId!, user!.uid),
  })
}

export function useUpsertRsvp(eventId?: string) {
  const client = useQueryClient()
  const { user } = useAuth()

  return useMutation({
    mutationFn: (status: RsvpStatus) => upsertRsvp(eventId!, user!.uid, status),
    onMutate: async (newStatus) => {
      // Cancel outgoing refetches
      await client.cancelQueries({ queryKey: RSVP_KEY(eventId, user?.uid) })
      
      // Optimistically update cache
      const previousRsvp = client.getQueryData(RSVP_KEY(eventId, user?.uid))
      client.setQueryData(RSVP_KEY(eventId, user?.uid), { status: newStatus })
      
      return { previousRsvp }
    },
    onSuccess: () => {
      client.invalidateQueries({ queryKey: RSVP_KEY(eventId, user?.uid) })
      client.invalidateQueries({ queryKey: ['events', eventId] })
    },
    onError: (error, _variables, context) => {
      // Rollback optimistic update
      if (context?.previousRsvp) {
        client.setQueryData(RSVP_KEY(eventId, user?.uid), context.previousRsvp)
      }
      console.error('RSVP upsert failed:', error)
    },
  })
}

export function useDeleteRsvp(eventId?: string) {
  const client = useQueryClient()
  const { user } = useAuth()

  return useMutation({
    mutationFn: () => deleteRsvp(eventId!, user!.uid),
    onMutate: async () => {
      // Cancel outgoing refetches
      await client.cancelQueries({ queryKey: RSVP_KEY(eventId, user?.uid) })
      
      // Optimistically remove from cache
      const previousRsvp = client.getQueryData(RSVP_KEY(eventId, user?.uid))
      client.setQueryData(RSVP_KEY(eventId, user?.uid), null)
      
      return { previousRsvp }
    },
    onSuccess: () => {
      client.invalidateQueries({ queryKey: RSVP_KEY(eventId, user?.uid) })
      client.invalidateQueries({ queryKey: ['events', eventId] })
    },
    onError: (error, _variables, context) => {
      // Rollback optimistic update
      if (context?.previousRsvp) {
        client.setQueryData(RSVP_KEY(eventId, user?.uid), context.previousRsvp)
      }
      console.error('RSVP delete failed:', error)
    },
  })
}

