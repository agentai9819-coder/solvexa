import fs from "fs/promises";
import os from "os";
import path from "path";
import crypto from "crypto";
import { createClient } from "@supabase/supabase-js";
import { VALID_TEMPLATE_IDS, inferTemplateVariant } from "./templates";

const DATA_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), "solvexa-data")
  : path.join(process.cwd(), "data");
const JSON_PATH = path.join(DATA_DIR, "leads.json");
export const DAILY_SEND_CAP = 25;

export const DEMO_LEAD_IDS = [
  "mercer-dental",
  "kensington-smile",
  "bergmann-munich",
  "lumiere-lyon",
  "barton-creek",
  "mayfair-prostho",
  "beacon-hill",
  "voss-architects",
  "belgravia-implant",
  "clinique-saint-honore",
];

export const DEMO_LEAD_ID_SET = new Set(DEMO_LEAD_IDS);

export function slugify(text) {
  return (
    String(text || "lead")
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 64) || "concept"
  );
}

function normalizeServices(value) {
  if (Array.isArray(value)) {
    return value
      .map((s) => String(s || "").trim())
      .filter(Boolean)
      .join(", ");
  }
  return String(value || "").trim();
}

function getSeedLeads() {
  const now = new Date();
  const twoHoursAgo = new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString();
  const earlier = new Date(now.getTime() - 28 * 60 * 60 * 1000).toISOString();
  return [
    {
      id: "mercer-dental",
      business_name: "Mercer Dental Studio",
      category: "Private Dentists",
      city: "Austin, TX",
      country: "US",
      address: "1408 W 6th St, Suite 210, Austin, TX 78703",
      phone: "+1 (512) 555-0148",
      email: "",
      website_status: "NO_WEBSITE",
      rating: 4.9,
      review_count: 142,
      photo_url: "",
      google_maps_url: "https://maps.google.com/?q=Mercer+Dental+Studio+Austin+TX",
      services: "Dental Implants, Porcelain Veneers, Full-Mouth Reconstruction",
      template_variant: "clinical-trust",
      pitch_subject: "Built a 3D site concept for Mercer Dental Studio",
      pitch_body:
        "Hi Dr. Mercer,\n\nI noticed Mercer Dental Studio has 142 five-star reviews in Austin, TX, yet patients searching on Google Maps currently have no website to explore your practice or book directly.\n\nOur studio at Solvexa built a bespoke interactive website concept tailored to your clinic—complete with instant appointment booking and mobile-first patient trust signals.\n\nYou can inspect the live preview here:\nhttps://solvexa.dpdns.org/preview/mercer-dental\n\nOpen to a 10-minute walkthrough this Thursday?\n\nBest,\nSolvexa Studio",
      preview_slug: "mercer-dental",
      preview_approved: false,
      view_count: 3,
      last_viewed_at: twoHoursAgo,
      status: "PREVIEW_BUILT",
      deal_value: 4800,
      last_contacted_at: null,
      created_at: earlier,
    },
    {
      id: "kensington-smile",
      business_name: "Kensington Smile Clinic",
      category: "Private Dentists",
      city: "London",
      country: "UK",
      address: "82 Gloucester Rd, South Kensington, London SW7 4QT",
      phone: "+44 20 7946 0821",
      email: "",
      website_status: "NO_WEBSITE",
      rating: 4.8,
      review_count: 96,
      photo_url: "",
      google_maps_url: "https://maps.google.com/?q=Kensington+Smile+Clinic+London",
      services: "Cosmetic Dentistry, Invisalign, Smile Makeovers",
      template_variant: "clinical-trust",
      pitch_subject: "Custom web preview for Kensington Smile Clinic",
      pitch_body:
        "Hello Kensington Smile team,\n\nWith 96 glowing patient reviews in London, your clinic already commands strong local trust—but without a dedicated website, high-value cosmetic patients cannot preview your treatments online.\n\nWe crafted a bespoke web experience for your practice at:\nhttps://solvexa.dpdns.org/preview/kensington-smile\n\nWould you like us to walk you through how it converts Maps traffic into booked consultations?\n\nWarm regards,\nSolvexa Studio",
      preview_slug: "kensington-smile",
      preview_approved: true,
      view_count: 2,
      last_viewed_at: earlier,
      status: "CALL_BOOKED",
      deal_value: 6400,
      last_contacted_at: earlier,
      created_at: earlier,
    },
    {
      id: "bergmann-munich",
      business_name: "Zahnarztpraxis Bergmann",
      category: "Private Dentists",
      city: "Munich",
      country: "Germany",
      address: "Maximilianstrasse 34, 80539 Munchen, Germany",
      phone: "+49 89 5550 1920",
      email: "",
      website_status: "OUTDATED",
      rating: 4.7,
      review_count: 214,
      photo_url: "",
      google_maps_url: "https://maps.google.com/?q=Zahnarztpraxis+Bergmann+Munich",
      services: "Implantology, Aesthetic Prophylaxis, Ceramic Restorations",
      template_variant: "clinical-trust",
      pitch_subject: "Modern redesign concept for Zahnarztpraxis Bergmann",
      pitch_body:
        "Guten Tag Dr. Bergmann,\n\nYour Munich practice has 214 patient reviews, but your current site is not mobile-optimized for modern patient bookings.\n\nWe prepared a sleek interactive upgrade preview for your clinic:\nhttps://solvexa.dpdns.org/preview/bergmann-munich\n\nHappy to share a brief walkthrough at your convenience.\n\nBest,\nSolvexa Studio",
      preview_slug: "bergmann-munich",
      preview_approved: true,
      view_count: 2,
      last_viewed_at: twoHoursAgo,
      status: "PITCHED",
      deal_value: 5200,
      last_contacted_at: twoHoursAgo,
      created_at: earlier,
    },
    {
      id: "lumiere-lyon",
      business_name: "Cabinet Dentaire Lumiere",
      category: "Private Dentists",
      city: "Lyon",
      country: "France",
      address: "29 Rue de la Republique, 69002 Lyon, France",
      phone: "+33 4 72 55 01 93",
      email: "",
      website_status: "NO_WEBSITE",
      rating: 4.9,
      review_count: 88,
      photo_url: "",
      google_maps_url: "https://maps.google.com/?q=Cabinet+Dentaire+Lumiere+Lyon",
      services: "Esthetique Dentaire, Facettes, Implantologie",
      template_variant: "clinical-trust",
      pitch_subject: "Apercu sur mesure pour Cabinet Dentaire Lumiere",
      pitch_body:
        "Bonjour,\n\nVotre cabinet a Lyon cumule 88 avis Google exceptionnels, mais ne dispose pas encore de site vitrine pour accueillir vos nouveaux patients.\n\nNous avons concu une maquette interactive dediee a votre clinique :\nhttps://solvexa.dpdns.org/preview/lumiere-lyon\n\nSeriez-vous disponible pour un bref echange cette semaine ?\n\nCordialement,\nSolvexa Studio",
      preview_slug: "lumiere-lyon",
      preview_approved: false,
      status: "PREVIEW_BUILT",
      deal_value: 4600,
      last_contacted_at: null,
      created_at: earlier,
    },
    {
      id: "barton-creek",
      business_name: "Barton Creek Orthodontics",
      category: "Private Dentists",
      city: "Austin, TX",
      country: "US",
      address: "3300 Bee Caves Rd, Suite 420, Austin, TX 78746",
      phone: "+1 (512) 555-0194",
      email: "",
      website_status: "OUTDATED",
      rating: 4.6,
      review_count: 173,
      photo_url: "",
      google_maps_url: "https://maps.google.com/?q=Barton+Creek+Orthodontics+Austin+TX",
      services: "Clear Aligners, Adult Orthodontics, 3D Smile Scanning",
      template_variant: "clinical-trust",
      pitch_subject: "Patient experience concept for Barton Creek Orthodontics",
      pitch_body:
        "Hi Barton Creek team,\n\nFollowing up on your 173 Austin reviews—we noticed your current web presence feels dated on mobile devices.\n\nHere is a bespoke interactive preview we built for your practice:\nhttps://solvexa.dpdns.org/preview/barton-creek\n\nLet us know if you would like to customize the booking flow.\n\nBest,\nSolvexa Studio",
      preview_slug: "barton-creek",
      preview_approved: true,
      status: "REPLIED",
      deal_value: 5800,
      last_contacted_at: earlier,
      created_at: earlier,
    },
    {
      id: "mayfair-prostho",
      business_name: "Mayfair Prosthodontics",
      category: "Private Dentists",
      city: "London",
      country: "UK",
      address: "19 Harley St, Marylebone, London W1G 9QJ",
      phone: "+44 20 7946 0910",
      email: "",
      website_status: "NO_WEBSITE",
      rating: 5.0,
      review_count: 64,
      photo_url: "",
      google_maps_url: "https://maps.google.com/?q=Mayfair+Prosthodontics+London",
      services: "Reconstructive Prosthodontics, Dental Implants, Bite Rehabilitation",
      template_variant: "clinical-trust",
      pitch_subject: "Bespoke site preview for Mayfair Prosthodontics",
      pitch_body:
        "Hello Mayfair Prosthodontics,\n\nHolding a 5.0 rating across 64 reviews in Mayfair is rare—and a bespoke digital flagship ensures your online presence matches your clinical standard.\n\nInspect your custom preview here:\nhttps://solvexa.dpdns.org/preview/mayfair-prostho\n\nOpen to a quick call this week?\n\nBest,\nSolvexa Studio",
      preview_slug: "mayfair-prostho",
      preview_approved: true,
      status: "PITCHED",
      deal_value: 6000,
      last_contacted_at: twoHoursAgo,
      created_at: earlier,
    },
    {
      id: "beacon-hill",
      business_name: "Beacon Hill Aesthetics",
      category: "Aesthetic & Medical Spa",
      city: "Boston, MA",
      country: "US",
      address: "94 Charles St, Beacon Hill, Boston, MA 02114",
      phone: "+1 (617) 555-0132",
      email: "",
      website_status: "NO_WEBSITE",
      rating: 4.9,
      review_count: 118,
      photo_url: "",
      google_maps_url: "https://maps.google.com/?q=Beacon+Hill+Aesthetics+Boston",
      services: "Facial Aesthetics, Laser Rejuvenation, Private Consultations",
      template_variant: "clinical-trust",
      pitch_subject: "",
      pitch_body: "",
      preview_slug: "beacon-hill",
      preview_approved: false,
      status: "LEAD_DISCOVERED",
      deal_value: 4200,
      last_contacted_at: null,
      created_at: earlier,
    },
    {
      id: "voss-architects",
      business_name: "Voss & Partner Architects",
      category: "Custom Home Builder & Architect",
      city: "Berlin",
      country: "Germany",
      address: "Torstrasse 112, 10119 Berlin, Germany",
      phone: "+49 30 5550 8821",
      email: "",
      website_status: "OUTDATED",
      rating: 4.8,
      review_count: 74,
      photo_url: "",
      google_maps_url: "https://maps.google.com/?q=Voss+Partner+Architects+Berlin",
      services: "Bespoke Residential Architecture, Urban Villas, Interior Architecture",
      template_variant: "craft-industrial",
      pitch_subject: "",
      pitch_body: "",
      preview_slug: "voss-architects",
      preview_approved: false,
      status: "LEAD_DISCOVERED",
      deal_value: 5500,
      last_contacted_at: null,
      created_at: earlier,
    },
    {
      id: "belgravia-implant",
      business_name: "Belgravia Implant Studio",
      category: "Private Dentists",
      city: "London",
      country: "UK",
      address: "41 Elizabeth St, Belgravia, London SW1W 9PP",
      phone: "+44 20 7946 0411",
      email: "",
      website_status: "NO_WEBSITE",
      rating: 4.9,
      review_count: 131,
      photo_url: "",
      google_maps_url: "https://maps.google.com/?q=Belgravia+Implant+Studio+London",
      services: "Single & Full-Arch Implants, Digital Smile Design",
      template_variant: "clinical-trust",
      pitch_subject: "Flagship concept for Belgravia Implant Studio",
      pitch_body:
        "Hello Belgravia Implant Studio,\n\nWe crafted a bespoke digital flagship for your London practice:\nhttps://solvexa.dpdns.org/preview/belgravia-implant\n\nBest,\nSolvexa Studio",
      preview_slug: "belgravia-implant",
      preview_approved: true,
      status: "CLOSED_WON",
      deal_value: 9500,
      last_contacted_at: earlier,
      created_at: earlier,
    },
    {
      id: "clinique-saint-honore",
      business_name: "Clinique Saint-Honore",
      category: "Aesthetic & Dental Clinic",
      city: "Paris",
      country: "France",
      address: "218 Rue du Faubourg Saint-Honore, 75008 Paris, France",
      phone: "+33 1 42 55 08 11",
      email: "",
      website_status: "OUTDATED",
      rating: 4.8,
      review_count: 152,
      photo_url: "",
      google_maps_url: "https://maps.google.com/?q=Clinique+Saint+Honore+Paris",
      services: "Soins Esthetiques, Implantologie, Chirurgie Dentaire",
      template_variant: "clinical-trust",
      pitch_subject: "Concept sur mesure — Clinique Saint-Honore",
      pitch_body:
        "Bonjour,\n\nVoici votre apercu interactif :\nhttps://solvexa.dpdns.org/preview/clinique-saint-honore\n\nCordialement,\nSolvexa Studio",
      preview_slug: "clinique-saint-honore",
      preview_approved: true,
      status: "CLOSED_WON",
      deal_value: 9000,
      last_contacted_at: earlier,
      created_at: earlier,
    },
  ];
}

