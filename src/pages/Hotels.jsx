import React, { useState } from 'react';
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
  Badge,
  Grid,
  Image,
  Rating
} from '@mantine/core';
import { DateInput } from '@mantine/dates';
import { IconSearch, IconWifi, IconCar, IconCoffee, IconPool } from '@tabler/icons-react';
import { mockHotels } from '../data/mockData';

const Hotels = () => {
  const [searchData, setSearchData] = useState({
    location: '',
    checkIn: null,
    checkOut: null,
    guests: 2
  });

  const amenityIcons = {
    'Pool': IconPool,
    'WiFi': IconWifi,
    'Restaurant': IconCoffee,
    'Parking': IconCar,
    'Spa': IconPool,
    'Beach Access': IconPool,
    'Fine Dining': IconCoffee,
    'Infinity Pool': IconPool,
    'Cliff Views': IconPool
  };

  const sortOptions = [
    { value: 'price', label: 'Sort by: Price' },
    { value: 'rating', label: 'Sort by: Rating' },
    { value: 'distance', label: 'Sort by: Distance' }
  ];

  return (
    <Container size="xl" py="xl">
      <Stack gap="xl">
        {/* Header */}
        <Stack align="center" gap="md">
          <Title order={1} size="3rem" ta="center">
            Find Hotels
          </Title>
          <Text size="xl" ta="center" c="dimmed">
            Discover and book the perfect accommodation for your stay
          </Text>
        </Stack>

        {/* Search Form */}
        <Card shadow="xl" radius="xl" p="xl">
          <Grid gutter="md">
            <Grid.Col span={{ base: 12, md: 6, lg: 3 }}>
              <TextInput
                label="Location"
                placeholder="Where are you going?"
                value={searchData.location}
                onChange={(e) => setSearchData(prev => ({ ...prev, location: e.currentTarget.value }))}
              />
            </Grid.Col>
            
            <Grid.Col span={{ base: 12, md: 6, lg: 3 }}>
              <DateInput
                label="Check-in"
                placeholder="Select date"
                value={searchData.checkIn}
                onChange={(value) => setSearchData(prev => ({ ...prev, checkIn: value }))}
              />
            </Grid.Col>

            <Grid.Col span={{ base: 12, md: 6, lg: 3 }}>
              <DateInput
                label="Check-out"
                placeholder="Select date"
                value={searchData.checkOut}
                onChange={(value) => setSearchData(prev => ({ ...prev, checkOut: value }))}
              />
            </Grid.Col>

            <Grid.Col span={{ base: 12, md: 6, lg: 3 }}>
              <Stack justify="end" h="100%">
                <Button
                  size="lg"
                  leftSection={<IconSearch size={20} />}
                  fullWidth
                >
                  Search Hotels
                </Button>
              </Stack>
            </Grid.Col>
          </Grid>
        </Card>

        {/* Results Header */}
        <Group justify="space-between">
          <Title order={2}>Available Hotels</Title>
          <Select
            placeholder="Sort by"
            data={sortOptions}
            w={200}
          />
        </Group>

        {/* Hotel Results */}
        <Stack gap="lg">
          {mockHotels.map((hotel) => (
            <Card key={hotel.id} shadow="lg" radius="lg" withBorder>
              <Grid gutter="md">
                <Grid.Col span={{ base: 12, md: 4 }}>
                  <Image
                    src={hotel.image}
                    alt={hotel.name}
                    height={200}
                    radius="md"
                  />
                </Grid.Col>
                <Grid.Col span={{ base: 12, md: 8 }}>
                  <Stack gap="md" h="100%" justify="space-between">
                    <Stack gap="sm">
                      <Group justify="space-between">
                        <Stack gap={0}>
                          <Title order={3}>{hotel.name}</Title>
                          <Text c="dimmed">{hotel.location}</Text>
                        </Stack>
                        <Stack align="end" gap={0}>
                          <Rating value={hotel.rating} readOnly size="sm" />
                          <Text size="sm" c="dimmed">{hotel.rating}</Text>
                        </Stack>
                      </Group>

                      <Group gap="xs">
                        {hotel.amenities.map((amenity) => {
                          const IconComponent = amenityIcons[amenity] || IconWifi;
                          return (
                            <Badge
                              key={amenity}
                              variant="light"
                              leftSection={<IconComponent size={12} />}
                              size="sm"
                            >
                              {amenity}
                            </Badge>
                          );
                        })}
                      </Group>
                    </Stack>

                    <Group justify="space-between" align="end">
                      <Stack gap={0}>
                        <Text size="xl" fw={700} c="blue">
                          ${hotel.price}
                        </Text>
                        <Text size="sm" c="dimmed">per night</Text>
                      </Stack>
                      <Group gap="sm">
                        <Button variant="subtle">
                          View Details
                        </Button>
                        <Button>
                          Book Now
                        </Button>
                      </Group>
                    </Group>
                  </Stack>
                </Grid.Col>
              </Grid>
            </Card>
          ))}
        </Stack>
      </Stack>
    </Container>
  );
};

export default Hotels;