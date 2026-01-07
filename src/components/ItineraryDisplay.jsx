          import React from "react";
          import {
            Card,
            Stack,
            Group,
            Text,
            Badge,
            Timeline,
            Accordion,
            Button,
            SimpleGrid,
            Divider,
            Center,
            Image,
          } from "@mantine/core";
          import {
            IconMapPin,
            IconClock,
            IconCurrencyDollar,
            IconCloud,
            IconUser,
            IconDownload,
            IconShare,
            IconBus,
            IconInfoCircle,
            IconSparkles,
            IconPlane,
            IconBuilding, 
          } from "@tabler/icons-react";
          import { notifications } from "@mantine/notifications";
          import apiService from "../services/apiService";
          import { useAuth } from "../contexts/AuthContext";
          import jsPDF from "jspdf";
          import autoTable from "jspdf-autotable";// ✅ Import the plugin correctly
          import { useNavigate } from "react-router-dom"; 
          import { extractCost } from "../utils/costUtils";

          const ItineraryDisplay = ({ itinerary, onSave, onShare }) => {
            const { user } = useAuth();

            if (!itinerary)
              return (
                <Card shadow="md" p="xl" mt="xl">
                  <Text c="dimmed" ta="center">
                    No itinerary available. Please generate one.
                  </Text>
                </Card>
              );
            console.log("🔥 [DISPLAY] itinerary prop:", itinerary);
            console.log("🔥 [DISPLAY] type of itinerary.itinerary:", typeof itinerary?.itinerary);
            console.log("🔥 [DISPLAY] itinerary.itinerary:", itinerary?.itinerary);
            console.log("🔥 [DISPLAY] itinerary.itinerary.itinerary:", itinerary?.itinerary?.itinerary);

            // Correct root: itinerary is the final object EnhancedAIPlanner sends
            // Normalize wrapper
            // 🔥 Universal normalization for nested structure
            // 🔥 WRAPPER NORMALIZATION (FINAL & CORRECT)
            const wrapper = itinerary;              // full enhancedItinerary
            const inner = itinerary.itinerary;      // nested structure

            // Select correct layer: if inner exists & is object → use it
            // 🧠 FINAL UNIVERSAL NORMALIZER — handles AI-generated & saved trips
            let data = itinerary;

            // If itinerary.itinerary exists → dig deeper
            if (itinerary?.itinerary) {
              // Case: saved trip → itinerary.itinerary.itinerary
              if (itinerary.itinerary.itinerary) {
                data = itinerary.itinerary;
              }
              // Case: AI-generated → itinerary.itinerary contains everything
              else if (typeof itinerary.itinerary === "object") {
                data = itinerary.itinerary;
              }
            }
                            // case: planner sends final object directly

            /* ------------------------ SAVE TRIP ------------------------ */
            const navigate = useNavigate(); // ✅ place this at the top of main component (after useAuth)
              const handleSaveTrip = async () => {
              if (!user) {
                notifications.show({
                  title: "Login Required",
                  message: "Please login to save your trip",
                  color: "orange",
                });
                return;
              }

              try {
                const tripId = itinerary.tripId; // Provided from EnhancedAIPlanner

                // Extract only the actual itinerary object
                const itineraryObject =
                  data.itinerary?.itinerary || data.itinerary || data;

                const updatePayload = {
                  title: itinerary.title || `${data.city || data.destination} Trip`,
                  destination: itinerary.destination || data.city || data.destination,
                  startDate: itinerary.startDate || null,
                  endDate: itinerary.endDate || null,
                  itinerary: wrapper,  // full enhanced itinerary wrapper // ← the full object passed from Planner
                  budget: Number(
                    data.user_preferences?.budget ||
                    data.traveler?.budget ||
                    data.budget?.total ||
                    0
                  ),
                  groupSize: Number(
                    data.user_preferences?.group_size ||
                    data.traveler?.groupSize ||
                    1
                  ),
                  status: "saved",      // 🔥 KEY FIX
                };

                // 🌟 Case 1 — No tripId (rare): CREATE NEW TRIP
                if (!tripId) {
                  const createResponse = await apiService.saveTrip(updatePayload, true);
                  if (!createResponse?.success) throw new Error("Save failed");

                  notifications.show({
                    title: "Trip Saved!",
                    message: "Your trip has been saved successfully.",
                    color: "green",
                  });

                  setTimeout(() => navigate("/trips"), 800);
                  return;
                }

                // 🌟 Case 2 — Update generated → saved
                const updateResponse = await apiService.updateTrip(tripId, updatePayload);


                if (!updateResponse?.success) throw new Error("Update failed");

                notifications.show({
                  title: "Trip Saved!",
                  message: "Trip moved to Saved Trips.",
                  color: "green",
                });

                setTimeout(() => navigate("/trips"), 800);

              } catch (error) {
                console.error("Error saving trip:", error);
                notifications.show({
                  title: "Save Failed",
                  message: "Failed to save your trip. Please try again.",
                  color: "red",
                });
              }
            };
            
            /* ------------------------ EXPORT TRIP (FINAL FIXED VERSION) ------------------------ */
            const handleExportTrip = () => {
              try {
                const doc = new jsPDF();

                /* ----------------------------------------------------------
                *  SAFE TEXT EXTRACTOR → prevents [object Object]
                * ---------------------------------------------------------- */
                const extractText = (val) => {
                  if (!val) return "-";
                  if (typeof val === "string") return val;

                  // If object with text-like fields
                  if (typeof val === "object") {
                    return (
                      val.activity ||
                      val.description ||
                      val.details ||
                      val.text ||
                      JSON.stringify(val)
                    );
                  }

                  return String(val);
                };

                /* ----------------------------------------------------------
                *  UNIVERSAL DAY EXTRACTOR (supports ALL formats)
                * ---------------------------------------------------------- */
                const extractDays = (root) => {
                  if (!root) return [];

                  // 1) itinerary.itinerary[]
                  if (Array.isArray(root.itinerary?.itinerary)) {
                    return root.itinerary.itinerary;
                  }

                  // 2) double-wrapped itinerary.itinerary.itinerary[]
                  if (Array.isArray(root.itinerary?.itinerary?.itinerary)) {
                    return root.itinerary.itinerary.itinerary;
                  }

                  // 3) direct array
                  if (Array.isArray(root.itinerary)) {
                    return root.itinerary;
                  }

                  // 4) numeric-key object
                  if (typeof root.itinerary === "object") {
                    const keys = Object.keys(root.itinerary).filter((k) => !isNaN(k));
                    if (keys.length > 0) {
                      return keys
                        .sort((a, b) => Number(a) - Number(b))
                        .map((k) => root.itinerary[k]);
                    }
                  }

                  return [];
                };

                const days = extractDays(data);

                /* ----------------------------------------------------------
                *  HEADER
                * ---------------------------------------------------------- */
                const title = `${data.destination || "Trip"} Itinerary`;

                doc.setFontSize(18);
                doc.text(title, 14, 20);

                doc.setFontSize(12);
                doc.text(
                  `Duration: ${data.duration || data.days || "N/A"} | Budget: ${
                    data.budget?.total ||
                    data.user_preferences?.budget ||
                    data.traveler?.budget ||
                    "-"
                  }`,
                  14,
                  30
                );

                /* ----------------------------------------------------------
                *  BUILD TABLE ROWS FOR DAILY ITINERARY
                * ---------------------------------------------------------- */
                const rows = days.map((day, index) => {
                  let morning = "-";
                  let afternoon = "-";
                  let evening = "-";

                  if (Array.isArray(day.schedule)) {
                    for (const item of day.schedule) {
                      const time = (item.time || "").toLowerCase();
                      const text = extractText(item.activity || item.description || item);

                      if (time.includes("morning")) morning = text;
                      else if (time.includes("afternoon")) afternoon = text;
                      else if (time.includes("evening")) evening = text;
                    }
                  } else {
                    // legacy fallback
                    morning = extractText(day.morning);
                    afternoon = extractText(day.afternoon);
                    evening = extractText(day.evening);
                  }

                  const label = day.day || index + 1;
                  return [`Day ${label}`, morning, afternoon, evening];
                });

                /* ----------------------------------------------------------
                *  RENDER DAILY ITINERARY TABLE
                * ---------------------------------------------------------- */
                if (rows.length > 0) {
                  autoTable(doc, {
                    head: [["Day", "Morning", "Afternoon", "Evening"]],
                    body: rows,
                    startY: 45,
                    theme: "striped",
                    styles: { fontSize: 10, cellPadding: 3 },
                  });
                }

                /* ----------------------------------------------------------
                *  WEATHER FORECAST (optional)
                * ---------------------------------------------------------- */
                if (data.weather?.forecast?.time) {
                  const y = doc.lastAutoTable.finalY + 12;

                  doc.setFontSize(14);
                  doc.text("Weather Forecast:", 14, y);

                  const weatherRows = data.weather.forecast.time.map((t, i) => [
                    new Date(t).toLocaleDateString(),
                    `${data.weather.forecast.temperature_2m_max[i]}° / ${data.weather.forecast.temperature_2m_min[i]}°`,
                    data.weather.forecast.precipitation_sum[i] > 0 ? "Rainy" : "Clear",
                  ]);

                  autoTable(doc, {
                    head: [["Date", "Temp (Max/Min)", "Condition"]],
                    body: weatherRows,
                    startY: y + 6,
                    styles: { fontSize: 10 },
                  });
                }

                /* ----------------------------------------------------------
                *  TRAVEL TIPS
                * ---------------------------------------------------------- */
                const tipsY = doc.lastAutoTable?.finalY
                  ? doc.lastAutoTable.finalY + 12
                  : 100;

                doc.setFontSize(14);
                doc.text("Travel Tips:", 14, tipsY);

                const tipText = data.tips
                  ? Object.values(data.tips)
                      .map((t) => "• " + extractText(t))
                      .join("\n")
                  : "• No tips available.";

                doc.setFontSize(11);
                doc.text(tipText, 14, tipsY + 8);

                /* ----------------------------------------------------------
                *  SAVE PDF
                * ---------------------------------------------------------- */
                doc.save(`${data.destination || "trip"}_itinerary.pdf`);

                notifications.show({
                  title: "PDF Exported",
                  message: "Your itinerary was saved successfully.",
                  color: "teal",
                });
              } catch (err) {
                console.error("PDF Export Error:", err);
                notifications.show({
                  title: "Export Failed",
                  message: "Something went wrong while exporting.",
                  color: "red",
                });
              }
            };

            /* ------------------------ WEATHER ------------------------ */
            const renderWeatherForecast = () => {
              const weather =
                data?.weather ||
                data?.itinerary?.weather ||
                null;

              if (!weather || !weather?.forecast || !weather.forecast.time) return null;

              const w = weather.forecast;

              return (
                <Card withBorder>
                  <Group mb="xs">
                    <IconCloud size={18} />
                    <Text fw={600}>
                      Weather Forecast — {weather.location || "N/A"}
                    </Text>
                  </Group>

                  <Stack gap={4}>
                    {w.time.map((date, i) => (
                      <Group key={i} justify="space-between">
                        <Text size="sm">{new Date(date).toLocaleDateString()}</Text>

                        <Text size="sm">
                          {Math.round(w.temperature_2m_max[i])}° /
                          {Math.round(w.temperature_2m_min[i])}°C
                        </Text>

                        <Text size="xs" c="dimmed">
                          {w.precipitation_sum[i] > 0 ? "🌧 Rainy" : "☀️ Clear"}
                        </Text>
                      </Group>
                    ))}
                  </Stack>
                </Card>
              );
            };

            /* ------------------------ TRAVELER INFO ------------------------ */
            const renderTravelerInfo = () => {
              const prefs = data.user_preferences || data.traveler;
              if (!prefs) return null;

              return (
                <Card withBorder>
                  <Group mb="xs">
                    <IconUser size={18} />
                    <Text fw={600}>Traveler Info</Text>
                  </Group>
                  <Stack gap={4}>
                    <Text size="sm">💰 Budget: {prefs.budget}</Text>
                    <Text size="sm">🧭 Style: {prefs.travelStyle || prefs.style}</Text>
                    <Text size="sm">
                      🎯 Interests:{" "}
                      {Array.isArray(prefs.interests)
                        ? prefs.interests.join(", ")
                        : prefs.interests || "—"}
                    </Text>
                    <Text size="sm">👥 Group Size: {prefs.groupSize}</Text>
                  </Stack>
                </Card>
              );
            };

            /* ---------------------- DAILY COST CALCULATOR ---------------------- */
            const calculateDailyCosts = (days = []) => {
              const results = [];

              days.forEach((dayObj, index) => {
                let total = 0;

                // Case: schedule[] format
                if (Array.isArray(dayObj.schedule)) {
                  dayObj.schedule.forEach((item) => {
                    total += extractCost(item.cost || item.description || "");
                  });
                }

                // Case: morning | afternoon | evening
                ["morning", "afternoon", "evening"].forEach((slot) => {
                  const act = dayObj[slot];
                  if (!act) return;

                  if (typeof act === "object") {
                    total += extractCost(act.cost || act.activity || "");
                  } else if (typeof act === "string") {
                    total += extractCost(act);
                  }
                });

                results.push({
                  day: dayObj.day || index + 1,
                  cost: total
                });
              });

              return results;
            };

            /* ------------------------ FLIGHTS ------------------------ */
            /*const renderFlights = () => {
              const flights = data.flights || data.itinerary?.flights;
              if (!flights?.length) return null;

              return (
                <Card shadow="lg" radius="lg" p="xl">
                  <Group mb="md">
                    <IconPlane size={20} />
                    <Text fw={600} size="lg">✈️ Flight Details</Text>
                  </Group>

                  <Stack gap="md">
                    {flights.map((f, i) => (
                      <Card withBorder key={i} radius="md" shadow="sm">
                        <Group justify="space-between" align="center" mb="xs">
                          <Group>
                            <Image src={f.logo} alt={f.airline} width={40} height={40} />
                            <Text fw={500}>{f.airline}</Text>
                          </Group>
                          <Badge color="green" variant="light">
                            {f.price} {f.currency}
                          </Badge>
                        </Group>

                        <Divider my="sm" />

                        <SimpleGrid cols={2} spacing="sm">
                          <Text size="sm">🛫 From: {f.from}</Text>
                          <Text size="sm">🛬 To: {f.to}</Text>

                          <Text size="sm">
                            ⏰ Departure: {new Date(f.departure_time).toLocaleString()}
                          </Text>

                          <Text size="sm">
                            🕒 Arrival: {new Date(f.arrival_time).toLocaleString()}
                          </Text>

                          <Text size="sm">🧭 Duration: {f.duration}</Text>
                        </SimpleGrid>
                      </Card>
                    ))}
                  </Stack>
                </Card>
              );
            };*/

            /* ------------------------ HOTELS ------------------------ */
            const renderHotels = () => {
              const hotels = data.itinerary?.hotels || [];
              if (!hotels.length) return null;

              return (
                <Card shadow="lg" radius="lg" p="xl" mt="lg">
                  <Group mb="md">
                    <IconBuilding size={20} />
                    <Text fw={600} size="lg">🏨 Nearby Hotels</Text>
                  </Group>

                  <Stack gap="md">
                    {hotels.map((h, i) => (
                      <Card key={i} withBorder radius="md" shadow="sm" p="md">
                        
                        {/* Hotel Name */}
                        <Text fw={600} size="md">{h.name}</Text>

                        {/* Rating */}
                        <Text size="sm">
                          ⭐ Rating:{" "}
                          {h.rating
                            ? Number(h.rating).toFixed(1)
                            : (h.stars ? `${h.stars}★` : "N/A")}
                        </Text>

                        {/* Price */}
                        <Text size="sm">
                          💲 Price:{" "}
                          {h.price ? `$${h.price}` : "N/A"}
                        </Text>

                      </Card>
                    ))}
                  </Stack>
                </Card>
              );
            };

            /* ------------------------ DAILY ITINERARY ------------------------ */
            const renderDailyItinerary = () => {
              const safeText = (value) => {
                if (value == null) return "";
                if (typeof value === "string" || typeof value === "number") return value;
                try {
                  return JSON.stringify(value, null, 2);
                } catch {
                  return String(value);
                }
              };

              // 🔥 FIX: Convert all weird nested objects into a real array
              const extractDays = (src) => {
                if (!src) return [];

                // Case 1 → Already array
                if (Array.isArray(src)) return src;

                // Case 2 → src.itinerary is array
                if (Array.isArray(src.itinerary)) return src.itinerary;

                // Case 3 → object with numeric keys (your case!)
                const numericKeys = Object.keys(src).filter((k) => !isNaN(k));
                if (numericKeys.length) {
                  return numericKeys
                    .sort((a, b) => Number(a) - Number(b))
                    .map((k) => src[k]);
                }

                return [];
              };

              // 🔥 FINAL — unified extraction
              const days = extractDays(data.itinerary);

              console.log("🔥 FINAL DAYS ARRAY:", days);

              if (!days || !days.length)
                return <Text c="dimmed">No daily plan available for this itinerary.</Text>;

              return (
                <Accordion variant="separated">
                  {days.map((dayObj, index) => (
                    <Accordion.Item key={index} value={`day-${dayObj.day || index + 1}`}>
                      <Accordion.Control>
                        <Stack gap={2}>
                          <Text fw={600}>
                            Day {dayObj.day || index + 1}
                          </Text>
                        </Stack>
                      </Accordion.Control>

                      <Accordion.Panel>
                        <Timeline active={-1} bulletSize={24} lineWidth={2}>
                          {/* Case 1: Newer schedule[] format */}
                          {Array.isArray(dayObj.schedule)
                            ? dayObj.schedule.map((item, i) => (
                                <Timeline.Item
                                  key={i}
                                  bullet={<IconClock size={12} />}
                                  title={`${safeText(item.time) || ""}${
                                    item.activity ? ` — ${safeText(item.activity)}` : ""
                                  }`}
                                >
                                  {item.description && (
                                    <Text size="sm">{safeText(item.description)}</Text>
                                  )}
                                  {item.transport && (
                                    <Text size="xs" c="dimmed">
                                      🚗 {safeText(item.transport)}
                                    </Text>
                                  )}
                                  {item.cost && (
                                    <Text size="xs" c="dimmed">
                                      💰 {safeText(item.cost)}
                                    </Text>
                                  )}
                                  {item.duration && (
                                    <Text size="xs" c="dimmed">
                                      ⏱ {safeText(item.duration)}
                                    </Text>
                                  )}
                                </Timeline.Item>
                              ))
                            : // Case 2: morning/afternoon/evening
                              ["morning", "afternoon", "evening"].map((time) => {
                                const act = dayObj[time];
                                if (!act) return null;

                                if (typeof act === "string") {
                                  return (
                                    <Timeline.Item
                                      key={time}
                                      bullet={<IconClock size={12} />}
                                      title={time.charAt(0).toUpperCase() + time.slice(1)}
                                    >
                                      <Text size="sm">{safeText(act)}</Text>
                                    </Timeline.Item>
                                  );
                                }

                                if (typeof act === "object") {
                                  return (
                                    <Timeline.Item
                                      key={time}
                                      bullet={<IconClock size={12} />}
                                      title={`${time.charAt(0).toUpperCase() + time.slice(1)}${
                                        act.activity ? ` — ${safeText(act.activity)}` : ""
                                      }`}
                                    >
                                      {act.description && (
                                        <Text size="sm">{safeText(act.description)}</Text>
                                      )}
                                      {act.transport && (
                                        <Text size="xs" c="dimmed">
                                          🚗 {safeText(act.transport)}
                                        </Text>
                                      )}
                                      {act.cost && (
                                        <Text size="xs" c="dimmed">
                                          💰 Cost: {safeText(act.cost)}
                                        </Text>
                                      )}
                                      {act.duration && (
                                        <Text size="xs" c="dimmed">
                                          ⏱ Duration: {safeText(act.duration)}
                                        </Text>
                                      )}
                                    </Timeline.Item>
                                  );
                                }

                                return null;
                              })}
                        </Timeline>
                      </Accordion.Panel>
                    </Accordion.Item>
                  ))}
                </Accordion>
              );
            };

            /* ------------------------ TRANSPORTATION ------------------------ */
            const renderTransportation = () => {
              const transport = data.transportation;
              if (!transport) return null;

              // ✅ Safe renderer for any value type
              const safeText = (value) => {
                if (value == null) return "";
                if (typeof value === "string" || typeof value === "number") return value;
                if (Array.isArray(value)) return value.join(", ");
                if (typeof value === "object") {
                  // 👇 Handle nested objects like { type: "...", cost: "...", time: "..." }
                  return Object.entries(value)
                    .map(([k, v]) => `${k.charAt(0).toUpperCase() + k.slice(1)}: ${v}`)
                    .join(", ");
                }
                return String(value);
              };

              // ✅ Case 1: Simple string
              if (typeof transport === "string") {
                return (
                  <Card withBorder>
                    <Group mb="xs">
                      <IconBus size={18} />
                      <Text fw={600}>Transportation Tips</Text>
                    </Group>
                    <Text size="sm">{safeText(transport)}</Text>
                  </Card>
                );
              }

              // ✅ Case 2: Array
              if (Array.isArray(transport)) {
                return (
                  <Card withBorder>
                    <Group mb="xs">
                      <IconBus size={18} />
                      <Text fw={600}>Transportation Options</Text>
                    </Group>
                    <Stack gap={4}>
                      {transport.map((item, index) => (
                        <Text size="sm" key={index}>
                          🚗 {safeText(item)}
                        </Text>
                      ))}
                    </Stack>
                  </Card>
                );
              }

              // ✅ Case 3: Object (key/value or nested)
              if (typeof transport === "object") {
                return (
                  <Card withBorder>
                    <Group mb="xs">
                      <IconBus size={18} />
                      <Text fw={600}>Transportation Info</Text>
                    </Group>
                    <Stack gap={4}>
                      {Object.entries(transport).map(([key, value]) => (
                        <Text size="sm" key={key}>
                          🚗 <b>{key.charAt(0).toUpperCase() + key.slice(1)}:</b> {safeText(value)}
                        </Text>
                      ))}
                    </Stack>
                  </Card>
                );
              }

              return null;
            };

          /* ------------------------ TIPS ------------------------ */
            const renderTips = () => {
              // ✅ Safe rendering helper (same universal function)
              const safeText = (value) => {
                if (value == null) return "";
                if (typeof value === "string" || typeof value === "number") return value;
                try {
                  return JSON.stringify(value, null, 2);
                } catch {
                  return String(value);
                }
              };

              const tips = data.tips;
              if (!tips) return null;

              // ✅ Case 1: Single string tip
              if (typeof tips === "string") {
                return (
                  <Card withBorder>
                    <Group mb="xs">
                      <IconInfoCircle size={18} />
                      <Text fw={600}>Travel Tips</Text>
                    </Group>
                    <Text size="sm">💡 {safeText(tips)}</Text>
                  </Card>
                );
              }

              // ✅ Case 2: Array of tips
              if (Array.isArray(tips)) {
                return (
                  <Card withBorder>
                    <Group mb="xs">
                      <IconInfoCircle size={18} />
                      <Text fw={600}>Travel Tips</Text>
                    </Group>
                    <Stack gap={4}>
                      {tips.map((tip, index) => (
                        <Text size="sm" key={index}>
                          💡 {safeText(tip)}
                        </Text>
                      ))}
                    </Stack>
                  </Card>
                );
              }

              // ✅ Case 3: Object (key-value tips)
              if (typeof tips === "object") {
                return (
                  <Card withBorder>
                    <Group mb="xs">
                      <IconInfoCircle size={18} />
                      <Text fw={600}>Travel Tips</Text>
                    </Group>
                    <Stack gap={4}>
                      {Object.entries(tips).map(([key, value]) => (
                        <Text size="sm" key={key}>
                          💡{" "}
                          <b>{key.charAt(0).toUpperCase() + key.slice(1)}:</b>{" "}
                          {safeText(value)}
                        </Text>
                      ))}
                    </Stack>
                  </Card>
                );
              }

              // ✅ Fallback
              return null;
            };


            /* ------------------------ TRIP SUMMARY ------------------------ */
            const renderTripSummary = () => {
              const destination = data.city || data.destination || "Destination";
              const duration =
                typeof data.duration === "string"
                  ? data.duration
                  : `${data.duration} days`;
              const budget =
                data.traveler?.budget || data.user_preferences?.budget || "$-";
              const style =
                data.traveler?.travelStyle ||
                data.traveler?.style ||
                data.user_preferences?.travel_style ||
                "Traveler";
              const interests =
                Array.isArray(
                  data.traveler?.interests || data.user_preferences?.interests
                )
                  ? (
                      data.traveler?.interests || data.user_preferences?.interests
                    ).join(", ")
                  : data.traveler?.interests || "";

              return (
                <Card shadow="sm" radius="lg" withBorder mt="lg">
                  <Center>
                    <Group gap="xs">
                      <IconSparkles size={20} />
                      <Text fw={700} size="lg">
                        {`${duration} in ${destination} — Budget: ${budget} — Ideal for ${style} Travelers ${
                          interests ? `(${interests})` : ""
                        } 🌴`}
                      </Text>
                    </Group>
                  </Center>
                </Card>
              );
            };
            /* ---------------------- EXTRACT DAYS ---------------------- */
            const extractDaysCost = () => {
              let days = [];

              if (Array.isArray(data.itinerary?.itinerary)) {
                days = data.itinerary.itinerary;
              } else if (typeof data.itinerary?.itinerary === "object") {
                const keys = Object.keys(data.itinerary.itinerary).filter((k) => !isNaN(k));
                days = keys.map((k) => data.itinerary.itinerary[k]);
              }

              return days;
            };

            const daysArr = extractDaysCost();

            /* ---------------------- DAILY COST CALCULATION ---------------------- */
            const dailyCosts = calculateDailyCosts(daysArr);

            /* ------------------------ MAIN RENDER ------------------------ */
            return (
              <Stack gap="lg" mt="lg">
                {/* HEADER */}
                <Card shadow="lg" radius="lg" p="xl">
                  <Group justify="space-between" mb="md">
                    <Stack gap={4}>
                      <Text size="xl" fw={700}>
                        ✈️ {data.city || data.destination} Adventure
                      </Text>
                      <Group gap="xs">
                        <Badge color="blue" variant="light">
                          {data.duration || "5 days"}
                        </Badge>
                        <Badge color="green" variant="light">
                          {data.traveler?.budget || "$-"}
                        </Badge>
                        <Badge color="violet" variant="light">
                          {data.traveler?.style || "Balanced"}
                        </Badge>
                      </Group>
                    </Stack>
                    <Group gap="sm">
                      <Button
                        variant="light"
                        leftSection={<IconDownload size={16} />}
                        onClick={handleExportTrip}
                      >
                        Export
                      </Button>
                      <Button
                        leftSection={<IconMapPin size={16} />}
                        onClick={handleSaveTrip}
                      >
                        Save Trip
                      </Button>
                    </Group>
                  </Group>

                  <SimpleGrid cols={{ base: 1, md: 3 }} spacing="md">
                    {renderTravelerInfo()}
                    {renderWeatherForecast()}
                  </SimpleGrid>
                </Card>


                {/* DAILY COST SUMMARY */}
                <Card shadow="lg" radius="lg" p="xl">
                  <Text fw={700} size="lg">💵 Cost Per Day (Excluding Flights)</Text>

                  <Stack mt="md">
                    {dailyCosts.map((d) => (
                      <Group key={d.day} justify="space-between">
                        <Text>Day {d.day}</Text>
                        <Text fw={600}>₹{d.cost}</Text>
                      </Group>
                    ))}

                    <Divider my="xs" />

                    <Text fw={700} size="xl">
                      Total (All Days): ₹{dailyCosts.reduce((a, b) => a + b.cost, 0)}
                    </Text>
                  </Stack>
                </Card>

                {renderHotels()}

                {/* DAILY ITINERARY */}
                <Card shadow="lg" radius="lg" p="xl">
                  <Text size="lg" fw={600} mb="md">
                    🗓 Daily Itinerary
                  </Text>
                  {renderDailyItinerary()}
                </Card>

                <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
                  {renderTransportation()}
                  {renderTips()}
                </SimpleGrid>

                {renderTripSummary()}
              </Stack>
            );
          };

          export default ItineraryDisplay; 