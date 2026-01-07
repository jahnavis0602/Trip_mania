import  apiService  from "./apiService";

// ragService.js
export const ragService = {
  async retrieveContext(query, filters = {}) {
    try {
      const response = await apiService.post("/rag/context", {
        query,
        filters,
      });

      if (response?.success) {
        return response.context; // proper RAG context array
      }

      console.warn("⚠️ RAG failed, fallback.");
      return [{ content: `General info about ${query}`, metadata: {} }];
    } catch (err) {
      console.warn("⚠️ RAG fallback:", err.message);
      return [{ content: `General info about ${query}`, metadata: {} }];
    }
  },
async generateItinerary(destination, formData, context) {
  try {
    const payload = {
      destination,
      context,
      preferences: Array.isArray(formData.preferences)
        ? formData.preferences
        : [],
      travelStyle: formData.travelStyle || "balanced",
      days: Number(formData.days) || 3,
      budget: Number(formData.budget) || 1000,
      groupSize: Number(formData.groupSize) || 1,
      startDate: formData.startDate,
    };

    const res = await fetch(
      `${import.meta.env.VITE_API_BASE_URL}/ai/generate-itinerary`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );

    const json = await res.json();

    // 🔥 CASE 1 — Backend LOW_BUDGET (still valid user error, do NOT console.error)
    if (json?.errorType === "LOW_BUDGET") {
      const err = new Error(json.message);
      err.errorType = "LOW_BUDGET";
      err.minimumRequired = json.minimumRequired;
      throw err; // pass to EnhancedAIPlanner.jsx
    }

    // 🔥 CASE 2 — Backend failure
    if (!res.ok || !json.success) {
      const err = new Error(json?.message || "Itinerary generation failed");
      err.responseData = json;
      throw err;
    }

    return json.itinerary;
  } catch (err) {
    // ❌ REMOVE console.error — creates misleading red errors
    // console.error("❌ Error generating itinerary:", err);

    // 🔥 CLEAN: rethrow so UI handles it properly
    throw err;
  }
},
};
