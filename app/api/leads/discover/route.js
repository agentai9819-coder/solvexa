import { NextResponse } from "next/server";
import { requireAdminMutation } from "../../../../lib/auth";
import { computeDashboardStats, insertLeads } from "../../../../lib/leads-store";
import { checkRateLimit, getClientIp, sanitizeHttpUrl } from "../../../../lib/security";
import { inferTemplateVariant } from "../../../../lib/templates";

const MAX_CSV_BYTES = 512 * 1024;
const MAX_CSV_ROWS = 500;

function parseCsvLine(line) {
  const cells = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      cells.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

function parseCsvText(csvText, defaults) {
  const lines = String(csvText || "")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];

  const headers = parseCsvLine(lines[0]).map((h) =>
    h.toLowerCase().replace(/[^a-z0-9]+/g, "_")
  );
  const pick = (rowObj, keys) => {
    for (const k of keys) {
      if (rowObj[k] !== undefined && rowObj[k] !== "") return rowObj[k];
    }
    return "";
  };

  const parsed = [];
  const rowLimit = Math.min(lines.length - 1, MAX_CSV_ROWS);
  for (let i = 1; i <= rowLimit; i++) {
    const values = parseCsvLine(lines[i]);
    const rowObj = {};
    headers.forEach((h, idx) => {
      rowObj[h] = values[idx] ?? "";
    });

    const businessName = pick(rowObj, ["business_name", "name", "business", "company"]);
    if (!businessName) continue;

    const website = pick(rowObj, ["website", "website_url", "url", "site"]);
    const rawStatus = pick(rowObj, ["website_status"]).toUpperCase();
    const hasWebsite = Boolean(
      website && website.toLowerCase() !== "none" && website.toLowerCase() !== "n/a"
    );
    const websiteStatus =
      rawStatus === "OUTDATED"
        ? "OUTDATED"
        : rawStatus === "NO_WEBSITE"
        ? "NO_WEBSITE"
        : hasWebsite
        ? "HAS_WEBSITE"
        : "NO_WEBSITE";

    if (defaults.onlyNoWebsite && websiteStatus === "HAS_WEBSITE") continue;

    const category =
      pick(rowObj, ["category", "industry", "niche", "type"]) ||
      defaults.industry ||
      "Local Business";

    parsed.push({
      business_name: businessName,
      category,
      city: pick(rowObj, ["city", "location", "town"]) || defaults.city || "",
      country: pick(rowObj, ["country", "market"]) || defaults.country || "US",
      address: pick(rowObj, ["address", "street_address", "formatted_address"]),
      phone: pick(rowObj, ["phone", "telephone", "phone_number"]),
      email: pick(rowObj, ["email", "work_email", "contact_email"]),
      website_status: websiteStatus === "HAS_WEBSITE" ? "OUTDATED" : websiteStatus,
      rating: parseFloat(pick(rowObj, ["rating", "stars"])) || 4.8,
      review_count:
        parseInt(pick(rowObj, ["review_count", "reviews", "rating_count"]), 10) || 0,
      photo_url: sanitizeHttpUrl(pick(rowObj, ["photo_url", "image", "image_url"])),
      google_maps_url: sanitizeHttpUrl(pick(rowObj, ["google_maps_url", "maps_url", "google_maps"])),
      services: String(pick(rowObj, ["services", "summary", "editorial_summary"])).slice(0, 500),
      template_variant: inferTemplateVariant(category),
      preview_approved: false,
      status: "LEAD_DISCOVERED",
    });
  }
  return parsed;
}

