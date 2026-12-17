"use client";

import { useEffect, useState } from "react";
import {
  Copy,
  ExternalLink,
  LayoutTemplate,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { TEMPLATE_OPTIONS, inferTemplateVariant } from "../../../lib/templates";

export default function PitchDrawer({
  lead,
  onClose,
  onGeneratePitch,
  onSaveEdits,
  onTogglePreviewApproved,
  onTemplateChange,
  onSendEmail,
  onCopyLink,
  busyAction,
  feedback,
}) {
  const [email, setEmail] = useState(lead?.email || "");
  const [subject, setSubject] = useState(lead?.pitch_subject || "");
  const [body, setBody] = useState(lead?.pitch_body || "");

  useEffect(() => {
    setEmail(lead?.email || "");
    setSubject(lead?.pitch_subject || "");
    setBody(lead?.pitch_body || "");
  }, [lead?.id, lead?.email, lead?.pitch_subject, lead?.pitch_body]);

  if (!lead) {
    return (
      <aside
        id="pitch-drawer"
        aria-label="AI Cold Email Pitch Drawer"
        className="xl:col-span-4 rounded-lg bg-surface-container/90 backdrop-blur-md border border-outline-variant p-gutter-xl flex flex-col gap-gutter-md text-on-surface-variant"
      >
        <span className="font-label text-label-sm text-primary uppercase tracking-wider">
          AI Pitch Studio
        </span>
        <p className="font-body text-body-md">
          Select any lead row from the table to inspect its personalized 3D preview link, verify the concept, and send an outreach email.
        </p>
      </aside>
    );
  }

  const previewPath = `/preview/${lead.preview_slug || lead.id}`;
  const displayUrl = `solvexa.dpdns.org${previewPath}`;
  const isVerified = Boolean(lead.preview_approved);
  const currentTemplate = lead.template_variant || inferTemplateVariant(lead.category);

  return (
    <aside
      id="pitch-drawer"
      aria-label="AI Cold Email Pitch Drawer"
      className="xl:col-span-4 rounded-lg bg-surface-container/90 backdrop-blur-md border border-outline-variant p-gutter-xl flex flex-col gap-gutter-lg"
    >
      <header className="flex items-start justify-between gap-gutter-md border-b border-outline-variant pb-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <span className="font-label text-label-sm text-primary uppercase tracking-wider">
              AI Pitch Studio
            </span>
            {lead.website_status === "NO_WEBSITE" ? (
              <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-primary-container text-on-primary-container border border-primary/30 font-label text-label-sm">
                No Website
              </span>
            ) : (
              <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-amber-container text-on-amber-container border border-amber/30 font-label text-label-sm">
                Outdated
              </span>
            )}
          </div>
          <h2 className="font-headline text-headline-md text-on-surface">
            {lead.business_name}
          </h2>
          <p className="font-body text-body-sm text-on-surface-variant">
            {lead.city || "Local"} · {lead.country} · {lead.rating} ({lead.review_count} reviews)
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Reset pitch selection"
          className="inline-flex items-center justify-center w-8 h-8 rounded bg-surface-container-high border border-outline-variant text-on-surface-variant transition-colors duration-state-change ease-state-change hover:text-on-surface hover:bg-surface-bright focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </header>

      {/* Personalized Preview Link + Template Switcher + Verification Lock */}
      <div className="flex flex-col gap-gutter-sm">
        <div className="p-gutter-md rounded-md bg-surface-container-lowest border border-outline-variant flex items-center justify-between gap-gutter-sm">
          <div className="flex flex-col gap-gutter-xs min-w-0">
            <span className="font-label text-label-sm text-on-surface-variant">
              Personalized Preview Link
            </span>
            <a
              href={previewPath}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-gutter-xs font-mono text-mono-sm text-primary hover:underline break-all"
            >
              <span>{displayUrl}</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </a>
          </div>
          <button
            type="button"
            onClick={() => onCopyLink(`https://${displayUrl}`)}
            aria-label="Copy preview link"
            className="shrink-0 inline-flex items-center justify-center w-8 h-8 rounded bg-surface-container-high border border-outline-variant text-on-surface-variant hover:text-primary transition-colors duration-state-change"
          >
            <Copy className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <label className="p-gutter-md rounded-md bg-surface-container-lowest border border-outline-variant flex flex-col gap-gutter-xs">
          <span className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-on-surface-variant">
            <LayoutTemplate className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
            <span>Preview Design Template</span>
          </span>
          <select
            aria-label="Preview Design Template"
            disabled={busyAction === "template"}
            value={currentTemplate}
            onChange={(e) => onTemplateChange(lead, e.target.value)}
            className="w-full px-gutter-sm py-gutter-xs rounded bg-surface-container-low border border-outline-variant text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none disabled:opacity-60"
          >
            {TEMPLATE_OPTIONS.map((tpl) => (
              <option key={tpl.id} value={tpl.id}>
                {tpl.label} — {tpl.subtitle}
              </option>
            ))}
          </select>
        </label>

        <div
          className={`p-gutter-md rounded-md border flex items-center justify-between gap-gutter-sm ${
            isVerified
              ? "bg-success-container/40 border-success/40"
              : "bg-amber-container/30 border-amber/40"
          }`}
        >
          <div className="flex items-center gap-gutter-sm min-w-0">
            {isVerified ? (
              <ShieldCheck className="w-4 h-4 text-success shrink-0" aria-hidden="true" />
            ) : (
              <ShieldAlert className="w-4 h-4 text-amber shrink-0" aria-hidden="true" />
            )}
            <div className="flex flex-col">
              <span
                className={`font-label text-label-sm ${
                  isVerified ? "text-success" : "text-amber"
                }`}
              >
                {isVerified ? "Preview Verified" : "Preview Unverified"}
              </span>
              <span className="font-body text-body-sm text-on-surface-variant">
                {isVerified
                  ? "Approved for outreach dispatch"
                  : "Inspect preview before unlocking send"}
              </span>
            </div>
          </div>

          <button
            type="button"
            disabled={busyAction === "verify"}
            onClick={() => onTogglePreviewApproved(lead)}
            className={`shrink-0 px-gutter-md py-gutter-xs rounded font-label text-label-sm border transition-colors ${
              isVerified
                ? "bg-surface-container-high border-success/50 text-success hover:bg-surface-bright"
                : "bg-primary text-on-primary border-primary hover:bg-on-primary-container"
            }`}
          >
            {busyAction === "verify"
              ? "Updating..."
              : isVerified
              ? "Verified ✓"
              : "Mark Preview Verified"}
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between gap-gutter-sm">
        <button
          type="button"
          disabled={busyAction === "generate"}
          onClick={() => onGeneratePitch(lead)}
          className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded bg-surface-container-high border border-outline-variant text-primary hover:border-primary font-label text-label-md transition-colors disabled:opacity-60"
        >
          <Sparkles className="w-4 h-4" aria-hidden="true" />
          <span>
            {busyAction === "generate"
              ? "Generating..."
              : subject
              ? "Regenerate AI Pitch"
              : "Generate AI Pitch"}
          </span>
        </button>

        <button
          type="button"
          disabled={busyAction === "save"}
          onClick={() =>
            onSaveEdits(lead.id, { email, pitch_subject: subject, pitch_body: body })
          }
          className="px-gutter-md py-gutter-xs rounded bg-surface-container-low border border-outline-variant text-on-surface-variant hover:text-on-surface hover:border-outline font-label text-label-sm"
        >
          {busyAction === "save" ? "Saving..." : "Save Draft"}
        </button>
      </div>

      <label className="flex flex-col gap-gutter-xs">
        <span className="font-label text-label-md text-on-surface-variant">
          Prospect Email
        </span>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="contact@prospectbusiness.com"
          className="w-full px-gutter-md py-gutter-sm rounded bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder-outline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
        />
      </label>

      <label className="flex flex-col gap-gutter-xs">
        <span className="font-label text-label-md text-on-surface-variant">Subject</span>
        <input
          id="drawer-subject"
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Generate or type subject line..."
          className="w-full px-gutter-md py-gutter-sm rounded bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder-outline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
        />
      </label>

      <label className="flex flex-col gap-gutter-xs">
        <span className="font-label text-label-md text-on-surface-variant">Body</span>
        <textarea
          id="drawer-body"
          rows={9}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Click Generate AI Pitch or write a tailored cold email..."
          className="w-full px-gutter-md py-gutter-sm rounded bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface leading-relaxed placeholder-outline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none resize-y"
        />
      </label>

      <div className="flex flex-col gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
        <button
          type="button"
          disabled={!isVerified || busyAction === "send"}
          title={
            !isVerified
              ? "Inspect the live preview and click 'Mark Preview Verified' first"
              : "Send pitch via hello@solvexa.dpdns.org"
          }
          onClick={() => onSendEmail(lead.id, email, subject, body)}
          className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded bg-primary text-on-primary font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-on-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-45 disabled:cursor-not-allowed"
        >
          <Send className="w-4 h-4" aria-hidden="true" />
          <span>
            {busyAction === "send"
              ? "Sending..."
              : !isVerified
              ? "Verify Preview to Unlock Send"
              : "Send via hello@solvexa.dpdns.org"}
          </span>
        </button>

        {feedback && (
          <p
            className={`font-body text-body-sm text-center ${
              feedback.type === "error" ? "text-error" : "text-success"
            }`}
          >
            {feedback.message}
          </p>
        )}
      </div>
    </aside>
  );
}