class NoopWebSocket {}

function getSupabase() {
  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return null;
  const options = { auth: { persistSession: false } };
  if (typeof globalThis.WebSocket === "undefined") {
    options.realtime = { transport: NoopWebSocket };
  }
  return createClient(url, key, options);
}

export function getStorageMode() {
  return getSupabase() ? "supabase" : "local-json";
}

function normalizeLeadRecord(lead) {
  const templateVariant = VALID_TEMPLATE_IDS.has(lead.template_variant)
    ? lead.template_variant
    : inferTemplateVariant(lead.category);
  const status = lead.status === "DISCOVERED" ? "LEAD_DISCOVERED" : lead.status || "LEAD_DISCOVERED";
  return {
    ...lead,
    address: lead.address || "",
    photo_url: lead.photo_url || "",
    google_maps_url: lead.google_maps_url || "",
    services: normalizeServices(lead.services),
    template_variant: templateVariant,
    preview_approved: Boolean(lead.preview_approved),
    view_count: Number.isFinite(Number(lead.view_count)) ? parseInt(lead.view_count, 10) : 0,
    last_viewed_at: lead.last_viewed_at || null,
    status,
    is_demo: DEMO_LEAD_ID_SET.has(lead.id),
  };
}

let localWriteQueue = Promise.resolve();

