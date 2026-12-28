import { ImageResponse } from "next/og";

export const alt = "Solvexa — Bespoke Digital Flagships";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 84px",
          background: "linear-gradient(135deg, #070709 0%, #111116 55%, #191610 100%)",
          color: "#f5f2eb",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 20,
            letterSpacing: "0.24em",
            color: "#d4af37",
            textTransform: "uppercase",
          }}
        >
          <span>SOLVEXA</span>
          <span>US &amp; EUROPE • 5-DAY DELIVERY</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 22, maxWidth: 960 }}>
          <div style={{ fontSize: 68, fontWeight: 600, lineHeight: 1.08, letterSpacing: "-0.02em" }}>
            Bespoke Digital Flagships That Command Instant Authority.
          </div>
          <div style={{ fontSize: 28, color: "#b8b4aa", lineHeight: 1.4 }}>
            3D-interactive, conversion-engineered websites for established businesses. See your custom homepage concept before you decide.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(212, 175, 55, 0.25)",
            paddingTop: 28,
            fontSize: 22,
            color: "#d4af37",
          }}
        >
          <span>solvexa.dpdns.org</span>
          <span>Zero Risk • 100% Ownership</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
