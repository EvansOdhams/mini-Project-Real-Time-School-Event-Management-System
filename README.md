# Real-Time School Event Management System

A real-time event management system built with React and Firebase, featuring live updates, RSVPs, push notifications, and calendar integration.

## Features

- ✅ **Real-time Updates**: Live event status and updates via Firestore listeners
- ✅ **Calendar View**: Interactive calendar with event highlights
- ✅ **RSVP System**: Capacity management with waitlist support
- ✅ **Push Notifications**: Firebase Cloud Messaging (FCM) integration
- ✅ **User Preferences**: Customizable notification settings
- ✅ **Admin Console**: Create, edit, and manage events
- ✅ **Live Updates Feed**: Real-time scoreboard and status updates
- ✅ **PWA Support**: Installable Progressive Web App

## Tech Stack

- **Frontend**: React 19 + TypeScript + Vite
- **State Management**: React Query (TanStack Query)
- **Routing**: React Router v7
- **Backend**: Firebase (Firestore, Auth, Cloud Functions, FCM)
- **Styling**: CSS3 with modern design

## Setup

### Prerequisites

- Node.js 20+ 
- Firebase account
- npm or yarn

### Installation

1. **Clone and install dependencies**:
   ```bash
   cd frontend
   npm install
   ```

2. **Set up Firebase**:
   - Create a Firebase project at https://console.firebase.google.com
   - Enable Authentication (Google provider)
   - Enable Firestore Database
   - Enable Cloud Messaging
   - Get your Firebase config from Project Settings

3. **Configure environment variables**:
   ```bash
   cp env.example .env
   ```
   
   Fill in your Firebase config:
   ```
   VITE_FIREBASE_API_KEY=your_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id
   VITE_FIREBASE_VAPID_KEY=your_vapid_key  # Get from Cloud Messaging settings
   ```

4. **Deploy Firestore Rules**:
   ```bash
   firebase deploy --only firestore:rules
   ```

5. **Set up Cloud Functions** (optional):
   ```bash
   cd functions
   npm install
   npm run build
   firebase deploy --only functions
   ```

6. **Run the app**:
   ```bash
   cd frontend
   npm run dev
   ```

## Project Structure

```
├── frontend/
│   ├── src/
│   │   ├── api/          # Firestore API functions
│   │   ├── auth/         # Authentication provider
│   │   ├── components/   # Reusable components
│   │   ├── hooks/        # Custom React hooks
│   │   ├── pages/        # Page components
│   │   └── utils/        # Utility functions
│   ├── public/           # Static assets
│   └── vite.config.ts    # Vite configuration
├── functions/            # Cloud Functions
│   └── src/
│       └── index.ts      # Function definitions
├── firestore.rules       # Security rules
└── README.md
```

## Key Features Implementation

### Real-time Updates
- Uses Firestore `onSnapshot` listeners for live data
- Optimistic updates for better UX
- Automatic reconnection on network issues

### Push Notifications
- FCM token registration
- Permission request UI
- Background and foreground message handling
- User preference-based filtering

### Admin Features
- Create events with full details
- Edit existing events
- Post live updates during events
- Manage event status (scheduled/live/ended)

### RSVP System
- Capacity tracking
- Waitlist management
- Real-time count updates
- User-specific RSVP status

## Deployment

### Frontend (Firebase Hosting)
```bash
cd frontend
npm run build
firebase deploy --only hosting
```

### Cloud Functions
```bash
cd functions
npm run deploy
```

### Firestore Rules
```bash
firebase deploy --only firestore:rules
```

## Troubleshooting

Common issues:
- **Firebase config errors**: Ensure `.env` file exists with all required variables
- **Permission denied**: Check Firestore security rules are deployed
- **Build errors**: Ensure Node.js 20+ is installed

## License

MIT

