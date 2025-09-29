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
  ThemeIcon
} from '@mantine/core';
import { DateInput } from '@mantine/dates';
import { IconSearch, IconPlane, IconArrowRight } from '@tabler/icons-react';
import { mockFlights } from '../data/mockData';

const Flights = () => {
  const [searchData, setSearchData] = useState({
    from: '',
    to: '',
    departure: null,
    return: null,
    passengers: 1,
    class: 'economy'
  });

  const passengerOptions = Array.from({ length: 6 }, (_, i) => ({
    value: (i + 1).toString(),
    label: `${i + 1} ${i === 0 ? 'Passenger' : 'Passengers'}`
  }));

  const classOptions = [
    { value: 'economy', label: 'Economy' },
    { value: 'business', label: 'Business' },
    { value: 'first', label: 'First Class' }
  ];

  const sortOptions = [
    { value: 'price', label: 'Sort by: Price' },
    { value: 'duration', label: 'Sort by: Duration' },
    { value: 'departure', label: 'Sort by: Departure Time' }
  ];

  return (
    <Container size="xl" py="xl">
      <Stack gap="xl">
        {/* Header */}
        <Stack align="center" gap="md">
          <Title order={1} size="3rem" ta="center">
            Find Flights
          </Title>
          <Text size="xl" ta="center" c="dimmed">
            Search and compare flights from hundreds of airlines
          </Text>
        </Stack>

        {/* Search Form */}
        <Card shadow="xl" radius="xl" p="xl">
          <Grid gutter="md">
            <Grid.Col span={{ base: 12, md: 6, lg: 2.4 }}>
              <TextInput
                label="From"
                placeholder="Departure city"
                value={searchData.from}
                onChange={(e) => setSearchData(prev => ({ ...prev, from: e.currentTarget.value }))}
              />
            </Grid.Col>
            
            <Grid.Col span={{ base: 12, md: 6, lg: 2.4 }}>
              <TextInput
                label="To"
                placeholder="Destination city"
                value={searchData.to}
                onChange={(e) => setSearchData(prev => ({ ...prev, to: e.currentTarget.value }))}
              />
            </Grid.Col>

            <Grid.Col span={{ base: 12, md: 6, lg: 2.4 }}>
              <DateInput
                label="Departure"
                placeholder="Select date"
                value={searchData.departure}
                onChange={(value) => setSearchData(prev => ({ ...prev, departure: value }))}
              />
            </Grid.Col>

            <Grid.Col span={{ base: 12, md: 6, lg: 2.4 }}>
              <Select
                label="Passengers"
                value={searchData.passengers.toString()}
                onChange={(value) => setSearchData(prev => ({ ...prev, passengers: parseInt(value) }))}
                data={passengerOptions}
              />
            </Grid.Col>

            <Grid.Col span={{ base: 12, lg: 2.4 }}>
              <Stack justify="end" h="100%">
                <Button
                  size="lg"
                  leftSection={<IconSearch size={20} />}
                  fullWidth
                >
                  Search Flights
                </Button>
              </Stack>
            </Grid.Col>
          </Grid>
        </Card>

        {/* Results Header */}
        <Group justify="space-between">
          <Title order={2}>Available Flights</Title>
          <Select
            placeholder="Sort by"
            data={sortOptions}
            w={200}
          />
        </Group>

        {/* Flight Results */}
        <Stack gap="md">
          {mockFlights.map((flight) => (
            <Card key={flight.id} shadow="lg" radius="lg" p="xl">
              <Group justify="space-between" align="center">
                <Group gap="xl">
                  <Group gap="md">
                    <ThemeIcon size={40} radius="xl" color="blue">
                      <IconPlane size={20} />
                    </ThemeIcon>
                    <Stack gap={0}>
                      <Text fw={600}>{flight.airline}</Text>
                      <Text size="sm" c="dimmed">{flight.duration}</Text>
                    </Stack>
                  </Group>
                  
                  <Group gap="lg">
                    <Stack align="center" gap={0}>
                      <Text size="xl" fw={700}>{flight.departure_time}</Text>
                      <Text size="sm" c="dimmed">{flight.departure}</Text>
                    </Stack>
                    <IconArrowRight size={20} color="#868e96" />
                    <Stack align="center" gap={0}>
                      <Text size="xl" fw={700}>{flight.arrival_time}</Text>
                      <Text size="sm" c="dimmed">{flight.arrival}</Text>
                    </Stack>
                  </Group>
                </Group>

                <Stack align="end" gap="sm">
                  <Text size="xl" fw={700} c="blue">
                    ${flight.price}
                  </Text>
                  <Button size="md">
                    Select
                  </Button>
                </Stack>
              </Group>
            </Card>
          ))}
        </Stack>
      </Stack>
    </Container>
  );
};

export default Flights;