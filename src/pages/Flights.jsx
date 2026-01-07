import React, { useState } from "react";
import {
  Container,
  Title,
  Text,
  TextInput,
  Select,
  Group,
  Stack,
  Card,
  Button,
  Loader,
  Grid,
  ThemeIcon,
  Center,
  Badge,
  Modal,
  Divider,
} from "@mantine/core";
import { DateInput } from "@mantine/dates";
import { IconSearch, IconPlane, IconArrowRight } from "@tabler/icons-react";
import { motion, AnimatePresence } from "framer-motion";
import apiService from "../services/apiService";
import { getIATACode } from "../utils/iataUtils";
import airports from "../data/airports.json";  // NEW
import { useAuth } from "../contexts/AuthContext";
import { useDisclosure } from "@mantine/hooks";
import LoginRequiredModal from "../components/LoginRequiredModal";

// Currency Conversion (static rate or backend-provided rate)
const EUR_TO_INR = 90; // <-- You can update later or fetch dynamically

function convertToINR(price, currency) {
  if (!price) return null;

  if (currency === "EUR") {
    return Math.round(price * EUR_TO_INR); // Convert
  }

  // If API sometimes returns USD etc.
  if (currency === "USD") {
    return Math.round(price * 83);
  }

  return price; // Already INR
}

/* --------------------------------------------------
   Airline dictionary (optional)
-------------------------------------------------- */
const airlineNames = {
  GF: "Gulf Air",
  EK: "Emirates",
  QR: "Qatar Airways",
  SQ: "Singapore Airlines",
  AI: "Air India",
  BA: "British Airways",
  AF: "Air France",
  LH: "Lufthansa",
  KL: "KLM Royal Dutch Airlines",
  TK: "Turkish Airlines",
  KU: "Kuwait Airways",
  ME: "Middle East Airlines",
  J2: "Azerbaijan Airlines",
  VF: "Valuair / AirAsia",
};

/* --------------------------------------------------
   IATA resolver → supports city names + IATA directly
-------------------------------------------------- */
function resolveIATA(input) {
  if (!input) return null;

  const trimmed = input.trim().toUpperCase();

  // Case 1: already an IATA code like “DEL”, “CDG”, “DXB”
  if (trimmed.length === 3) return trimmed;

  // Case 2: try city name conversion
  return getIATACode(input);
}

