import React, { useEffect, useState } from "react";
import {
  Container,
  Title,
  Text,
  Button,
  Card,
  Stack,
  Group,
  Grid,
  Modal,
  Badge,
  Loader,
  Center,
  Divider,
} from "@mantine/core";

import { IconMapPin, IconTrash, IconEye, IconPlus } from "@tabler/icons-react";
import { useDisclosure } from "@mantine/hooks";
import { useAuth } from "../contexts/AuthContext";
import ItineraryDisplay from "../components/ItineraryDisplay";
import apiService from "../services/apiService";
import { auth } from "../config/firebase";
import { Link } from "react-router-dom";   // ⬅ add this at the top

const Trips = () => {
  const { user } = useAuth();

  const [generatedTrips, setGeneratedTrips] = useState([]);
  const [savedTrips, setSavedTrips] = useState([]);

  const [loading, setLoading] = useState(true);
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [opened, { open, close }] = useDisclosure(false);

  const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL || "http://localhost:3001/api";

  /* -------------------------------------------------------------------------- */
  /*                         🔍 FETCH USER TRIPS                                 */
  /* -------------------------------------------------------------------------- */
  useEffect(() => {
    const fetchTrips = async () => {
      if (!user) return;

      setLoading(true);

      try {
        console.log("🔄 Fetching trips for:", user.email);

        let tripsResponse = null;
        let token = null;

        try {
          token = await auth.currentUser.getIdToken();

          const res = await fetch(`${API_BASE_URL}/trips`, {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          });

          if (res.ok) {
            tripsResponse = await res.json();
          }
        } catch (err) {
          console.warn("⚠ Auth fetch failed, trying email fallback…");
        }

        // Fallback fetch by email
        if (!tripsResponse) {
          const fb = await fetch(
            `${API_BASE_URL}/trips?email=${encodeURIComponent(user.email)}`
          );
          tripsResponse = await fb.json();
        }

        const trips = Array.isArray(tripsResponse.trips)
          ? tripsResponse.trips
          : [];

        // Separate by status
        setGeneratedTrips(trips.filter((t) => t.status === "generated"));
        setSavedTrips(trips.filter((t) => t.status === "saved"));
      } catch (error) {
        console.error("❌ Trips fetch error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchTrips();
  }, [user, API_BASE_URL]);

  /* -------------------------------------------------------------------------- */
  /*                             👁 VIEW TRIP DETAILS                           */
  /* -------------------------------------------------------------------------- */
  const handleViewDetails = (trip) => {
    setSelectedTrip(trip);
    open();
  };

  /* -------------------------------------------------------------------------- */
  /*                              🗑 DELETE TRIP                                */
  /* -------------------------------------------------------------------------- */
  const handleDeleteTrip = async (tripId) => {
    if (!window.confirm("Are you sure you want to delete this trip?")) return;

    try {
      const token = await auth.currentUser.getIdToken();
      await apiService.delete(`/trips/${tripId}`, token);

      // Remove from UI
      setGeneratedTrips((prev) => prev.filter((t) => t.id !== tripId));
      setSavedTrips((prev) => prev.filter((t) => t.id !== tripId));
    } catch (error) {
      console.error("❌ Error deleting trip:", error);
    }
  };

  /* -------------------------------------------------------------------------- */
  /*                        🔁 TRIP CARD COMPONENT                              */
  /* -------------------------------------------------------------------------- */
  const TripCard = ({ trip }) => {
    const formatDate = (d) => {
      if (!d) return "N/A";
      try {
        return new Date(d).toLocaleDateString();
      } catch {
        return d;
      }
    };

    return (
      <Card shadow="md" radius="md" withBorder>
        <Stack gap="sm">
          <Group justify="space-between">
            <Title order={4}>{trip.title || "Untitled Trip"}</Title>

            <Badge color="blue">
              {formatDate(trip.start_date)} → {formatDate(trip.end_date)}
            </Badge>
          </Group>

          <Group gap={6} align="center">
            <IconMapPin size={16} />
            <Text size="sm" color="dimmed">
              {trip.destination || "Unknown destination"}
            </Text>
          </Group>

          <Group justify="space-between" mt="md">
            <Button
              leftSection={<IconEye size={18} />}
              onClick={() => handleViewDetails(trip)}
            >
              View Details
            </Button>

            <Button
              color="red"
              variant="light"
              leftSection={<IconTrash size={18} />}
              onClick={() => handleDeleteTrip(trip.id)}
            >
              Delete
            </Button>
          </Group>
        </Stack>
      </Card>
    );
  };

  /* -------------------------------------------------------------------------- */
  /*                                  UI RENDER                                 */
  /* -------------------------------------------------------------------------- */
  if (!user) {
    return (
      <Center h="80vh">
        <Stack align="center">
          <Title order={2}>Please Sign In</Title>
          <Text>You need to be logged in to view your trips.</Text>
        </Stack>
      </Center>
    );
  }

  return (
    <Container size="xl" py="xl">
      <Stack gap="xl">
        <Group justify="space-between">
          <Title order={2}>My Trips</Title>

          <Button
            component={Link}
            to="/"
            leftSection={<IconPlus size={18} />}
          >
            Plan New Trip
          </Button>
        </Group>

        {loading ? (
          <Center py="xl">
            <Loader size="lg" />
          </Center>
        ) : (
          <>
            {/* GENERATED TRIPS */}
            <Title order={3}>AI-Generated Trips</Title>
            {generatedTrips.length === 0 ? (
              <Text color="dimmed">No generated trips available.</Text>
            ) : (
              <Grid>
                {generatedTrips.map((trip) => (
                  <Grid.Col key={trip.id} span={{ base: 12, md: 6, lg: 4 }}>
                    <TripCard trip={trip} />
                  </Grid.Col>
                ))}
              </Grid>
            )}

            <Divider my="md" />

            {/* SAVED TRIPS */}
            <Title order={3}>Saved Trips</Title>
            {savedTrips.length === 0 ? (
              <Text color="dimmed">You have no saved trips.</Text>
            ) : (
              <Grid>
                {savedTrips.map((trip) => (
                  <Grid.Col key={trip.id} span={{ base: 12, md: 6, lg: 4 }}>
                    <TripCard trip={trip} />
                  </Grid.Col>
                ))}
              </Grid>
            )}
          </>
        )}
      </Stack>

      {/* Trip Details Modal */}
      <Modal
        opened={opened}
        onClose={close}
        title={selectedTrip?.title || "Trip Details"}
        size="xl"
        centered
      >
        {selectedTrip ? (
          <ItineraryDisplay itinerary={selectedTrip.itinerary} />
        ) : (
          <Text>No itinerary details available.</Text>
        )}
      </Modal>
    </Container>
  );
};

export default Trips;
