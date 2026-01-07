// src/pages/Destinations.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Container,
  Grid,
  TextInput,
  Button,
  Title,
  Loader,
  Center,
  Group,
  Text,
  Modal,
  Card,
  Stack,
  Badge,
  Image,
  Divider,
  SimpleGrid,
  ScrollArea,
} from "@mantine/core";
import { IconSearch, IconFlame } from "@tabler/icons-react";
import DestinationCard from "../components/DestinationCard.jsx";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import { useAuth } from "../contexts/AuthContext";
import { useDisclosure } from "@mantine/hooks";
import LoginRequiredModal from "../components/LoginRequiredModal";

function isIndianCity(name) {
  if (!name) return false;
  const text = name.toLowerCase();
  return [
    "india", "delhi", "mumbai", "chennai", "bangalore", "hyd", "hyderabad",
    "kolkata", "goa", "pune", "coimbatore", "madurai", "jaipur", "agra",
    "varanasi", "kochi", "trivandrum", "tirupati"
  ].some(c => text.includes(c));
}

// ---------------------- Currency Utils ----------------------
const RATES = {
  USD: 83,
  EUR: 90,
  GBP: 105,
  SGD: 62,
  AUD: 56,
  CAD: 61,
};

function detectCurrency(value) {
  if (!value) return "USD";

  const text = String(value).trim();

  if (text.startsWith("₹")) return "INR";
  if (text.startsWith("$")) return "USD";
  if (text.startsWith("€")) return "EUR";
  if (text.startsWith("£")) return "GBP";

  // If backend returns only a number, assume USD
  return "USD";
}

function convertToINR(amount, currency) {
  if (!amount) return null;

  if (currency === "INR") return amount; // No conversion needed

  const rate = RATES[currency] || 83; // fallback to USD rate
  return Math.round(amount * rate);
}



// Leaflet icon fix
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:3001/api";

