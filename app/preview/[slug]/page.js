import { notFound } from "next/navigation";
import { isAuthenticated } from "../../../lib/auth";
import { getLeadBySlug } from "../../../lib/leads-store";
import { toPublicPreviewLead } from "../../../lib/security";
import PreviewClient from "./PreviewClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const [lead, isAdmin] = await Promise.all([getLeadBySlug(slug), isAuthenticated()]);
  if (!lead || (!lead.preview_approved && !isAdmin)) {
    return {
      title: "Preview Not Found — Solvexa",
      robots: { index: false, follow: false },
    };
  }
  return {
    title: `${lead.business_name} — Bespoke 3D Concept | Solvexa`,
    description: `Private interactive website concept tailored for ${lead.business_name} in ${lead.city || lead.country}.`,
    robots: { index: false, follow: false },
  };
}

export default async function PreviewPage({ params }) {
  const { slug } = await params;
  const [lead, isAdmin] = await Promise.all([getLeadBySlug(slug), isAuthenticated()]);
  if (!lead || (!lead.preview_approved && !isAdmin)) {
    notFound();
  }
  return <PreviewClient lead={toPublicPreviewLead(lead)} />;
}
