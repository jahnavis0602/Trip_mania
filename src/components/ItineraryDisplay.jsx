import React from 'react';
import {
  Card,
  Stack,
  Group,
  Text,
  Badge,
  Timeline,
  Accordion,
  Button,
  ThemeIcon,
  SimpleGrid,
  Alert,
  Anchor
} from '@mantine/core';
import {
  IconMapPin,
  IconClock,
  IconCurrencyDollar,
  IconSun,
  IconPlane,
  IconBuilding,
  IconStar,
  IconExternalLink,
  IconDownload,
  IconShare
} from '@tabler/icons-react';

const ItineraryDisplay = ({ itinerary, onSave, onShare }) => {
  if (!itinerary) return null;

  const renderDayActivities = (day) => (
    <Timeline active={-1} bulletSize={24} lineWidth={2}>
      {day.activities?.map((activity, index) => (
        <Timeline.Item
          key={index}
          bullet={<IconClock size={12} />}
          title={activity.time || '09:00'}
        >
          <Text size="sm" fw={500} mb="xs">
            {activity.description || activity.title}
          </Text>
          {activity.cost && (
            <Badge size="sm" variant="light" color="green">
              ${activity.cost}
            </Badge>
          )}
          {activity.duration && (
            <Badge size="sm" variant="light" color="blue" ml="xs">
              {activity.duration}
            </Badge>
          )}
        </Timeline.Item>
      ))}
    </Timeline>
  );

  const renderWeatherForecast = () => {
    if (!itinerary.weather?.forecast) return null;

    return (
      <Card withBorder>
        <Stack gap="sm">
          <Group gap="xs">
            <IconWeather size={20} />
            <Text fw={500}>Weather Forecast</Text>
          </Group>
          <SimpleGrid cols={3}>
            {itinerary.weather.forecast.slice(0, 6).map((day, index) => (
              <Stack key={index} align="center" gap="xs">
                <Text size="xs" c="dimmed">
                  {new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' })}
                </Text>
                <Text size="sm" fw={500}>
                  {Math.round(day.temperature.max)}°/{Math.round(day.temperature.min)}°
                </Text>
                <Text size="xs" ta="center">
                  {day.description}
                </Text>
              </Stack>
            ))}
          </SimpleGrid>
        </Stack>
      </Card>
    );
  };

  const renderFlightOptions = () => {
    if (!itinerary.flights?.length) return null;

    return (
      <Card withBorder>
        <Stack gap="sm">
          <Group gap="xs">
            <IconPlane size={20} />
            <Text fw={500}>Recommended Flights</Text>
          </Group>
          {itinerary.flights.map((flight, index) => (
            <Group key={index} justify="space-between" p="sm" style={{ border: '1px solid #e9ecef', borderRadius: '8px' }}>
              <Stack gap="xs">
                <Text size="sm" fw={500}>{flight.airline}</Text>
                <Text size="xs" c="dimmed">
                  {flight.departure.airport} → {flight.arrival.airport}
                </Text>
              </Stack>
              <Stack align="end" gap="xs">
                <Text fw={600} color="blue">${flight.price}</Text>
                <Button size="xs" variant="light">Book</Button>
              </Stack>
            </Group>
          ))}
        </Stack>
      </Card>
    );
  };

  const renderHotelOptions = () => {
    if (!itinerary.hotels?.length) return null;

    return (
      <Card withBorder>
        <Stack gap="sm">
          <Group gap="xs">
            <IconBuilding size={20} />
            <Text fw={500}>Recommended Hotels</Text>
          </Group>
          {itinerary.hotels.map((hotel, index) => (
            <Group key={index} justify="space-between" p="sm" style={{ border: '1px solid #e9ecef', borderRadius: '8px' }}>
              <Stack gap="xs">
                <Text size="sm" fw={500}>{hotel.name}</Text>
                <Group gap="xs">
                  <Group gap={2}>
                    {[...Array(Math.floor(hotel.rating || 4))].map((_, i) => (
                      <IconStar key={i} size={12} fill="gold" color="gold" />
                    ))}
                  </Group>
                  <Text size="xs" c="dimmed">{hotel.rating}</Text>
                </Group>
              </Stack>
              <Stack align="end" gap="xs">
                <Text fw={600} color="blue">${hotel.price}/night</Text>
                <Button size="xs" variant="light">Book</Button>
              </Stack>
            </Group>
          ))}
        </Stack>
      </Card>
    );
  };

  const renderSources = () => {
    if (!itinerary.sources?.length) return null;

    return (
      <Alert color="blue" variant="light">
        <Stack gap="xs">
          <Text size="sm" fw={500}>Sources & References:</Text>
          {itinerary.sources.map((source, index) => (
            <Anchor key={index} size="xs" href={source.url} target="_blank">
              <Group gap="xs">
                <IconExternalLink size={12} />
                {source.title} - {source.source}
              </Group>
            </Anchor>
          ))}
        </Stack>
      </Alert>
    );
  };

  return (
    <Stack gap="lg">
      {/* Header */}
      <Card shadow="lg" radius="lg" p="xl">
        <Group justify="space-between" mb="md">
          <Stack gap="xs">
            <Text size="xl" fw={700}>
              Your {itinerary.destination} Adventure
            </Text>
            <Group gap="xs">
              <Badge variant="light" color="blue">
                {itinerary.days?.length || 0} Days
              </Badge>
              <Badge variant="light" color="green">
                ${itinerary.metadata?.budget || 'Budget Friendly'}
              </Badge>
              <Badge variant="light" color="purple">
                {itinerary.metadata?.travelStyle || 'Balanced'}
              </Badge>
            </Group>
          </Stack>
          <Group gap="sm">
            <Button variant="light" leftSection={<IconShare size={16} />} onClick={onShare}>
              Share
            </Button>
            <Button variant="light" leftSection={<IconDownload size={16} />}>
              Export
            </Button>
            <Button leftSection={<IconMapPin size={16} />} onClick={onSave}>
              Save Trip
            </Button>
          </Group>
        </Group>

        {/* Weather and Travel Info */}
        <SimpleGrid cols={{ base: 1, md: 3 }} spacing="md">
          {renderWeatherForecast()}
          {renderFlightOptions()}
          {renderHotelOptions()}
        </SimpleGrid>
      </Card>

      {/* Daily Itinerary */}
      <Card shadow="lg" radius="lg" p="xl">
        <Text size="lg" fw={600} mb="md">Daily Itinerary</Text>
        <Accordion variant="separated">
          {itinerary.days?.map((day, index) => (
            <Accordion.Item key={index} value={`day-${day.day}`}>
              <Accordion.Control>
                <Group justify="space-between">
                  <Text fw={500}>Day {day.day}</Text>
                  <Badge size="sm" variant="light">
                    {day.activities?.length || 0} Activities
                  </Badge>
                </Group>
              </Accordion.Control>
              <Accordion.Panel>
                {renderDayActivities(day)}
              </Accordion.Panel>
            </Accordion.Item>
          ))}
        </Accordion>
      </Card>

      {/* Sources */}
      {renderSources()}
    </Stack>
  );
};

export default ItineraryDisplay;