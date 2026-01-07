// src/contexts/AuthContext.jsx
import React, { createContext, useContext, useEffect, useState } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  sendPasswordResetEmail,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";
import { auth } from "../config/firebase";
import { showNotification } from "@mantine/notifications";

// Backend URL
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:3001";
const AuthContext = createContext();

// 🔹 Hook
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};

// 🔹 AuthProvider
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // ---------------------------------------------------
  // 🧩 Get Firebase ID Token (used by frontend/backend calls)
  // ---------------------------------------------------
  const getCurrentUserToken = async () => {
    const currentUser = auth.currentUser;
    if (!currentUser) return null;
    try {
      const token = await currentUser.getIdToken(true); // force refresh
      return token;
    } catch (error) {
      console.error("Error fetching Firebase ID token:", error);
      return null;
    }
  };

  // ---------------------------------------------------
  // 🔐 Helper: Fetch with Firebase ID Token
  // ---------------------------------------------------
  const fetchWithAuth = async (url, options = {}) => {
    const token = await getCurrentUserToken();
    if (!token) throw new Error("User not authenticated");

    const res = await fetch(`${BACKEND_URL}${url}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...(options.headers || {}),
      },
    });

    if (!res.ok) {
      const text = await res.text();
      console.error(`❌ Backend request failed (${res.status}):`, text);
      throw new Error(`Backend responded with ${res.status}`);
    }

    return await res.json();
  };

  // ---------------------------------------------------
  // 👤 Create or Update Backend User in PostgreSQL
  // ---------------------------------------------------
  const createOrUpdateBackendUser = async (firebaseUser) => {
    try {
      const payload = {
        firebaseUid: firebaseUser.uid,
        email: firebaseUser.email,
        displayName:
          firebaseUser.displayName || firebaseUser.email.split("@")[0],
        photoURL: firebaseUser.photoURL || null,
        preferences: {
          currency: "USD",
          language: "en",
          notifications: { email: true, push: true, marketing: false },
        },
        travelProfile: {
          favoriteDestinations: [],
          travelStyle: "balanced",
          interests: [],
          frequentFlyerPrograms: [],
        },
      };

      const data = await fetchWithAuth("/api/users/profile", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      return data?.user || null;
    } catch (err) {
      console.error("Error creating/updating backend user:", err);
      return null;
    }
  };

  // ---------------------------------------------------
  // 🧭 Fetch User Profile (GET)
  // ---------------------------------------------------
  const fetchUserProfile = async () => {
    try {
      const data = await fetchWithAuth("/api/users/profile", { method: "GET" });
      return data?.user || null;
    } catch (err) {
      console.warn("⚠️ Profile fetch failed, user may be new:", err.message);
      return null;
    }
  };

  // ---------------------------------------------------
  // ✨ Signup
  // ---------------------------------------------------
  const signup = async (email, password, name) => {
    try {
      const { user: firebaseUser } = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      await updateProfile(firebaseUser, { displayName: name });
      await new Promise((resolve) => setTimeout(resolve, 800)); // Ensure token sync

      const backendUser = await createOrUpdateBackendUser(firebaseUser);

      setUser({
        id: firebaseUser.uid,
        email: firebaseUser.email,
        name,
        avatar: firebaseUser.photoURL || null,
        ...backendUser,
      });

      showNotification({
        title: "✅ Success!",
        message: "Account created successfully",
        color: "green",
      });

      return firebaseUser;
    } catch (error) {
      console.error("Signup error:", error);
      showNotification({
        title: "Signup Failed",
        message: error.message || "Failed to create account",
        color: "red",
      });
      throw error;
    }
  };

  // ---------------------------------------------------
  // 🔑 Login
  // ---------------------------------------------------
  const login = async (email, password) => {
    try {
      const { user: firebaseUser } = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      await new Promise((resolve) => setTimeout(resolve, 500)); // wait for Firebase token
      const backendUser = await fetchUserProfile();

      setUser({
        id: firebaseUser.uid,
        email: firebaseUser.email,
        name:
          firebaseUser.displayName || firebaseUser.email.split("@")[0],
        avatar: firebaseUser.photoURL || null,
        ...backendUser,
      });

      showNotification({
        title: "🎉 Welcome back!",
        message: "Signed in successfully",
        color: "green",
      });

      return firebaseUser;
    } catch (error) {
      console.error("Login error:", error);
      showNotification({
        title: "Login Failed",
        message: error.message || "Unable to sign in",
        color: "red",
      });
      throw error;
    }
  };

  // ---------------------------------------------------
  // 🌍 Google Sign-In
  // ---------------------------------------------------
  const signInWithGoogle = async () => {
    try {
      const provider = new GoogleAuthProvider();
      const { user: firebaseUser } = await signInWithPopup(auth, provider);

      await new Promise((resolve) => setTimeout(resolve, 800));
      const backendUser = await createOrUpdateBackendUser(firebaseUser);

      setUser({
        id: firebaseUser.uid,
        email: firebaseUser.email,
        name:
          firebaseUser.displayName || firebaseUser.email.split("@")[0],
        avatar: firebaseUser.photoURL || null,
        ...backendUser,
      });

      showNotification({
        title: "✨ Signed in with Google",
        message: "Welcome to TravelAI!",
        color: "green",
      });

      return firebaseUser;
    } catch (error) {
      console.error("Google sign-in error:", error);
      showNotification({
        title: "Google Sign-In Failed",
        message: error.message,
        color: "red",
      });
      throw error;
    }
  };

  // ---------------------------------------------------
  // 🚪 Logout
  // ---------------------------------------------------
  const logout = async () => {
    try {
      await signOut(auth);
      setUser(null);
      showNotification({
        title: "👋 Goodbye!",
        message: "Signed out successfully",
        color: "blue",
      });
    } catch (error) {
      console.error("Logout error:", error);
      showNotification({
        title: "Error",
        message: "Failed to sign out",
        color: "red",
      });
    }
  };

  // ---------------------------------------------------
  // 🔁 Reset Password
  // ---------------------------------------------------
  const resetPassword = async (email) => {
    try {
      await sendPasswordResetEmail(auth, email);
      showNotification({
        title: "📧 Password Reset",
        message: "Check your email for reset instructions",
        color: "blue",
      });
    } catch (error) {
      console.error("Password reset error:", error);
      showNotification({
        title: "Reset Failed",
        message: error.message,
        color: "red",
      });
      throw error;
    }
  };

  // ---------------------------------------------------
  // 🧠 Firebase Auth State Listener
  // ---------------------------------------------------
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      try {
        if (firebaseUser) {
          await new Promise((resolve) => setTimeout(resolve, 500));
          let backendUser = null;

          try {
            backendUser = await fetchUserProfile();
          } catch {
            backendUser = await createOrUpdateBackendUser(firebaseUser);
          }

          setUser({
            id: firebaseUser.uid,
            email: firebaseUser.email,
            name:
              firebaseUser.displayName || firebaseUser.email.split("@")[0],
            avatar: firebaseUser.photoURL || null,
            ...backendUser,
          });
        } else {
          setUser(null);
        }
      } catch (err) {
        console.error("Auth listener error:", err);
        setUser(null);
      } finally {
        setLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  // ---------------------------------------------------
  // 🌈 Context Value
  // ---------------------------------------------------
  const value = {
    user,
    setUser,
    login,
    signup,
    logout,
    signInWithGoogle,
    resetPassword,
    getCurrentUserToken, // ✅ Added here
    loading,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
