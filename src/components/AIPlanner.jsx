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
  Loader
} from '@mantine/core';
import { IconRobot, IconSparkles, IconMapPin, IconCalendar, IconCurrencyDollar } from '@tabler/icons-react';
import { aiService } from '../services/aiService';

const AIPlanner = ({ onItineraryGenerated }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [formData, setFormData] = useState({
    destination: '',
    days: 5,
    budget: 2000,
    preferences: [],
    travelStyle: 'balanced'
  });

  const preferenceOptions = [
    { value: 'adventure', label: 'Adventure' },
    { value: 'culture', label: 'Culture' },
    { value: 'relaxation', label: 'Relaxation' },
    { value: 'food', label: 'Food & Dining' },
    { value: 'nightlife', label: 'Nightlife' },
    { value: 'history', label: 'History' },
    { value: 'nature', label: 'Nature' },
    { value: 'shopping', label: 'Shopping' },
    { value: 'photography', label: 'Photography' },
    { value: 'local', label: 'Local Experiences' }
  ];

  const travelStyleOptions = [
    { value: 'budget', label: 'Budget' },
    { value: 'balanced', label: 'Balanced' },
    { value: 'luxury', label: 'Luxury' }
  ];

  const handleGenerate = async () => {
    if (!formData.destination) return;

    setIsGenerating(true);
    try {
      const itinerary = await aiService.generateItinerary(
        formData.destination,
        formData.days,
        formData.budget,
        formData.preferences
      );
      onItineraryGenerated?.(itinerary);
    } catch (error) {
      console.error('Error generating itinerary:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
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
            AI Trip Planner
          </Text>
          <Text size="sm" c="dimmed">
            Let AI create your perfect itinerary
          </Text>
        </Stack>
      </Group>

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
    </Stack>
  );
};

export default AIPlanner;