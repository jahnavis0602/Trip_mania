import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Container,
  Title,
  Text,
  Image,
  Group,
  Stack,
  Badge,
  Button,
  Rating,
  Card,
} from "@mantine/core";
import { motion } from "framer-motion";
import {
  IconArrowLeft,
  IconWifi,
  IconCar,
  IconCoffee,
  IconPool,
  IconMapPin,
  IconBuilding,
  IconNavigation,
  IconStar,
} from "@tabler/icons-react";

const amenityIcons = {
  Pool: IconPool,
  WiFi: IconWifi,
  Restaurant: IconCoffee,
  Parking: IconCar,
};

const HotelDetails = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const hotel = state?.hotel;

  if (!hotel) {
    return (
      <Container size="sm" py="xl">
        <Text size="xl" align="center">
          Hotel details not found. Please go back and select a hotel.
        </Text>
        <Group position="center" mt="md">
          <Button leftSection={<IconArrowLeft />} onClick={() => navigate(-1)}>
            Back
          </Button>
        </Group>
      </Container>
    );
  }

  const displayStars = hotel.stars || 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <Container size="md" py="xl">
        <Button
          variant="light"
          mb="lg"
          leftSection={<IconArrowLeft size={16} />}
          onClick={() => navigate(-1)}
        >
          Back
        </Button>

        <Card shadow="xl" radius="xl" withBorder p="lg">
          <Image
            src={hotel.imageUrl}
            alt={hotel.name}
            radius="lg"
            height={300}
            fit="cover"
            onError={(e) => {
              e.currentTarget.src =
                "https://images.unsplash.com/photo-1551887373-6f7b86a17062?auto=format&fit=crop&w=800&q=80";
            }}
          />

          <Stack mt="md" gap="md">
            {/* Title + Stars */}
            <Group justify="space-between">
              <Title order={2}>{hotel.name}</Title>

              <Stack gap={2} align="end">
                <Rating value={displayStars} readOnly size="md" />
                <Text size="sm" c="dimmed">
                  {displayStars ? `${displayStars}★` : "N/A"}
                </Text>
              </Stack>
            </Group>

            {/* City */}
            <Group gap={6}>
              <IconMapPin size={16} />
              <Text c="dimmed" size="lg">
                {hotel.city || "Unknown Location"}
              </Text>
            </Group>

            {/* Type + Distance */}
            <Group gap="xs">
              {hotel.type && (
                <Badge leftSection={<IconBuilding size={14} />} variant="light">
                  {hotel.type}
                </Badge>
              )}

              {hotel.distanceKm !== undefined && (
                <Badge leftSection={<IconNavigation size={14} />} variant="outline">
                  {hotel.distanceKm.toFixed(2)} km away
                </Badge>
              )}

              {hotel.stars && (
                <Badge leftSection={<IconStar size={14} />} variant="light">
                  {hotel.stars}★
                </Badge>
              )}
            </Group>

            {/* Amenities */}
            <Group gap="xs">
              {(hotel.amenities?.length
                ? hotel.amenities
                : ["WiFi", "Pool"]
              ).map((amenity) => {
                const IconComponent = amenityIcons[amenity] || IconWifi;
                return (
                  <Badge
                    key={amenity}
                    variant="light"
                    leftSection={<IconComponent size={14} />}
                  >
                    {amenity}
                  </Badge>
                );
              })}
            </Group>

            {/* Price */}
            <Stack gap={4}>
              <Text size="xl" fw={700} c="blue">
                ${hotel.price || "N/A"} / night
              </Text>
            </Stack>

            {/* Description */}
            <Text size="md" mt="sm">
              ✨ Experience a comfortable and relaxing stay at{" "}
              {hotel.name}. Located in {hotel.city || "this destination"},
              with convenient access to major attractions and essential
              amenities. Perfect for leisure and business travelers.
            </Text>

            {/* Action buttons */}
            <Group mt="md">
              <Button size="md">Book Now</Button>

              <Button
                variant="light"
                onClick={() =>
                  window.open(
                    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                      `${hotel.name} ${hotel.city || ""}`
                    )}`,
                    "_blank"
                  )
                }
              >
                View on Map
              </Button>
            </Group>
          </Stack>
        </Card>
      </Container>
    </motion.div>
  );
};

export default HotelDetails;
