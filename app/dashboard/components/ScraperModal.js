"use client";

import { useState } from "react";
import { Radar, Upload, X } from "lucide-react";

const SAMPLE_CSV = `business_name,category,city,country,address,phone,email,website,rating,review_count,services
Highland Aesthetic Dentistry,Private Dentists,"Dallas, TX",US,"4514 Travis St Suite 200, Dallas, TX 75205",+1 214-555-0182,hello@highlanddental-example.com,,4.9,164,"Dental Implants, Porcelain Veneers, Cosmetic Dentistry"
Atelier Architecture Nord,Custom Home Builder & Architect,Hamburg,Germany,"Elbchaussee 128, 22763 Hamburg, Germany",+49 40 5550 2210,kontakt@atelier-nord-example.de,,4.8,92,"Custom Waterfront Homes, Interior Architecture"
Chelsea Implant & Smile,Private Dentists,London,UK,"114 King's Rd, Chelsea, London SW3 4TX",+44 20 7946 0334,reception@chelseasmile-example.co.uk,,4.9,128,"Full-Arch Implants, Invisalign, Smile Design"
Clinique Esthetique Vendome,Aesthetic & Dental Clinic,Paris,France,"16 Place Vendome, 75001 Paris, France",+33 1 42 55 09 44,contact@vendome-example.fr,,4.7,77,"Esthetique Dentaire, Facettes Ceramiques"`;

const PROVIDERS = [
  { id: "osm", label: "OpenStreetMap", badge: "Free · No Key" },
  { id: "foursquare", label: "Foursquare", badge: "Free Key" },
  { id: "google", label: "Google Places", badge: "Billing Key" },
  { id: "csv", label: "CSV Upload", badge: "Local File" },
];

