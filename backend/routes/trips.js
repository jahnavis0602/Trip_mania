// backend/routes/trips.js
import express from "express";
import { body, validationResult } from "express-validator";
import { query } from "../config/database.js";
import { authenticateUser } from "../middleware/authenticateUser.js";
import { databaseService } from "../services/databaseService.js";

const router = express.Router();

const safeParse = (data) => {
  if (!data) return null;
  if (typeof data === "object") return data;
  try {
    return JSON.parse(data);
  } catch {
    return data;
  }
};

/* -------------------------------------------------------------------------- */
/* 🧳 CREATE TRIP (Generated OR Saved)                                         */
/* -------------------------------------------------------------------------- */
router.post(
  "/",
  authenticateUser,
  [
    body("title").trim().notEmpty(),
    body("destination").trim().notEmpty(),
    body("itinerary").notEmpty(),
    body("startDate").optional({ nullable: true }),
    body("endDate").optional({ nullable: true }),
    body("budget").optional().isNumeric(),
    body("status").optional().isString(),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const {
        title,
        destination,
        itinerary,
        startDate,
        endDate,
        budget,
        status,
        groupSize,
      } = req.body;

      const tripData = {
        user_id: req.user.id,
        title,
        destination,
        itinerary,
        start_date: startDate || null,
        end_date: endDate || null,
        budget: budget ?? 0,
        group_size: groupSize ?? 1,
        status: status || "generated",  // IMPORTANT
      };

      const trip = await databaseService.createTrip(req.user.id, tripData);

      return res.status(201).json({
        success: true,
        trip: { ...trip, itinerary: safeParse(trip.itinerary) },
      });
    } catch (err) {
      console.error("❌ Create Trip Error:", err);
      res.status(500).json({ error: "Failed to create trip" });
    }
  }
);

/* -------------------------------------------------------------------------- */
/* 📋 GET USER TRIPS                                                           */
/* -------------------------------------------------------------------------- */
router.get("/", authenticateUser, async (req, res) => {
  try {
    const trips = await databaseService.getUserTrips(req.user.id);

    return res.json({
      success: true,
      trips: trips.map((t) => ({ ...t, itinerary: safeParse(t.itinerary) })),
    });
  } catch (err) {
    console.error("❌ Fetch Trips Error:", err);
    res.status(500).json({ error: "Failed to fetch trips" });
  }
});

/* -------------------------------------------------------------------------- */
/* ✏️ UPDATE TRIP (Partial Update Allowed)                                     */
/* -------------------------------------------------------------------------- */
router.put(
  "/:tripId",
  authenticateUser,
  [
    body("title").optional().trim().isLength({ min: 1 }),
    body("destination").optional().trim().isLength({ min: 1 }),
    body("startDate").optional({ nullable: true }),
    body("endDate").optional({ nullable: true }),
    body("budget").optional().isNumeric(),
    body("groupSize").optional().isNumeric(),
    body("status").optional().isString(),
    body("itinerary").optional(),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      // 🔥 Partial update — remove undefined fields
      const updates = { ...req.body };
      Object.keys(updates).forEach((key) => {
        if (updates[key] === undefined) delete updates[key];
      });

      // Let DB service stringify itinerary
      const updated = await databaseService.updateTrip(req.params.tripId, updates);

      if (!updated) {
        return res.status(404).json({ error: "Trip not found" });
      }

      return res.json({
        success: true,
        trip: { ...updated, itinerary: safeParse(updated.itinerary) },
      });
    } catch (err) {
      console.error("❌ Update Trip Error:", err);
      res.status(500).json({ error: "Failed to update trip" });
    }
  }
);

/* -------------------------------------------------------------------------- */
/* 🗑 DELETE TRIP                                                               */
/* -------------------------------------------------------------------------- */
router.delete("/:tripId", authenticateUser, async (req, res) => {
  try {
    const found = await databaseService.getTripById(req.params.tripId, req.user.id);
    if (!found) return res.status(404).json({ error: "Trip not found" });

    await databaseService.deleteTrip(req.params.tripId);

    return res.json({ success: true, message: "Trip deleted" });
  } catch (err) {
    console.error("❌ Delete Trip Error:", err);
    res.status(500).json({ error: "Failed to delete trip" });
  }
});

export default router;
