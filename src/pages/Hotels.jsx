// src/pages/Hotels.jsx
import React, { useState, useEffect } from "react";
import {
  Container,
  Title,
  Text,
  TextInput,
  Group,
  Stack,
  Card,
  Button,
  Badge,
  Grid,
  Image,
  Loader,
  Center,
  Select,
  Rating,
  SimpleGrid,
} from "@mantine/core";
import { DateInput } from "@mantine/dates";
import {
  IconSearch,
  IconWifi,
  IconCar,
  IconCoffee,
  IconPool,
  IconMapPin,
} from "@tabler/icons-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import apiService from "../services/apiService";
import { useAuth } from "../contexts/AuthContext";
import { useDisclosure } from "@mantine/hooks";
import LoginRequiredModal from "../components/LoginRequiredModal";

// -------- Currency Conversion Helpers --------
const HOTEL_RATES = {
  USD: 83,
  EUR: 90,
  GBP: 105,
  SGD: 62,
  AUD: 56,
  CAD: 61,
};

function detectHotelCurrency(value) {
  if (!value) return "USD";
  const text = String(value).trim();

  if (text.startsWith("₹")) return "INR";
  if (text.startsWith("$")) return "USD";
  if (text.startsWith("€")) return "EUR";
  if (text.startsWith("£")) return "GBP";

  // If no currency symbol → assume USD (because Geoapify usually returns USD)
  return "USD";
}

function convertHotelToINR(amount, currency) {
  if (!amount) return null;
  if (currency === "INR") return amount; // no conversion

  const rate = HOTEL_RATES[currency] || 83;
  return Math.round(amount * rate);
}

const today = new Date();
const DEFAULT_PLACEHOLDER =
  "https://images.unsplash.com/photo-1551887373-6f7b86a17062?auto=format&fit=crop&w=800&q=80";

// map simple amenity names to icons (fallbacks included)
const AMENITY_ICONS = {
  wifi: IconWifi,
  pool: IconPool,
  parking: IconCar,
  restaurant: IconCoffee,
  default: IconMapPin,
};

