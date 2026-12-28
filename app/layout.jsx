import "@fontsource-variable/cormorant-garamond/wght.css";
import "@fontsource-variable/cormorant-garamond/wght-italic.css";
import "@fontsource-variable/inter/wght.css";
import "@fontsource/jetbrains-mono/latin-400.css";
import "@fontsource/jetbrains-mono/latin-500.css";
import "./style.css";

const SITE_URL = "https://solvexa.dpdns.org";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: "/" },
  title: {
    default: "Solvexa — Bespoke Digital Flagships",
    template: "%s | Solvexa",
  },
  description: "Bespoke, conversion-engineered websites for established businesses across the US and Europe. See your custom homepage concept before you decide.",
  keywords: [
    "bespoke web design",
    "luxury digital flagships",
    "3D interactive websites",
    "conversion-engineered web development",
    "local business website design",
    "Solvexa",
  ],
  authors: [{ name: "Solvexa", url: SITE_URL }],
  creator: "Solvexa",
  publisher: "Solvexa",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "Solvexa",
    locale: "en_US",
    title: "Solvexa — Bespoke Digital Flagships",
    description: "Bespoke, 3D-interactive, conversion-engineered websites for established businesses across the US and Europe. Delivered in 5 days with zero upfront risk.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Solvexa — Bespoke Digital Flagships",
    description: "Bespoke, 3D-interactive, conversion-engineered websites for established businesses across the US and Europe. See your custom homepage concept before you decide.",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "Solvexa",
      url: SITE_URL,
      email: "hello@solvexa.dpdns.org",
      description: "Bespoke, 3D-interactive, conversion-engineered websites for established businesses across the US and Europe.",
      areaServed: ["US", "EU"],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "Solvexa",
      publisher: { "@id": `${SITE_URL}/#organization` },
      inLanguage: "en",
    },
    {
      "@type": "ProfessionalService",
      "@id": `${SITE_URL}/#service`,
      name: "Solvexa Digital Flagships",
      url: SITE_URL,
      provider: { "@id": `${SITE_URL}/#organization` },
      areaServed: ["US", "EU"],
      serviceType: "Bespoke Web Design & Development",
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Website Packages",
        itemListElement: [
          {
            "@type": "Offer",
            name: "Signature Launch",
            price: "490",
            priceCurrency: "USD",
            description: "Bespoke 3-page luxury responsive website with custom visual direction, lead capture routing, local Google SEO foundation, SSL, global edge hosting setup, and 5-day delivery.",
          },
          {
            "@type": "Offer",
            name: "Flagship Authority",
            price: "890",
            priceCurrency: "USD",
            description: "Up to 6 bespoke pages with interactive motion and 3D depth accents, dedicated service-area SEO pages, booking or calendar integration, and priority 30-day white-glove support.",
          },
        ],
      },
    },
  ],
};

export default function Layout({ children }) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
