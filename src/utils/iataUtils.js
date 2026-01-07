import airports from "../data/airports.json";
import stringSimilarity from "string-similarity";

/* ----------------------------------------------------
   COMMON CITY NAME ALIASES
---------------------------------------------------- */
const cityAliases = {
  bengaluru: "bangalore",
  bangalore: "bangalore",

  mumbai: "bombay",
  bombay: "bombay",

  kolkata: "calcutta",
  calcutta: "calcutta",

  chennai: "madras",
  madras: "madras",

  delhi: "delhi",
  newdelhi: "delhi"
};

/* ----------------------------------------------------
   CLEAN + NORMALIZE TEXT
---------------------------------------------------- */
function normalize(text) {
  return text
    .toLowerCase()
    .replace(/airport|international|air\s*port/gi, "")
    .replace(/[^a-z]/g, "")
    .trim();
}

/* ----------------------------------------------------
   MAIN FN: Get IATA (supports typos & fuzzy)
---------------------------------------------------- */
export function getIATACode(input) {
  if (!input) return null;

  let text = input.trim().toLowerCase();

  // Already an IATA
  if (text.length === 3 && airports[text]) return text.toUpperCase();

  // Normalize & alias replace
  text = normalize(text);
  if (cityAliases[text]) text = cityAliases[text];

  // Create searchable lists
  const cityList = [];
  const airportNameList = [];
  const iataList = [];

  for (const code in airports) {
    const airport = airports[code];
    cityList.push(airport.city.toLowerCase());
    airportNameList.push(airport.name.toLowerCase());
    iataList.push(code.toLowerCase());
  }

  /* ------------------------------------------
     1️⃣ Exact city match (fastest)
  ------------------------------------------ */
  for (const code in airports) {
    const a = airports[code];
    if (normalize(a.city) === text) return code;
  }

  /* ------------------------------------------
     2️⃣ Exact airport name match
  ------------------------------------------ */
  for (const code in airports) {
    const a = airports[code];
    if (normalize(a.name) === text) return code;
  }

  /* ------------------------------------------
     3️⃣ Partial match (contains)
  ------------------------------------------ */
  for (const code in airports) {
    const a = airports[code];
    if (
      a.city.toLowerCase().includes(text) ||
      a.name.toLowerCase().includes(text)
    ) {
      return code;
    }
  }

  /* ------------------------------------------
     4️⃣ Fuzzy match using Levenshtein
  ------------------------------------------ */
  const allOptions = [...new Set([...cityList, ...airportNameList, ...iataList])];

  const match = stringSimilarity.findBestMatch(text, allOptions);

  if (match.bestMatch.rating > 0.4) {
    const best = match.bestMatch.target;

    // Reverse lookup: find matching airport
    for (const code in airports) {
      const a = airports[code];
      if (
        a.city.toLowerCase() === best ||
        a.name.toLowerCase() === best ||
        code.toLowerCase() === best
      ) {
        return code;
      }
    }
  }

  // If nothing matched
  return null;
}

/* ----------------------------------------------------
   NEAREST AIRPORT USING HAVERSINE DISTANCE
---------------------------------------------------- */
export function getNearestAirportIATA(lat, lon) {
  if (!lat || !lon) return null;

  let nearest = null;
  let minDist = Infinity;

  for (const code in airports) {
    const a = airports[code];
    if (!a.lat || !a.lon) continue;

    const dist = haversine(lat, lon, a.lat, a.lon);

    if (dist < minDist) {
      minDist = dist;
      nearest = code;
    }
  }

  return nearest;
}

/* ----------------------------------------------------
   HAVERSINE FORMULA
---------------------------------------------------- */
function haversine(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) ** 2;

  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
