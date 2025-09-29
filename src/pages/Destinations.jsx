import React, { useState, useEffect } from "react";
import {
  Container,
  Title,
  Text,
  TextInput,
  Select,
  Group,
  Stack,
  SimpleGrid,
  Button,
  Loader,
} from "@mantine/core";
import { IconSearch, IconFilter, IconTrendingUp } from "@tabler/icons-react";
import DestinationCard from "../components/DestinationCard";
import axios from "axios";

const Destinations = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("popularity");
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(false);

  // ✅ Fetch destinations from backend (GET instead of POST)
  const fetchDestinations = async () => {
    try {
      setLoading(true);

      const response = await axios.get(
        `http://localhost:3001/api/travel/destinations/search`,
        {
          params: {
            query: searchTerm || "popular places", // default fallback query
            sortBy,
          },
        }
      );

      setDestinations(response.data.data || []);
    } catch (error) {
      console.error("Error fetching destinations:", error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch destinations whenever searchTerm or sortBy changes
  useEffect(() => {
    fetchDestinations();
  }, [searchTerm, sortBy]);

  return (
    <Container size="xl" py="xl">
      <Stack gap="xl">
        {/* Header */}
        <Stack align="center" gap="md">
          <Title order={1} size="3rem" ta="center">
            Explore Destinations
          </Title>
          <Text size="xl" ta="center" c="dimmed" maw={600}>
            Discover amazing places around the world, handpicked by our AI and
            travel experts
          </Text>
        </Stack>

        {/* Search and Filters */}
        <Group gap="md" grow>
          <TextInput
            placeholder="Search destinations..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.currentTarget.value)}
            leftSection={<IconSearch size={20} />}
            size="lg"
            radius="lg"
          />
          <Select
            placeholder="Sort by"
            value={sortBy}
            onChange={setSortBy}
            data={[
              { value: "popularity", label: "Most Popular" },
              { value: "rating", label: "Highest Rated" },
              { value: "price-low", label: "Price: Low to High" },
              { value: "price-high", label: "Price: High to Low" },
            ]}
            leftSection={<IconFilter size={20} />}
            size="lg"
            radius="lg"
            w={200}
          />
        </Group>

        {/* Results Count */}
        <Text c="dimmed">
          Showing{" "}
          <Text component="span" fw={600}>
            {destinations.length}
          </Text>{" "}
          destinations
        </Text>

        {/* Destinations Grid */}
        {loading ? (
          <Group justify="center">
            <Loader size="lg" />
          </Group>
        ) : (
          <SimpleGrid cols={{ base: 1, md: 2, lg: 3, xl: 4 }} spacing="xl">
            {destinations.map((destination) => (
              <DestinationCard
                key={destination.place_id || destination.id}
                destination={destination}
                onClick={() =>
                  console.log("Navigate to destination:", destination.place_id)
                }
              />
            ))}
          </SimpleGrid>
        )}

        {/* Load More */}
        <Group justify="center" mt="xl">
          <Button
            size="lg"
            rightSection={<IconTrendingUp size={20} />}
            onClick={fetchDestinations}
          >
            Load More Destinations
          </Button>
        </Group>
      </Stack>
    </Container>
  );
};

export default Destinations;
