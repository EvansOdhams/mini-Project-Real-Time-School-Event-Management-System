import { useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  createEvent,
  fetchEventById,
  fetchEvents,
  subscribeToEvents,
  subscribeToEvent,
  updateEvent,
  type CreateEventInput,
  type UpdateEventInput,
} from '../api/events'
import { useAuth } from '../auth/AuthProvider'
import type { Event } from '../types'

const EVENTS_KEY = (upcomingOnly?: boolean) => 
  upcomingOnly ? ['events', 'upcoming'] : ['events', 'all']

export function useEvents(upcomingOnly = false) {
  const queryKey = EVENTS_KEY(upcomingOnly)
  
  return useQuery({
    queryKey,
    queryFn: () => fetchEvents({ upcomingOnly }),
    staleTime: 1000, // Consider data fresh for 1s
    gcTime: 5 * 60 * 1000, // Keep in cache for 5 minutes
  })
}

// Real-time subscription hook for events list
export function useEventsRealtime(upcomingOnly = false) {
  const queryKey = EVENTS_KEY(upcomingOnly)
  const client = useQueryClient()

  useEffect(() => {
    console.log(`[useEventsRealtime] Setting up subscription (upcomingOnly: ${upcomingOnly})`)
    const unsubscribe = subscribeToEvents(
      { upcomingOnly },
      (events) => {
        console.log(`[useEventsRealtime] Received ${events.length} events`)
        client.setQueryData(queryKey, events)
      },
      (error) => {
        console.error('[useEventsRealtime] Subscription error:', error)
      }
    )

    return () => {
      console.log('[useEventsRealtime] Cleaning up subscription')
      unsubscribe()
    }
  }, [upcomingOnly, queryKey, client])
}

export function useEvent(eventId?: string) {
  const queryKey = ['events', eventId]
  
  return useQuery({
    enabled: Boolean(eventId),
    queryKey,
    queryFn: () => fetchEventById(eventId!),
    staleTime: 1000,
    gcTime: 5 * 60 * 1000,
  })
}

// Real-time subscription hook for single event
export function useEventRealtime(eventId?: string) {
  const queryKey = ['events', eventId]
  const client = useQueryClient()

  useEffect(() => {
    if (!eventId) return

    const unsubscribe = subscribeToEvent(
      eventId,
      (event) => {
        if (event) {
          client.setQueryData(queryKey, event)
        }
      },
      (error) => {
        console.error('Event subscription error:', error)
      }
    )

    return () => unsubscribe()
  }, [eventId, queryKey, client])
}

export function useCreateEvent() {
  const client = useQueryClient()
  const { user } = useAuth()

  return useMutation({
    mutationFn: (input: CreateEventInput) => createEvent(input, user?.uid),
    onMutate: async (newEvent) => {
      // Cancel outgoing refetches
      await client.cancelQueries({ queryKey: ['events'] })
      
      // Optimistically add to cache
      const tempId = `temp-${Date.now()}`
      const optimisticEvent: Event = {
        id: tempId,
        title: newEvent.title,
        description: newEvent.description,
        category: newEvent.category,
        location: newEvent.location,
        startAt: newEvent.startAt as any,
        endAt: newEvent.endAt as any,
        status: 'scheduled',
        visibility: newEvent.visibility ?? 'public',
        capacity: newEvent.capacity,
        attendingCount: 0,
        waitlistCount: 0,
        createdBy: user?.uid,
      }

      // Update all events queries
      client.setQueriesData<Event[]>({ queryKey: ['events'] }, (old = []) => {
        return [...old, optimisticEvent]
      })

      return { tempId }
    },
    onSuccess: () => {
      // Invalidate to get real data
      client.invalidateQueries({ queryKey: ['events'] })
    },
    onError: (_error, _variables, context) => {
      // Rollback optimistic update
      if (context?.tempId) {
        client.setQueriesData<Event[]>({ queryKey: ['events'] }, (old = []) => {
          return old.filter(e => e.id !== context.tempId)
        })
      }
    },
  })
}

export function useUpdateEvent(eventId?: string) {
  const client = useQueryClient()

  return useMutation({
    mutationFn: (input: UpdateEventInput) => updateEvent(eventId!, input),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ['events'] })
      if (eventId) {
        client.invalidateQueries({ queryKey: ['events', eventId] })
      }
    },
  })
}