function withLocalWriteLock(task) {
  const run = localWriteQueue.then(task, task);
  localWriteQueue = run.catch(() => {});
  return run;
}

async function readLocalLeads() {
  try {
    const raw = await fs.readFile(JSON_PATH, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(normalizeLeadRecord) : [];
  } catch (err) {
    if (err && err.code === "ENOENT") {
      const seed = getSeedLeads();
      await writeLocalLeads(seed);
      return seed.map(normalizeLeadRecord);
    }
    throw err;
  }
}

async function writeLocalLeads(leads) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(JSON_PATH, JSON.stringify(leads, null, 2), "utf8");
}

export async function listLeads() {
  const supabase = getSupabase();
  if (supabase) {
    const { data, error } = await supabase
      .from("leads")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw new Error(`Supabase listLeads failed: ${error.message}`);
    return (data || []).map(normalizeLeadRecord);
  }
  const leads = await readLocalLeads();
  return [...leads].sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
}

export async function getLeadById(id) {
  if (!id) return null;
  const supabase = getSupabase();
  if (supabase) {
    const { data, error } = await supabase.from("leads").select("*").eq("id", id).maybeSingle();
    if (error) throw new Error(`Supabase getLeadById failed: ${error.message}`);
    return data ? normalizeLeadRecord(data) : null;
  }
  const leads = await readLocalLeads();
  const found = leads.find((l) => l.id === id);
  return found ? normalizeLeadRecord(found) : null;
}

