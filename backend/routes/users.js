// backend/routes/users.js
import express from "express";
import admin from "../config/firebaseAdmin.js";
import { databaseService } from "../services/databaseService.js";
import { body, validationResult } from "express-validator";

const router = express.Router();

/* -------------------------------------------------------------------------- */
/* 🔐 Firebase Authentication Middleware                                       */
/* -------------------------------------------------------------------------- */
const authenticateUser = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Missing or invalid token" });
    }

    const idToken = authHeader.split(" ")[1];
    const decoded = await admin.auth().verifyIdToken(idToken);

    req.user = {
      uid: decoded.uid,
      email: decoded.email || "unknown@example.com",
      name: decoded.name || decoded.email?.split("@")[0] || "User",
    };

    next();
  } catch (err) {
    console.error("❌ Firebase token verification failed:", err.message);
    res.status(401).json({ error: "Invalid or expired token" });
  }
};

/* -------------------------------------------------------------------------- */
/* 📤 GET /profile - Retrieve user profile safely                              */
/* -------------------------------------------------------------------------- */
router.get("/profile", authenticateUser, async (req, res) => {
  try {
    const firebaseUid = req.user.uid;
    let user = await databaseService.getUserProfile(firebaseUid);

    if (!user) {
      console.log(`⚠️ User not found for UID ${firebaseUid}, creating new profile...`);
      user = await databaseService.createUserProfile(firebaseUid, {
        email: req.user.email,
        displayName: req.user.name,
        preferences: {
          language: "en",
          currency: "USD",
          notifications: { email: true, push: true, marketing: false },
        },
        travelProfile: {
          favoriteDestinations: [],
          travelStyle: "balanced",
          interests: [],
          frequentFlyerPrograms: [],
        },
      });
    }

    await databaseService.updateLastLogin(firebaseUid);

    res.json({
      success: true,
      user: {
        firebaseUid: user.firebase_uid || firebaseUid,
        email: user.email || req.user.email,
        displayName: user.name || req.user.name,
        preferences: safeParse(user.preferences, {}),
        travelProfile: safeParse(user.travel_profile, {}),
      },
    });
  } catch (err) {
    console.error("❌ GET /profile error:", err);
    res.status(500).json({ error: "Failed to fetch user profile" });
  }
});

/* -------------------------------------------------------------------------- */
/* 📥 POST /profile - Update safely                                            */
/* -------------------------------------------------------------------------- */
router.post(
  "/profile",
  authenticateUser,
  [
    body("firebaseUid").notEmpty().withMessage("Firebase UID is required"),
    body("email").isEmail().withMessage("Valid email is required"),
    body("displayName").optional().isString(),
    body("preferences").optional().isObject(),
    body("travelProfile").optional().isObject(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ errors: errors.array() });

    try {
      const { firebaseUid, email, displayName, preferences, travelProfile } = req.body;
      let user = await databaseService.getUserProfile(firebaseUid);

      if (user) {
        user = await databaseService.updateUserProfile(firebaseUid, {
          email,
          display_name: displayName || user.name,
          preferences: preferences || safeParse(user.preferences, {}),
          travel_profile: travelProfile || safeParse(user.travel_profile, {}),
        });
      } else {
        user = await databaseService.createUserProfile(firebaseUid, {
          email,
          displayName,
          preferences,
          travelProfile,
        });
      }

      await databaseService.updateLastLogin(firebaseUid);

      res.json({
        success: true,
        user: {
          firebaseUid: user.firebase_uid || firebaseUid,
          email: user.email || email,
          displayName: user.name || displayName,
          preferences: safeParse(user.preferences, {}),
          travelProfile: safeParse(user.travel_profile, {}),
        },
      });
    } catch (err) {
      console.error("❌ POST /profile error:", err);
      res.status(500).json({ error: "Failed to create or update profile" });
    }
  }
);

/* -------------------------------------------------------------------------- */
/* 🧩 Helper: Safely parse JSON fields                                         */
/* -------------------------------------------------------------------------- */
function safeParse(value, fallback) {
  try {
    if (typeof value === "object" && value !== null) return value;
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

export default router;
