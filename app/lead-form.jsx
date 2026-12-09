"use client";

import { useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { CircleCheck } from "lucide-react";

const concierge = "hello@solvexa.dpdns.org";
const labels = {
  business: "Business Name",
  name: "Your Name",
  email: "Work Email",
  location: "City & Industry",
};

export default function LeadForm({ plan }) {
  const inFlight = useRef(false);
  const [state, setState] = useState({ stage: "idle" });
  const reduced = useReducedMotion();

  async function submit(event) {
    event.preventDefault();
    if (inFlight.current) return;
    const form = event.currentTarget;
    const details = Object.fromEntries(new FormData(form));
    details.plan = plan;
    const body = Object.keys(labels).map(key => labels[key] + ": " + details[key].trim());
    if (plan) body.push("Selected package: " + plan);
    const draft = "mailto:" + concierge + "?subject=" + encodeURIComponent("Solvexa homepage concept request") + "&body=" + encodeURIComponent(body.join("\n"));
    inFlight.current = true;
    setState({ stage: "sending" });
    try {
      const response = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(details),
        signal: AbortSignal.timeout(12000),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) {
        setState({ stage: "error", message: result.error || "We couldn’t confirm your request.", draft });
        return;
      }
      form.reset();
      setState({ stage: "success" });
    } catch {
      setState({ stage: "error", message: "We couldn’t confirm your request. Please retry or email the concierge directly.", draft });
    } finally {
      inFlight.current = false;
    }
  }

  return <form className="glass intake" onSubmit={submit} aria-busy={state.stage === "sending"}>
    <h3>Tell us about your business</h3>
    {plan && <p className="eyebrow">{plan} selected</p>}
    <label>Business Name<input name="business" autoComplete="organization" required maxLength={150}/></label>
    <label>Your Name<input name="name" autoComplete="name" required maxLength={120}/></label>
    <label>Work Email<input name="email" type="email" autoComplete="email" required maxLength={200}/></label>
    <label>City &amp; Industry<input name="location" placeholder="e.g. Austin, private dentistry" required maxLength={170}/></label>
    <div hidden aria-hidden="true"><label>Leave empty<input name="website" tabIndex={-1} autoComplete="off"/></label></div>
    <button className="button gold" type="submit" disabled={state.stage === "sending"}>
      {state.stage === "sending" ? "Sending your request…" : "Generate My Free Concept"}
    </button>
    <p className="form-note">We’ll use these details to follow up on your concept request.</p>
    <div aria-live="polite">
      {state.stage === "success" && <motion.div className="confirmation" initial={reduced ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        <CircleCheck size={22} aria-hidden="true"/>
        <div><strong>Your concept request is in.</strong><p>Our concierge will follow up at your work email.</p></div>
      </motion.div>}
      {state.stage === "error" && <div className="form-error"><p>{state.message}</p><a href={state.draft}>Open a prefilled email</a></div>}
    </div>
  </form>;
}
