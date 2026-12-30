import { Contact, Location, Photo, Request, Services, Shell } from "./PreviewParts";
import s from "./previews.module.css";

export default function ClinicalTrustTemplate({ lead }) {
  return <Shell style="clinic" lead={lead}>
    <header className={s.clinicNav}><strong>{lead.business_name}</strong><Contact lead={lead}/></header>
<main><section className={s.clinicHero}><div><p className={s.kicker}><Location lead={lead}/></p><h1>{lead.business_name}</h1><p>{lead.category}</p>{lead.services && <a href="#services">Explore services ↓</a>}</div><Photo lead={lead} fallback="/clinic.webp" placement="clinicPhoto" motion="dot" accent="#255c51"/></section><Services lead={lead} title="Care and services" accent="#255c51"/><Request lead={lead}/></main>
  </Shell>;
}
