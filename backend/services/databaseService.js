import { query } from "../config/database.js";

const safeParse = (data) => {
  if (!data) return null;
  if (typeof data === "object") return data;
  try {
    return JSON.parse(data);
  } catch (err) {
    console.error("⚠️ safeParse error:", err);
    return data;
  }
};

/* -------------------- USER SERVICES -------------------- */
export const getUserByFirebaseUid = async (firebaseUid) => {
  const res = await query("SELECT * FROM users WHERE firebase_uid = $1", [firebaseUid]);
  return res.rows[0] || null;
};

export const getUserProfile = async (firebaseUid) => {
  const res = await query("SELECT * FROM users WHERE firebase_uid = $1", [firebaseUid]);
  return res.rows[0] || null;
};

export const createUserProfile = async (firebaseUid, data) => {
  const res = await query(
    `INSERT INTO users (firebase_uid, name, email, preferences, travel_profile)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [
      firebaseUid,
      data.displayName || data.name || "User",
      data.email,
      JSON.stringify(data.preferences || {}),
      JSON.stringify(data.travelProfile || {}),
    ]
  );
  return res.rows[0];
};

export const updateUserProfile = async (firebaseUid, data) => {
  const res = await query(
    `UPDATE users
     SET name = COALESCE($2, name),
         email = COALESCE($3, email),
         preferences = COALESCE($4, preferences),
         travel_profile = COALESCE($5, travel_profile)
     WHERE firebase_uid = $1
     RETURNING *`,
    [
      firebaseUid,
      data.display_name,
      data.email,
      data.preferences ? JSON.stringify(data.preferences) : null,
      data.travel_profile ? JSON.stringify(data.travel_profile) : null,
    ]
  );
  return res.rows[0];
};

export const updateLastLogin = async (firebaseUid) => {
  await query(`UPDATE users SET last_login = NOW() WHERE firebase_uid = $1`, [firebaseUid]);
};

/* -------------------- TRIP SERVICES -------------------- */

export const createTrip = async (userId, tripData) => {
  const res = await query(
    `INSERT INTO trips (user_id, title, destination, itinerary, start_date, end_date, budget, group_size, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING *`,
    [
      userId,
      tripData.title,
      tripData.destination || "Unknown",
      JSON.stringify(tripData.itinerary || {}),
      tripData.start_date || tripData.startDate || null,
      tripData.end_date || tripData.endDate || null,
      tripData.budget || null,
      tripData.group_size || tripData.groupSize || 1,
      tripData.status || "generated",
    ]
  );

  const trip = res.rows[0];
  trip.itinerary = safeParse(trip.itinerary);
  return trip;
};

export const getUserTrips = async (userId, limit = 50, offset = 0) => {
  const res = await query(
    `SELECT * FROM trips WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3`,
    [userId, limit, offset]
  );
  return res.rows.map((t) => ({ ...t, itinerary: safeParse(t.itinerary) }));
};

export const getTripById = async (tripId, userId) => {
  const res = await query(`SELECT * FROM trips WHERE id = $1 AND user_id = $2`, [tripId, userId]);
  if (!res.rows[0]) return null;
  return { ...res.rows[0], itinerary: safeParse(res.rows[0].itinerary) };
};

export const updateTrip = async (tripId, tripData) => {
  const res = await query(
    `UPDATE trips
     SET title = COALESCE($2, title),
         destination = COALESCE($3, destination),
         itinerary = COALESCE($4, itinerary),
         start_date = COALESCE($5, start_date),
         end_date = COALESCE($6, end_date),
         budget = COALESCE($7, budget),
         group_size = COALESCE($8, group_size),
         status = COALESCE($9, status),
         updated_at = NOW()
     WHERE id = $1
     RETURNING *`,
    [
      tripId,
      tripData.title,
      tripData.destination,
      tripData.itinerary ? JSON.stringify(tripData.itinerary) : null,
      tripData.startDate || tripData.start_date || null,
      tripData.endDate || tripData.end_date || null,
      tripData.budget || null,
      tripData.groupSize || tripData.group_size || null,
      tripData.status || null,
    ]
  );

  if (!res.rows[0]) return null;
  const trip = res.rows[0];
  trip.itinerary = safeParse(trip.itinerary);
  return trip;
};

export const deleteTrip = async (tripId) => {
  await query("DELETE FROM trips WHERE id = $1", [tripId]);
};

/* -------------------- SEARCH & ACTIVITY -------------------- */
export const addSearchHistory = async (userId, queryStr, results) => {
  const res = await query(
    `INSERT INTO search_history (user_id, query, results) VALUES ($1, $2, $3) RETURNING *`,
    [userId, queryStr, JSON.stringify(results || {})]
  );
  return res.rows[0];
};

export const getSearchHistory = async (userId, limit = 20) => {
  const res = await query(
    `SELECT * FROM search_history WHERE user_id = $1 ORDER BY searched_at DESC LIMIT $2`,
    [userId, limit]
  );
  return res.rows;
};

export const trackUserActivity = async (userId, action, details, ip, userAgent) => {
  try {
    await query(
      `INSERT INTO user_activity (user_id, action, details, ip_address, user_agent)
       VALUES ($1, $2, $3, $4, $5)`,
      [userId, action, JSON.stringify(details || {}), ip, userAgent]
    );
  } catch (err) {
    console.error("⚠️ Failed to record user activity:", err);
  }
};

export const databaseService = {
  getUserByFirebaseUid,
  getUserProfile,
  createUserProfile,
  updateUserProfile,
  updateLastLogin,

  // Trip
  createTrip,
  getUserTrips,
  getTripById,
  updateTrip,
  deleteTrip,

  // Search
  addSearchHistory,
  getSearchHistory,

  // Activity
  trackUserActivity,
};
