class DatabaseService {
  constructor() {
    // This service handles all database operations
  }

  // User Profile Management
  async createUserProfile(userId, userData) {
    try {
      const userRef = doc(db, 'users', userId);
      await setDoc(userRef, {
        ...userData,
        createdAt: new Date(),
        updatedAt: new Date(),
        lastLoginAt: new Date(),
        isActive: true,
        preferences: {
          currency: 'USD',
          language: 'en',
          notifications: {
            email: true,
            push: true,
            marketing: false
          }
        },
        travelProfile: {
          favoriteDestinations: [],
          travelStyle: 'balanced', // budget, balanced, luxury
          interests: [],
          frequentFlyerPrograms: []
        }
      });
      return true;
    } catch (error) {
      console.error('Error creating user profile:', error);
      throw error;
    }
  }

  async getUserProfile(userId) {
    try {
      const userRef = doc(db, 'users', userId);
      const userSnap = await getDoc(userRef);
      
      if (userSnap.exists()) {
        return { id: userSnap.id, ...userSnap.data() };
      }
      return null;
    } catch (error) {
      console.error('Error getting user profile:', error);
      throw error;
    }
  }

  async updateUserProfile(userId, updates) {
    try {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        ...updates,
        updatedAt: new Date()
      });
      return true;
    } catch (error) {
      console.error('Error updating user profile:', error);
      throw error;
    }
  }

  async updateLastLogin(userId) {
    try {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        lastLoginAt: new Date()
      });
    } catch (error) {
      console.error('Error updating last login:', error);
    }
  }

  // Trip Management
  async saveTrip(userId, tripData) {
    try {
      const tripRef = doc(collection(db, 'trips'));
      const trip = {
        userId,
        ...tripData,
        createdAt: new Date(),
        updatedAt: new Date(),
        status: 'planning', // planning, booked, completed, cancelled
        isPublic: false,
        bookings: {
          flights: [],
          hotels: [],
          activities: []
        }
      };
      
      await setDoc(tripRef, trip);
      return tripRef.id;
    } catch (error) {
      console.error('Error saving trip:', error);
      throw error;
    }
  }

  async getUserTrips(userId) {
    try {
      const tripsRef = collection(db, 'trips');
      const q = query(
        tripsRef, 
        where('userId', '==', userId),
        orderBy('createdAt', 'desc')
      );
      const querySnapshot = await getDocs(q);
      
      const trips = [];
      querySnapshot.forEach((doc) => {
        trips.push({ id: doc.id, ...doc.data() });
      });
      
      return trips;
    } catch (error) {
      console.error('Error getting user trips:', error);
      throw error;
    }
  }

  // Search History
  async saveSearchHistory(userId, searchData) {
    try {
      const searchRef = doc(collection(db, 'searchHistory'));
      await setDoc(searchRef, {
        userId,
        ...searchData,
        timestamp: new Date()
      });
    } catch (error) {
      console.error('Error saving search history:', error);
    }
  }

  async getUserSearchHistory(userId, limit = 10) {
    try {
      const searchRef = collection(db, 'searchHistory');
      const q = query(
        searchRef,
        where('userId', '==', userId),
        orderBy('timestamp', 'desc'),
        limitToLast(limit)
      );
      const querySnapshot = await getDocs(q);
      
      const searches = [];
      querySnapshot.forEach((doc) => {
        searches.push({ id: doc.id, ...doc.data() });
      });
      
      return searches;
    } catch (error) {
      console.error('Error getting search history:', error);
      return [];
    }
  }

  // Favorites Management
  async addToFavorites(userId, itemType, itemId, itemData) {
    try {
      const favoriteRef = doc(collection(db, 'favorites'));
      await setDoc(favoriteRef, {
        userId,
        itemType, // 'destination', 'hotel', 'flight', 'activity'
        itemId,
        itemData,
        createdAt: new Date()
      });
      return true;
    } catch (error) {
      console.error('Error adding to favorites:', error);
      throw error;
    }
  }

  async removeFromFavorites(userId, itemType, itemId) {
    try {
      const favoritesRef = collection(db, 'favorites');
      const q = query(
        favoritesRef,
        where('userId', '==', userId),
        where('itemType', '==', itemType),
        where('itemId', '==', itemId)
      );
      const querySnapshot = await getDocs(q);
      
      querySnapshot.forEach(async (doc) => {
        await deleteDoc(doc.ref);
      });
      
      return true;
    } catch (error) {
      console.error('Error removing from favorites:', error);
      throw error;
    }
  }

  async getUserFavorites(userId, itemType = null) {
    try {
      const favoritesRef = collection(db, 'favorites');
      let q = query(
        favoritesRef,
        where('userId', '==', userId),
        orderBy('createdAt', 'desc')
      );
      
      if (itemType) {
        q = query(q, where('itemType', '==', itemType));
      }
      
      const querySnapshot = await getDocs(q);
      const favorites = [];
      querySnapshot.forEach((doc) => {
        favorites.push({ id: doc.id, ...doc.data() });
      });
      
      return favorites;
    } catch (error) {
      console.error('Error getting favorites:', error);
      return [];
    }
  }

  // Reviews and Ratings
  async saveReview(userId, itemType, itemId, reviewData) {
    try {
      const reviewRef = doc(collection(db, 'reviews'));
      await setDoc(reviewRef, {
        userId,
        itemType,
        itemId,
        ...reviewData,
        createdAt: new Date(),
        updatedAt: new Date(),
        isVerified: false,
        helpfulCount: 0
      });
      return reviewRef.id;
    } catch (error) {
      console.error('Error saving review:', error);
      throw error;
    }
  }

  // Analytics and Tracking
  async trackUserActivity(userId, activity, data = {}) {
    try {
      const activityRef = doc(collection(db, 'userActivity'));
      await setDoc(activityRef, {
        userId,
        activity, // 'search', 'view', 'book', 'review', etc.
        data,
        timestamp: new Date(),
        sessionId: this.getSessionId()
      });
    } catch (error) {
      console.error('Error tracking activity:', error);
    }
  }

  getSessionId() {
    // Generate or get session ID for tracking
    let sessionId = sessionStorage.getItem('sessionId');
    if (!sessionId) {
      sessionId = Date.now().toString() + Math.random().toString(36).substr(2, 9);
      sessionStorage.setItem('sessionId', sessionId);
    }
    return sessionId;
  }
}

export const databaseService = new DatabaseService();