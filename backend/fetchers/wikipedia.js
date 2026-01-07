import axios from "axios";

export async function fetchWikipediaArticle(title) {
  try {
    const encoded = encodeURIComponent(title);

    // ✨ Use summary endpoint instead of mobile-sections
    const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encoded}`;

    const res = await axios.get(url, {
      headers: {
        "User-Agent": "TravelRAGBot/1.0 (https://example.com)",
        "Accept": "application/json"
      }
    });

    return {
      source: "wikipedia",
      title: res.data.title,
      url: res.data.content_urls.desktop.page,
      content: `${res.data.extract}\n\n${res.data.description || ""}`
    };
  } catch (err) {
    console.warn("Wikipedia fetch failed:", err.message);
    return null;
  }
}
