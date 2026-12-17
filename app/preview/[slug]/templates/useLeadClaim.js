"use client";

import { useState } from "react";

export function parseServices(servicesStr, fallbacks = []) {
  const items = String(servicesStr || "")
    .split(/[,·]/)
    .map((s) => s.trim())
    .filter(Boolean);
  return items.length ? items : fallbacks;
}

export function useLeadClaim(lead, initialPlan = "Flagship Authority") {
  const [selectedPlan, setSelectedPlan] = useState(initialPlan);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState({ stage: "idle", message: "" });

  async function submitClaim(e) {
    e.preventDefault();
    if (status.stage === "sending") return;
    setStatus({ stage: "sending", message: "" });

    const locationText = [lead.city, lead.country, lead.category]
      .filter(Boolean)
      .join(" · ")
      .slice(0, 170);

    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          business: String(lead.business_name).slice(0, 150),
          name: name.trim(),
          email: email.trim(),
          location: locationText || "Local Business",
          plan: selectedPlan,
          website: "",
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setStatus({
          stage: "error",
          message:
            data.error || "Unable to submit request. Please email hello@solvexa.dpdns.org.",
        });
        return;
      }
      setStatus({
        stage: "success",
        message:
          "Your request is confirmed. Our studio team will follow up within 24 hours.",
      });
    } catch {
      setStatus({
        stage: "error",
        message: "Connection issue. You can also reach us at hello@solvexa.dpdns.org.",
      });
    }
  }

  return {
    selectedPlan,
    setSelectedPlan,
    name,
    setName,
    email,
    setEmail,
    status,
    submitClaim,
  };
}
