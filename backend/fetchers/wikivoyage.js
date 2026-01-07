import axios from "axios";

export async function fetchWikivoyagePage(title) {
  try {
    const res = await axios.get("https://en.wikivoyage.org/w/api.php", {
      params: {
        action: "query",
        prop: "extracts|info",
        titles: title,
        format: "json",
        explaintext: false,
        formatversion: 2,
        redirects: 1,
        origin: "*",
      },
      headers: {
        "User-Agent": "TravelRAGBot/1.0 (https://example.com)"
      }
    });

    const page = res.data.query?.pages?.[0];
    if (!page || page.missing) return null;

    return {
      source: "wikivoyage",
      title: page.title,
      url: page.fullurl || "",
      content: page.extract || ""
    };
  } catch (err) {
    console.warn("Wikivoyage fetch failed:", err.message);
    return null;
  }
}
