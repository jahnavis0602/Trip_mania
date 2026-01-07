// ===============================
//  EnhancedAIPlanner.jsx (FINAL)
// ===============================

import React, { useState, useEffect } from "react";
import {
  Stack,
  TextInput,
  NumberInput,
  Select,
  MultiSelect,
  Button,
  Group,
  Text,
  ThemeIcon,
  Loader,
  Card,
  Alert,
  Progress,
} from "@mantine/core";

import { IconRobot, IconSparkles, IconMapPin, IconInfoCircle } from "@tabler/icons-react";

import { ragService } from "../services/ragService";
import { travelApiService } from "../services/travelApiService";
import apiService from "../services/apiService";
import { useAuth } from "../contexts/AuthContext";
import { getIATACode, getNearestAirportIATA } from "../utils/iataUtils";
import { getAuth } from "firebase/auth";
import ItineraryDisplay from "./ItineraryDisplay";
import { useAIPlannerSignal } from "../state/aiPlannerSignal";

// --- Currency Conversion: INR → USD ---
const INR_TO_USD = 1 / 83;   // 1 USD = ₹83 approx (update anytime)
const convertINRtoUSD = (inr) => Number((inr * INR_TO_USD).toFixed(2));

const cleanLocation = (loc) => {
  if (!loc) return "";

  // remove generic travel words but keep full city name
  let cleaned = loc
    .replace(/(trip|travel|tour|vacation|visit|journey)/gi, "")
    .replace(/[^\w\s]/gi, "")
    .trim();

  // if cleaned becomes empty, fall back
  if (!cleaned) return loc.trim();

  // KEEP full city name — not only first word
  return cleaned;
};

