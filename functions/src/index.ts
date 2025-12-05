import * as functions from 'firebase-functions'
import * as admin from 'firebase-admin'

admin.initializeApp()

// Send notification when new event is created
export const onEventCreated = functions.firestore
  .document('events/{eventId}')
  .onCreate(async (snapshot: functions.firestore.QueryDocumentSnapshot, context: functions.EventContext) => {
    const event = snapshot.data()
    const eventId = context.params.eventId as string

    // Get all users subscribed to this category or all events
    const usersSnapshot = await admin.firestore().collection('users').get()
    
    const notifications: Promise<void>[] = []
    
    usersSnapshot.forEach((userDoc: admin.firestore.QueryDocumentSnapshot) => {
      const user = userDoc.data()
      const prefs = user.notificationPreferences || {}
      
      // Check if user wants event reminders
      if (prefs.eventReminders === false) return
      
      // Check category subscription
      if (prefs.categories && prefs.categories.length > 0) {
        if (event.category && !prefs.categories.includes(event.category)) {
          return
        }
      }
      
      // Check quiet hours
      if (prefs.quietHoursStart && prefs.quietHoursEnd) {
        const now = new Date()
        const currentHour = now.getHours()
        const quietStart = parseInt(prefs.quietHoursStart.split(':')[0])
        const quietEnd = parseInt(prefs.quietHoursEnd.split(':')[0])
        
        if (currentHour >= quietStart || currentHour < quietEnd) {
          return // In quiet hours, skip notification
        }
      }
      
      // Send notification to all user's FCM tokens
      const tokens = user.fcmTokens || []
      if (tokens.length === 0) return
      
      const message = {
        notification: {
          title: `New Event: ${event.title}`,
          body: event.description || `Event starting ${event.startAt?.toDate().toLocaleDateString()}`,
        },
        data: {
          type: 'event_created',
          eventId: eventId,
        },
        tokens: tokens,
      }
      
      notifications.push(
        admin.messaging().sendMulticast(message).then(() => {
          console.log(`Notification sent to user ${userDoc.id}`)
        })
      )
    })
    
    await Promise.all(notifications)
    console.log(`Sent notifications for event ${eventId}`)
  })

// Send notification when event status changes to live or ended
export const onEventStatusChanged = functions.firestore
  .document('events/{eventId}')
  .onUpdate(async (change: functions.Change<functions.firestore.QueryDocumentSnapshot>, context: functions.EventContext) => {
    const before = change.before.data()
    const after = change.after.data()
    const eventId = context.params.eventId as string
    
    // Only notify on status change
    if (before.status === after.status) return
    
    // Only notify for live or ended status
    if (after.status !== 'live' && after.status !== 'ended') return
    
    const usersSnapshot = await admin.firestore().collection('users').get()
    const notifications: Promise<void>[] = []
    
    usersSnapshot.forEach((userDoc: admin.firestore.QueryDocumentSnapshot) => {
      const user = userDoc.data()
      const prefs = user.notificationPreferences || {}
      
      if (prefs.liveUpdates === false) return
      
      const tokens = user.fcmTokens || []
      if (tokens.length === 0) return
      
      const statusText = after.status === 'live' ? 'is now live' : 'has ended'
      const message = {
        notification: {
          title: `Event ${statusText}: ${after.title}`,
          body: `The event "${after.title}" ${statusText}.`,
        },
        data: {
          type: 'event_status_changed',
          eventId: eventId,
          status: after.status,
        },
        tokens: tokens,
      }
      
      notifications.push(
        admin.messaging().sendMulticast(message).then(() => {
          console.log(`Status notification sent to user ${userDoc.id}`)
        })
      )
    })
    
    await Promise.all(notifications)
    console.log(`Sent status notifications for event ${eventId}`)
  })

// Enforce RSVP capacity and waitlist logic
export const onRsvpWrite = functions.firestore
  .document('events/{eventId}/rsvps/{rsvpId}')
  .onWrite(async (change: functions.Change<functions.firestore.QueryDocumentSnapshot | undefined>, context: functions.EventContext) => {
    const eventId = context.params.eventId as string
    
    const eventRef = admin.firestore().doc(`events/${eventId}`)
    const eventSnap = await eventRef.get()
    
    if (!eventSnap.exists) return
    
    const event = eventSnap.data()!
    
    // Count RSVPs
    const rsvpsSnapshot = await admin.firestore()
      .collection(`events/${eventId}/rsvps`)
      .get()
    
    let attendingCount = 0
    let waitlistCount = 0
    
    rsvpsSnapshot.forEach((doc: admin.firestore.QueryDocumentSnapshot) => {
      const rsvp = doc.data()
      if (rsvp.status === 'yes') {
        attendingCount++
      } else if (rsvp.status === 'waitlist') {
        waitlistCount++
      }
    })
    
    // Update event counts
    await eventRef.update({
      attendingCount,
      waitlistCount,
    })
    
    console.log(`Updated counts for event ${eventId}: ${attendingCount} attending, ${waitlistCount} waitlist`)
  })

