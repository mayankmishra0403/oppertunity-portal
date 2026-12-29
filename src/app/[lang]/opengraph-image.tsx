import { ImageResponse } from "next/og";

export const alt = "Opportunity — Sarkari Jobs, Results, Admit Cards & Schemes";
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
          background: "linear-gradient(135deg, #0c1f4a 0%, #1d4ed8 100%)",
          padding: 64,
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", height: 8, width: 160, background: "#fb923c", borderRadius: 4, marginBottom: 36 }} />
          <div style={{ display: "flex", fontSize: 76, fontWeight: 800, letterSpacing: -2 }}>
            Opportunity
          </div>
          <div style={{ display: "flex", fontSize: 34, color: "#dbeafe", marginTop: 18 }}>
            Sarkari Jobs • Results • Admit Cards • Schemes
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", fontSize: 26, color: "#bfdbfe" }}>
            Hindi + English • Direct from official sources
          </div>
          <div
            style={{
              display: "flex",
              background: "rgba(255,255,255,0.14)",
              borderRadius: 16,
              padding: "12px 28px",
              fontSize: 30,
              fontWeight: 700,
            }}
          >
            oppertunity.xyz
          </div>
        </div>
      </div>
    ),
    size
  );
}