function inferCityCountry(formattedAddress, fallbackCity, fallbackCountry) {
  const parts = String(formattedAddress || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  let city = fallbackCity || "";
  let country = fallbackCountry && fallbackCountry !== "All" ? fallbackCountry : "US";

  if (parts.length >= 2) {
    const last = parts[parts.length - 1];
    if (/united states|usa/i.test(last)) country = "US";
    else if (/united kingdom|uk/i.test(last)) country = "UK";
    else if (/germany|deutschland/i.test(last)) country = "Germany";
    else if (/france/i.test(last)) country = "France";

    if (!city && parts.length >= 3) {
      city = parts[parts.length - 3];
    }
  }
  return { city, country };
}

function formatPlaceServices(place, fallbackIndustry) {
  if (place.editorialSummary?.text) {
    return place.editorialSummary.text;
  }
  const ignore = new Set(["point_of_interest", "establishment"]);
  const types = (Array.isArray(place.types) ? place.types : [])
    .filter((t) => !ignore.has(t))
    .slice(0, 4)
    .map((t) =>
      t
        .split("_")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ")
    );
  return types.length ? types.join(" · ") : fallbackIndustry;
}

async function resolveGooglePhotoUrl(photoName, apiKey) {
  if (!photoName || !apiKey) return "";
  try {
    const url = `https://places.googleapis.com/v1/${photoName}/media?maxWidthPx=1200&skipHttpRedirect=true&key=${encodeURIComponent(
      apiKey
    )}`;
    const res = await fetch(url);
    if (!res.ok) return "";
    const json = await res.json();
    return typeof json.photoUri === "string" ? json.photoUri : "";
  } catch {
    return "";
  }
}

function buildOverpassClauses(industry, lat, lon) {
  const q = String(industry || "").toLowerCase();
  const around = `(around:10000,${lat},${lon})`;
  const clauses = [];

  if (/dent|orthodont|prosthodont|implant/.test(q)) {
    clauses.push(`nwr["amenity"="dentist"]${around};`);
    clauses.push(`nwr["healthcare"="dentist"]${around};`);
  } else if (/clinic|medspa|med spa|aesthet|doctor|medical|physio|chiro|wellness/.test(q)) {
    clauses.push(`nwr["amenity"~"clinic|doctors"]${around};`);
    clauses.push(`nwr["healthcare"~"clinic|doctor|centre|physiotherapist|optometrist"]${around};`);
    clauses.push(`nwr["shop"="beauty"]${around};`);
  } else if (/roof|build|architect|construct|remodel|contractor|plumb|hvac|electric|home service/.test(q)) {
    clauses.push(`nwr["office"="architect"]${around};`);
    clauses.push(`nwr["craft"~"roofer|builder|carpenter|plumber|electrician|hvac|painter|mason|glaziery"]${around};`);
    clauses.push(`nwr["craft"]${around};`);
  } else if (/restaurant|cafe|coffee|bistro|bakery|bar|dining|hospitality/.test(q)) {
    clauses.push(`nwr["amenity"~"restaurant|cafe|bar"]${around};`);
    clauses.push(`nwr["shop"="bakery"]${around};`);
  } else if (/boutique|salon|spa|florist|jewelry|retail|clothes/.test(q)) {
    clauses.push(`nwr["shop"~"boutique|hairdresser|beauty|jewelry|florist|clothes"]${around};`);
  } else if (/law|attorney|legal|notary/.test(q)) {
    clauses.push(`nwr["office"~"lawyer|notary"]${around};`);
  } else if (/financ|account|wealth|tax|consult|insurance/.test(q)) {
    clauses.push(`nwr["office"~"financial|accountant|tax_advisor|consulting|insurance"]${around};`);
  }

  if (!clauses.length) {
    const safeRegex = industry.replace(/[^a-zA-Z0-9\s-]/g, "").trim() || "business";
    clauses.push(`nwr["name"~"${safeRegex}",i]${around};`);
    clauses.push(`nwr["amenity"]["name"~"${safeRegex}",i]${around};`);
    clauses.push(`nwr["shop"]["name"~"${safeRegex}",i]${around};`);
    clauses.push(`nwr["office"]["name"~"${safeRegex}",i]${around};`);
  }

  return clauses.join("\n  ");
}

function normalizeCountryFromCode(code, fallbackCountry) {
  const c = String(code || "").toLowerCase();
  if (c === "us" || c === "usa") return "US";
  if (c === "gb" || c === "uk") return "UK";
  if (c === "de") return "Germany";
  if (c === "fr") return "France";
  return fallbackCountry && fallbackCountry !== "All" ? fallbackCountry : "US";
}

function simplifyIndustryKeyword(industry) {
  const q = String(industry || "").toLowerCase();
  if (/dent|orthodont|prosthodont|implant/.test(q)) return "dentist";
  if (/clinic|medspa|med spa|aesthet|doctor|medical|physio|chiro|wellness/.test(q)) return "clinic";
  if (/roof/.test(q)) return "roofer";
  if (/architect/.test(q)) return "architect";
  if (/plumb/.test(q)) return "plumber";
  if (/electric/.test(q)) return "electrician";
  if (/build|construct|remodel|contractor/.test(q)) return "builder";
  if (/restaurant|bistro|dining/.test(q)) return "restaurant";
  if (/cafe|coffee/.test(q)) return "cafe";
  if (/bakery|pastry/.test(q)) return "bakery";
  if (/salon|hair/.test(q)) return "hairdresser";
  if (/boutique|clothes|retail/.test(q)) return "boutique";
  if (/law|attorney|legal/.test(q)) return "lawyer";
  if (/financ|account|wealth|tax/.test(q)) return "accountant";
  return industry.trim();
}

async function discoverViaOpenStreetMap({ industry, city, country, onlyNoWebsite }) {
  const searchLocation = [city, country !== "All" ? country : ""].filter(Boolean).join(", ") || "Austin, TX";
  const nomUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
    searchLocation
  )}&format=jsonv2&limit=1&addressdetails=1`;

  const nomRes = await fetch(nomUrl, {
    headers: {
      "User-Agent": "SolvexaOutreachCRM/1.0 (hello@solvexa.dpdns.org)",
      Accept: "application/json",
    },
    signal: AbortSignal.timeout(10000),
  });

  if (!nomRes.ok) {
    throw new Error(`OpenStreetMap Nominatim error (${nomRes.status})`);
  }

  const nomData = await nomRes.json();
  if (!Array.isArray(nomData) || !nomData.length) {
    throw new Error(`Could not locate "${searchLocation}" on OpenStreetMap.`);
  }

  const place = nomData[0];
  const lat = Number(place.lat);
  const lon = Number(place.lon);
  const [south, north, west, east] = Array.isArray(place.boundingbox)
    ? place.boundingbox
    : [lat - 0.1, lat + 0.1, lon - 0.1, lon + 0.1];
  const resolvedCity =
    city ||
    place.address?.city ||
    place.address?.town ||
    place.address?.village ||
    place.name ||
    searchLocation;
  const resolvedCountry = normalizeCountryFromCode(place.address?.country_code, country);

  const overpassQuery = `[out:json][timeout:12];
