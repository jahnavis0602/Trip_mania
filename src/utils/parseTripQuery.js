// src/utils/parseTripQuery.js

export function parseTripQuery(input) {
  if (!input) return {};

  input = input.toLowerCase().trim();

  const result = {
    destination: "",
    days: 5,
    budget: 2000,
    travelStyle: "balanced",
    preferences: []
  };

  // ======================================================
  // 1️⃣ EXTRACT DAYS
  // ======================================================
  const daysMatch = input.match(/(\d+)\s*(day|days)/);
  if (daysMatch) result.days = parseInt(daysMatch[1]);

  // ======================================================
  // 2️⃣ EXTRACT BUDGET (500, 1500$, 20000 inr, ₹30000)
  // ======================================================
  const budgetMatch = input.match(/(\d{3,7})\s*(rs|₹|inr|\$|usd)?/);
  if (budgetMatch) result.budget = parseInt(budgetMatch[1]);

  // ======================================================
  // 3️⃣ TRAVEL STYLE DETECTION
  // ======================================================
  if (input.includes("luxury")) result.travelStyle = "luxury";
  if (input.includes("budget")) result.travelStyle = "budget";
  if (input.includes("family")) result.travelStyle = "family";
  if (input.includes("backpack")) result.travelStyle = "backpacker";

  // ======================================================
  // 4️⃣ DESTINATION EXTRACTION — VERY SMART VERSION
  //
  // Goal:
  //  - remove common words
  //  - remove numbers & budget words
  //  - keep city names even if multiple words
  // ======================================================

  const stopWords = new Set([
    "trip","plan","planning","show","give","create","make",
    "for","to","on","in","me","my","a","an","the","of",
    "days","day","travel","vacation","holiday",
    "budget","cost","cheap","luxury","family","group","couple",
    "with","and","please","want",
    "rs","inr","usd","$", "₹"
  ]);

  let words = input
    .split(/\s+/)
    .filter(w => !stopWords.has(w))
    .filter(w => !/^\d+$/.test(w));     // remove pure numbers

  // If the user typed: "plan a 5 day trip to goa"
  // words = ["goa"]

  // If user typed: "plan 4 day trip to new york for me"
  // words = ["new","york"]

  if (words.length > 0) {
    result.destination = words.join(" ").trim();
  }

  return result;
}
