import { doc, getDoc, setDoc, updateDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../config/firebase';

class UserService {
  // Get user profile
  async getUserProfile(userId) {
    try {
      const userRef = doc(db, 'users', userId);
      const userSnap = await getDoc(userRef);
      
      if (userSnap.exists()) {
        return { id: userSnap.id, ...userSnap.data() };
      } else {
        throw new Error('User not found');
      }
    } catch (error) {
      console.error('Error getting user profile:', error);
      throw error;
    }
  }

  // Update user profile
  async updateUserProfile(userId, profileData) {
    try {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        ...profileData,
        updatedAt: new Date()
      });
      return true;
    } catch (error) {
      console.error('Error updating user profile:', error);
      throw error;
    }
  }

  // Save user trip
  async saveTrip(userId, tripData) {
    try {
      const tripRef = doc(collection(db, 'trips'));
      await setDoc(tripRef, {
        userId,
        ...tripData,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      return tripRef.id;
    } catch (error) {
      console.error('Error saving trip:', error);
      throw error;
    }
  }

  // Get user trips
  async getUserTrips(userId) {
    try {
      const tripsRef = collection(db, 'trips');
      const q = query(tripsRef, where('userId', '==', userId));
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

  // Save favorite destination
  async saveFavoriteDestination(userId, destinationId) {
    try {
      const userRef = doc(db, 'users', userId);
      const userSnap = await getDoc(userRef);
      
      if (userSnap.exists()) {
        const userData = userSnap.data();
        const favorites = userData.favoriteDestinations || [];
        
        if (!favorites.includes(destinationId)) {
          favorites.push(destinationId);
          await updateDoc(userRef, {
            favoriteDestinations: favorites,
            updatedAt: new Date()
          });
        }
      }
      return true;
    } catch (error) {
      console.error('Error saving favorite destination:', error);
      throw error;
    }
  }

  // Remove favorite destination
  async removeFavoriteDestination(userId, destinationId) {
    try {
      const userRef = doc(db, 'users', userId);
      const userSnap = await getDoc(userRef);
      
      if (userSnap.exists()) {
        const userData = userSnap.data();
        const favorites = userData.favoriteDestinations || [];
        const updatedFavorites = favorites.filter(id => id !== destinationId);
        
        await updateDoc(userRef, {
          favoriteDestinations: updatedFavorites,
          updatedAt: new Date()
        });
      }
      return true;
    } catch (error) {
      console.error('Error removing favorite destination:', error);
      throw error;
    }
  }
}

export const userService = new UserService();