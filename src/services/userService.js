// frontend/services/userService.js
import { apiService } from './apiService';
import { getAuth } from 'firebase/auth';

class UserService {
  /* -------------------------------------------------------------------------- */
  /* 🧩 Helper: Get fresh Firebase ID token safely                               */
  /* -------------------------------------------------------------------------- */
  async getIdToken() {
    const auth = getAuth();
    const currentUser = auth.currentUser;

    if (!currentUser) throw new Error('User not logged in');

    // Always get a fresh ID token
    return await currentUser.getIdToken(/* forceRefresh = */ true);
  }

  /* -------------------------------------------------------------------------- */
  /* 📤 Create or Update User Profile                                            */
  /* -------------------------------------------------------------------------- */
  async createOrUpdateProfile(userData) {
    try {
      const idToken = await this.getIdToken();
      const response = await apiService.post('/users/profile', userData, {
        headers: { Authorization: `Bearer ${idToken}` },
      });
      return response.data?.user || {};
    } catch (error) {
      console.error('❌ Error creating/updating profile:', error);
      throw error;
    }
  }

  /* -------------------------------------------------------------------------- */
  /* 📥 Get User Profile                                                         */
  /* -------------------------------------------------------------------------- */
  async getUserProfile() {
    try {
      const idToken = await this.getIdToken();
      const response = await apiService.get('/users/profile', {
        headers: { Authorization: `Bearer ${idToken}` },
      });
      return response.data?.user || {};
    } catch (error) {
      console.error('❌ Error getting user profile:', error);
      throw error;
    }
  }

  /* -------------------------------------------------------------------------- */
  /* ⚙️ Update Preferences (optional route if implemented)                       */
  /* -------------------------------------------------------------------------- */
  async updatePreferences(preferences) {
    try {
      const idToken = await this.getIdToken();
      const response = await apiService.put('/users/preferences', preferences, {
        headers: { Authorization: `Bearer ${idToken}` },
      });
      return response.data?.user || {};
    } catch (error) {
      console.error('❌ Error updating preferences:', error);
      throw error;
    }
  }

  /* -------------------------------------------------------------------------- */
  /* 🌍 Save Trip                                                                */
  /* -------------------------------------------------------------------------- */
  async saveTrip(tripData) {
    try {
      const idToken = await this.getIdToken();
      const response = await apiService.post('/trips', tripData, {
        headers: { Authorization: `Bearer ${idToken}` },
      });
      return response.data?.trip || {};
    } catch (error) {
      console.error('❌ Error saving trip:', error);
      throw error;
    }
  }

  /* -------------------------------------------------------------------------- */
  /* ✈️ Get All User Trips                                                       */
  /* -------------------------------------------------------------------------- */
  async getUserTrips() {
    try {
      const idToken = await this.getIdToken();
      const response = await apiService.get('/trips', {
        headers: { Authorization: `Bearer ${idToken}` },
      });
      return response.data?.trips || [];
    } catch (error) {
      console.error('❌ Error getting user trips:', error);
      throw error;
    }
  }

  /* -------------------------------------------------------------------------- */
  /* 📊 Get User Stats (optional route if implemented)                           */
  /* -------------------------------------------------------------------------- */
  async getUserStats() {
    try {
      const idToken = await this.getIdToken();
      const response = await apiService.get('/users/stats', {
        headers: { Authorization: `Bearer ${idToken}` },
      });
      return response.data?.stats || {};
    } catch (error) {
      console.error('❌ Error getting user stats:', error);
      throw error;
    }
  }
}

export const userService = new UserService();
