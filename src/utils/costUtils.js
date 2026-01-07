// costUtils.js — SAFE VERSION (no crashes)

export function extractCost(value) {
  if (value == null) return 0;

  // If it's already a number → return it
  if (typeof value === "number") return value;

  // If it's an array → extract first element
  if (Array.isArray(value)) {
    return extractCost(value[0]);
  }

  // If it's an object → convert to string
  if (typeof value === "object") {
    try {
      value = JSON.stringify(value);
    } catch {
      return 0;
    }
  }

  // Convert all remaining values to string
  const text = String(value);

  // Extract any number like: 500, ₹300, 1200 INR, 800–1200 etc
  const match = text.match(/\d+/g);
  if (!match) return 0;

  return match.map(Number).reduce((a, b) => a + b, 0);
}
