// src/state/aiPlannerSignal.js
import { create } from "zustand";

export const useAIPlannerSignal = create((set) => ({
  prefillData: null,
  consumed: false,       // 🔥 Prevents double-trigger

  // -------------------------
  // 🔥 Store parsed query from Home.jsx
  // -------------------------
  setPrefill: (data) => {
    console.log("🔥 Prefill stored:", data);

    set({
      prefillData: data,
      consumed: false,   // reset consumption so EnhancedAIPlanner can pick it up
    });
  },

  // -------------------------
  // 🔥 Mark prefill as consumed AFTER EnhancedAIPlanner reads it
  // -------------------------
  markConsumed: () => {
    set({ consumed: true });
  },

  // -------------------------
  // 🔥 Optional: clear fully
  // -------------------------
  clearPrefill: () => {
    set({ prefillData: null, consumed: false });
  }
}));