export async function getLeadBySlug(slug) {
  if (!slug) return null;
  const supabase = getSupabase();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("leads")
        .select("*")
        .eq("preview_slug", slug)
        .maybeSingle();
      if (!error) {
        return data ? normalizeLeadRecord(data) : null;
      }
      console.error("[LEADS] Supabase getLeadBySlug failed; falling back to local store:", error.message);
    } catch (err) {
      console.error("[LEADS] Supabase getLeadBySlug exception; falling back to local store:", err instanceof Error ? err.message : err);
    }
  }
  const leads = await readLocalLeads();
  const found = leads.find((l) => l.preview_slug === slug || l.id === slug);
  return found ? normalizeLeadRecord(found) : null;
}

export async function insertLeads(newLeads) {
  if (!newLeads.length) return [];
  const supabase = getSupabase();
  const existing = await listLeads();
  const existingKeys = new Set(
    existing.map((l) => `${l.business_name.toLowerCase().trim()}|${l.city.toLowerCase().trim()}`)
  );
  const existingSlugs = new Set(existing.map((l) => l.preview_slug).filter(Boolean));

  const toInsert = [];
  for (const raw of newLeads) {
    const dedupKey = `${String(raw.business_name || "").toLowerCase().trim()}|${String(raw.city || "").toLowerCase().trim()}`;
    if (!raw.business_name || existingKeys.has(dedupKey)) continue;
    existingKeys.add(dedupKey);

    const baseSlug = slugify(`${raw.business_name}-${raw.city || ""}`);
    let uniqueSlug = baseSlug;
    let counter = 2;
    while (existingSlugs.has(uniqueSlug)) {
      uniqueSlug = `${baseSlug}-${counter++}`;
    }
    existingSlugs.add(uniqueSlug);

    const category = String(raw.category || "Local Business").trim();
    const templateVariant = VALID_TEMPLATE_IDS.has(raw.template_variant)
      ? raw.template_variant
      : inferTemplateVariant(category);

    const id = raw.id || `${uniqueSlug}-${crypto.randomBytes(3).toString("hex")}`;
    toInsert.push({
      id,
      business_name: String(raw.business_name).trim(),
      category,
      city: String(raw.city || "").trim(),
      country: String(raw.country || "US").trim(),
      address: String(raw.address || "").trim(),
      phone: String(raw.phone || "").trim(),
      email: String(raw.email || "").trim(),
      website_status: raw.website_status === "OUTDATED" ? "OUTDATED" : "NO_WEBSITE",
      rating: Number.isFinite(Number(raw.rating)) ? Number(raw.rating) : 4.8,
      review_count: Number.isFinite(Number(raw.review_count)) ? parseInt(raw.review_count, 10) : 0,
      photo_url: String(raw.photo_url || "").trim(),
      google_maps_url: String(raw.google_maps_url || "").trim(),
      services: normalizeServices(raw.services),
      template_variant: templateVariant,
      pitch_subject: String(raw.pitch_subject || ""),
      pitch_body: String(raw.pitch_body || ""),
      preview_slug: raw.preview_slug || uniqueSlug,
      preview_approved: Boolean(raw.preview_approved),
      view_count: Number.isFinite(Number(raw.view_count)) ? parseInt(raw.view_count, 10) : 0,
      last_viewed_at: raw.last_viewed_at || null,
      status: raw.status || "LEAD_DISCOVERED",
      deal_value: Number.isFinite(Number(raw.deal_value)) ? parseInt(raw.deal_value, 10) : 4800,
      last_contacted_at: raw.last_contacted_at || null,
      created_at: raw.created_at || new Date().toISOString(),
    });
  }

  if (!toInsert.length) return [];

  if (supabase) {
    const { data, error } = await supabase.from("leads").insert(toInsert).select();
    if (error) throw new Error(`Supabase insertLeads failed: ${error.message}`);
    return (data || toInsert).map(normalizeLeadRecord);
  }

  return withLocalWriteLock(async () => {
    const current = await readLocalLeads();
    const currentKeys = new Set(
      current.map((l) => `${l.business_name.toLowerCase().trim()}|${l.city.toLowerCase().trim()}`)
    );
    const fresh = toInsert.filter(
      (item) =>
        !currentKeys.has(
          `${item.business_name.toLowerCase().trim()}|${item.city.toLowerCase().trim()}`
        )
    );
    if (!fresh.length) return [];
    const all = [...fresh, ...current.map(({ is_demo, ...rest }) => rest)];
    await writeLocalLeads(all);
    return fresh.map(normalizeLeadRecord);
  });
}