/* --------------------------------------------------
   Time formatting helpers
-------------------------------------------------- */
function formatDateTime(dt) {
  const d = new Date(dt);
  return d.toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function formatDuration(dur) {
  if (!dur) return "N/A";

  // If already formatted string (from some APIs)
  if (typeof dur === "string") {
    // If ISO format like "PT7H20M"
    if (dur.startsWith("PT")) {
      const h = dur.match(/(\d+)H/)?.[1] || 0;
      const m = dur.match(/(\d+)M/)?.[1] || 0;
      return `${h}h ${m}m`;
    }

    // Already formatted like "5h 20m"
    if (dur.includes("h")) return dur;
  }

  // If duration is NUMBER (like 235 minutes)
  if (typeof dur === "number") {
    const h = Math.floor(dur / 60);
    const m = dur % 60;
    return `${h}h ${m}m`;
  }

  return "N/A";
}

function getCityName(iata) {
  if (!iata) return "Unknown";
  const airport = airports[iata];
  if (!airport) return iata;
  return airport.city;
}


/* --------------------------------------------------
   MAIN COMPONENT
-------------------------------------------------- */
const Flights = () => {
  const [searchData, setSearchData] = useState({
    from: "",
    to: "",
    departure: null,
    passengers: 1,
    class: "economy",
  });

  const [flights, setFlights] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [selectedFlight, setSelectedFlight] = useState(null);
  const { user } = useAuth();
  const [loginModalOpen, loginModalActions] = useDisclosure(false);

  const passengerOptions = Array.from({ length: 6 }, (_, i) => ({
    value: (i + 1).toString(),
    label: `${i + 1} ${i === 0 ? "Passenger" : "Passengers"}`,
  }));

  const popularFlights = [
    { from: "DEL", to: "DXB", route: "Delhi → Dubai", price: "$320" },
    { from: "JFK", to: "LHR", route: "New York → London", price: "$540" },
    { from: "NRT", to: "SIN", route: "Tokyo → Singapore", price: "$410" },
    { from: "SYD", to: "BKK", route: "Sydney → Bangkok", price: "$370" },
    { from: "CDG", to: "BCN", route: "Paris → Barcelona", price: "$280" },
  ];

  /* --------------------------------------------------
     SEARCH FLIGHTS
  -------------------------------------------------- */
  const handleSearch = async () => {
    if (!searchData.from || !searchData.to || !searchData.departure) {
      alert("Please fill in From, To, and Departure fields.");
      return;
    }

    setLoading(true);
    setShowSuggestions(false);

    try {
      const fromIATA = resolveIATA(searchData.from);
      const toIATA = resolveIATA(searchData.to);

      if (!fromIATA || !toIATA) {
        alert(
          `Airport not found:\nFrom: ${searchData.from} → ${fromIATA}\nTo: ${searchData.to} → ${toIATA}`
        );
        return;
      }
      const rawDate = searchData.departure.toISOString().split("T")[0];

      // force past date → today
      const today = new Date().toISOString().split("T")[0];
      const safeDeparture = rawDate < today ? today : rawDate;

      const params = {
        from: fromIATA,
        to: toIATA,
        departure: safeDeparture,
        passengers: searchData.passengers,
        class: searchData.class.toUpperCase(),
      };

      const result = await apiService.searchFlights(params);
      setFlights(
        (result.flights || []).map(f => ({
          ...f,
          priceINR: convertToINR(f.price, f.currency),
        }))
      );
    } catch (err) {
      console.error("❌ Flight fetch failed:", err);
      alert("Failed to fetch flight data.");
    } finally {
      setLoading(false);
    }
  };

  const animationProps = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: 20 },
    transition: { duration: 0.4, ease: "easeOut" },
  };

  return (
    <Container size="xl" py="xl">
      <Stack gap="xl">
        <Stack align="center" gap="md">
          <Title order={1} size="3rem" ta="center">
            Find Flights ✈️
          </Title>
          <Text size="xl" ta="center" c="dimmed">
            Search flights by **city** or **airport code**
          </Text>
        </Stack>

        {/* Search Card */}
        <Card shadow="xl" radius="xl" p="xl" withBorder>
          <Grid gutter="md">
            <Grid.Col span={{ base: 12, md: 6 }}>
              <TextInput
                label="From"
                placeholder="Delhi OR DEL"
                value={searchData.from}
                onChange={(e) =>
                  setSearchData((p) => ({ ...p, from: e.target.value }))
                }
              />
            </Grid.Col>

            <Grid.Col span={{ base: 12, md: 6 }}>
              <TextInput
                label="To"
                placeholder="Dubai OR DXB"
                value={searchData.to}
                onChange={(e) =>
                  setSearchData((p) => ({ ...p, to: e.target.value }))
                }
              />
            </Grid.Col>

            <Grid.Col span={{ base: 12, md: 4 }}>
              <DateInput
                label="Departure"
                placeholder="Select date"
                value={searchData.departure}
                onChange={(value) =>
                  setSearchData((p) => ({ ...p, departure: value }))
                }
                minDate={new Date()}
                withinPortal
              />
            </Grid.Col>

            <Grid.Col span={{ base: 12, md: 4 }}>
              <Select
                label="Passengers"
                value={searchData.passengers.toString()}
                data={passengerOptions}
                onChange={(v) =>
                  setSearchData((p) => ({ ...p, passengers: parseInt(v) }))
                }
              />
            </Grid.Col>

            <Grid.Col span={{ base: 12, md: 4 }}>
              <Button
                fullWidth
                size="lg"
                leftSection={<IconSearch />}
                onClick={() => {
                  if (!user) {
                    loginModalActions.open();
                    return;
                  }
                  handleSearch();
                }}
              >
                Search Flights
              </Button>
            </Grid.Col>
          </Grid>
        </Card>

        {/* Popular Flights */}
        {!loading && showSuggestions && (
          <>
            <Title order={2} ta="center" mt="md">
              ✨ Popular Routes
            </Title>

            <Grid mt="md">
              {popularFlights.map((flight, i) => (
                <Grid.Col key={i} span={{ base: 12, sm: 6, md: 4 }}>
                  <motion.div {...animationProps} transition={{ delay: i * 0.1 }}>
                    <Card
                      shadow="md"
                      radius="lg"
                      p="lg"
                      withBorder
                      onClick={() => {
                        if (!user) {
                          loginModalActions.open();
                          return;
                        }
                        
                        setSearchData({
                          from: flight.from,
                          to: flight.to,
                          departure: new Date(),
                          passengers: 1,
                          class: "economy",
                        });
                      }}
                      style={{ cursor: "pointer" }}
                    >
                      <Group justify="space-between" align="center">
                        <Group gap="md">
                          <ThemeIcon size={40} radius="xl" color="blue">
                            <IconPlane size={20} />
                          </ThemeIcon>

                          <Stack gap={0}>
                            <Text fw={600}>{flight.route}</Text>
                            <Text c="dimmed" size="sm">
                              {flight.from} → {flight.to}
                            </Text>
                          </Stack>
                        </Group>

                        <Badge color="teal" size="lg">
                          {flight.price}
                        </Badge>
                      </Group>
                    </Card>
                  </motion.div>
                </Grid.Col>
              ))}
            </Grid>
          </>
        )}

        {/* Loading */}
        {loading && (
          <Center py="xl">
            <Loader size="lg" />
          </Center>
        )}

        {/* Results */}
        {!loading && flights.length > 0 && (
          <Stack mt="lg" gap="md">
            <AnimatePresence>
              {flights.map((f, i) => (
                <motion.div key={i} {...animationProps}>
                  <Card
                    withBorder
                    shadow="md"
                    radius="lg"
                    p="lg"
                    onClick={() => {
                      if (!user) {
                        loginModalActions.open();
                        return;
                      }
                      setSelectedFlight(f);
                    }}
                    style={{ cursor: "pointer" }}
                  >
                    <Group justify="space-between">
                      <Group>
                        <ThemeIcon size={40} radius="xl" color="blue">
                          <IconPlane size={20} />
                        </ThemeIcon>
                        <Stack gap={0}>
                          <Text fw={700}>
                            {airlineNames[f.airline] || f.airline}
                          </Text>
                          <Text size="sm" c="dimmed">
                            {formatDuration(f.duration)}
                          </Text>
                        </Stack>
                      </Group>

                      <Group>
                        <Stack align="center">
                          <Text fw={700}>{f.departure_time ? formatDateTime(f.departure_time) : "N/A"}</Text>
                          <Text c="dimmed">{getCityName(f.from)}</Text>
                        </Stack>

                        <IconArrowRight />

                        <Stack align="center">
                          <Text fw={700}>{f.arrival_time ? formatDateTime(f.arrival_time) : "N/A"}</Text>
                          <Text c="dimmed">{getCityName(f.to)}</Text>
                        </Stack>
                      </Group>

                      <Badge size="lg" color="blue">
                        INR {f.priceINR || "N/A"}
                      </Badge>
                    </Group>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </Stack>
        )}
      </Stack>

      {/* Flight Modal */}
      <Modal
        opened={!!selectedFlight}
        onClose={() => setSelectedFlight(null)}
        title="Flight Details"
        centered
        size="lg"
      >
        {selectedFlight && (
          <Stack>
            <Group align="center">
              <Text size="xl" fw={700}>
                {airlineNames[selectedFlight.airline] ||
                  selectedFlight.airline}
              </Text>
            </Group>

            <Divider />

            <Text fw={600}>
              {getCityName(selectedFlight.from)} ({selectedFlight.from}) (
              {selectedFlight.from}) →{" "}
              {getCityName(selectedFlight.to)} ({selectedFlight.to}) (
              {selectedFlight.to})
            </Text>

            <Text>
              <b>Departure:</b>{" "}
              {formatDateTime(selectedFlight.departure_time)}
            </Text>

            <Text>
              <b>Arrival:</b> {formatDateTime(selectedFlight.arrival_time)}
            </Text>

            <Text>
              <b>Duration:</b> {formatDuration(selectedFlight.duration)}
            </Text>

            <Text>
              <b>Price:</b> INR {selectedFlight.priceINR}
            </Text>
          </Stack>
        )}
      </Modal>
      <LoginRequiredModal
        opened={loginModalOpen}
        onClose={loginModalActions.close}
      />
    </Container>
  );
};

export default Flights;
