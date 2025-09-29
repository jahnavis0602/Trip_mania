import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Container,
  Title,
  Text,
  Button,
  Group,
  Stack,
  Card,
  Image,
  Badge,
  Grid,
  TextInput,
  Modal,
  BackgroundImage,
  Overlay,
  SimpleGrid,
  ThemeIcon,
  Box,
  Center
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import {
  IconSearch,
  IconPlane,
  IconBuilding,
  IconMapPin,
  IconSparkles,
  IconTrendingUp,
  IconUsers,
  IconAward,
  IconStar
} from '@tabler/icons-react';
import DestinationCard from '../components/DestinationCard';
import EnhancedAIPlanner from '../components/EnhancedAIPlanner';
import ItineraryDisplay from '../components/ItineraryDisplay';
import { mockDestinations } from '../data/mockData';
import { useAuth } from '../contexts/AuthContext';

const Home = () => {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [opened, { open, close }] = useDisclosure(false);
  const [featuredDestinations] = useState(mockDestinations.slice(0, 4));
  const [generatedItinerary, setGeneratedItinerary] = useState(null);
  const [showItinerary, setShowItinerary] = useState(false);

  const features = [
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
  ];

  const stats = [
    { number: '1M+', label: 'Happy Travelers' },
    { number: '150+', label: 'Destinations' },
    { number: '50K+', label: 'Reviews' },
    { number: '98%', label: 'Satisfaction Rate' }
  ];

  const handleItineraryGenerated = (itinerary) => {
    setGeneratedItinerary(itinerary);
    setShowItinerary(true);
    close(); // Close the AI planner modal
  };

  const handleSaveTrip = () => {
    // Integrate with your trip saving service
    console.log('Saving trip:', generatedItinerary);
  };

  const handleShareTrip = () => {
    // Implement sharing functionality
    console.log('Sharing trip:', generatedItinerary);
  };

  return (
    <Box>
      {/* Hero Section */}
      <BackgroundImage
        src="https://images.pexels.com/photos/346885/pexels-photo-346885.jpeg?auto=compress&cs=tinysrgb&w=1600"
        h={600}
        style={{ position: 'relative' }}
      >
        <Overlay color="#000" opacity={0.4} />
        <Container size="xl" h="100%" style={{ position: 'relative', zIndex: 1 }}>
          <Center h="100%">
            <Stack align="center" gap="xl">
              <Stack align="center" gap="md">
                <Title order={1} size="3.5rem" ta="center" c="white" fw={700}>
                  Discover Your Next
                  <Text component="span" c="yellow" inherit>
                    {' '}Adventure with AI
                  </Text>
                </Title>
                <Text size="xl" ta="center" c="white" maw={600}>
                  Experience intelligent travel planning that understands your preferences and creates unforgettable journeys
                </Text>
              </Stack>

              {/* Search Bar */}
              <Card shadow="xl" radius="xl" p="sm" w="100%" maw={600}>
                <Group gap="sm">
                  <TextInput
                    placeholder="Where would you like to go?"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.currentTarget.value)}
                    leftSection={<IconSearch size={20} />}
                    flex={1}
                    radius="lg"
                  />
                  <Button component={Link} to="/destinations" radius="lg">
                    Search
                  </Button>
                  <Button
                    onClick={open}
                    gradient={{ from: 'violet', to: 'pink' }}
                    variant="gradient"
                    leftSection={<IconSparkles size={20} />}
                    radius="lg"
                  >
                    AI Planner
                  </Button>
                </Group>
              </Card>

              {/* Quick Actions */}
              <Group gap="md">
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

      {/* Stats Section */}
      <Box bg="white" py="xl">
        <Container size="xl">
          <SimpleGrid cols={{ base: 2, md: 4 }} spacing="xl">
            {stats.map((stat, index) => (
              <Stack key={index} align="center" gap="xs">
                <Text size="2.5rem" fw={700} c="blue">
                  {stat.number}
                </Text>
                <Text fw={500} c="dimmed">
                  {stat.label}
                </Text>
              </Stack>
            ))}
          </SimpleGrid>
        </Container>
      </Box>

      {/* Features Section */}
      <Box py={80} bg="gray.0">
        <Container size="xl">
          <Stack align="center" gap="xl" mb={60}>
            <Title order={2} size="2.5rem" ta="center">
              Why Choose TravelAI?
            </Title>
            <Text size="xl" ta="center" c="dimmed" maw={600}>
              Experience the future of travel planning with our cutting-edge AI technology
            </Text>
          </Stack>

          <SimpleGrid cols={{ base: 1, md: 2, lg: 4 }} spacing="xl">
            {features.map((feature, index) => (
              <Card key={index} shadow="lg" radius="xl" p="xl" h="100%">
                <Stack align="center" gap="md">
                  <ThemeIcon
                    size={60}
                    radius="xl"
                    gradient={{ from: 'blue', to: 'cyan' }}
                    variant="gradient"
                  >
                    <feature.icon size={30} />
                  </ThemeIcon>
                  <Title order={3} size="lg" ta="center">
                    {feature.title}
                  </Title>
                  <Text ta="center" c="dimmed">
                    {feature.description}
                  </Text>
                </Stack>
              </Card>
            ))}
          </SimpleGrid>
        </Container>
      </Box>

      {/* Featured Destinations */}
      <Box py={80} bg="white">
        <Container size="xl">
          <Group justify="space-between" mb={60}>
            <Stack gap="md">
              <Title order={2} size="2.5rem">
                Featured Destinations
              </Title>
              <Text size="xl" c="dimmed">
                Discover the most popular destinations chosen by our AI
              </Text>
            </Stack>
            <Button
              component={Link}
              to={`/destinations?search=${encodeURIComponent(searchQuery)}`}
              radius="lg"
              disabled={!searchQuery.trim()} // disable when empty
            >
              Search
            </Button>

          </Group>

          <SimpleGrid cols={{ base: 1, md: 2, lg: 4 }} spacing="xl">
            {featuredDestinations.map((destination) => (
              <DestinationCard
                key={destination.id}
                destination={destination}
                onClick={() => console.log('Navigate to destination:', destination.id)}
              />
            ))}
          </SimpleGrid>
        </Container>
      </Box>

      {/* CTA Section */}
      <Box py={80} style={{ background: 'linear-gradient(135deg, #228be6 0%, #1c7ed6 100%)' }}>
        <Container size="xl">
          <Stack align="center" gap="xl">
            <Title order={2} size="2.5rem" ta="center" c="white">
              Ready to Start Your Journey?
            </Title>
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

      {/* AI Planner Modal */}
      <Modal
        opened={opened}
        onClose={close}
        title="AI-Powered Trip Planner"
        size="xl"
        centered
      >
        <EnhancedAIPlanner
          onItineraryGenerated={handleItineraryGenerated}
        />
      </Modal>

      {/* Itinerary Display Modal */}
      <Modal
        opened={showItinerary}
        onClose={() => setShowItinerary(false)}
        title="Your Personalized Itinerary"
        size="xl"
        centered
      >
        <ItineraryDisplay
          itinerary={generatedItinerary}
          onSave={handleSaveTrip}
          onShare={handleShareTrip}
        />
      </Modal>
    </Box>
  );
};

export default Home;