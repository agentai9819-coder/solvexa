import nodemailer from "nodemailer";
import { NextResponse } from "next/server";
import { requireAdminMutation } from "../../../../lib/auth";
import {
  DAILY_SEND_CAP,
  computeDashboardStats,
  countSentToday,
  getLeadById,
  updateLead,
} from "../../../../lib/leads-store";

const emailPattern = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;

export async function POST(request) {
  const auth = await requireAdminMutation(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await request.json().catch(() => ({}));
    const { leadId, toEmail, subject, pitchBody } = body;

    const lead = await getLeadById(leadId);
    if (!lead) {
      return NextResponse.json({ error: "Lead not found." }, { status: 404 });
    }

    if (!lead.preview_approved) {
      return NextResponse.json(
        {
          error:
            "Preview is not verified yet. Inspect the live preview and click 'Mark Preview Verified' before sending.",
        },
        { status: 403 }
      );
    }

    const recipient = String(toEmail || lead.email || "").trim();
    if (!emailPattern.test(recipient)) {
      return NextResponse.json(
        { error: "Enter a valid recipient email address for this prospect before sending." },
        { status: 400 }
      );
    }

    const finalSubject = String(subject || lead.pitch_subject || "").trim();
    const finalBody = String(pitchBody || lead.pitch_body || "").trim();
    if (!finalSubject || !finalBody) {
      return NextResponse.json(
        { error: "Pitch subject and body are required before sending." },
        { status: 400 }
      );
    }

    const sentToday = await countSentToday();
    if (sentToday >= DAILY_SEND_CAP) {
      return NextResponse.json(
        {
          error: `Daily safety cap reached (${sentToday} / ${DAILY_SEND_CAP} emails sent today). Try again tomorrow.`,
        },
        { status: 429 }
      );
    }

    const gmailUser = process.env.GMAIL_USER?.trim();
    const gmailPass = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, "").trim();
    if (!gmailUser || !gmailPass || !emailPattern.test(gmailUser)) {
      return NextResponse.json(
        { error: "Gmail SMTP credentials (GMAIL_USER / GMAIL_APP_PASSWORD) are missing." },
        { status: 503 }
      );
    }

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: gmailUser, pass: gmailPass },
    });

    const info = await transporter.sendMail({
      from: { name: "Solvexa Studio", address: gmailUser },
      to: recipient,
      replyTo: { name: "Solvexa Concierge", address: "hello@solvexa.dpdns.org" },
      subject: finalSubject,
      text: finalBody,
    });

    if (!info.messageId) {
      return NextResponse.json(
        { error: "SMTP server did not return a messageId." },
        { status: 502 }
      );
    }

    const updated = await updateLead(lead.id, {
      email: recipient,
      pitch_subject: finalSubject,
      pitch_body: finalBody,
      status: "PITCHED",
      last_contacted_at: new Date().toISOString(),
    });
    const stats = await computeDashboardStats();

    return NextResponse.json({
      ok: true,
      messageId: info.messageId,
      lead: updated,
      stats,
    });
  } catch (err) {
    console.error("POST /api/leads/send failed:", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "Failed to send email." }, { status: 500 });
  }
}