export async function updateLead(id, patch) {
  const allowed = [
    "business_name",
    "category",
    "city",
    "country",
    "address",
    "phone",
    "email",
    "website_status",
    "rating",
    "review_count",
    "photo_url",
    "google_maps_url",
    "services",
    "template_variant",
    "pitch_subject",
    "pitch_body",
    "preview_slug",
    "preview_approved",
    "status",
    "deal_value",
    "last_contacted_at",
  ];
  const cleanPatch = {};
  for (const key of allowed) {
    if (Object.prototype.hasOwnProperty.call(patch, key)) {
      if (key === "services") {
        cleanPatch[key] = normalizeServices(patch[key]);
      } else if (key === "preview_approved") {
        cleanPatch[key] = Boolean(patch[key]);
      } else if (key === "template_variant") {
        if (VALID_TEMPLATE_IDS.has(patch[key])) {
          cleanPatch[key] = patch[key];
        }
      } else {
        cleanPatch[key] = patch[key];
      }
    }
  }

  const supabase = getSupabase();
  if (supabase) {
    const { data, error } = await supabase
      .from("leads")
      .update(cleanPatch)
      .eq("id", id)
      .select()
      .maybeSingle();
    if (error) throw new Error(`Supabase updateLead failed: ${error.message}`);
    return data ? normalizeLeadRecord(data) : null;
  }

  return withLocalWriteLock(async () => {
    const leads = await readLocalLeads();
    const idx = leads.findIndex((l) => l.id === id);
    if (idx === -1) return null;
    const updated = normalizeLeadRecord({ ...leads[idx], ...cleanPatch });
    leads[idx] = updated;
    await writeLocalLeads(leads.map(({ is_demo, ...rest }) => rest));
    return updated;
  });
}

