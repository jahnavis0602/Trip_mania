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
import { databaseService } from "../services/databaseService";

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Create user document in Firestore
  const createUserDocument = async (firebaseUser, additionalData = {}) => {
    if (!firebaseUser) return;

    try {
      const existingUser = await databaseService.getUserProfile(
        firebaseUser.uid
      );

      if (!existingUser) {
        await databaseService.createUserProfile(firebaseUser.uid, {
          email: firebaseUser.email,
          displayName:
            firebaseUser.displayName ||
            additionalData.name ||
            firebaseUser.email.split("@")[0],
          photoURL: firebaseUser.photoURL || null,
          ...additionalData,
        });
      } else {
        await databaseService.updateLastLogin(firebaseUser.uid);
      }
    } catch (error) {
      console.error("Error creating user document:", error);
      showNotification({
        title: "Error",
        message: "Failed to create user profile",
        color: "red",
      });
    }

    return firebaseUser;
  };

  // Sign up
  const signup = async (email, password, name) => {
    try {
      const { user: firebaseUser } = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      await updateProfile(firebaseUser, { displayName: name });

      await createUserDocument(firebaseUser, { name });

      setUser({
        id: firebaseUser.uid,
        email: firebaseUser.email,
        name: name,
        avatar: firebaseUser.photoURL || null,
      });

      showNotification({
        title: "Success!",
        message: "Account created successfully",
        color: "green",
      });

      return firebaseUser;
    } catch (error) {
      console.error("Signup error:", error);
      let message = "Failed to create account";
      switch (error.code) {
        case "auth/email-already-in-use":
          message = "Email is already registered";
          break;
        case "auth/weak-password":
          message = "Password should be at least 6 characters";
          break;
        case "auth/invalid-email":
          message = "Invalid email address";
          break;
        default:
          message = error.message;
      }
      showNotification({ title: "Signup Failed", message, color: "red" });
      throw error;
    }
  };

  // Login
  const login = async (email, password) => {
    try {
      const { user: firebaseUser } = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      const userProfile = await databaseService.getUserProfile(
        firebaseUser.uid
      );

      setUser({
        id: firebaseUser.uid,
        email: firebaseUser.email,
        name:
          firebaseUser.displayName || firebaseUser.email.split("@")[0],
        avatar: firebaseUser.photoURL || null,
        ...userProfile,
      });

      showNotification({
        title: "Welcome back!",
        message: "Successfully signed in",
        color: "green",
      });

      return firebaseUser;
    } catch (error) {
      console.error("Login error:", error);
      let message = "Failed to sign in";
      switch (error.code) {
        case "auth/user-not-found":
          message = "No account found with this email";
          break;
        case "auth/wrong-password":
          message = "Incorrect password";
          break;
        case "auth/invalid-email":
          message = "Invalid email address";
          break;
        case "auth/too-many-requests":
          message = "Too many failed attempts. Try again later";
          break;
        default:
          message = error.message;
      }
      showNotification({ title: "Login Failed", message, color: "red" });
      throw error;
    }
  };

  // Google sign in
  const signInWithGoogle = async () => {
    try {
      const provider = new GoogleAuthProvider();
      const { user: firebaseUser } = await signInWithPopup(auth, provider);

      await createUserDocument(firebaseUser);

      setUser({
        id: firebaseUser.uid,
        email: firebaseUser.email,
        name:
          firebaseUser.displayName || firebaseUser.email.split("@")[0],
        avatar: firebaseUser.photoURL || null,
      });

      showNotification({
        title: "Welcome!",
        message: "Successfully signed in with Google",
        color: "green",
      });

      return firebaseUser;
    } catch (error) {
      console.error("Google sign in error:", error);
      showNotification({
        title: "Google Sign In Failed",
        message: error.message,
        color: "red",
      });
      throw error;
    }
  };

  // Logout
  const logout = async () => {
    try {
      await signOut(auth);
      setUser(null);
      showNotification({
        title: "Goodbye!",
        message: "Successfully signed out",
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

  // Reset password
  const resetPassword = async (email) => {
    try {
      await sendPasswordResetEmail(auth, email);
      showNotification({
        title: "Password Reset",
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

  // Auth state listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userProfile = await databaseService.getUserProfile(
          firebaseUser.uid
        );

        setUser({
          id: firebaseUser.uid,
          email: firebaseUser.email,
          name:
            firebaseUser.displayName || firebaseUser.email.split("@")[0],
          avatar: firebaseUser.photoURL || null,
          ...userProfile,
        });
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = {
    user,
    setUser, // so Profile page can update immediately
    login,
    signup,
    logout,
    signInWithGoogle,
    resetPassword,
    loading,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