export default function ScraperModal({
  open,
  onClose,
  initialFilters,
  onDiscovered,
}) {
  const [mode, setMode] = useState("osm");
  const [industry, setIndustry] = useState(initialFilters?.industry || "Private Dentists");
  const [city, setCity] = useState(initialFilters?.city || "Austin, TX");
  const [country, setCountry] = useState(
    initialFilters?.country && initialFilters.country !== "All" ? initialFilters.country : "US"
  );
  const [onlyNoWebsite, setOnlyNoWebsite] = useState(true);
  const [csvText, setCsvText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [needsApiKey, setNeedsApiKey] = useState(false);

  if (!open) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setNeedsApiKey(false);

    try {
      const payload =
        mode === "csv"
          ? { provider: "csv", csvText, industry, city, country, onlyNoWebsite }
          : { provider: mode, industry, city, country, onlyNoWebsite };

      const res = await fetch("/api/leads/discover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setNeedsApiKey(Boolean(data.needsApiKey));
        setError(data.error || "Discovery request failed.");
        return;
      }

      onDiscovered(data);
      onClose();
    } catch {
      setError("Network error while running discovery.");
    } finally {
      setLoading(false);
    }
  }

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setCsvText(String(reader.result || ""));
      setError("");
    };
    reader.readAsText(file);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-gutter-lg bg-obsidian/80 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="scraper-modal-title"
    >
      <div className="w-full max-w-2xl rounded-lg bg-surface-container border border-outline-variant p-gutter-xl flex flex-col gap-gutter-lg shadow-2xl">
        <header className="flex items-start justify-between gap-gutter-md border-b border-outline-variant pb-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-primary uppercase tracking-wider">
              Lead Discovery Engine
            </span>
            <h2 id="scraper-modal-title" className="font-headline text-headline-md text-on-surface">
              Run Prospect Scraper
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close scraper modal"
            className="inline-flex items-center justify-center w-8 h-8 rounded bg-surface-container-high border border-outline-variant text-on-surface-variant hover:text-on-surface hover:bg-surface-bright transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </header>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-xs bg-surface-container-low p-gutter-xs rounded-md border border-outline-variant">
          {PROVIDERS.map((p) => {
            const active = mode === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setMode(p.id);
                  setError("");
                  setNeedsApiKey(false);
                }}
                className={`px-gutter-sm py-gutter-xs rounded flex flex-col items-center text-center transition-colors ${
                  active
                    ? "bg-surface-container-high text-primary"
                    : "text-on-surface-variant hover:text-on-surface"
                }`}
              >
                <span className="font-label text-label-md">{p.label}</span>
                <span className="font-mono text-[10px] opacity-80">{p.badge}</span>
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          {mode !== "csv" ? (
            <>
              {mode === "osm" && (
                <p className="font-body text-body-sm text-on-surface-variant bg-surface-container-low px-gutter-md py-gutter-sm rounded border border-outline-variant">
                  Queries OpenStreetMap (Nominatim + Overpass API) for local businesses with no website tag—100% free, no API key or billing card required.
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface-variant">
                    Industry / Niche
                  </span>
                  <input
                    type="text"
                    required
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    placeholder="e.g. Private Dentists, Roofers, Bistro"
                    className="w-full px-gutter-md py-gutter-sm rounded bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder-outline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface-variant">City</span>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Austin, TX"
                    className="w-full px-gutter-md py-gutter-sm rounded bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder-outline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md items-end">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface-variant">Country</span>
                  <select
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full px-gutter-md py-gutter-sm rounded bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  >
                    <option value="US">US</option>
                    <option value="UK">UK</option>
                    <option value="Germany">Germany</option>
                    <option value="France">France</option>
                  </select>
                </label>

                <button
                  type="button"
                  role="switch"
                  aria-checked={onlyNoWebsite}
                  onClick={() => setOnlyNoWebsite((v) => !v)}
                  className="h-10 flex items-center justify-between gap-gutter-sm px-gutter-md rounded bg-surface-container-lowest border border-outline-variant hover:border-outline"
                >
                  <span className="font-label text-label-sm text-on-surface">
                    Only Businesses Without Website
                  </span>
                  <span
                    className={`relative inline-flex shrink-0 w-9 h-5 rounded-full transition-colors ${
                      onlyNoWebsite ? "bg-primary" : "bg-surface-container-highest"
                    }`}
                  >
                    <span
                      className={`inline-block w-4 h-4 rounded-full transform translate-y-0.5 transition-transform ${
                        onlyNoWebsite
                          ? "bg-on-primary translate-x-4"
                          : "bg-on-surface-variant translate-x-0.5"
                      }`}
                    />
                  </span>
                </button>
              </div>
            </>
          ) : (
            <div className="flex flex-col gap-gutter-md">
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                <label className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-xs rounded bg-surface-container-high border border-outline-variant text-on-surface hover:border-primary cursor-pointer font-label text-label-md">
                  <Upload className="w-4 h-4" aria-hidden="true" />
                  <span>Choose .csv file</span>
                  <input type="file" accept=".csv,text/csv" onChange={handleFileChange} className="hidden" />
                </label>

                <button
                  type="button"
                  onClick={() => setCsvText(SAMPLE_CSV)}
                  className="px-gutter-md py-gutter-xs rounded bg-surface-container-low border border-outline-variant text-primary hover:border-primary font-label text-label-sm"
                >
                  Load Sample CSV (4 EU/US Leads)
                </button>
              </div>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface-variant">
                  CSV Data (business_name, category, city, country, address, phone, email, website, rating, review_count, services)
                </span>
                <textarea
                  rows={6}
                  required
                  value={csvText}
                  onChange={(e) => setCsvText(e.target.value)}
                  placeholder="Paste CSV rows or upload a file..."
                  className="w-full px-gutter-md py-gutter-sm rounded bg-surface-container-lowest border border-outline-variant font-mono text-mono-sm text-on-surface placeholder-outline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </label>

              <button
                type="button"
                role="switch"
                aria-checked={onlyNoWebsite}
                onClick={() => setOnlyNoWebsite((v) => !v)}
                className="h-10 flex items-center justify-between gap-gutter-sm px-gutter-md rounded bg-surface-container-lowest border border-outline-variant hover:border-outline"
              >
                <span className="font-label text-label-sm text-on-surface">
                  Filter Out Businesses That Already Have a Website
                </span>
                <span
                  className={`relative inline-flex shrink-0 w-9 h-5 rounded-full transition-colors ${
                    onlyNoWebsite ? "bg-primary" : "bg-surface-container-highest"
                  }`}
                >
                  <span
                    className={`inline-block w-4 h-4 rounded-full transform translate-y-0.5 transition-transform ${
                      onlyNoWebsite
                        ? "bg-on-primary translate-x-4"
                        : "bg-on-surface-variant translate-x-0.5"
                    }`}
                  />
                </span>
              </button>
            </div>
          )}

          {error && (
            <div className="p-gutter-md rounded bg-error-container/60 border border-error/40 text-on-error-container text-body-sm flex flex-col gap-gutter-xs">
              <span>{error}</span>
              {needsApiKey && mode !== "osm" && mode !== "csv" && (
                <div className="flex flex-wrap gap-gutter-md pt-gutter-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setMode("osm");
                      setError("");
                    }}
                    className="underline text-primary font-label text-label-sm"
                  >
                    Use Free OpenStreetMap Scraper →
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode("csv");
                      setError("");
                    }}
                    className="underline text-primary font-label text-label-sm"
                  >
                    Switch to CSV Upload →
                  </button>
                </div>
              )}
            </div>
          )}

          <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
            <button
              type="button"
              onClick={onClose}
              className="px-gutter-lg py-gutter-sm rounded bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-md hover:border-primary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg hover:bg-on-primary-container disabled:opacity-60"
            >
              {mode === "csv" ? (
                <Upload className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Radar className="w-4 h-4" aria-hidden="true" />
              )}
              <span>
                {loading
                  ? "Scanning..."
                  : mode === "csv"
                  ? "Import Qualifying Leads"
                  : "Discover Leads"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