// Receives onItineraryGenerated from Home.jsx
const EnhancedAIPlanner = ({ onItineraryGenerated }) => {
  const { user } = useAuth();

  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState("");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [generatedItinerary, setGeneratedItinerary] = useState(null);

  // Auto-mode enabled when Home.jsx sends prefill
  const [autoMode, setAutoMode] = useState(false);

  const [formData, setFormData] = useState({
    destination: "",
    days: 5,
    budget: 2000,
    preferences: [],
    travelStyle: "balanced",
    groupSize: 1,
    startDate: new Date().toISOString().split("T")[0],
  });

  const preferenceOptions = [
    { value: "adventure", label: "Adventure & Outdoor" },
    { value: "culture", label: "Culture & History" },
    { value: "relaxation", label: "Relaxation & Wellness" },
    { value: "food", label: "Food & Dining" },
    { value: "nightlife", label: "Nightlife & Entertainment" },
    { value: "history", label: "Historical Sites" },
    { value: "nature", label: "Nature & Wildlife" },
    { value: "shopping", label: "Shopping" },
    { value: "photography", label: "Photography" },
    { value: "local", label: "Local Experiences" },
    { value: "art", label: "Art & Museums" },
    { value: "beaches", label: "Beaches & Water Sports" },
  ];

  const travelStyleOptions = [
    { value: "budget", label: "Budget Traveler" },
    { value: "balanced", label: "Balanced Experience" },
    { value: "luxury", label: "Luxury Travel" },
    { value: "backpacker", label: "Backpacker Style" },
    { value: "family", label: "Family Friendly" },
  ];

  // ===========================================================
  // GENERATE ITINERARY
  // ===========================================================
  const handleGenerate = async () => {
    if (!autoMode && !formData.destination) {
      setError("Please enter a destination.");
      return;
    }

    setError("");
    setIsGenerating(true);
    setProgress(10);
    setGenerationStep("Gathering destination insights...");

    // local ref for created DB record so we can pass it once
    let createdTrip = null;

    try {
      // RAG Context
      const context = await ragService.retrieveContext(
        `${formData.destination} travel`,
        { destination: formData.destination.toLowerCase() }
      );

      setProgress(25);
      setGenerationStep("Geocoding destination…");

      // Geoapify geocoding (best-effort)
      let coords = null;
      const geoApiKey = import.meta.env.VITE_GEOAPIFY_API_KEY;
      try {
        const geoRes = await fetch(
          `https://api.geoapify.com/v1/geocode/search?text=${encodeURIComponent(
            formData.destination
          )}&apiKey=${geoApiKey}`
        );
        const geoData = await geoRes.json();
        if (geoData.features?.length > 0) {
          const { lat, lon } = geoData.features[0].properties;
          coords = { lat, lng: lon };
        }
      } catch (geoErr) {
        console.warn("🗺 Geocoding failed:", geoErr);
      }

      if (!coords) {
        // don't block entirely if geocoding fails; fall back later
        console.warn("⚠️ Geocoding returned no coords — continuing without coords.");
      }

      // Weather (best effort)
      let weatherData = null;
      try {
        const weatherLocation = cleanLocation(formData.destination);
        weatherData = await travelApiService.getWeatherForecast({
          location: weatherLocation,
          days: formData.days,
        });
      } catch (err) {
        console.warn("⚠ Weather fetch failed:", err);
      }

      setProgress(40);
      setGenerationStep("Finding nearest airport…");

      // ---------------------------
      // ORIGIN AIRPORT
      // ---------------------------
      let originCode = "DEL";

      try {
        originCode = await getNearestAirportIATA();
      } catch (err) {
        console.warn("⚠ Nearest airport failed, fallback DEL");
      }

      // ---------------------------
      // DESTINATION AIRPORT
      // ---------------------------
      let destCode = null;

      try {
        const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/travel/destination-airport`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ city: formData.destination })
        });

        const data = await res.json();
        destCode = data.iata;
      } catch (err) {
        console.warn("⚠ Destination lookup failed");
      }

      // FINAL FALLBACK
      if (!destCode) {
        destCode = getIATACode(formData.destination) || "DEL";
      }

      console.log("✈ Final IATA codes:", { originCode, destCode });

      setProgress(55);
      setGenerationStep("Searching flights…");

      // 🔥 Fix past date problems (FlightAPI requires current/future date)
      const today = new Date().toISOString().split("T")[0];
      const safeDeparture =
        formData.startDate < today ? today : formData.startDate;

      console.log("🛫 Safe departure date:", safeDeparture);

      const flightData = await travelApiService.searchFlights({
        from: originCode,
        to: destCode,
        departure: safeDeparture,
        passengers: formData.groupSize,
        class: "ECONOMY",
      });

      setProgress(70);
      setGenerationStep("Searching hotels…");
      const hotelData = await travelApiService.searchHotels({
        location: formData.destination,
        checkIn: formData.startDate,
      });

      setProgress(85);
      setGenerationStep("Generating itinerary with AI…");

      // RAW response from backend/RAG
      const raw = await ragService.generateItinerary(
        formData.destination,
        formData,
        context
      );

      // Extract or normalize days
      let days = [];
      if (Array.isArray(raw?.itinerary)) {
        days = raw.itinerary;
      } else if (Array.isArray(raw?.itinerary?.itinerary)) {
        days = raw.itinerary.itinerary;
      } else if (raw?.itinerary && typeof raw.itinerary === "object") {
        const numericKeys = Object.keys(raw.itinerary).filter((k) => !isNaN(k));
        if (numericKeys.length > 0) {
          days = numericKeys.sort((a, b) => Number(a) - Number(b)).map((k) => raw.itinerary[k]);
        }
      }

      // Build final enhanced wrapper (Option B: full wrapper)
      const enhancedItinerary = {
        ...raw,
        itinerary: {
          ...raw?.itinerary,
          itinerary: days,
          weather: weatherData || raw?.itinerary?.weather || null,
          flights: (flightData?.flights || raw?.itinerary?.flights || []).slice(0, 3),
          hotels: (hotelData?.hotels || raw?.itinerary?.hotels || []).slice(0, 3),
        },
      };

      // Determine title: prefer AI-generated title (Option 2)
      const aiTitle =
        (raw?.itinerary && raw.itinerary.title) ||
        raw?.title ||
        raw?.meta?.title ||
        null;
      const finalTitle = aiTitle
        ? String(aiTitle).trim()
        : `${formData.destination} Trip`;

      // keep a stable generatedItinerary in state (we'll add tripId later if created)
      const baseGenerated = {
        ...enhancedItinerary,
        generated_at: new Date().toISOString(),
      };
      setGeneratedItinerary(baseGenerated);

      // inform parent with the base itinerary immediately (no tripId yet)
      if (onItineraryGenerated) onItineraryGenerated(baseGenerated);

      // Save generated trip to DB (status: generated)
      setProgress(95);
      setGenerationStep("Saving your trip…");

      try {
        // Construct DB payload. We intentionally store the full wrapper (Option B).
        const tripPayload = {
          title: finalTitle,
          destination: formData.destination || enhancedItinerary?.city || null,
          itinerary: enhancedItinerary, // full wrapper — Option B
          startDate: formData.startDate || null,
          endDate: null,
          budget: convertINRtoUSD(formData.budget) || 0,
          groupSize: Number(formData.groupSize) || 1,
          status: "generated",
        };

        // Use apiService.saveTrip so token is handled (assumes apiService.saveTrip exists)
        // second arg indicates manual save vs auto-generation; false = generated
        createdTrip = await apiService.saveTrip(tripPayload, false);

        // If createdTrip contains created.trip.id, attach it
        if (createdTrip?.trip?.id) {
          const withId = { ...baseGenerated, tripId: createdTrip.trip.id };

          // store in component state (do not overwrite entire object elsewhere)
          setGeneratedItinerary(withId);

          // Notify parent exactly once with tripId included
          if (onItineraryGenerated) onItineraryGenerated(withId);
        } else {
          // createdTrip returned no id — still notify parent that generation finished
          if (onItineraryGenerated) onItineraryGenerated(baseGenerated);
        }
      } catch (saveErr) {
        // Log but do not break the user flow — still show generated itinerary
        console.warn("⚠ Trip save issue:", saveErr);
        // Already notified parent earlier with baseGenerated
      }

      setProgress(100);
    } catch (err) {
        console.error("Itinerary generation error:", err);

        try {
          // Attempt to extract backend JSON error
          const backendError = await err.response.json();

          if (backendError?.errorType === "LOW_BUDGET") {
            setError(backendError.message);
            return;
          }

          setError(backendError?.message || "Failed to generate itinerary");
          return;
        } catch (jsonErr) {
          // fallback
          setError(err?.message || "Failed to generate itinerary");
        }
      }
      finally {
        setTimeout(() => {
          setIsGenerating(false);
          setGenerationStep("");
          setProgress(0);
        }, 800);
      }
    };

  // AUTO-MODE LISTENER (from Home.jsx)
  useEffect(() => {
    const unsub = useAIPlannerSignal.subscribe((state) => {
      if (state.prefillData && !state.consumed) {
        const data = state.prefillData;

        setAutoMode(true);

        setFormData((prev) => ({
          ...prev,
          destination: data.destination || "",
          days: data.days || prev.days,
          budget: data.budget || prev.budget,
          travelStyle: data.travelStyle || prev.travelStyle,
          preferences: data.preferences || prev.preferences,
          startDate: new Date().toISOString().split("T")[0],
        }));

        useAIPlannerSignal.getState().markConsumed();
      }
    });

    return () => unsub();
  }, []);

  // Trigger auto-generation AFTER destination auto-fills
  useEffect(() => {
    if (autoMode && formData.destination && !isGenerating) {
      handleGenerate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.destination, autoMode]);

  // UI
  return (
    <>
      <Card shadow="xl" radius="xl" p="xl">
        <Stack gap="lg">
          <Group gap="md">
            <ThemeIcon
              size={50}
              radius="xl"
              gradient={{ from: "violet", to: "pink" }}
              variant="gradient"
            >
              <IconRobot size={24} />
            </ThemeIcon>

            <Stack gap={0}>
              <Text fw={600} size="lg">
                AI-Powered Trip Planner
              </Text>
              <Text size="sm" c="dimmed">
                Personalized itineraries using flights, hotels & live weather
              </Text>
            </Stack>
          </Group>

          <Alert icon={<IconInfoCircle size={16} />} color="blue">
            Our AI uses real-time data to build perfect itineraries.
          </Alert>

          {error && <Alert color="red">{error}</Alert>}

          {!autoMode && (
            <>
              <TextInput
                label="Destination"
                placeholder="e.g., Bali"
                value={formData.destination}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, destination: e.currentTarget.value }))
                }
                leftSection={<IconMapPin size={16} />}
              />

              <Group grow>
                <NumberInput
                  label="Days"
                  min={1}
                  max={30}
                  value={formData.days}
                  onChange={(v) => setFormData((p) => ({ ...p, days: v }))}
                />
                <NumberInput
                  label="Budget (₹)"
                  value={formData.budget}
                  onChange={(v) => setFormData((p) => ({ ...p, budget: v }))}
                />
                <Text size="xs" c="dimmed">
                  ≈ ${convertINRtoUSD(formData.budget)} USD
                </Text>
              </Group>
              
              <Group grow>
                <NumberInput
                  label="Group Size"
                  min={1}
                  value={formData.groupSize}
                  onChange={(v) => setFormData((p) => ({ ...p, groupSize: v }))}
                />

                <TextInput
                  label="Start Date"
                  type="date"
                  value={formData.startDate}
                  min={new Date().toISOString().split("T")[0]}   // ⬅️ Prevent past dates
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, startDate: e.currentTarget.value }))
                  }
                />
              </Group>

              <Select
                label="Travel Style"
                value={formData.travelStyle}
                onChange={(v) => setFormData((p) => ({ ...p, travelStyle: v }))}
                data={travelStyleOptions}
              />

              <MultiSelect
                label="Preferences"
                value={formData.preferences}
                onChange={(v) => setFormData((p) => ({ ...p, preferences: v }))}
                data={preferenceOptions}
                searchable
                clearable
              />
            </>
          )}

          {isGenerating && (
            <Stack gap="sm">
              <Progress value={progress} animated color="violet" />
              <Group>
                <Loader size="sm" />
                <Text size="sm" c="dimmed">
                  {generationStep}
                </Text>
              </Group>
            </Stack>
          )}

          {!autoMode && (
            <Button
              fullWidth
              size="lg"
              disabled={isGenerating}
              gradient={{ from: "violet", to: "pink" }}
              leftSection={isGenerating ? <Loader size={20} /> : <IconSparkles size={20} />}
              onClick={handleGenerate}
            >
              {isGenerating ? "Generating..." : "Generate AI Itinerary"}
            </Button>
          )}
        </Stack>
      </Card>

      {/* OUTPUT: only show inline when not delegated to parent */}
      {!onItineraryGenerated && generatedItinerary && (
        <Card shadow="xl" radius="xl" p="xl" mt="xl">
          <ItineraryDisplay itinerary={generatedItinerary} />
        </Card>
      )}
    </>
  );
};

export default EnhancedAIPlanner;
