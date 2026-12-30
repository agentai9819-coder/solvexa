"use client";

import { useState } from "react";
import { parseServices, useLeadClaim } from "./useLeadClaim";
import {
  DotMatrixReveal,
  LiquidDistortion,
  RiftTransition,
  WideAngleZoom,
} from "../../../components/signature-motion";
import styles from "./previews.module.css";

export function Shell({ style, lead, children }) {
  return <div className={`${styles.shell} ${styles[style]}`}>
    {children}
    <footer className={styles.footer}><span>{lead.business_name}</span><a href="#request">Request this website</a></footer>
  </div>;
}

export function Photo({ lead, fallback, placement, motion = "none", accent = "#d4af37" }) {
  const [failed, setFailed] = useState(false);
  const source = !failed && lead.photo_url ? lead.photo_url : fallback;
  if (!source) return null;
  const alt = !failed && lead.photo_url ? lead.business_name : "";
  return <figure className={styles[placement]}>
    {motion === "dot" ? (
      <DotMatrixReveal src={source} alt={alt} accent={accent} style={{ width: "100%", height: "100%" }} />
    ) : motion === "liquid" ? (
      <LiquidDistortion src={source} alt={alt} style={{ width: "100%", height: "100%" }} />
    ) : (
      <img src={source} alt={alt} onError={() => setFailed(true)} />
    )}
    {(failed || !lead.photo_url) && <figcaption>Illustrative photography</figcaption>}
  </figure>;
}

export function Location({ lead }) {
  return <>{[lead.city, lead.country].filter(Boolean).join(", ")}</>;
}

export function Contact({ lead }) {
  const phone = String(lead.phone || "").replace(/[^\d+]/g, "");
  return <div className={styles.contact}>
    {lead.address && <span>{lead.address}</span>}
    {phone && <a href={`tel:${phone}`}>{lead.phone}</a>}
  </div>;
}

export function Services({ lead, title = "Services", numbered = false, accent = "#d4af37" }) {
  const services = parseServices(lead.services);
  if (!services.length) return null;
  return <>
    <RiftTransition accent={accent} />
    <WideAngleZoom>
      <section className={styles.services} id="services">
        <h2>{title}</h2>
        <ul>{services.map((service, index) => <li key={`${service}-${index}`}>
          {numbered && <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>}
          {service}
        </li>)}</ul>
      </section>
    </WideAngleZoom>
  </>;
}

export function Request({ lead }) {
  const claim = useLeadClaim(lead, "Signature Launch");
  return <section id="request" className={styles.request}>
    <div><p className={styles.kicker}>Website preview by Solvexa</p>
      <h2>Make this site yours.</h2>
      <p>Own {lead.business_name}? Tell us which website package you’re interested in.</p>
    </div>
    <form onSubmit={claim.submitClaim}>
      <label>Your name<input required maxLength={120} autoComplete="name" value={claim.name} onChange={e => claim.setName(e.target.value)} /></label>
      <label>Business email<input required type="email" maxLength={150} autoComplete="email" value={claim.email} onChange={e => claim.setEmail(e.target.value)} /></label>
      <label>Package<select value={claim.selectedPlan} onChange={e => claim.setSelectedPlan(e.target.value)}>
        <option value="Signature Launch">Signature Launch · $490</option>
        <option value="Flagship Authority">Flagship Authority · $890</option>
      </select></label>
      <button disabled={claim.status.stage === "sending"}>{claim.status.stage === "sending" ? "Sending…" : "Request a build"}</button>
      <p role="status">{claim.status.message}</p>
    </form>
  </section>;
}