const Destinations = () => {
  const { user } = useAuth();
  const [loginModalOpen, loginModalActions] = useDisclosure(false);
  const [query, setQuery] = useState("");
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [trending, setTrending] = useState([]);

  // Modal state
  const [selected, setSelected] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [details, setDetails] = useState(null);
  const [detailsError, setDetailsError] = useState("");
  
  /* ---------------------- FETCH DESTINATIONS ---------------------- */
  const fetchDestinations = async (searchTerm) => {
    if (!searchTerm.trim()) {
      setError("Please enter a destination name before searching.");
      setDestinations([]);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await axios.post(
        `${API_BASE}/travel/places/search`,
        { query: searchTerm },
        { withCredentials: true }
      );

      const places = response.data?.places || [];

      // Fetch fallback images
      let imageUrls = [];
      try {
        const imgRes = await axios.get(
          `${API_BASE}/images/search?query=${encodeURIComponent(searchTerm)}`
        );
        imageUrls = imgRes.data?.images || [];
      } catch {}

      const combined = places.map((place, i) => {
      return {
        // ---- Core Data ----
        id: place.id || place.place_id || place.osm_id || i,
        name: place.name || place.city || place.formatted || searchTerm,
        address: place.address || place.formatted || "",
        country: place.country || "",
        lat: place.lat || place.latitude,
        lon: place.lon || place.longitude,

        // ---- UI Fields (empty default, but EXIST so UI renders correctly) ----
        bestTime: "Anytime",
        costPerDay: null,
        popularity: null,
        similarPlaces: [],
        attractions: "",
        tips: "",
        budgetBreakdown: "",
        experiences: "",

        // ---- Images ----
        imageUrl:
          place.imageUrl ||
          imageUrls[i % Math.max(imageUrls.length, 1)] ||
          place.mapUrl ||
          null,
      };
    });

      setDestinations(combined);
    } catch (err) {
      setError("Failed to fetch destinations.");
    } finally {
      setLoading(false);
    }
  };

  /* ---------------------- TRENDING DESTINATIONS ---------------------- */
  const fetchTrending = async () => {
    const places = ["Paris", "Bali", "Tokyo", "New York", "Goa"];
    const output = [];

    for (const q of places) {
      try {
        const res = await axios.post(`${API_BASE}/travel/places/search`, { query: q });
        const item = res.data?.places?.[0];
        if (!item) continue;

        let img = "";
        try {
          const imgRes = await axios.get(
            `${API_BASE}/images/search?query=${encodeURIComponent(q)}`
          );
          img = imgRes.data?.images?.[0] || "";
        } catch {}

        output.push({ ...item, imageUrl: img });
      } catch {}
    }

    setTrending(output);
  };

  useEffect(() => {
    fetchTrending();
  }, []);

  /* ---------------------- FETCH DETAILS (NO FLIGHTS) ---------------------- */
  const openDetails = async (destination) => {
    setSelected(destination);
    setDetails(null);
    setDetailsError("");
    setDetailsLoading(true);

    try {
      const locationName =
        destination.name ||
        destination.formatted ||
        destination.address ||
        destination.city ||
        destination.country ||
        query;

      // 1) Weather
      let weather = null;
      try {
        const cleanLocation = locationName.split(",")[0].trim();
        const w = await axios.post(`${API_BASE}/travel/weather/forecast`, {
          location: cleanLocation,
          days: 7,
        });
        weather = w.data;
      } catch {}

      // 2) Hotels
      let hotels = [];
      try {
        const h = await axios.post(`${API_BASE}/travel/hotels/search`, {
          location: locationName,
        });
        hotels = h.data?.hotels || [];
      } catch {}

      // 3) AI Insights
      let insights = null;
      try {
        const rag = await axios.post(`${API_BASE}/rag/destination-insights`, {
          query: locationName,
        });
        insights = rag.data;
      } catch {}

      // --------- 💰 CURRENCY HANDLING ---------
      let cost = insights?.costPerDay;
      let currency = detectCurrency(cost);

      // If destination is in India → treat as INR
      if (isIndianCity(locationName)) {
        currency = "INR";
      }

      // extract number part
      cost = parseInt(String(cost).replace(/[^0-9]/g, "")) || null;

      const finalCostINR =
        currency === "INR" ? cost : convertToINR(cost, currency);

      // --------- FINAL DETAILS OBJECT ---------
      setDetails({
        name: destination.name,
        lat: destination.lat,
        lon: destination.lon,
        address: destination.address,
        country: destination.country,
        mapUrl: destination.mapUrl,
        imageUrl: destination.imageUrl,

        bestTime: insights?.bestTime || destination.best_time,
        costPerDayINR: finalCostINR,
        originalCurrency: currency,

        popularity: insights?.popularity || null,
        similarPlaces: insights?.similarPlaces || [],
        attractions: insights?.attractions || "",
        tips: insights?.tips || "",
        budgetBreakdown: insights?.budgetBreakdown || "",
        experiences: insights?.experiences || "",

        weather,
        hotelsSnapshot: hotels.slice(0, 5),
      });

    } catch (err) {
      setDetailsError("Failed to load details");
    } finally {
      setDetailsLoading(false);
    }
  };

  /* ---------------------- RENDER ---------------------- */
  return (
    <Container size="xl" py="xl">
      <Stack gap="xl">
        {/* Search */}
        <Group justify="center" mb="lg">
          <TextInput
            placeholder="Search destinations..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            leftSection={<IconSearch size={18} />}
            radius="xl"
            size="md"
            style={{ width: "70%" }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                if (!user) {
                  loginModalActions.open();
                  return;
                }
                fetchDestinations(query);
              }
            }}
          />
          <Button radius="xl" size="md" color="teal" onClick={() => {
            if (!user) {
              loginModalActions.open();
              return;
            }
            fetchDestinations(query);
          }}
          >
            Search
          </Button>
        </Group>

        <Title order={2} ta="center">
          Explore Beautiful Destinations 🌍
        </Title>

        {/* Loading */}
        {loading && (
          <Center mt="xl">
            <Loader size="lg" />
          </Center>
        )}

        {/* Errors */}
        {error && (
          <Center mt="md">
            <Text color="red">{error}</Text>
          </Center>
        )}

        {/* Trending */}
        {!loading && !destinations.length && trending.length > 0 && (
          <>
            <Group justify="center" mt="xl" mb="md">
              <IconFlame color="orange" size={24} />
              <Title order={3} c="orange">
                Trending Destinations ✈️
              </Title>
            </Group>

            <Grid>
              {trending.map((t) => (
                <Grid.Col key={t.id} span={{ base: 12, sm: 6, md: 4 }}>
                  <DestinationCard destination={t} onClick={() => openDetails(t)} />
                </Grid.Col>
              ))}
            </Grid>
          </>
        )}

        {/* Search results */}
        {!loading && destinations.length > 0 && (
          <Grid mt="md">
            {destinations.map((dest) => (
              <Grid.Col key={dest.id} span={{ base: 12, sm: 6, md: 4 }}>
                <DestinationCard destination={dest} onClick={() => openDetails(dest)} />
              </Grid.Col>
            ))}
          </Grid>
        )}
      </Stack>

      {/* ---------------------- DETAILS MODAL ---------------------- */}
      <Modal
        opened={!!selected}
        onClose={() => {
          setSelected(null);
          setDetails(null);
        }}
        title={selected?.name || "Destination Details"}
        size="70%"
        centered
        overflow="inside"
      >
        {detailsLoading ? (
          <Center py="xl">
            <Loader size="lg" />
          </Center>
        ) : details ? (
          <ScrollArea style={{ height: "65vh" }}>
            <SimpleGrid cols={2} spacing="lg">
              {/* LEFT SIDE */}
              <Stack>
                {/* Image */}
                <Card withBorder radius="md">
                  <Image
                    src={
                      details.imageUrl ||
                      details.mapUrl ||
                      "https://via.placeholder.com/800x450?text=No+Image"
                    }
                    height={250}
                    alt={details.name}
                    style={{ objectFit: "cover" }}
                  />
                  <Title order={3} mt="sm">
                    {details.name}
                  </Title>
                  <Text size="sm" color="dimmed">
                    {details.address || details.country}
                  </Text>
                  <Badge mt="sm" variant="light">
                    Best: {details.bestTime || "Anytime"}
                  </Badge>
                </Card>

                {/* Map */}
                <Card withBorder radius="md">
                  <Text fw={600}>Map</Text>
                  <Divider my="sm" />
                  {details.lat && details.lon ? (
                    <div style={{ height: 280 }}>
                      <MapContainer
                        center={[details.lat, details.lon]}
                        zoom={12}
                        style={{ height: "100%", width: "100%" }}
                      >
                        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                        <Marker position={[details.lat, details.lon]}>
                          <Popup>{details.name}</Popup>
                        </Marker>
                      </MapContainer>
                    </div>
                  ) : (
                    <Text c="dimmed">Map not available.</Text>
                  )}
                </Card>
              </Stack>

              {/* RIGHT SIDE */}
              <Stack>
                {/* Snapshot */}
                <Card withBorder radius="md">
                  <Group justify="space-between">
                    <Text fw={700}>{details.name} — Snapshot</Text>
                    <Badge>
                      {details.popularity ? `Popularity ${details.popularity}%` : "N/A"}
                    </Badge>
                  </Group>

                  <Divider my="sm" />

                  <SimpleGrid cols={2}>
                    <div>
                      <Text size="xs" color="dimmed">
                        Cost / day
                      </Text>
                      <Text fw={600}>
                        {details.costPerDayINR ? `₹${details.costPerDayINR}` : "N/A"}
                      </Text>
                    </div>

                    <div>
                      <Text size="xs" color="dimmed">
                        Best Time
                      </Text>
                      <Text fw={600}>{details.bestTime || "Anytime"}</Text>
                    </div>
                  </SimpleGrid>

                  <Divider my="sm" />

                  <Text fw={600}>Top Hotels</Text>
                  {details.hotelsSnapshot.length > 0 ? (
                    details.hotelsSnapshot.map((h, i) => (
                      <Text key={i} size="sm" mt={4}>
                        • {h.name || h.title} {h.price ? `— $${h.price}` : ""}
                      </Text>
                    ))
                  ) : (
                    <Text c="dimmed">No hotels available.</Text>
                  )}
                </Card>

                {/* Weather */}
                <Card withBorder radius="md">
                  <Text fw={600}>Weather Forecast</Text>
                  <Divider my="sm" />
                  {details.weather?.forecast ? (
                    details.weather.forecast.time.map((t, i) => (
                      <Group key={i} justify="space-between" spacing="xs">
                        <Text size="sm">{new Date(t).toLocaleDateString()}</Text>
                        <Text size="sm">
                          {Math.round(details.weather.forecast.temperature_2m_max[i])}° /
                          {Math.round(details.weather.forecast.temperature_2m_min[i])}°C
                        </Text>
                      </Group>
                    ))
                  ) : (
                    <Text c="dimmed">Weather not available.</Text>
                  )}
                </Card>

                {/* Attractions */}
                <Card withBorder radius="md">
                  <Text fw={600}>Top Attractions</Text>
                  <Divider my="sm" />
                  <Text size="sm" style={{ whiteSpace: "pre-line" }}>
                    {details.attractions || "No attractions available."}
                  </Text>
                </Card>

                {/* Tips */}
                <Card withBorder radius="md">
                  <Text fw={600}>Local Tips</Text>
                  <Divider my="sm" />
                  <Text size="sm" style={{ whiteSpace: "pre-line" }}>
                    {details.tips || "No local tips available."}
                  </Text>
                </Card>

                {/* Budget Breakdown */}
                <Card withBorder radius="md">
                  <Text fw={600}>Budget Breakdown</Text>
                  <Divider my="sm" />
                  <Text size="sm" style={{ whiteSpace: "pre-line" }}>
                    {details.budgetBreakdown || "No budget breakdown available."}
                  </Text>
                </Card>

                {/* Experiences */}
                <Card withBorder radius="md">
                  <Text fw={600}>Local Experiences</Text>
                  <Divider my="sm" />
                  <Text size="sm" style={{ whiteSpace: "pre-line" }}>
                    {details.experiences || "No local experiences available."}
                  </Text>
                </Card>

                {/* Similar Places */}
                <Card withBorder radius="md">
                  <Text fw={600}>Similar Destinations</Text>
                  <Divider my="sm" />
                  {details.similarPlaces.length > 0 ? (
                    details.similarPlaces.map((p, i) => (
                      <Text key={i} size="sm">
                        • {p}
                      </Text>
                    ))
                  ) : (
                    <Text c="dimmed">No similar places available.</Text>
                  )}
                </Card>
              </Stack>
            </SimpleGrid>
          </ScrollArea>
        ) : null}
      </Modal>
      <LoginRequiredModal
        opened={loginModalOpen}
        onClose={loginModalActions.close}
      />

    </Container>
  );
};

export default Destinations;
