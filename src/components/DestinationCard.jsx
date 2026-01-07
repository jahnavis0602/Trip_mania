// src/components/DestinationCard.jsx
import React, { useState } from "react";
import {
  Card,
  Image,
  Text,
  Badge,
  Group,
  Stack,
  Skeleton,
} from "@mantine/core";
import {
  IconStar,
  IconMapPin,
  IconCalendar,
  IconCurrencyDollar,
} from "@tabler/icons-react";

const DestinationCard = ({ destination, onClick }) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  // 🟢 Extract fields EXACTLY matching Destinations.jsx
  const {
    name,
    imageUrl,
    mapUrl,
    country,
    address,
    costPerDay,
    bestTime,
    popularity,
  } = destination;

  // 🟢 Fallback price display
  const priceDisplay =
    costPerDay && !isNaN(costPerDay) ? `$${costPerDay}` : "N/A";

  // 🟢 Fallback best time
  const bestTimeDisplay = bestTime || "Anytime";

  // 🟢 Fallback rating (popularity)
  const ratingDisplay = popularity ? `${popularity}%` : "N/A";

  // 🟢 Image fallback
  const displayImage = !imageError && imageUrl ? imageUrl : mapUrl;

  return (
    <Card
      shadow="md"
      radius="xl"
      withBorder
      p="md"
      style={{
        cursor: "pointer",
        transition: "transform 0.25s ease, box-shadow 0.25s ease",
      }}
      onClick={() => onClick && onClick()}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-6px)";
        e.currentTarget.style.boxShadow = "0 10px 20px rgba(0,0,0,0.15)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "0 4px 10px rgba(0,0,0,0.05)";
      }}
    >
      {/* Image with shimmer while loading */}
      <Card.Section>
        {!imageLoaded && (
          <Skeleton height={200} radius="xl" animate style={{ width: "100%" }} />
        )}

        <Image
          src={displayImage}
          height={200}
          alt={name}
          radius="xl"
          style={{
            display: imageLoaded ? "block" : "none",
            objectFit: "cover",
            transition: "opacity 0.3s ease",
          }}
          onLoad={() => setImageLoaded(true)}
          onError={() => setImageError(true)}
        />
      </Card.Section>

      {/* Info Section */}
      <Stack gap="sm" mt="md">
        {/* Title + Rating */}
        <Group justify="space-between">
          <Text fw={600} size="lg" lineClamp={1}>
            {name}
          </Text>

          <Badge
            leftSection={<IconStar size={12} />}
            color={ratingDisplay !== "N/A" ? "yellow" : "gray"}
            variant="light"
          >
            {ratingDisplay}
          </Badge>
        </Group>

        {/* Location */}
        <Group gap="xs" align="start">
          <IconMapPin size={16} color="#868e96" style={{ marginTop: 2 }} />
          <Stack gap={2}>
            <Text size="sm" c="dimmed" lineClamp={1}>
              {address || "—"}
            </Text>
            <Text size="xs" c="dimmed" fw={500}>
              {country || ""}
            </Text>
          </Stack>
        </Group>

        {/* Price & Best Time */}
        <Stack gap="xs" mt="xs">
          <Group justify="space-between">
            <Group gap="xs">
              <IconCurrencyDollar size={16} color="#868e96" />
              <Text size="sm" c="dimmed">
                Cost / Day
              </Text>
            </Group>
            <Text size="sm" fw={500}>
              {priceDisplay}
            </Text>
          </Group>

          <Group justify="space-between">
            <Group gap="xs">
              <IconCalendar size={16} color="#868e96" />
              <Text size="sm" c="dimmed">
                Best Time
              </Text>
            </Group>
            <Text size="sm" fw={500}>
              {bestTimeDisplay}
            </Text>
          </Group>
        </Stack>
      </Stack>
    </Card>
  );
};

export default DestinationCard;
