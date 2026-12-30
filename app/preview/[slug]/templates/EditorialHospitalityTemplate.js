import { Contact, Location, Photo, Request, Services, Shell } from "./PreviewParts";
import s from "./previews.module.css";

export default function EditorialHospitalityTemplate({ lead }) {
  return <Shell style="editor" lead={lead}>
    <header className={s.editorNav}><Location lead={lead}/><span>{lead.category}</span></header>
<main><section className={s.editorHero}><h1>{lead.business_name}</h1><div className={s.visit}><Contact lead={lead}/>{lead.services && <a href="#services">Explore the offering</a>}</div><Photo lead={lead} fallback="/service.webp" placement="editorPhoto" motion="liquid" accent="#692f3b"/></section><Services lead={lead} title="On offer" accent="#692f3b"/><Request lead={lead}/></main>
  </Shell>;
}