export async function deleteDemoLeads() {
  const supabase = getSupabase();
  if (supabase) {
    const { data, error } = await supabase
      .from("leads")
      .delete()
      .in("id", DEMO_LEAD_IDS)
      .select("id");
    if (error) throw new Error(`Supabase deleteDemoLeads failed: ${error.message}`);
    return Array.isArray(data) ? data.length : 0;
  }

  return withLocalWriteLock(async () => {
    const leads = await readLocalLeads();
    const kept = leads.filter((l) => !DEMO_LEAD_ID_SET.has(l.id));
    const deletedCount = leads.length - kept.length;
    await writeLocalLeads(kept.map(({ is_demo, ...rest }) => rest));
    return deletedCount;
  });
}

export async function incrementLeadView(slug) {
  if (!slug) return null;
  const now = new Date().toISOString();
  const supabase = getSupabase();
  if (supabase) {
    const existing = await getLeadBySlug(slug);
    if (!existing) return null;
    const nextCount = (existing.view_count || 0) + 1;
    const { data, error } = await supabase
      .from("leads")
      .update({ view_count: nextCount, last_viewed_at: now })
      .eq("id", existing.id)
      .select()
      .maybeSingle();
    if (error) throw new Error(`Supabase incrementLeadView failed: ${error.message}`);
    return data ? normalizeLeadRecord(data) : null;
  }

  return withLocalWriteLock(async () => {
    const leads = await readLocalLeads();
    const idx = leads.findIndex((l) => l.preview_slug === slug || l.id === slug);
    if (idx === -1) return null;
    const nextCount = (leads[idx].view_count || 0) + 1;
    leads[idx] = normalizeLeadRecord({
      ...leads[idx],
      view_count: nextCount,
      last_viewed_at: now,
    });
    await writeLocalLeads(leads.map(({ is_demo, ...rest }) => rest));
    return leads[idx];
  });
}

export async function ensureUniqueSlug(desiredSlug, excludeLeadId) {
  const base = slugify(desiredSlug);
  const leads = await listLeads();
  const used = new Set(
    leads.filter((l) => l.id !== excludeLeadId).map((l) => l.preview_slug).filter(Boolean)
  );
  let candidate = base;
  let i = 2;
  while (used.has(candidate)) {
    candidate = `${base}-${i++}`;
  }
  return candidate;
}

export async function countSentToday() {
  const startOfDay = new Date();
  startOfDay.setUTCHours(0, 0, 0, 0);
  const leads = await listLeads();
  return leads.filter((l) => {
    if (!l.last_contacted_at) return false;
    return new Date(l.last_contacted_at) >= startOfDay;
  }).length;
}

export async function computeDashboardStats() {
  const leads = await listLeads();
  const sentToday = await countSentToday();
  const noWebsiteCount = leads.filter((l) => l.website_status === "NO_WEBSITE").length;
  const repliedOrBooked = leads.filter((l) =>
    ["REPLIED", "CALL_BOOKED", "CLOSED_WON"].includes(l.status)
  ).length;
  const bookedCount = leads.filter((l) => l.status === "CALL_BOOKED").length;
  const pitchedCount = leads.filter((l) =>
    ["PITCHED", "REPLIED", "CALL_BOOKED", "CLOSED_WON"].includes(l.status)
  ).length;
  return {
    totalLeads: leads.length,
    noWebsiteCount,
    matchRate: leads.length ? ((noWebsiteCount / leads.length) * 100).toFixed(1) : "0.0",
    sentToday,
    dailyCap: DAILY_SEND_CAP,
    repliedCount: repliedOrBooked,
    bookedCount,
    replyRate: pitchedCount ? ((repliedOrBooked / pitchedCount) * 100).toFixed(1) : "0.0",
    demoCount: leads.filter((l) => DEMO_LEAD_ID_SET.has(l.id)).length,
    storageMode: getStorageMode(),
  };
}
