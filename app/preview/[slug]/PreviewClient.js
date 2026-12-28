"use client";

import { useEffect, useRef } from "react";
import { VALID_TEMPLATE_IDS, inferTemplateVariant } from "../../../lib/templates";
import ClinicalTrustTemplate from "./templates/ClinicalTrustTemplate";
import CraftIndustrialTemplate from "./templates/CraftIndustrialTemplate";
import EditorialHospitalityTemplate from "./templates/EditorialHospitalityTemplate";
import KineticDossierTemplate from "./templates/KineticDossierTemplate";
import ObsidianFlagshipTemplate from "./templates/ObsidianFlagshipTemplate";
import SpatialAtelierTemplate from "./templates/SpatialAtelierTemplate";

export default function PreviewClient({ lead }) {
  const trackedRef = useRef(false);

  useEffect(() => {
    if (trackedRef.current) return;
    trackedRef.current = true;
    const slug = lead?.preview_slug || lead?.id;
    if (!slug) return;

    fetch(`/api/preview/${encodeURIComponent(slug)}/view`, {
      method: "POST",
      keepalive: true,
    }).catch(() => {});
  }, [lead?.preview_slug, lead?.id]);

  const variant = VALID_TEMPLATE_IDS.has(lead.template_variant)
    ? lead.template_variant
    : inferTemplateVariant(lead.category);

  switch (variant) {
    case "clinical-trust":
      return <ClinicalTrustTemplate lead={lead} />;
    case "craft-industrial":
      return <CraftIndustrialTemplate lead={lead} />;
    case "editorial-hospitality":
      return <EditorialHospitalityTemplate lead={lead} />;
    case "spatial-atelier":
      return <SpatialAtelierTemplate lead={lead} />;
    case "kinetic-dossier":
      return <KineticDossierTemplate lead={lead} />;
    case "obsidian-flagship":
    default:
      return <ObsidianFlagshipTemplate lead={lead} />;
  }
}
