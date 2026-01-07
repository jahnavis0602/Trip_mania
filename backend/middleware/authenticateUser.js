// backend/middleware/authenticateUser.js
import admin from "../config/firebaseAdmin.js";
import { databaseService } from "../services/databaseService.js";

/**
 * 🔒 Middleware & Utility: Verify Firebase ID token and ensure PostgreSQL user exists.
 *
 * Can be used as:
 *  1️⃣ Express middleware → authenticateUser
 *  2️⃣ Direct call inside routes → await authenticateUser(req, res, true)
 */
export const authenticateUser = async (
  req,
  res,
  next,
  returnUserOnly = false
) => {
  try {
    // Express ALWAYS lowercases header names
    const authHeader = req.headers.authorization;

    /* -------------------------------------------------------------- */
    /* 1️⃣ Check Authorization Header                                   */
    /* -------------------------------------------------------------- */
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      console.warn("⚠ Missing/Invalid Authorization header:", authHeader);

      if (returnUserOnly) return null;

      return res
        .status(401)
        .json({ error: "Missing or invalid Authorization header" });
    }

    /* -------------------------------------------------------------- */
    /* 2️⃣ Extract Firebase Token Safely                                */
    /* -------------------------------------------------------------- */
    const token = authHeader.replace("Bearer", "").trim();

    if (!token) {
      console.warn("⚠ Token missing after Bearer prefix.");
      if (returnUserOnly) return null;
      return res.status(401).json({ error: "Invalid token format" });
    }

    /* -------------------------------------------------------------- */
    /* 3️⃣ Verify Firebase JWT                                          */
    /* -------------------------------------------------------------- */
    console.log("🔐 Verifying Firebase token…");

    const decoded = await admin.auth().verifyIdToken(token);

    if (!decoded?.uid) {
      console.warn("⚠ Invalid decoded token:", decoded);
      if (returnUserOnly) return null;
      return res.status(401).json({ error: "Invalid Firebase token" });
    }

    console.log("✅ Firebase token verified:", decoded.uid, decoded.email);

    /* -------------------------------------------------------------- */
    /* 4️⃣ Get or Create Local PostgreSQL User                          */
    /* -------------------------------------------------------------- */
    const firebaseUid = decoded.uid;
    let user = await databaseService.getUserByFirebaseUid(firebaseUid);

    if (!user) {
      console.log("👤 No user found — creating profile…");

      user = await databaseService.createUserProfile(firebaseUid, {
        email: decoded.email || null,
        name:
          decoded.name ||
          decoded.displayName ||
          "Traveler", // better fallback
        preferences: {},
        travelProfile: {},
      });

      console.log("✅ New user created:", { id: user.id, email: user.email });
    } else {
      console.log("👤 Existing user found:", {
        id: user.id,
        email: user.email,
      });
    }

    /* -------------------------------------------------------------- */
    /* 5️⃣ Attach user to req                                           */
    /* -------------------------------------------------------------- */
    req.user = {
      id: user.id,
      firebase_uid: firebaseUid,
      email: user.email,
      name: user.name,
    };

    /* -------------------------------------------------------------- */
    /* 6️⃣ Behavior based on mode                                       */
    /* -------------------------------------------------------------- */
    if (returnUserOnly) return req.user;

    return next();
  } catch (error) {
    console.error("❌ Token verification failed:", error.message);

    if (returnUserOnly) return null;

    return res
      .status(401)
      .json({ error: "Invalid or expired Firebase token" });
  }
};
