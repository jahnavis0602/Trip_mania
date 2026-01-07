// =========================================
// Home.jsx — FINAL VERSION
// =========================================

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Box,
  Container,
  Title,
  Text,
  Button,
  Group,
  Stack,
  Card,
  SimpleGrid,
  TextInput,
  Modal,
  BackgroundImage,
  Overlay,
  ThemeIcon,
  Center
} from '@mantine/core';

import { useDisclosure } from '@mantine/hooks';

import {
  IconSearch,
  IconPlane,
  IconBuilding,
  IconMapPin,
  IconSparkles,
  IconUsers,
  IconAward
} from '@tabler/icons-react';

import DestinationCard from '../components/DestinationCard';
import EnhancedAIPlanner from '../components/EnhancedAIPlanner';
import ItineraryDisplay from '../components/ItineraryDisplay';

import { mockDestinations } from '../data/mockData';
import { useAuth } from '../contexts/AuthContext';

import { parseTripQuery } from "../utils/parseTripQuery";
import { useAIPlannerSignal } from "../state/aiPlannerSignal";
import { useNavigate } from "react-router-dom";
import LoginRequiredModal from "../components/LoginRequiredModal";

const Home = () => {
  const navigate = useNavigate();
  const [loginModalOpen, loginModalActions] = useDisclosure(false);
  const { user } = useAuth();

  // 🔥 AI Planner modal
  const [opened, { open, close }] = useDisclosure(false);

  // 🔥 Itinerary modal
  const [showItinerary, showItineraryActions] = useDisclosure(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [generatedItinerary, setGeneratedItinerary] = useState(null);
  
  const [featuredDestinations] = useState(mockDestinations.slice(0, 4));

  // ======================================================
  // When planner finishes → close planner → open itinerary
  // ======================================================
  const handleItineraryGenerated = (itinerary) => {
    setGeneratedItinerary(itinerary);

    close(); // close AI Planner modal

    setTimeout(() => {
      showItineraryActions.open(); // open itinerary modal
    }, 150);
  };

  // ======================================================
  // Save & Share handlers
  // ======================================================
  const handleSaveTrip = () => {
    console.log("Saving trip:", generatedItinerary);
  };

  const handleShareTrip = () => {
    console.log("Sharing trip:", generatedItinerary);
  };

  // ======================================================
  // SEARCH BAR LOGIC — detect natural-language query
  // ======================================================
  const handleSearch = async () => {
    const q = searchQuery.trim();
    if (!q) return;

    try {
      const res = await fetch("http://localhost:3001/api/ai/parser/understand", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: q }),
      });

      const parsed = await res.json();
      console.log("🤖 AI Parsed Query:", parsed);

      if (!user) {
        loginModalActions.open();
        return;
      }

      // If AI found a destination → plan trip
      if (parsed && parsed.destinations && parsed.destinations.length > 0) {
        open();
        setTimeout(() => {
          useAIPlannerSignal.getState().setPrefill({
            destination: parsed.destinations[0],
            days: parsed.days,
            budget: parsed.budget,
            currency: parsed.currency,
            travelStyle: parsed.travelStyle,
            preferences: parsed.preferences
          });
        }, 150);

        return;
      }

      // Otherwise → treat like destination search
      window.location.href = `/destinations?search=${encodeURIComponent(q)}`;

    } catch (err) {
      console.error("AI Parser error:", err);

      window.location.href = `/destinations?search=${encodeURIComponent(q)}`;
    }
  };

  // ======================================================
  // UI START
  // ======================================================
  return (
    <Box>

      {/* ================= HERO SECTION ================= */}
      <BackgroundImage
        src="https://images.pexels.com/photos/346885/pexels-photo-346885.jpeg?auto=compress&cs=tinysrgb&w=1600"
        h={600}
        style={{ position: 'relative' }}
      >
        <Overlay color="#000" opacity={0.4} zIndex={1} />

        <Container size="xl" h="100%" style={{ position: 'relative', zIndex: 2 }}>
          <Center h="100%">
            <Stack align="center" gap="xl">

              {/* Main Title */}
              <Stack align="center" gap="md">
                <Title order={1} size="3.5rem" ta="center" c="white" fw={700}>
                  Discover Your Next
                  <Text component="span" c="yellow" inherit> Adventure with AI</Text>
                </Title>

                <Text size="xl" ta="center" c="white" maw={600}>
                  Experience intelligent travel planning that understands your preferences and creates unforgettable journeys.
                </Text>
              </Stack>

              {/* Search Bar */}
              <Box w="100%" maw={600}>
                <Card shadow="xl" radius="xl" p="sm">
                  <Group spacing="sm" align="center" style={{ width: '100%' }}>

                    <TextInput
                      placeholder="Where would you like to go?"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.currentTarget.value)}
                      leftSection={<IconSearch size={20} />}
                      radius="lg"
                      style={{ flex: 1 }}
                    />

                    <Button
                      onClick={handleSearch}
                      radius="lg"
                      disabled={!searchQuery.trim()}
                    >
                      Search
                    </Button>

                    <Button
                      onClick={() => {
                        if (!user) {
                          loginModalActions.open();
                          return;
                        }
                        open();
                      }}
                      gradient={{ from: 'violet', to: 'pink' }}
                      variant="gradient"
                      leftSection={<IconSparkles size={20} />}
                      radius="lg"
                    >
                      AI Planner
                    </Button>


                  </Group>
                </Card>
              </Box>

              {/* Quick Links */}
              <Group spacing="md">
                <Button
                  component={Link}
                  to="/flights"
                  variant="light"
                  leftSection={<IconPlane size={20} />}
                  radius="lg"
                  color="white"
                  c="blue"
                >
                  Flights
                </Button>

                <Button
                  component={Link}
                  to="/hotels"
                  variant="light"
                  leftSection={<IconBuilding size={20} />}
                  radius="lg"
                  color="white"
                  c="blue"
                >
                  Hotels
                </Button>
              </Group>

            </Stack>
          </Center>
        </Container>
      </BackgroundImage>

      {/* ================= STATS SECTION ================= */}
      <Box bg="white" py="xl">
        <Container size="xl">
          <SimpleGrid cols={{ base: 2, md: 4 }} spacing="xl">
            {[
              { number: '1M+', label: 'Happy Travelers' },
              { number: '150+', label: 'Destinations' },
              { number: '50K+', label: 'Reviews' },
              { number: '98%', label: 'Satisfaction Rate' }
            ].map((stat, index) => (
              <Stack key={index} align="center" gap="xs">
                <Text size="2.5rem" fw={700} c="blue">{stat.number}</Text>
                <Text fw={500} c="dimmed">{stat.label}</Text>
              </Stack>
            ))}
          </SimpleGrid>
        </Container>
      </Box>

      {/* ================= FEATURES SECTION ================= */}
      <Box py={80} bg="gray.0">
        <Container size="xl">
          <Stack align="center" gap="xl" mb={60}>
            <Title order={2} size="2.5rem" ta="center">Why Choose TravelAI?</Title>
            <Text size="xl" ta="center" c="dimmed" maw={600}>
              Experience the future of travel planning with our cutting-edge AI technology
            </Text>
          </Stack>

          <SimpleGrid cols={{ base: 1, md: 2, lg: 4 }} spacing="xl">
            {[
              {
                icon: IconSparkles,
                title: 'AI-Powered Planning',
                description: 'Let our AI create personalized itineraries based on your preferences and budget.'
              },
              {
                icon: IconMapPin,
                title: 'Smart Recommendations',
                description: 'Discover hidden gems and popular attractions tailored to your travel style.'
              },
              {
                icon: IconUsers,
                title: 'Community Reviews',
                description: 'Read authentic reviews from fellow travelers to make informed decisions.'
              },
              {
                icon: IconAward,
                title: 'Best Price Guarantee',
                description: 'We ensure you get the best deals on flights, hotels, and activities.'
              }
            ].map((feature, index) => (
              <Card key={index} shadow="lg" radius="xl" p="xl" h="100%">
                <Stack align="center" gap="md">
                  <ThemeIcon size={60} radius="xl" gradient={{ from: 'blue', to: 'cyan' }} variant="gradient">
                    <feature.icon size={30} />
                  </ThemeIcon>
                  <Title order={3} size="lg" ta="center">{feature.title}</Title>
                  <Text ta="center" c="dimmed">{feature.description}</Text>
                </Stack>
              </Card>
            ))}
          </SimpleGrid>
        </Container>
      </Box>

      {/* ================= CTA SECTION ================= */}
      <Box py={80} style={{ background: 'linear-gradient(135deg, #228be6 0%, #1c7ed6 100%)' }}>
        <Container size="xl">
          <Stack align="center" gap="xl">

            <Title order={2} size="2.5rem" ta="center" c="white">Ready to Start Your Journey?</Title>

            <Text size="xl" ta="center" c="white" opacity={0.9}>
              Join millions of travelers who trust TravelAI for their perfect trips
            </Text>

            {user ? (
              <Button
                component={Link}
                to="/trips"
                size="xl"
                variant="white"
                color="blue"
                leftSection={<IconSparkles size={24} />}
              >
                Plan Your Trip
              </Button>
            ) : (
              <Button
                component={Link}
                to="/signup"
                size="xl"
                variant="white"
                color="blue"
              >
                Get Started Free
              </Button>
            )}

          </Stack>
        </Container>
      </Box>

      {/* ================= AI PLANNER MODAL ================= */}
      <Modal
        opened={opened && user}   // user must exist
        onClose={close}
        title="AI-Powered Trip Planner"
        size="xl"
        centered
      >
        <EnhancedAIPlanner onItineraryGenerated={handleItineraryGenerated} />
      </Modal>

      {/* ================= ITINERARY MODAL ================= */}
      <Modal
        opened={showItinerary}
        onClose={showItineraryActions.close}
        title="Your Personalized Itinerary"
        size="xl"
        centered
      >
        <ItineraryDisplay
          itinerary={{ itinerary: generatedItinerary }}
          onSave={handleSaveTrip}
          onShare={handleShareTrip}
        />
      </Modal>

      <LoginRequiredModal
        opened={loginModalOpen}
        onClose={loginModalActions.close}
      />

    </Box>
  );
};

export default Home;