const Hotels = () => {
  const [searchData, setSearchData] = useState({
    location: "",
    checkIn: null,
    checkOut: null,
    guests: 1,
  });

  const [hotels, setHotels] = useState([]);
  const [popularHotels, setPopularHotels] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sortBy, setSortBy] = useState("price");
  const { user } = useAuth();
  const [loginModalOpen, loginModalActions] = useDisclosure(false);

  const navigate = useNavigate();

  // ⭐ Fetch popular hotels from Unsplash (runs on first page load)
  useEffect(() => {
    const fetchPopularHotels = async () => {
      try {
        const trendingPlaces = ["Paris hotel", "Bali resort", "Tokyo ryokan"];

        const promises = trendingPlaces.map(async (query) => {
          const response = await fetch(
            `https://api.unsplash.com/search/photos?query=${encodeURIComponent(
              query
            )}&client_id=${import.meta.env.VITE_UNSPLASH_ACCESS_KEY}&orientation=landscape&per_page=1`
          );

          const data = await response.json();
          const imageUrl =
            data?.results?.[0]?.urls?.regular ||
            "https://images.unsplash.com/photo-1501117716987-c8e1ecb2101f?auto=format&fit=crop&w=800&q=80";

          return {
            id: query,
            name: query.replace("hotel", "").replace("resort", "").trim(),
            city: query.split(" ")[0],
            rating: (Math.random() * 1.5 + 3.5).toFixed(1),
            price: Math.floor(Math.random() * 200 + 100),
            imageUrl,
            amenities: ["WiFi", "Pool", "Restaurant"],
          };
        });

        const results = await Promise.all(promises);
        setPopularHotels(results);
      } catch (err) {
        console.error("Error fetching popular hotels:", err);
      }
    };

    fetchPopularHotels();
  }, []);

  useEffect(() => {
    // Optionally: fetch a small popular list on mount if you want - disabled by default
  }, []);

  // Convert possible backend fields to UI-safe values
  const normalizeHotel = (raw) => {
    // ---- PRICE CONVERSION ----
    let cost = raw.price ?? raw.price_per_night ?? null;
    let currency = detectHotelCurrency(cost);

    // Strip $ or ₹ and extract number
    cost = parseFloat(String(cost).replace(/[^0-9.]/g, "")) || null;

    // Convert to INR if not INR
    const priceINR = currency === "INR" ? cost : convertHotelToINR(cost, currency);

    return {
      id: raw.id,
      name: raw.name || raw.title || "Hotel",
      city: raw.city || raw.location || "",
      stars: raw.stars ?? raw.ratingStars ?? raw.stars_count ?? 0,
      rating: raw.rating ?? null,
      price: priceINR, // INR value displayed 💰
      type: raw.type || raw.hotel_type || "Hotel",
      amenities: Array.isArray(raw.amenities) ? raw.amenities : [],
      distanceKm: raw.distanceKm ?? raw.distance_km ?? raw.distance ?? null,
      latitude: raw.latitude ?? null,
      longitude: raw.longitude ?? null,
      imageUrl: raw.imageUrl ?? raw.photo ?? DEFAULT_PLACEHOLDER,
    };
  };

  const handleSearch = async () => {
    if (!searchData.location.trim()) {
      setError("Please enter a location");
      return;
    }

    setError("");
    setLoading(true);
    setHotels([]);

    try {
      // call backend service
      const res = await apiService.searchHotels({
        location: searchData.location,
        checkIn: searchData.checkIn ? searchData.checkIn.toISOString() : null,
        checkOut: searchData.checkOut ? searchData.checkOut.toISOString() : null,
        guests: searchData.guests,
      });

      const hotelsFromApi = res?.hotels || [];
      const normalized = hotelsFromApi.map(normalizeHotel);
      setHotels(normalized);
    } catch (err) {
      console.error("Hotel search error:", err);
      setError("Failed to fetch hotels. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const sortedHotels = [...hotels].sort((a, b) => {
    if (sortBy === "price") {
      // ensure nulls go to the end
      const pa = a.price ?? Infinity;
      const pb = b.price ?? Infinity;
      return pa - pb;
    }
    if (sortBy === "rating") {
      const ra = a.rating ?? -1;
      const rb = b.rating ?? -1;
      return rb - ra;
    }
    if (sortBy === "distance") {
      const da = a.distanceKm ?? Infinity;
      const db = b.distanceKm ?? Infinity;
      return da - db;
    }
    return 0;
  });

  // UI helpers
  const amenityBadge = (amenity) => {
    const key = String(amenity || "").toLowerCase();
    const Icon = AMENITY_ICONS[key] || AMENITY_ICONS.default;
    return (
      <Badge
        key={amenity}
        variant="light"
        leftSection={<Icon size={14} />}
        size="sm"
      >
        {amenity}
      </Badge>
    );
  };

  return (
    <Container size="xl" py="xl">
      <Stack gap="xl">
        <Stack align="center" gap="md">
          <Title order={1} size="2.5rem" ta="center">
            Find Hotels
          </Title>
          <Text size="lg" ta="center" c="dimmed">
            Discover stays — hotels, resorts, and homestays near your destination.
          </Text>
        </Stack>

        <Card shadow="xl" radius="lg" p="xl">
          <Grid gutter="md" align="end">
            <Grid.Col span={{ base: 12, md: 5, lg: 4 }}>
              <TextInput
                label="Location"
                placeholder="e.g., Chennai, Bali, Paris"
                value={searchData.location}
                onChange={(e) =>
                  setSearchData((p) => ({ ...p, location: e.currentTarget.value }))
                }
              />
            </Grid.Col>

            <Grid.Col span={{ base: 6, md: 3, lg: 2 }}>
              <DateInput
                label="Check-in"
                value={searchData.checkIn}
                onChange={(v) => setSearchData((p) => ({ ...p, checkIn: v }))}
                placeholder="Select date"
                minDate={today}        // 🔥 blocks past dates
              />
            </Grid.Col>

            <Grid.Col span={{ base: 6, md: 3, lg: 2 }}>
              <DateInput
                label="Check-out"
                value={searchData.checkOut}
                onChange={(v) => setSearchData((p) => ({ ...p, checkOut: v }))}
                placeholder="Select date"
                minDate={searchData.checkIn || today}     // 🔥 must be same OR after check-in
              />
            </Grid.Col>

            <Grid.Col span={{ base: 6, md: 1, lg: 1 }}>
              <TextInput
                label="Guests"
                value={String(searchData.guests)}
                onChange={(e) =>
                  setSearchData((p) => ({ ...p, guests: Number(e.currentTarget.value || 1) }))
                }
                type="number"
                min={1}
              />
            </Grid.Col>

            <Grid.Col span={{ base: 6, md: 2, lg: 3 }}>
              <Group position="right" spacing="xs">
                <Select
                  value={sortBy}
                  onChange={(v) => setSortBy(v || "price")}
                  data={[
                    { value: "price", label: "Sort by: Price" },
                    { value: "rating", label: "Sort by: Rating" },
                    { value: "distance", label: "Sort by: Distance" },
                  ]}
                  placeholder="Sort by"
                />
                <Button
                  leftSection={<IconSearch size={16} />}
                  onClick={() => {
                    if (!user) {
                      loginModalActions.open();
                      return;
                    }
                    handleSearch();
                  }}
                  loading={loading}
                >
                  Search Hotels
                </Button>
              </Group>
            </Grid.Col>
          </Grid>
        </Card>

        {error && (
          <Center>
            <Text color="red">{error}</Text>
          </Center>
        )}

        {loading && (
          <Center>
            <Loader size="lg" />
          </Center>
        )}

        {!loading && sortedHotels.length === 0 && (
        <Stack>
          <Text size="lg" fw={600}>Popular Hotels</Text>

          <SimpleGrid cols={{ base: 1, md: 2, lg: 3 }} spacing="lg">
            {popularHotels.map((h, index) => (
              <Card
                key={index}
                shadow="md"
                radius="md"
                withBorder
                onClick={() => {
                  if (!user) {
                    loginModalActions.open();
                    return;
                  }
                }}
                style={{ cursor: "pointer" }}
              >
                <Image src={h.imageUrl} height={180} fit="cover" radius="sm" />
                <Stack mt="sm">
                  <Title order={4}>{h.name}</Title>
                  <Text size="sm" c="dimmed">{h.city}</Text>
                  <Rating value={Number(h.rating)} readOnly size="sm" />
                  <Text fw={700} size="xl" c="blue">${h.price}</Text>
                </Stack>
              </Card>
            ))}
          </SimpleGrid>
        </Stack>
      )} 

        <SimpleGrid cols={{ base: 1, md: 2, lg: 3 }} spacing="lg">
          {!loading &&
            sortedHotels.map((hotel, index) => (
              <motion.div
                key={hotel.id || index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.04 }}
              >
                <Card shadow="lg" radius="md" withBorder>
                  <Grid gutter="md" align="center">
                    <Grid.Col span={12}>
                      <Image
                        src={hotel.imageUrl || DEFAULT_PLACEHOLDER}
                        alt={hotel.name}
                        height={220}
                        radius="sm"
                        fit="cover"
                        onError={(e) => {
                          e.currentTarget.src = DEFAULT_PLACEHOLDER;
                        }}
                      />
                    </Grid.Col>

                    <Grid.Col span={12}>
                      <Group position="apart" align="flex-start">
                        <div>
                          <Title order={4}>{hotel.name}</Title>
                          <Text size="sm" color="dimmed">
                            {hotel.city || searchData.location || "—"}
                          </Text>
                          <Group mt={6} spacing="xs">
                            <Badge variant="light">{hotel.type}</Badge>
                            {hotel.distanceKm != null && (
                              <Badge variant="light">{hotel.distanceKm.toFixed(1)} km</Badge>
                            )}
                            {hotel.stars ? (
                              <Badge variant="light">{hotel.stars}★</Badge>
                            ) : null}
                          </Group>
                        </div>

                        <div style={{ textAlign: "right" }}>
                          <Rating
                          value={hotel.stars || 0}
                          readOnly
                          size="sm"
                        />

                        <Text size="sm" c="dimmed">
                          {hotel.stars ? `${hotel.stars}★` : "N/A"}
                        </Text>

                          <Text size="xl" weight={700} color="blue" mt={8}>
                            {hotel.price != null ? `₹${hotel.price}` : "N/A"}
                          </Text>
                          <Text size="xs" color="dimmed">
                            per night
                          </Text>
                        </div>
                      </Group>

                      <Group mt="md">
                        {(hotel.amenities && hotel.amenities.length > 0
                          ? hotel.amenities
                          : ["WiFi"]
                        ).slice(0, 6).map((a) => amenityBadge(a))}
                      </Group>

                      <Group position="apart" mt="md">
                        <Button
                          variant="subtle"
                          onClick={() => {
                            if (!user) {
                              loginModalActions.open();
                              return;
                            }
                            navigate(`/hotels/${hotel.id}`, { state: { hotel } });
                          }}
                        >
                          View Details
                        </Button>
                        <Button
                          onClick={() => {
                            if (!user) {
                              loginModalActions.open();
                              return;
                            }
                            alert("Booking flow coming soon!");
                          }}
                        >
                          Book Now
                        </Button>
                      </Group>
                    </Grid.Col>
                  </Grid>
                </Card>
              </motion.div>
            ))}
        </SimpleGrid>
      </Stack>
      <LoginRequiredModal
        opened={loginModalOpen}
        onClose={loginModalActions.close}
      />
    </Container>
  );
};

export default Hotels;
