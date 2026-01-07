// backend/services/googlePlacesService.js
import fetch from "node-fetch";

const GEOAPIFY_API_KEY = process.env.GEOAPIFY_API_KEY;

const googlePlacesService = {
  /**
   * 🔍 Search destinations using Geoapify Places API
   * @param {string} query - Place name or keyword (e.g. "Paris" or "Beach")
   */
  async searchDestinations(query) {
    try {
      if (!GEOAPIFY_API_KEY) {
        console.error("❌ Missing GEOAPIFY_API_KEY in environment variables");
        return [];
      }

      // Geoapify text search endpoint
      const url = `https://api.geoapify.com/v1/geocode/search?text=${encodeURIComponent(
        query
      )}&limit=20&apiKey=${GEOAPIFY_API_KEY}`;

      const response = await fetch(url);
      const data = await response.json();

      if (!data || !data.features || data.features.length === 0) {
        console.warn("⚠️ No destinations found from Geoapify");
        return [];
      }

      // Map Geoapify results into frontend-friendly format
      return data.features.map((place) => {
        const props = place.properties;

        return {
          id: props.place_id || props.datasource?.raw?.place_id || Math.random().toString(36).substring(2, 9),
          name: props.name || props.city || props.address_line1 || "Unknown Place",
          address:
            props.formatted || `${props.address_line1 || ""}, ${props.country || ""}`,
          country: props.country || "Unknown",
          city: props.city || "",
          lat: props.lat,
          lon: props.lon,
          // Geoapify doesn’t provide ratings, so we use random demo data
          rating: (Math.random() * 2 + 3).toFixed(1), // random 3.0–5.0
          image:
            props.datasource?.raw?.image ||
            `https://maps.geoapify.com/v1/staticmap?style=osm-bright&width=400&height=200&center=lonlat:${props.lon},${props.lat}&zoom=13&marker=lonlat:${props.lon},${props.lat};type:material;color:%23ff5722;icon:circle;size:medium&apiKey=${GEOAPIFY_API_KEY}`,
          description:
            props.result_type === "city"
              ? `Explore the beautiful city of ${props.city || props.name}.`
              : `Discover ${props.name || "this location"} in ${props.country || ""}.`,
          price_range: "N/A",
          best_time: "All year round",
          popular_activities: ["Sightseeing", "Photography", "Local cuisine"],
        };
      });
    } catch (error) {
      console.error("❌ Error fetching Geoapify data:", error);
      return [];
    }
  },
};

export default googlePlacesService;
