import React, { useState } from 'react';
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
  Badge,
  Timeline,
  Accordion,
  Alert,
  Progress
} from '@mantine/core';
import { 
  IconRobot, 
  IconSparkles, 
  IconMapPin, 
  IconCalendar, 
  IconCurrencyDollar,
  IconInfoCircle,
  IconClock,
  IconCloud,
  IconPlane
} from '@tabler/icons-react';
import { ragService } from '../services/ragService';
import { travelApiService } from '../services/travelApiService';

const EnhancedAIPlanner = ({ onItineraryGenerated }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState('');
  const [progress, setProgress] = useState(0);
  const [formData, setFormData] = useState({
    destination: '',
    days: 5,
    budget: 2000,
    preferences: [],
    travelStyle: 'balanced',
    groupSize: 1,
    startDate: ''
  });

  const preferenceOptions = [
    { value: 'adventure', label: 'Adventure & Outdoor' },
    { value: 'culture', label: 'Culture & History' },
    { value: 'relaxation', label: 'Relaxation & Wellness' },
    { value: 'food', label: 'Food & Dining' },
    { value: 'nightlife', label: 'Nightlife & Entertainment' },
    { value: 'history', label: 'Historical Sites' },
    { value: 'nature', label: 'Nature & Wildlife' },
    { value: 'shopping', label: 'Shopping' },
    { value: 'photography', label: 'Photography' },
    { value: 'local', label: 'Local Experiences' },
    { value: 'art', label: 'Art & Museums' },
    { value: 'beaches', label: 'Beaches & Water Sports' }
  ];

  const travelStyleOptions = [
    { value: 'budget', label: 'Budget Traveler' },
    { value: 'balanced', label: 'Balanced Experience' },
    { value: 'luxury', label: 'Luxury Travel' },
    { value: 'backpacker', label: 'Backpacker Style' },
    { value: 'family', label: 'Family Friendly' }
  ];

  const handleGenerate = async () => {
    if (!formData.destination) return;

    setIsGenerating(true);
    setProgress(0);
    
    try {
      // Step 1: Retrieve contextual information
      setGenerationStep('Gathering destination insights...');
      setProgress(20);
      
      const context = await ragService.retrieveContext(
        `${formData.destination} travel guide attractions activities`,
        { destination: formData.destination.toLowerCase() }
      );

      // Step 2: Get weather information
      setGenerationStep('Checking weather conditions...');
      setProgress(40);
      
      // For demo, we'll skip actual geocoding and use mock coordinates
      const weatherData = await travelApiService.getWeatherForecast(
        { lat: 0, lng: 0 }, // In production, geocode the destination
        formData.days
      );

      // Step 3: Search for flights and hotels
      setGenerationStep('Finding flights and accommodations...');
      setProgress(60);
      
      const flightData = await travelApiService.searchFlights({
        origin: 'NYC', // In production, get user's location
        destination: formData.destination,
        departureDate: formData.startDate,
        adults: formData.groupSize
      });

      const hotelData = await travelApiService.searchHotels({
        cityCode: formData.destination,
        checkIn: formData.startDate,
        adults: formData.groupSize
      });

      // Step 4: Generate AI itinerary
      setGenerationStep('Creating your personalized itinerary...');
      setProgress(80);
      
      const itinerary = await ragService.generateItinerary(
        formData.destination,
        formData,
        context
      );

      // Step 5: Enhance with real data
      setGenerationStep('Adding final touches...');
      setProgress(100);
      
      const enhancedItinerary = {
        ...itinerary,
        weather: weatherData,
        flights: flightData.slice(0, 3),
        hotels: hotelData.slice(0, 3),
        metadata: {
          generatedAt: new Date().toISOString(),
          preferences: formData.preferences,
          budget: formData.budget,
          travelStyle: formData.travelStyle
        }
      };

      onItineraryGenerated?.(enhancedItinerary);
      
    } catch (error) {
      console.error('Error generating itinerary:', error);
    } finally {
      setIsGenerating(false);
      setGenerationStep('');
      setProgress(0);
    }
  };

  return (
    <Card shadow="xl" radius="xl" p="xl">
      <Stack gap="lg">
        <Group gap="md">
          <ThemeIcon
            size={50}
            radius="xl"
            gradient={{ from: 'violet', to: 'pink' }}
            variant="gradient"
          >
            <IconRobot size={24} />
          </ThemeIcon>
          <Stack gap={0}>
            <Text fw={600} size="lg">
              AI-Powered Trip Planner
            </Text>
            <Text size="sm" c="dimmed">
              Get personalized itineraries with real-time data
            </Text>
          </Stack>
        </Group>

        <Alert icon={<IconInfoCircle size={16} />} color="blue" variant="light">
          Our AI uses real travel data, weather forecasts, and local insights to create your perfect trip
        </Alert>

        <TextInput
          label="Destination"
          placeholder="e.g., Bali, Indonesia"
          value={formData.destination}
          onChange={(e) => setFormData(prev => ({ ...prev, destination: e.currentTarget.value }))}
          leftSection={<IconMapPin size={16} />}
          required
        />

        <Group grow>
          <NumberInput
            label="Duration (days)"
            value={formData.days}
            onChange={(value) => setFormData(prev => ({ ...prev, days: value }))}
            min={1}
            max={30}
            leftSection={<IconCalendar size={16} />}
          />
          <NumberInput
            label="Budget ($)"
            value={formData.budget}
            onChange={(value) => setFormData(prev => ({ ...prev, budget: value }))}
            min={100}
            step={100}
            leftSection={<IconCurrencyDollar size={16} />}
          />
        </Group>

        <Group grow>
          <NumberInput
            label="Group Size"
            value={formData.groupSize}
            onChange={(value) => setFormData(prev => ({ ...prev, groupSize: value }))}
            min={1}
            max={20}
          />
          <TextInput
            label="Start Date"
            type="date"
            value={formData.startDate}
            onChange={(e) => setFormData(prev => ({ ...prev, startDate: e.currentTarget.value }))}
          />
        </Group>

        <Select
          label="Travel Style"
          value={formData.travelStyle}
          onChange={(value) => setFormData(prev => ({ ...prev, travelStyle: value }))}
          data={travelStyleOptions}
        />

        <MultiSelect
          label="What interests you?"
          placeholder="Select your preferences"
          value={formData.preferences}
          onChange={(value) => setFormData(prev => ({ ...prev, preferences: value }))}
          data={preferenceOptions}
          searchable
          clearable
        />

        {isGenerating && (
          <Stack gap="sm">
            <Progress value={progress} animated />
            <Group gap="xs">
              <Loader size="sm" />
              <Text size="sm" c="dimmed">{generationStep}</Text>
            </Group>
          </Stack>
        )}

        <Button
          onClick={handleGenerate}
          disabled={!formData.destination || isGenerating}
          size="lg"
          gradient={{ from: 'violet', to: 'pink' }}
          variant="gradient"
          leftSection={isGenerating ? <Loader size={20} /> : <IconSparkles size={20} />}
          fullWidth
        >
          {isGenerating ? 'Generating Your Perfect Trip...' : 'Generate AI Itinerary'}
        </Button>

        <Text size="xs" c="dimmed" ta="center">
          Powered by OpenAI, real travel APIs, and curated local insights
        </Text>
      </Stack>
    </Card>
  );
};

export default EnhancedAIPlanner;