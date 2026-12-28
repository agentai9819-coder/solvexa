export const TEMPLATE_OPTIONS = [
  {
    id: "clinical-trust",
    label: "Clinical Trust",
    subtitle: "Dentists, Clinics, MedSpas",
  },
  {
    id: "craft-industrial",
    label: "Craft Industrial",
    subtitle: "Roofers, Builders, Architects, Trades",
  },
  {
    id: "editorial-hospitality",
    label: "Editorial Hospitality",
    subtitle: "Restaurants, Cafes, Boutiques",
  },
  {
    id: "obsidian-flagship",
    label: "Obsidian Flagship",
    subtitle: "Law Firms, Advisors, Luxury Studios",
  },
  {
    id: "spatial-atelier",
    label: "Spatial Atelier",
    subtitle: "Architecture, Interiors, Luxury Real Estate",
  },
  {
    id: "kinetic-dossier",
    label: "Kinetic Dossier",
    subtitle: "Creative Agencies, Design & Brand Studios",
  },
];

export const VALID_TEMPLATE_IDS = new Set(TEMPLATE_OPTIONS.map((t) => t.id));

export function inferTemplateVariant(category) {
  const c = String(category || "").toLowerCase();

  if (
    /dent|orthodont|prosthodont|implant|clinic|medspa|med spa|aesthet|medical|health|doctor|physio|chiro|optom|dermat|vet|therapy|wellness/.test(
      c
    )
  ) {
    return "clinical-trust";
  }

  if (/interior|real estate|property|estate|gallery|atelier/.test(c)) {
    return "spatial-atelier";
  }

  if (/creative|agency|branding|photography|fashion|music|media|production/.test(c)) {
    return "kinetic-dossier";
  }

  if (
    /roof|build|architect|construct|remodel|contractor|plumb|hvac|electric|landscap|solar|mason|carpenter|flooring|painting|home service|engineering/.test(
      c
    )
  ) {
    return "craft-industrial";
  }

  if (
    /restaurant|cafe|coffee|bakery|bistro|bar|hotel|hospitality|boutique|salon|spa|retail|florist|cater|dining|wine|pastry/.test(
      c
    )
  ) {
    return "editorial-hospitality";
  }

  return "obsidian-flagship";
}