(
  ${buildOverpassClauses(industry, lat, lon)}
);
out center 40;`;

  const endpoints = [
    "https://overpass-api.de/api/interpreter",
    "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
  ];

  let overpassData = null;
  let lastError = null;
  for (const endpoint of endpoints) {
    try {
      const ovRes = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Accept: "application/json",
          "User-Agent": "SolvexaOutreachCRM/1.0 (hello@solvexa.dpdns.org)",
        },
        body: `data=${encodeURIComponent(overpassQuery)}`,
        signal: AbortSignal.timeout(8000),
      });
      const rawText = await ovRes.text();
      if (!ovRes.ok) {
        lastError = new Error(`Overpass API returned ${ovRes.status}`);
        continue;
      }
      const trimmed = rawText.trim();
      if (!trimmed.startsWith("{")) {
        lastError = new Error(`Overpass mirror returned non-JSON response`);
        continue;
      }
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed.elements) && parsed.elements.length > 0) {
        overpassData = parsed;
        break;
      }
    } catch (err) {
      lastError = err;
    }
  }

  const keyword = simplifyIndustryKeyword(industry);

  // Fallback to Nominatim bounded viewbox POI search with extratags=1
  if (!overpassData) {
    const poiUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
      keyword
    )}&format=jsonv2&addressdetails=1&extratags=1&limit=35&viewbox=${west},${north},${east},${south}&bounded=1`;
    const poiRes = await fetch(poiUrl, {
      headers: {
        "User-Agent": "SolvexaOutreachCRM/1.0 (hello@solvexa.dpdns.org)",
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(10000),
    });
    if (!poiRes.ok) {
      throw lastError || new Error("OpenStreetMap Overpass & Nominatim queries failed.");
    }
    const poiList = await poiRes.json();
    overpassData = {
      elements: (Array.isArray(poiList) ? poiList : []).map((p) => ({
        lat: p.lat,
        lon: p.lon,
        tags: {
          ...(p.extratags || {}),
          name: p.name || (p.display_name ? p.display_name.split(",")[0] : ""),
          "addr:city": p.address?.city || p.address?.town || resolvedCity,
          "addr:street": p.address?.road || "",
          "addr:housenumber": p.address?.house_number || "",
          "addr:postcode": p.address?.postcode || "",
          "addr:country": p.address?.country_code || "",
        },
      })),
    };
  }

  const elements = Array.isArray(overpassData.elements) ? overpassData.elements : [];
  const genericNames = new Set([keyword.toLowerCase(), "dentist", "clinic", "restaurant", "cafe", "shop"]);
  const seenNames = new Set();
  const mapped = [];

  for (const el of elements) {
    const tags = el.tags || {};
    const name = String(tags.name || "").trim();
    if (!name || genericNames.has(name.toLowerCase())) continue;
    const key = name.toLowerCase();
    if (seenNames.has(key)) continue;

    const website = tags.website || tags["contact:website"] || tags.url || "";
    if (onlyNoWebsite && website) continue;
    seenNames.add(key);

    const streetLine = [tags["addr:housenumber"], tags["addr:street"]].filter(Boolean).join(" ");
    const elCity = tags["addr:city"] || tags["addr:town"] || resolvedCity;
    const address = [streetLine, elCity, tags["addr:postcode"]].filter(Boolean).join(", ");
    const phone = tags.phone || tags["contact:phone"] || "";
    const email = tags.email || tags["contact:email"] || "";
    const services =
      [
        tags["healthcare:speciality"],
        tags.cuisine,
        tags.craft,
        tags.description,
      ]
        .filter(Boolean)
        .map((s) => String(s).replace(/;/g, ", ").replace(/_/g, " "))
        .join(" · ") || industry;

    const elLat = el.lat ?? el.center?.lat;
    const elLon = el.lon ?? el.center?.lon;
    const mapsQuery = address ? `${name}, ${address}` : elLat && elLon ? `${elLat},${elLon}` : `${name}, ${elCity}`;

    mapped.push({
      business_name: name,
      category: industry,
      city: elCity,
      country: normalizeCountryFromCode(tags["addr:country"], resolvedCountry),
      address,
      phone,
      email,
      website_status: website ? "OUTDATED" : "NO_WEBSITE",
      rating: 4.8,
      review_count: 0,
      photo_url: "",
      google_maps_url: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapsQuery)}`,
      services,
      template_variant: inferTemplateVariant(industry),
      preview_approved: false,
      status: "LEAD_DISCOVERED",
    });

    if (mapped.length >= 20) break;
  }

  return { scannedCount: elements.length, mapped };
}

async function discoverViaFoursquare({ industry, city, country, onlyNoWebsite }) {
  const apiKey = process.env.FOURSQUARE_API_KEY?.trim();
  if (!apiKey) {
    const err = new Error(
      "FOURSQUARE_API_KEY is not configured yet. Add it to .env.local or use OpenStreetMap (Free · No Key) / CSV Upload."
    );
    err.needsApiKey = true;
    err.statusCode = 422;
    throw err;
  }

  const near = [city, country !== "All" ? country : ""].filter(Boolean).join(", ") || "Austin, TX";
  const params = new URLSearchParams({
    query: industry,
    near,
    limit: "25",
    fields: "fsq_id,name,categories,location,tel,email,website,rating,stats,photos",
  });

  const res = await fetch(`https://api.foursquare.com/v3/places/search?${params.toString()}`, {
    headers: {
      Authorization: apiKey,
      Accept: "application/json",
    },
    signal: AbortSignal.timeout(12000),
  });

  if (!res.ok) {
    const errText = await res.text();
    console.error("Foursquare Places API error:", res.status, errText.slice(0, 200));
    throw new Error(`Foursquare Places API request failed (${res.status}).`);
  }

  const data = await res.json();
  const results = Array.isArray(data.results) ? data.results : [];
  const filtered = results.filter((p) => (onlyNoWebsite ? !p.website : true));

  const mapped = filtered.map((p) => {
    const cat = p.categories?.[0]?.name || industry;
    const loc = p.location || {};
    const photo = Array.isArray(p.photos) && p.photos[0]
      ? `${p.photos[0].prefix}800x600${p.photos[0].suffix}`
      : "";
    const resolvedCity = loc.locality || loc.region || city || "";
    const resolvedCountry = normalizeCountryFromCode(loc.country, country);
    const address = loc.formatted_address || [loc.address, resolvedCity].filter(Boolean).join(", ");
    const normalizedRating =
      typeof p.rating === "number" ? Number((p.rating > 5 ? p.rating / 2 : p.rating).toFixed(1)) : 4.8;

    return {
      business_name: p.name || "Unnamed Business",
      category: cat,
      city: resolvedCity,
      country: resolvedCountry,
      address,
      phone: p.tel || "",
      email: p.email || "",
      website_status: p.website ? "OUTDATED" : "NO_WEBSITE",
      rating: normalizedRating,
      review_count: p.stats?.total_ratings || 0,
      photo_url: photo,
      google_maps_url: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `${p.name} ${address || resolvedCity}`
      )}`,
      services: (p.categories || []).map((c) => c.name).filter(Boolean).join(" · ") || industry,
      template_variant: inferTemplateVariant(cat),
      preview_approved: false,
      status: "LEAD_DISCOVERED",
    };
  });

  return { scannedCount: results.length, mapped };
}

async function discoverViaGooglePlaces({ industry, city, country, onlyNoWebsite }) {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY?.trim();
  if (!apiKey) {
    const err = new Error(
      "GOOGLE_PLACES_API_KEY is not configured yet. Add it to .env.local or use OpenStreetMap (Free · No Key) / CSV Upload."
    );
    err.needsApiKey = true;
    err.statusCode = 422;
    throw err;
  }

  const locationStr = [city, country !== "All" ? country : ""].filter(Boolean).join(", ");
  const textQuery = `${industry}${locationStr ? ` in ${locationStr}` : ""}`;

  const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": apiKey,
      "X-Goog-FieldMask":
        "places.id,places.displayName,places.formattedAddress,places.nationalPhoneNumber,places.internationalPhoneNumber,places.websiteUri,places.rating,places.userRatingCount,places.primaryTypeDisplayName,places.googleMapsUri,places.editorialSummary,places.types,places.photos",
    },
    body: JSON.stringify({
      textQuery,
      maxResultCount: 20,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    console.error("Google Places API error:", res.status, errText.slice(0, 200));
    throw new Error(`Google Places API request failed (${res.status}).`);
  }

  const data = await res.json();
  const places = Array.isArray(data.places) ? data.places : [];
  const filtered = places.filter((p) => (onlyNoWebsite ? !p.websiteUri : true));

  const mapped = await Promise.all(
    filtered.map(async (p) => {
      const loc = inferCityCountry(p.formattedAddress, city, country);
      const firstPhotoName = Array.isArray(p.photos) && p.photos[0]?.name ? p.photos[0].name : "";
      const photoUrl = await resolveGooglePhotoUrl(firstPhotoName, apiKey);
      const category = p.primaryTypeDisplayName?.text || industry;

      return {
        business_name: p.displayName?.text || "Unnamed Business",
        category,
        city: loc.city,
        country: loc.country,
        address: p.formattedAddress || "",
        phone: p.internationalPhoneNumber || p.nationalPhoneNumber || "",
        email: "",
        website_status: p.websiteUri ? "OUTDATED" : "NO_WEBSITE",
        rating: p.rating || 4.8,
        review_count: p.userRatingCount || 0,
        photo_url: photoUrl,
        google_maps_url: p.googleMapsUri || "",
        services: formatPlaceServices(p, industry),
        template_variant: inferTemplateVariant(category),
        preview_approved: false,
        status: "LEAD_DISCOVERED",
      };
    })
  );

  return { scannedCount: places.length, mapped };
}

export async function POST(request) {
  const auth = await requireAdminMutation(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const ip = getClientIp(request);
  const limit = checkRateLimit("admin-discover", ip, 25, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Discovery rate limit reached. Please wait a moment." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  try {
    const body = await request.json().catch(() => ({}));
    const industry = String(body.industry || "Private Dentists").trim().slice(0, 120);
    const city = String(body.city || "").trim().slice(0, 120);
    const country = String(body.country || "US").trim().slice(0, 80);
    const onlyNoWebsite = body.onlyNoWebsite !== false;
    const provider =
      typeof body.csvText === "string" && body.csvText.trim()
        ? "csv"
        : String(body.provider || "osm").toLowerCase();

    if (provider === "csv") {
      if (Buffer.byteLength(body.csvText, "utf8") > MAX_CSV_BYTES) {
        return NextResponse.json(
          { error: "CSV upload exceeds the 512 KB size limit." },
          { status: 413 }
        );
      }
      const parsed = parseCsvText(body.csvText, { industry, city, country, onlyNoWebsite });
      if (!parsed.length) {
        return NextResponse.json(
          {
            error:
              "No qualifying leads found in CSV (check headers like business_name, city, country, website).",
          },
          { status: 400 }
        );
      }
      const inserted = await insertLeads(parsed);
      const stats = await computeDashboardStats();
      return NextResponse.json({
        source: "csv",
        discoveredCount: parsed.length,
        insertedCount: inserted.length,
        leads: inserted,
        stats,
      });
    }

    let result;
    if (provider === "foursquare") {
      result = await discoverViaFoursquare({ industry, city, country, onlyNoWebsite });
    } else if (provider === "google" || provider === "google-places") {
      result = await discoverViaGooglePlaces({ industry, city, country, onlyNoWebsite });
    } else {
      result = await discoverViaOpenStreetMap({ industry, city, country, onlyNoWebsite });
    }

    const inserted = await insertLeads(result.mapped);
    const stats = await computeDashboardStats();

    return NextResponse.json({
      source: provider,
      scannedCount: result.scannedCount,
      discoveredCount: result.mapped.length,
      insertedCount: inserted.length,
      leads: inserted,
      stats,
    });
  } catch (err) {
    console.error("POST /api/leads/discover failed:", err instanceof Error ? err.message : err);
    return NextResponse.json(
      {
        error: err?.needsApiKey
          ? err.message
          : "Lead discovery failed. Please verify parameters or provider availability.",
        needsApiKey: Boolean(err?.needsApiKey),
      },
      { status: err?.statusCode || 500 }
    );
  }
}
