import { Contact, Location, Photo, Request, Services, Shell } from "./PreviewParts";
import s from "./previews.module.css";

export default function CraftIndustrialTemplate({ lead }) {
  return <Shell style="work" lead={lead}>
    <header className={s.workNav}><span>{lead.category}</span><Contact lead={lead}/></header>
<main><section className={s.workHero}><Photo lead={lead} fallback="/service.webp" placement="workPhoto" motion="liquid" accent="#984020"/><div><p className={s.kicker}><Location lead={lead}/></p><h1>{lead.business_name}</h1></div></section><Services lead={lead} title="Scope of work" numbered accent="#984020"/><Request lead={lead}/></main>
  </Shell>;
}
