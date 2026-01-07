# Firebase Firestore Database Setup Guide

## 📋 Database Collections Structure

### 1. **users** Collection
Stores user profiles and preferences
```javascript
{
  id: "user_uid_from_auth",
  email: "user@example.com",
  displayName: "John Doe",
  photoURL: "https://...",
  createdAt: timestamp,
  updatedAt: timestamp,
  lastLoginAt: timestamp,
  isActive: true,
  preferences: {
    currency: "USD",
    language: "en",
    notifications: {
      email: true,
      push: true,
      marketing: false
    }
  },
  travelProfile: {
    favoriteDestinations: ["bali", "tokyo"],
    travelStyle: "balanced", // budget, balanced, luxury
    interests: ["adventure", "culture", "food"],
    frequentFlyerPrograms: []
  }
}
```

### 2. **trips** Collection
Stores user's trip itineraries and bookings
```javascript
{
  id: "auto_generated_id",
  userId: "user_uid",
  title: "Bali Adventure 2024",
  destination: "Bali, Indonesia",
  startDate: "2024-03-15",
  endDate: "2024-03-22",
  budget: 2000,
  status: "planning", // planning, booked, completed, cancelled
  isPublic: false,
  itinerary: [
    {
      day: 1,
      activities: [
        {
          time: "09:00",
          title: "Airport Transfer",
          type: "transport",
          cost: 25,
          location: "Ngurah Rai Airport"
        }
      ]
    }
  ],
  bookings: {
    flights: [],
    hotels: [],
    activities: []
  },
  createdAt: timestamp,
  updatedAt: timestamp
}
```

### 3. **searchHistory** Collection
Tracks user search patterns for personalization
```javascript
{
  id: "auto_generated_id",
  userId: "user_uid",
  searchType: "flight", // flight, hotel, destination
  searchData: {
    from: "New York",
    to: "Bali",
    dates: ["2024-03-15", "2024-03-22"],
    passengers: 2
  },
  timestamp: timestamp
}
```

### 4. **favorites** Collection
User's saved destinations, hotels, flights, etc.
```javascript
{
  id: "auto_generated_id",
  userId: "user_uid",
  itemType: "destination", // destination, hotel, flight, activity
  itemId: "bali_indonesia",
  itemData: {
    name: "Bali",
    image: "https://...",
    description: "...",
    // ... other item details
  },
  createdAt: timestamp
}
```

### 5. **reviews** Collection
User reviews and ratings
```javascript
{
  id: "auto_generated_id",
  userId: "user_uid",
  itemType: "hotel",
  itemId: "hotel_123",
  rating: 4.5,
  title: "Amazing stay!",
  content: "The hotel was fantastic...",
  photos: ["url1", "url2"],
  isVerified: false,
  helpfulCount: 0,
  createdAt: timestamp,
  updatedAt: timestamp
}
```

### 6. **userActivity** Collection
Analytics and user behavior tracking
```javascript
{
  id: "auto_generated_id",
  userId: "user_uid",
  activity: "search", // search, view, book, review
  data: {
    searchTerm: "Bali hotels",
    filters: {...},
    results: 25
  },
  timestamp: timestamp,
  sessionId: "session_123"
}
```

## 🔧 Firebase Console Setup Steps

### Step 1: Create Firestore Database
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: **trip-mania-c9753**
3. Click **Firestore Database** in the left sidebar
4. Click **Create database**
5. Choose **Start in production mode**
6. Select your preferred location (closest to your users)

### Step 2: Set Up Security Rules
1. In Firestore, go to **Rules** tab
2. Replace the default rules with the content from `firestore.rules`
3. Click **Publish**

### Step 3: Enable Authentication Providers
1. Go to **Authentication** → **Sign-in method**
2. Enable **Email/Password**
3. Enable **Google** (add your domain to authorized domains)

### Step 4: Create Indexes (if needed)
Some queries might require composite indexes. Firebase will prompt you to create them when needed.

## 🚀 Usage in Your App

### Import the database service:
```javascript
import { databaseService } from './services/databaseService';
```

### Create user profile on signup:
```javascript
await databaseService.createUserProfile(user.uid, {
  email: user.email,
  displayName: user.displayName
});
```

### Save a trip:
```javascript
const tripId = await databaseService.saveTrip(userId, {
  title: "My Bali Trip",
  destination: "Bali, Indonesia",
  // ... other trip data
});
```

### Track user activity:
```javascript
await databaseService.trackUserActivity(userId, 'search', {
  searchType: 'hotel',
  destination: 'Bali'
});
```

## 📊 Data Analytics

The database structure allows you to:
- Track user behavior and preferences
- Provide personalized recommendations
- Analyze popular destinations and search patterns
- Generate user engagement reports
- A/B test different features

## 🔒 Security Features

- **User Isolation**: Users can only access their own data
- **Authentication Required**: All operations require valid authentication
- **Public Read Access**: Reviews and destinations can be read by anyone
- **Admin Controls**: Separate rules for admin operations (to be implemented)

## 💾 Backup and Maintenance

- Enable **automatic backups** in Firebase Console
- Set up **monitoring** for database usage
- Implement **data retention policies** for analytics data
- Regular **security rule audits**

This database structure provides a solid foundation for your travel itinerary system with proper security, scalability, and analytics capabilities!