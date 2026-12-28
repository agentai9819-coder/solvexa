const SITE_URL = "https://solvexa.dpdns.org";

export default function sitemap() {
  return [
    {
      url: SITE_URL,
      lastModified: new Date("2026-12-29"),
      changeFrequency: "weekly",
      priority: 1.0,
    },
  ];
}
