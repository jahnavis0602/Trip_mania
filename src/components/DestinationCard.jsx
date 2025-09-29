import React from 'react';
import { Card, Image, Text, Badge, Group, Stack } from '@mantine/core';
import { IconStar, IconMapPin, IconCalendar, IconCurrencyDollar } from '@tabler/icons-react';

const DestinationCard = ({ destination, onClick }) => {
  const imageSrc = destination.imageUrl || 'https://via.placeholder.com/400x200';
  const rating = destination.rating ?? 4.0;
  const country = destination.country || 'Unknown';
  const description = destination.description || 'No description available.';
  const priceRange = destination.averageCost ? `$${destination.averageCost}` : 'N/A';
  const bestTime = destination.bestTimeToVisit?.join(', ') || 'Year-round';
  const activities = destination.popular_activities || [];

  return (
    <Card
      shadow="lg"
      radius="xl"
      withBorder
      style={{ cursor: 'pointer', transition: 'transform 0.2s' }}
      onClick={onClick}
      onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-4px)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; }}
    >
      <Card.Section>
        <Image
          src={imageSrc}
          height={200}
          alt={destination.name || 'Destination'}
        />
      </Card.Section>

      <Stack gap="sm" mt="md">
        <Group justify="space-between">
          <Text fw={600} size="lg">
            {destination.name || 'Unknown Destination'}
          </Text>
          <Badge
            leftSection={<IconStar size={12} />}
            color="yellow"
            variant="light"
          >
            {rating}
          </Badge>
        </Group>

        <Group gap="xs">
          <IconMapPin size={16} color="#868e96" />
          <Text size="sm" c="dimmed">
            {country}
          </Text>
        </Group>

        <Text size="sm" c="dimmed" lineClamp={2}>
          {description}
        </Text>

        <Stack gap="xs">
          <Group justify="space-between">
            <Group gap="xs">
              <IconCurrencyDollar size={16} color="#868e96" />
              <Text size="sm" c="dimmed">Price Range</Text>
            </Group>
            <Text size="sm" fw={500}>{priceRange}</Text>
          </Group>

          <Group justify="space-between">
            <Group gap="xs">
              <IconCalendar size={16} color="#868e96" />
              <Text size="sm" c="dimmed">Best Time</Text>
            </Group>
            <Text size="sm" fw={500}>{bestTime}</Text>
          </Group>
        </Stack>

        {activities.length > 0 && (
          <Group gap="xs" mt="xs">
            {activities.slice(0, 3).map((activity, idx) => (
              <Badge key={idx} size="xs" variant="light">
                {activity}
              </Badge>
            ))}
            {activities.length > 3 && (
              <Text size="xs" c="dimmed">
                +{activities.length - 3} more
              </Text>
            )}
          </Group>
        )}
      </Stack>
    </Card>
  );
};

export default DestinationCard;
